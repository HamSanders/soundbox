/**
 * A track's device rack, rendered offline for the export.
 *
 * The studio plays a track's devices through Tone.js nodes in the browser
 * (`app/src/lib/device-chain.ts`). The export is mixed here, on the server,
 * from the sound files, so every device has a second implementation in this
 * file that takes a whole track bus at once. Each one follows the algorithm
 * its studio counterpart runs, not just its name, so that turning a knob
 * changes the export the way it changed what you heard:
 *
 * - **Compressor** and **Limiter** are the browser's DynamicsCompressorNode:
 *   Chrome's soft-knee curve, Tone's 30 dB knee, and the automatic makeup gain
 *   Chrome adds after it. The limiter is that compressor at 20:1, 3 ms attack
 *   and 10 ms release, which is all Tone's Limiter is.
 * - **EQ** is Tone's EQ3: a 12 dB/octave low-pass, band-pass and high-pass
 *   split at the two crossover frequencies, each band with its own gain.
 * - **Reverb** is Tone's Reverb: a convolution with stereo white noise under
 *   Tone's pre-delay and decay envelope, normalized the way a ConvolverNode
 *   normalizes its impulse. The noise is seeded, so one story exports the
 *   same tail every time.
 * - **Delay** is Tone's FeedbackDelay, **Distortion** Tone's wave-shaper curve
 *   at 2x oversampling, and both mix wet and dry with Tone's equal-power
 *   crossfade.
 * - **Gate** is Tone's Gate: an envelope follower and a hard open/shut at the
 *   threshold.
 * - **Autotune** is the studio's control loop: the same detector
 *   (`./pitch.ts`), the same scale snap and retune glide, steering a two-tap
 *   granular pitch shifter with a 100 ms window like Tone's PitchShift.
 *
 * "Follows" is not "sample-identical". Chrome's compressor envelope has an
 * adaptive release and Tone's shifter rides band-limited LFOs; the versions
 * here use one-pole and ideal ramps. They land on the same levels and the
 * same notes, which is what an export has to get right.
 */

import type { DeviceSpec } from "../devices.js";
import { type Audio, fft, frameCount } from "./dsp.js";
import { detectPitch, hzToMidi, snapToScale } from "./pitch.js";

const dbToGain = (db: number): number => Math.pow(10, db / 20);
const gainToDb = (gain: number): number => (gain > 0 ? 20 * Math.log10(gain) : -1000);

/**
 * Run a track's chain over its bus, in rack order.
 *
 * Bypassed devices are skipped, as the studio leaves them out of the graph.
 * The bus is expected to carry room for any tail already (see `chainTailS`):
 * nothing here makes the audio longer, so a reverb that rings past the last
 * clip is only heard if the caller left silence for it.
 */
export function renderChain(audio: Audio, sampleRate: number, chain: DeviceSpec[]): Audio {
  let out = audio;
  for (const device of chain) {
    if (device.bypassed) continue;
    out = renderDevice(out, sampleRate, device);
  }
  return out;
}

function renderDevice(audio: Audio, sampleRate: number, device: DeviceSpec): Audio {
  const p = device.params;
  switch (device.kind) {
    case "compressor":
      return compress(audio, sampleRate, {
        threshold: p.threshold,
        ratio: p.ratio,
        attack: p.attack,
        release: p.release,
      });
    case "limiter":
      return compress(audio, sampleRate, {
        threshold: p.threshold,
        ratio: 20,
        attack: 0.003,
        release: 0.01,
      });
    case "eq":
      return eq3(audio, sampleRate, p);
    case "reverb":
      return reverb(audio, sampleRate, p.decay, p.preDelay, p.wet, device.id);
    case "delay":
      return feedbackDelay(audio, sampleRate, p.delayTime, p.feedback, p.wet);
    case "distortion":
      return distortion(audio, p.distortion, p.wet);
    case "gate":
      return gate(audio, sampleRate, p.threshold, p.smoothing);
    case "autotune":
      return autotune(audio, sampleRate, p);
  }
}

/**
 * How long a chain keeps sounding after its input stops, in seconds.
 *
 * The export pads each track bus by this much before rendering, so a reverb
 * tail or the last echoes of a delay are in the file instead of cut off at
 * the final clip's edge. Trailing silence is trimmed again after the mix.
 */
export function chainTailS(chain: DeviceSpec[]): number {
  let tail = 0;
  for (const device of chain) {
    if (device.bypassed) continue;
    const p = device.params;
    if (device.kind === "reverb") tail += p.decay + p.preDelay;
    if (device.kind === "delay") {
      // Echoes until the repeats are 60 dB down.
      const repeats = p.feedback > 0 ? Math.ceil(Math.log(0.001) / Math.log(p.feedback)) : 1;
      tail += Math.min(20, p.delayTime * repeats);
    }
    if (device.kind === "autotune") tail += 0.1;
  }
  return Math.min(30, tail);
}

// ------------------------------------------------------------ dynamics

/**
 * Chrome's static compression curve, with its automatic makeup gain.
 *
 * A port of the curve in Chromium's DynamicsCompressorKernel, which the Web
 * Audio spec describes too: linear below the threshold, an exponential knee
 * across `knee` dB, then the ratio's slope. The knee's sharpness `k` is found
 * by bisection so the curve's slope at the top of the knee is exactly
 * 1/ratio. The makeup gain is (1 / gain at full scale) ^ 0.6, which is why a
 * compressor in the studio gets louder as well as flatter.
 */
function compressorCurve(thresholdDb: number, kneeDb: number, ratio: number) {
  const linearThreshold = dbToGain(thresholdDb);
  const kneeThresholdDb = thresholdDb + kneeDb;
  const kneeThreshold = dbToGain(kneeThresholdDb);
  const slope = 1 / ratio;

  const kneeCurve = (x: number, k: number): number =>
    x < linearThreshold ? x : linearThreshold + (1 - Math.exp(-k * (x - linearThreshold))) / k;
  const slopeAt = (x: number, k: number): number => {
    if (x < linearThreshold) return 1;
    const x2 = x * 1.001;
    return (gainToDb(kneeCurve(x2, k)) - gainToDb(kneeCurve(x, k))) / (gainToDb(x2) - gainToDb(x));
  };

  let minK = 0.1;
  let maxK = 10000;
  let k = 5;
  for (let i = 0; i < 15; i += 1) {
    if (slopeAt(kneeThreshold, k) < slope) maxK = k;
    else minK = k;
    k = Math.sqrt(minK * maxK);
  }
  const kneeOutDb = gainToDb(kneeCurve(kneeThreshold, k));

  const saturate = (x: number): number => {
    if (x < linearThreshold) return x;
    if (x < kneeThreshold) return kneeCurve(x, k);
    return dbToGain(kneeOutDb + slope * (gainToDb(x) - kneeThresholdDb));
  };
  return { saturate, makeup: Math.pow(1 / saturate(1), 0.6) };
}

/**
 * A feed-forward compressor on the loudest channel, with 6 ms of lookahead.
 *
 * The lookahead is the 6 ms pre-delay Chrome's compressor has. Offline it
 * costs nothing: the detector simply reads ahead instead of delaying the
 * audio, so a compressed track stays in time with the dry ones.
 */
function compress(
  audio: Audio,
  sampleRate: number,
  o: { threshold: number; ratio: number; attack: number; release: number },
): Audio {
  const curve = compressorCurve(o.threshold, 30, o.ratio);
  const n = frameCount(audio);
  const lookahead = Math.round(0.006 * sampleRate);
  const attack = Math.exp(-1 / (Math.max(0.001, o.attack) * sampleRate));
  const release = Math.exp(-1 / (Math.max(0.001, o.release) * sampleRate));
  const out = audio.map(() => new Float32Array(n));
  let gain = 1;
  for (let i = 0; i < n; i += 1) {
    const at = Math.min(n - 1, i + lookahead);
    let peak = 0;
    for (const ch of audio) peak = Math.max(peak, Math.abs(ch[at]));
    const target = peak > 1e-9 ? curve.saturate(peak) / peak : 1;
    gain = target + (gain - target) * (target < gain ? attack : release);
    const g = gain * curve.makeup;
    for (let c = 0; c < audio.length; c += 1) out[c][i] = audio[c][i] * g;
  }
  return out;
}

/**
 * Tone's Gate: |x| through a one-pole low-pass at 1/smoothing Hz, then a hard
 * switch at the threshold.
 *
 * Each channel is followed and switched on its own, and the gain is their
 * average, because that is how a stereo signal lands on the single gain
 * parameter Tone drives: a channel that is open and one that is shut leave
 * the gate half open.
 */
function gate(audio: Audio, sampleRate: number, thresholdDb: number, smoothing: number): Audio {
  const n = frameCount(audio);
  const threshold = dbToGain(thresholdDb);
  // Tone's OnePoleFilter: y = a0·x + (1 − a0)·y, a0 = 1 / (τ·fs), τ = 1/(2πf).
  const a0 = Math.min(1, (2 * Math.PI) / (Math.max(0.001, smoothing) * sampleRate));
  const envelopes = audio.map(() => 0);
  const out = audio.map(() => new Float32Array(n));
  for (let i = 0; i < n; i += 1) {
    let open = 0;
    for (let c = 0; c < audio.length; c += 1) {
      envelopes[c] = a0 * Math.abs(audio[c][i]) + (1 - a0) * envelopes[c];
      if (envelopes[c] > threshold) open += 1;
    }
    const g = open / audio.length;
    for (let c = 0; c < audio.length; c += 1) out[c][i] = audio[c][i] * g;
  }
  return out;
}

// ------------------------------------------------------------ filters

interface Biquad {
  b0: number;
  b1: number;
  b2: number;
  a1: number;
  a2: number;
}

/**
 * A BiquadFilterNode's low- or high-pass, from the Web Audio spec's formulas.
 *
 * The spec reads Q in dB for these two types, so Tone's default Q of 1 is a
 * linear Q of 10^(1/20) ≈ 1.12, a touch of resonance at the corner.
 */
function passCoeffs(type: "lowpass" | "highpass", frequency: number, sampleRate: number, qDb: number): Biquad {
  const f = Math.min(frequency, sampleRate * 0.49);
  const w0 = (2 * Math.PI * f) / sampleRate;
  const cos = Math.cos(w0);
  const alpha = Math.sin(w0) / (2 * Math.pow(10, qDb / 20));
  const a0 = 1 + alpha;
  const b0 = type === "lowpass" ? (1 - cos) / 2 : (1 + cos) / 2;
  const b1 = type === "lowpass" ? 1 - cos : -(1 + cos);
  return { b0: b0 / a0, b1: b1 / a0, b2: b0 / a0, a1: (-2 * cos) / a0, a2: (1 - alpha) / a0 };
}

function runBiquad(c: Biquad, x: Float32Array): Float32Array {
  const y = new Float32Array(x.length);
  let z1 = 0;
  let z2 = 0;
  for (let i = 0; i < x.length; i += 1) {
    const v = x[i];
    const out = c.b0 * v + z1;
    z1 = c.b1 * v - c.a1 * out + z2;
    z2 = c.b2 * v - c.a2 * out;
    y[i] = out;
  }
  return y;
}

/** Tone's EQ3 over Tone's MultibandSplit, Q 1. */
function eq3(audio: Audio, sampleRate: number, p: Record<string, number>): Audio {
  const lowLp = passCoeffs("lowpass", p.lowFrequency, sampleRate, 1);
  const midHp = passCoeffs("highpass", p.lowFrequency, sampleRate, 1);
  const midLp = passCoeffs("lowpass", p.highFrequency, sampleRate, 1);
  const highHp = passCoeffs("highpass", p.highFrequency, sampleRate, 1);
  const gl = dbToGain(p.low);
  const gm = dbToGain(p.mid);
  const gh = dbToGain(p.high);
  return audio.map((ch) => {
    const low = runBiquad(lowLp, ch);
    const mid = runBiquad(midLp, runBiquad(midHp, ch));
    const high = runBiquad(highHp, ch);
    const out = new Float32Array(ch.length);
    for (let i = 0; i < ch.length; i += 1) out[i] = gl * low[i] + gm * mid[i] + gh * high[i];
    return out;
  });
}

// ------------------------------------------------------------ wet/dry

/** Tone's Effect crossfade: an equal-power pan law between dry and wet. */
function mixWet(dry: Audio, wet: Audio, amount: number): Audio {
  const dg = Math.cos((amount * Math.PI) / 2);
  const wg = Math.sin((amount * Math.PI) / 2);
  const channels = Math.max(dry.length, wet.length);
  const n = frameCount(dry);
  const out: Audio = [];
  for (let c = 0; c < channels; c += 1) {
    const d = dry[Math.min(c, dry.length - 1)];
    const w = wet[Math.min(c, wet.length - 1)];
    const ch = new Float32Array(n);
    for (let i = 0; i < n; i += 1) ch[i] = dg * d[i] + wg * (w[i] ?? 0);
    out.push(ch);
  }
  return out;
}

// ------------------------------------------------------------ reverb

/** Small, fast, seedable: the same story gets the same tail every export. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * Tone's reverb impulse: stereo white noise under a gain that is silent for
 * the pre-delay, then `exponentialApproachValueAtTime(0, preDelay, decay)`:
 * a setTarget toward zero with time constant ln(decay + 1) / ln(200), held at
 * 90% of the decay and ramped linearly to zero at the end.
 *
 * Scaled the way a ConvolverNode with `normalize` on scales its buffer
 * (the Web Audio spec's normalization: 1 / RMS, −58 dB calibration, and a
 * 44.1 kHz reference rate), because that scaling is part of how loud the
 * studio's reverb is.
 */
export function reverbImpulse(sampleRate: number, decay: number, preDelay: number, seed: number): Audio {
  const length = Math.max(1, Math.round((decay + preDelay) * sampleRate));
  const tc = Math.log(decay + 1) / Math.log(200);
  const holdAt = preDelay + decay * 0.9;
  const held = Math.exp(-(holdAt - preDelay) / tc);
  const end = preDelay + decay;
  const envelope = (t: number): number => {
    if (t < preDelay) return 0;
    if (t < holdAt) return Math.exp(-(t - preDelay) / tc);
    return Math.max(0, held * (1 - (t - holdAt) / (end - holdAt)));
  };
  const out: Audio = [];
  let power = 0;
  for (let c = 0; c < 2; c += 1) {
    const random = mulberry32(seed + c * 7919);
    const ch = new Float32Array(length);
    for (let i = 0; i < length; i += 1) {
      const v = (random() * 2 - 1) * envelope(i / sampleRate);
      ch[i] = v;
      power += v * v;
    }
    out.push(ch);
  }
  power = Math.sqrt(power / (2 * length));
  if (!Number.isFinite(power) || power < 0.000125) power = 0.000125;
  const scale = (1 / power) * Math.pow(10, -58 / 20) * (44100 / sampleRate);
  for (const ch of out) for (let i = 0; i < ch.length; i += 1) ch[i] *= scale;
  return out;
}

/**
 * Convolve one channel with one impulse, by FFT overlap-add, truncated to
 * the input's length (the caller padded it for the tail already).
 */
function convolve(x: Float32Array, h: Float32Array): Float32Array {
  const n = x.length;
  const m = h.length;
  const out = new Float32Array(n);
  if (n === 0) return out;
  let size = 1;
  while (size < 2 * m) size <<= 1;
  size = Math.max(size, 4096);
  const block = size - m + 1;

  const hr = new Float64Array(size);
  const hi = new Float64Array(size);
  for (let i = 0; i < m; i += 1) hr[i] = h[i];
  fft(hr, hi, false);

  const re = new Float64Array(size);
  const im = new Float64Array(size);
  for (let start = 0; start < n; start += block) {
    re.fill(0);
    im.fill(0);
    const len = Math.min(block, n - start);
    for (let i = 0; i < len; i += 1) re[i] = x[start + i];
    fft(re, im, false);
    for (let i = 0; i < size; i += 1) {
      const r = re[i] * hr[i] - im[i] * hi[i];
      im[i] = re[i] * hi[i] + im[i] * hr[i];
      re[i] = r;
    }
    fft(re, im, true);
    const stop = Math.min(n, start + size);
    for (let i = start; i < stop; i += 1) out[i] += re[i - start];
  }
  return out;
}

function reverb(audio: Audio, sampleRate: number, decay: number, preDelay: number, wet: number, id: string): Audio {
  const impulse = reverbImpulse(sampleRate, decay, preDelay, hashString(id));
  // A stereo impulse makes a mono track stereo, as the ConvolverNode does:
  // left from the left impulse, right from the right.
  const left = audio[0];
  const right = audio[Math.min(1, audio.length - 1)];
  const tail = [convolve(left, impulse[0]), convolve(right, impulse[1])];
  return mixWet(audio, tail, wet);
}

// ------------------------------------------------------------ delay, drive

/** Tone's FeedbackDelay: the return fed back into the send at `feedback`. */
function feedbackDelay(audio: Audio, sampleRate: number, delayTime: number, feedback: number, wet: number): Audio {
  const d = delayTime * sampleRate;
  const whole = Math.floor(d);
  const frac = d - whole;
  const size = whole + 2;
  const returns = audio.map((ch) => {
    const ring = new Float32Array(size);
    const out = new Float32Array(ch.length);
    let w = 0;
    for (let i = 0; i < ch.length; i += 1) {
      const a = ring[(w - whole + size * 2) % size];
      const b = ring[(w - whole - 1 + size * 2) % size];
      const delayed = a + (b - a) * frac;
      out[i] = delayed;
      ring[w] = ch[i] + feedback * delayed;
      w = (w + 1) % size;
    }
    return out;
  });
  return mixWet(audio, returns, wet);
}

/**
 * Tone's Distortion curve, (3 + k)·x·20° / (π + k·|x|) with k = 100·drive,
 * at 2x oversampling. Input past ±1 holds at the curve's ends, as a
 * WaveShaperNode does.
 */
function distortion(audio: Audio, drive: number, wet: number): Audio {
  const k = drive * 100;
  const deg = Math.PI / 180;
  const shape = (v: number): number => {
    const x = v > 1 ? 1 : v < -1 ? -1 : v;
    if (Math.abs(x) < 0.001) return 0;
    return ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
  };
  const shaped = audio.map((ch) => oversampled(ch, shape));
  return mixWet(audio, shaped, wet);
}

/**
 * Half-band low-pass taps for 2x oversampling: a Blackman-windowed sinc
 * cutting at the original Nyquist. Every other tap of a half-band filter is
 * zero, so only the odd offsets (and the centre, 0.5) are kept.
 */
const HALF_BAND_REACH = 31;
const HALF_BAND: { offset: number; tap: number }[] = (() => {
  const taps: { offset: number; tap: number }[] = [];
  for (let k = -HALF_BAND_REACH; k <= HALF_BAND_REACH; k += 1) {
    if (k !== 0 && k % 2 === 0) continue;
    const x = (k / 2) * Math.PI;
    const sinc = k === 0 ? 1 : Math.sin(x) / x;
    const t = (k + HALF_BAND_REACH) / (2 * HALF_BAND_REACH);
    const blackman = 0.42 - 0.5 * Math.cos(2 * Math.PI * t) + 0.08 * Math.cos(4 * Math.PI * t);
    taps.push({ offset: k, tap: 0.5 * sinc * blackman });
  }
  return taps;
})();

/**
 * Run `shape` at twice the rate, as a WaveShaperNode with oversample "2x"
 * does: upsample through the half-band filter, shape, filter again and keep
 * every other sample. The resampler in dsp.ts would do it too, at a few
 * hundred times the cost, which on a long track is minutes.
 */
function oversampled(x: Float32Array, shape: (v: number) => number): Float32Array {
  const n = x.length;
  const up = new Float32Array(n * 2);
  // Zero-stuffed input at 2x: x lands on the even samples. A tap at an even
  // distance from an even sample hits a zero, which is what makes this cheap.
  for (let j = 0; j < n * 2; j += 1) {
    let sum = 0;
    for (const { offset, tap } of HALF_BAND) {
      const at = j - offset;
      if (at < 0 || at >= n * 2 || at % 2 !== 0) continue;
      sum += tap * x[at / 2];
    }
    up[j] = shape(2 * sum);
  }
  const out = new Float32Array(n);
  for (let i = 0; i < n; i += 1) {
    let sum = 0;
    for (const { offset, tap } of HALF_BAND) {
      const at = 2 * i - offset;
      if (at >= 0 && at < n * 2) sum += tap * up[at];
    }
    out[i] = sum;
  }
  return out;
}

// ------------------------------------------------------------ autotune

/** The studio's analysis block, so corrections land on the same grid. */
const ANALYSIS_SIZE = 2048;
/** Tone's PitchShift window, as the studio builds it. */
const WINDOW_S = 0.1;

/**
 * The studio's autotune loop, offline.
 *
 * Per 2048-frame block: detect the pitch of the mono sum (the studio's
 * analyser hears the mono sum too), snap it to the key and scale, scale the
 * distance by `amount`, clamp to an octave, and glide toward it with `retune`
 * as the time constant. A rest or consonant eases the correction back to
 * zero rather than dropping it.
 *
 * The shifter is two delay taps sweeping across a 100 ms window half a cycle
 * apart, each faded by a sine so they sum at equal power: the same granular
 * method as Tone's PitchShift, with the same ~50 ms of delay the studio has
 * on an autotuned lane.
 */
function autotune(audio: Audio, sampleRate: number, p: Record<string, number>): Audio {
  const n = frameCount(audio);
  const key = Math.round(p.tuneKey ?? 0);
  const scale = Math.round(p.scale ?? 0);
  const retune = p.retune ?? 0.08;
  const amount = p.amount ?? 1;
  const dt = ANALYSIS_SIZE / sampleRate;

  const ratios = new Float64Array(Math.ceil(n / ANALYSIS_SIZE));
  const mono = new Float32Array(ANALYSIS_SIZE);
  let applied = 0;
  for (let b = 0; b < ratios.length; b += 1) {
    const start = b * ANALYSIS_SIZE;
    mono.fill(0);
    for (let i = 0; i < ANALYSIS_SIZE && start + i < n; i += 1) {
      let sum = 0;
      for (const ch of audio) sum += ch[start + i];
      mono[i] = sum / audio.length;
    }
    const hz = detectPitch(mono, sampleRate);
    const target =
      hz === null
        ? 0
        : Math.max(-12, Math.min(12, (snapToScale(hzToMidi(hz), key, scale) - hzToMidi(hz)) * amount));
    applied = retune <= 0 ? target : applied + (target - applied) * (1 - Math.exp(-dt / retune));
    ratios[b] = Math.pow(2, applied / 12);
  }

  const windowFrames = WINDOW_S * sampleRate;
  const size = Math.ceil(windowFrames) + 4;
  return audio.map((ch) => {
    const ring = new Float32Array(size);
    const out = new Float32Array(n);
    // Tap A starts mid-window at full weight and tap B silent, so an in-tune
    // passage is one clean 50 ms delay rather than two taps combing.
    let phase = 0.5;
    const read = (w: number, delay: number): number => {
      const pos = w - delay;
      const i0 = Math.floor(pos);
      const f = pos - i0;
      const a = ring[((i0 % size) + size) % size];
      const b = ring[(((i0 + 1) % size) + size) % size];
      return a + (b - a) * f;
    };
    for (let i = 0; i < n; i += 1) {
      ring[i % size] = ch[i];
      const r = ratios[Math.floor(i / ANALYSIS_SIZE)];
      // Delay changing by (1 − r) frames per frame plays the input at r.
      phase += (1 - r) / windowFrames;
      phase -= Math.floor(phase);
      const phaseB = (phase + 0.5) % 1;
      out[i] =
        Math.sin(Math.PI * phase) * read(i, phase * windowFrames) +
        Math.sin(Math.PI * phaseB) * read(i, phaseB * windowFrames);
    }
    return out;
  });
}
