# Synchronisation and language versions

## Word timing
- Transcribe the VO with `faster-whisper` in about 20 s chunks with 1 s overlap. A full-file pass skipped segments, and turning the generator into a `list()` once avoided empty results.
- Store the times in `work/words.txt` (one phrase per line: `phrase_start word@t | word@t ...`). Every text `data-t`, every Thread key, every glyph pop and every SFX cue reads from these times.
- Snap: a change lands on the stressed word's onset or on a half-bar of the music, within ±2 frames.

## Music grid
Find the BPM (107.7 → bar 2.229 s). Put the big moment (the card reveal) on the drop bar (8.04 s). Cuts go on half-bars where no word is stressed.

## The engine is a function of time
`render(t)` computes everything from `t`: `P(t,a,b)` progress, `K(t,[[time,value,ease],...])` keyframes, and `pop(t,t0,d)` back-ease pops. Nothing depends on the previous frame, so the HyperFrames seek, preview and 4K render are identical.

## Making the Bangla (or any other language) version without rebuilding
The Bangla VO is longer (73.1 s vs 65 s) and its phrases fall at different times. Instead of re-timing hundreds of keys, **warp time**.

1. **Anchors.** Pair EN times with BN times at every structural word, giving about 45 pairs: `[[0,0],[1.48,1.32],[2.54,2.72],...,[65.0,73.1]]`. Save them to `timemap.json`.
2. **Eased warp.** Between two anchors, run at 1× for `r = min(.3, L/3, M/3)` at both ends and at a constant speed in the middle, so motion never jumps speed at an anchor. Use `scripts/warp.py` (`e2b`) in Python and the same function (`__B2E`, BN→EN) in JS.
3. **HTML clips.** Each clip keeps its EN times as `data-ens` and `data-end-en`; its `data-start` and `data-duration` are rewritten to BN. The scripts read `dataset.ens`.
4. **Main timeline.** The GSAP timeline is built in EN time. A wrapper timeline of BN length seeks it through the warp:
```js
const W=gsap.timeline({paused:true});const px={v:0};
W.to(px,{v:1,duration:73.1,ease:'none',onUpdate:()=>tl.seek(window.__B2E(W.time()),false)},0);
window.__tlEN=tl; window.__timelines.main=W;
```
5. **Engine.** The `hf-seek` handler maps time: `const t = window.__B2E(e.detail.time); window.__tlEN.seek(t); render(t);`.
6. **Sound.** `put(buf, sig, t)` places every EN cue at `warp.e2b(t)`. Never use a linear map: it drifted from the picture.
7. **Text.** Swap the strings and keep each word's `data-t` in EN time on its matching EN word. Re-check line lengths (Bangla runs longer), lanes and dissolves. A white dip stretched by a slow segment must be shortened in EN time.
8. **The VO tail.** If the VO ends in English (the tagline), keep the end card in English.

## Checks
- Each stressed Bangla word lands within ±2 frames of its reveal (spot-check 6–8 words with snapshots).
- Every dip and transition still lasts about 0.3–1.0 s after warping.
- The SFX hits match the picture events (glyph pops, card flip, terminal tap).
