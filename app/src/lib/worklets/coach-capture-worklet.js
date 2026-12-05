// The recording coach's capture: mic samples at the context's own rate,
// mono float32, posted in 4096-sample chunks while capture is on. A training
// take wants the full rate (the trainer resamples to 40 kHz itself).
// Messages in: true/false (capture on/off), "flush" (post what is buffered,
// then "flushed").
class CoachCapture extends AudioWorkletProcessor {
  constructor() {
    super();
    this.on = false;
    this.buf = new Float32Array(4096);
    this.n = 0;
    this.port.onmessage = (e) => {
      if (e.data === "flush") {
        if (this.n) this.port.postMessage(this.buf.slice(0, this.n));
        this.n = 0;
        this.port.postMessage("flushed");
      } else {
        this.on = e.data === true;
      }
    };
  }
  process(inputs) {
    const ch = inputs[0]?.[0];
    if (this.on && ch) {
      for (let i = 0; i < ch.length; i++) {
        this.buf[this.n++] = ch[i];
        if (this.n === this.buf.length) {
          this.port.postMessage(this.buf.slice());
          this.n = 0;
        }
      }
    }
    return true;
  }
}
registerProcessor("coach-capture", CoachCapture);
