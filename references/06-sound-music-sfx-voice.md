# Sound: music edit, SFX, voice, leveling, master

The whole mix is built in one Python script (`06_AUDIO/build_sound.py`, plus `build_sound_bn.py` for Bangla) at 48 kHz stereo with numpy and scipy. It produces stems (`stem_vo`, `stem_music`, `stem_sfx`) and `mix_master.wav`. There's no third-party SFX: every effect is synthesised (`scripts/sfx_kit.py`).

## 1. Voice chain (ffmpeg, then numpy)
```
highpass=f=75, lowpass=f=16500, deesser=i=0.35,
equalizer=f=200:t=q:w=1.0:g=-1.5, equalizer=f=3200:t=q:w=1.2:g=1.5, equalizer=f=9500:t=h:w=2000:g=1,
acompressor=threshold=-20dB:ratio=2.6:attack=6:release=110:makeup=2,
aecho=0.85:0.2:24|37:0.10|0.07   (very short room glue),
loudnorm=I=-16:TP=-2:LRA=6
```
Then **`vo_match()`** (`scripts/vo_match.py`), which makes it one voice, one tone, one level:
1. STFT (4096 / hop 1024). Band energies in 24 log bands from 90 Hz to 14 kHz.
2. Voiced frames are those above the 45th percentile of energy. Smooth each band over a 1 s Hann window using only voiced frames, so pauses take their neighbours' values.
3. Gain per band per frame = the median voiced spectral shape ÷ the local shape, clipped to ±8 dB. Interpolate onto bins (log-frequency), leave below 80 Hz untouched, inverse STFT.
4. Level ride: RMS over a 0.6 s box, a target equal to the median voiced level, gains clipped to 0.5–2.0 (±6 dB), held through pauses, smoothed twice with a 0.25 s box.
5. Restore the overall RMS, so the voice-to-music balance is unchanged.

Result on the Bangla VO: phrase level spread 7.3 dB → about 1 dB; brightness (spectral centroid) SD 460 → 252. Measure before and after with `scripts/vo_stats.py`. Never fix only one line by ear.

If a line's **delivery** is wrong (energy, emotion), processing can't fix it. Offer to regenerate that line in ElevenLabs with per-beat delivery tags (`[bright, confident]`) and the same voice and Stability.

## 2. Music edit
- Client music, converted to 48 kHz (`music48.wav`). Start offset `A0` so the first big section lands on the reveal word ("NFC Card" at 8.04).
- **Bar splice** to fit the length: cut at the bar `OUT` and jump to the outro bar `IN`, with a 0.12 s equal-power crossfade. Fade in 0.5 s, fade out 1.2 s at the end.
- **Ducking:** a side-chain from the voice envelope (`lp(VO², 12 Hz)`), attack 50 ms and release 380 ms at 1 ms steps, reducing the music by up to about 7 dB (`duck = 1 − .55·clip(env/p90)`). The music sits at about .62 under the voice.

## 3. SFX design (synthesised and placed from the engine's event times)
| Sound | Recipe | Used for |
|---|---|---|
| `whoosh(dur,peak,f0,f1,amp)` | noise through 7 sweeping band-passes, swell to the peak then exponential fall | camera moves, panel entries, dissolves |
| `boom(amp,f,dec)` | sine with pitch drop (f + 70·e^−18t) plus low-passed noise | the reveal drop, the orbit landing |
| `chime(notes,amp,dec)` | MIDI-note sines with an inharmonic 2.76× partial | card reveal, "updated", success |
| `glass(amp,f)` | three inharmonic partials (1, 2.41, 3.93) with fast decay | glass tiles, panels, card glints |
| `pop(amp,f)` | pitch-drop sine, 160 ms | glyph pops, chips |
| `thud(amp)` | low pitch-drop plus a noise transient | taps, landings |
| `tick(f,amp)` | 40 ms sine plus high-passed noise | UI rows, counters |
| `key(amp)` | 50 ms band-passed noise | typing ("Executive → Manager") |
| `riser(dur,amp)` | rising noise sweep plus a rising tone, t^2.4 envelope | before drops and reveals |
| `snap(amp)` | falling chirp plus a noise crack | the thread snapping on "disconnected" |
| `shimmer(dur,amp)` | high-passed noise in a sin² window | light sweeps, sparkle |
| `ring2(amp)` | 880 + 1320 Hz dual tone | the doctor call |

- `put(buf, sig, t, pan, gain)` places a sound at a film time (warped for other languages), with a constant-power pan that follows the object's screen side.
- Stagger group hits (pedestals: a pop and glass per glyph, with pitch stepping up and pan sweeping left to right).
- SFX are about 6–12 dB under the voice and never sit on a stressed word. A whoosh peaks **on** the cut, not after it.

## 4. Mix and master
```
mix = VO*1.0 + MU*.62 + SFX*1.0
loudnorm two-pass: I=-14, TP=-1.2, LRA=9 (measure, then linear=true with measured values), alimiter 0.87
```
Measure with `ffmpeg -af ebur128=peak=true`. Targets: −14.0 LUFS integrated and a true peak ≤ −1.2 dBTP.

## 5. After rendering
HyperFrames re-encodes the audio about 0.2–1 dB lower. Re-mux the master:
```
ffmpeg -i render.mp4 -i mix_master.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -ar 48000 -shortest -movflags +faststart out.mp4
```
Measure again. AAC can raise the peak about 0.3 dB, which is acceptable.
