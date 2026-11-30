# System requirements

Mirli runs on Windows, macOS and Linux, with or without a graphics card. What decides how fast it is, and which
models fit, is the memory of your graphics card (video memory, or VRAM).

Every model also runs without a graphics card. It is slower: a sound that takes seconds on a graphics card takes
minutes on the processor. A card with 4 GB of video memory fits Stable Audio 3.0 SFX, Stable Audio 3.0 Small
Music, Kokoro 82M, Chatterbox Turbo and HTDemucs 6-stem.

## Operating systems

| System | Supported versions | Notes |
|---|---|---|
| Windows | Windows 10 and 11, 64-bit | |
| macOS | Apple silicon (M1 and later), and Intel Macs | Not yet confirmed with the main models on a Mac |
| Linux | 64-bit, glibc 2.35 or later: Ubuntu 22.04, Debian 12, Fedora 36 and later | The AppImage needs FUSE 2. There is no ARM build. |

## Graphics cards

| Graphics | What Mirli uses |
|---|---|
| NVIDIA | The graphics card, through CUDA. The fastest option. |
| Apple silicon | The Mac's graphics, through Metal. |
| AMD or Intel | The processor. Developers can try the graphics card through the [Vulkan backend](./AUDIOCPP-BINARY.md#choose-a-backend). |
| None | The processor. |

## Memory and download size by model

Video memory is the estimate the app shows on the **Models** page. Without a graphics card, the model is held in
system memory (RAM) instead, so you need that much free RAM on top of what your other programs use.

| Kind | Model | Video memory | Download |
|---|---|---|---|
| Sound effects | Stable Audio 3.0 SFX | 2.5 GB | 1.7 GB |
| Sound effects | MiDashengLM-Gen | 3.5 GB | 3.4 GB |
| Sound effects | ControlFoley Large | 16 GB | 12.6 GB |
| Music | Stable Audio 3.0 Small Music | 2.5 GB | 1.7 GB |
| Music | ACE-Step 1.5 Turbo | 4 GB | 6.2 GB |
| Music | MiniMax Music 3 | 10 GB | 8.5 GB |
| Music | ACE-Step 1.5 XL Turbo | 14 GB | 10.7 GB |
| Speech | Kokoro 82M | 0.6 GB | 0.2 GB |
| Speech | Chatterbox Turbo | 1.8 GB | 0.7 GB |
| Speech | Qwen3 TTS 1.7B Base | 3.3 GB | 2.7 GB |
| Speech | VibeVoice 1.5B | 3 GB | 3.2 GB |
| Stem separation | HTDemucs 6-stem | 1 GB | 40 MB |

The other models in the catalogue fall in the same range, from 0.4 GB to 36 GB of video memory. The **Models** page
shows each one's estimate, and its **Fits my GPU** filter hides those that do not fit an NVIDIA card.

## Disk space

Each model's download stays on disk until you delete it, so plan for the sizes in the table. Your sounds are WAV
files and take far less room than the models.

## When memory runs out

- Only one model is in video memory at a time. Mirli unloads the previous model before it loads the next one.
- **Settings > Performance > Auto-unload model** frees video memory after a model sits unused for 10 minutes. You
  can change the number of minutes.
- Shorter sounds and fewer variations need less memory than long ones.

For the error message and what to do about it, see
[The GPU ran out of memory](./TROUBLESHOOTING.md#the-gpu-ran-out-of-memory).
