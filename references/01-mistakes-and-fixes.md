# Mistakes made, what the user said, and the fix

These come from the All Sheba "ONE CARD. A CONNECTED WORLD." film (December 2026): the English master, then the Bangla version. Each entry gives what went wrong, the user's words, the fix, and the rule that prevents it.

## Planning and credits

| # | Mistake | User said | Fix | Rule now |
|---|---|---|---|---|
| 1 | Planned 18 Google Flow videos (about 360 of 610 credits) and treated Flow as the whole film | "610 flow credits are u…", "plan the duration first of the voiceover and plan how the transition will change… not every video will need 10 second" | A hybrid plan: the engine film is the base, Flow only for a few 4–6 s hero clips and stills. A shot list timed to the VO, with a rhythm map | Director's plan before any generation, with a Flow budget approved and x1 per video |
| 2 | Used a man's face on the phone profile | "I didn't want the man face in the profile… do not use face profile" | Profile shows a monogram "RA" in a ring | No faces on UI profiles; use a monogram |
| 3 | Asked or waited instead of directing | "you are the operator, you will create the prompt for better results" | Wrote Flow prompts and storyboards myself | Act as the director; propose, then execute |

## Clarity and blur (the biggest issue)

| # | Mistake | User said | Fix | Rule now |
|---|---|---|---|---|
| 4 | NFC cards looked soft in frames; promised "it'll be clear after render" | "the nfc cards looks not clean will it be clear after render? I want you to quality check before render always" | MSAA on the post-FX render target, depth of field kept off the hero card, full-resolution textures | Never promise "fixed after render". QC every frame before rendering |
| 5 | Elements softer than the text | "The elements are not clear as the texts I want these to be clear fully" | Lowered the bokeh aperture per act; later removed it entirely | Elements must be as sharp as the text |
| 6 | First 4K render: black background, missing 3D | (found in QC) | `--workers 1` and MSAA 4 at DPR 2 (GPU out of memory with parallel workers) | 4K WebGL: always `--workers 1`, then check the file frame by frame |
| 7 | Flow plates (720p/768p sources zoomed 1.35–2×) blurry in the Bangla cut | "the image and videos u generated from flow is blurry… remove blurry elements and use your models" | Rebuilt every Flow plate as native Three.js scenes: health panel and shield, pedestals with glyphs, a payment terminal, glass service panels | Never upscale AI plates. If it can't be sharp at 4K, model it |
| 8 | 3D still soft at 4K after the rebuild | "make sure at final render the 3d elements cards and everything must be crystal clear… on english u made this mistake even after telling u" | (a) BokehPass disabled, (b) whip blur disabled, (c) canvas UI textures 2× supersampled, (d) card faces re-extracted from the .ai at 900 dpi (≈3100 px), (e) bloom .45→.28 with threshold 1.05 (no halo on card text) | See reference 03, "sharpness checklist" |
| 9 | Icons inside glass tiles blurred | "not only that icon every icon… every glassy type things and every 3d type things must be clearly visible at 4k" | Hook tiles: clear glass (roughness .24→.03, thickness .25). Blood drop roughness .2→.08. Audited every transmission material | No frosted transmission in front of anything that must read |

## Text on elements

| # | Mistake | User said | Fix | Rule now |
|---|---|---|---|---|
| 10 | Chip text ("Dining", "Healthcare") over plate objects; grey blur-in | "Dining and healthcare text are not showing… text should not be in any elements and if yes then u have to use lighter so it must be clear" | Ice scrim `linear-gradient(90deg, rgba(238,244,252,.95) 0, .88 30%, 0 46%)` behind the text side; plates re-cropped so objects sit right; chips solid within 0.18 s | Text lane is plain; objects are moved out of it |
| 11 | Text on top of the card as it zoomed in (Bangla 15.6 s) | (circled in red) | The intro lines get `data-out` so they exit before the zoom | Find every frame where an object moves toward text; exit the text first |
| 12 | Long Bangla line ran into the phone; the blue pill wrapped two lines into a blob (26 s); text over the fading phone (28 s) | (circled in red) | Two lines: "রিপ্রিন্টের" plain navy, then the "প্রয়োজন নেই" pill; exit before the dissolve | Split long lines; a highlight pill wraps one line only |
| 13 | Logo lockup improvised; misaligned | "the logo alignment ain't looking right" | Official lockup: mark centred over the wordmark, one shared axis | Match the official lockup exactly |
| 14 | Pedestal labels washed out, glyphs touching the frame top, the shield overlapping Rx, the terminal peeking in | (found in QC) | Labels hidden, glyph y lowered, shield moved, terminal visible only from its beat | No clipped or colliding objects |

## Transitions and pops

| # | Mistake | User said | Fix | Rule now |
|---|---|---|---|---|
| 15 | Odd 1-frame pops, dark lens close-ups, blank frames, the terminal sliding over text | "some odd things pop up for a millisecond, smooth the transitions", "like this odd transition which is not smoother" | Ice dissolves (`#dip`, z-index above text) over 8 cut points: fade .14–.16 s, hold .1–.3 s, fade .2 s | Every cut gets a soft dissolve; scan the MP4 for spikes |
| 16 | Black boxes at 49–51 s | (found by the pop scan) | The fork-knife SVG had open subpaths and extruded badly; replaced with closed rects and paths | Icons for extrusion must be closed shapes; test each glyph |
| 17 | White hold of about 0.7 s in Bangla (the dip was stretched by the time warp) | (found in QC) | Shortened the dip window in EN time ([12.2, 12.28, 12.38, 12.5]) | Re-check every dip after warping to a slower VO |
| 18 | End card ended early (64.8 s of 65 s) | (found in QC) | `#fin` duration extended to the film end | The end card holds until the last frame |

## Sound

| # | Mistake | User said | Fix | Rule now |
|---|---|---|---|---|
| 19 | The Bangla opening line sounded dull | "the first voice looks dull, not matching the tone with first sentence" | Measured: the darkest (spectral centroid 2041 vs 2300–2900 elsewhere), flattest pitch range, quieter | Measure per phrase; never judge by ear alone |
| 20 | Fixed only the first line | "still now the mix master ain't leveled and same toned" | `vo_match()`: STFT tone-match of every 1 s window to the median spectrum (±8 dB, 24 log bands), then a ±6 dB level ride on voiced speech; phrase spread 7.3 dB → ~1 dB, centroid SD 460 → 252 | Level and tone-match the whole read, not one line |
| 21 | Bangla SFX used a linear time map (drifted from the picture) | (found in QC) | `put()` places cues with the eased `warp.e2b` | SFX use the same warp as the picture |
| 22 | HyperFrames render lowered the audio (−14.2 LUFS / −2.5 dB) | (measured) | Re-mux `mix_master.wav` with `-c:v copy` | Always re-mux the master after rendering |

## Bangla specifics

| # | Mistake | User said | Fix | Rule now |
|---|---|---|---|---|
| 23 | Headlines too thin | "use bangla bold fonts" | Noto Sans Bengali ExtraBold (701–900) and Bold (100–700) registered under one family; `.bn{font-weight:800}`; the canvas `T()` uses the same family | Bold Bangla everywhere |
| 24 | দাঁড়ি and commas in on-screen text | "Dari coma eisob use koirona" (don't use dari or commas) | Removed; phrases separated by a 0.85 em inline gap | No ।, no , in Bangla on-screen text |
| 25 | "NFC কার্ড" touched the sub line | (found in QC) | Sub line moved down (top 690) | ≥ 24 px between text boxes; line-height ≥ 1.45 |

## Process and rendering

| # | Mistake | Fix |
|---|---|---|
| 26 | A 4K render died at frame 375 when the session ended (a child of the tool shell) | Launch with `Invoke-CimMethod Win32_Process Create` so it survives; `Start-Process` also died with the parent |
| 27 | A render watcher matched "0 error(s)" in the lint line and reported failure | Watch the process ID, not a grep on "error" |
| 28 | A Python generator was consumed twice, giving empty word lists | `list()` it once |
| 29 | Windows path escapes in Python (`'\m'`, `'\a'`) | Forward slashes in every path |
| 30 | Full-file transcription skipped segments | Chunked transcription (about 20 s chunks with overlap) |

## Fixed without being asked (do these by default)

- Ice dissolves above the text layer at every hard cut.
- Camera tracks the active pedestal so each category glyph is centred when its word is spoken.
- Per-word glyph swell on the spoken word (pop with back-ease 0.5 s).
- Glyphs fade when they come within 2.4 units of the camera (no giant near-lens objects).
- Bengali-aware canvas text painter: detects U+0980–U+09FF, switches font, removes letter-spacing, scales mono text 1.12×.
- Hidden objects until their beat (the terminal before 35.35 s) so nothing peeks in.
- Music bar-spliced to fit the length, and ducked by a side-chain from the voice envelope.
- The SFX cue sheet is generated from the same event times as the engine, panned with the object.
- Loudness master −14 LUFS / −1.2 dBTP, measured, and re-muxed after rendering.
