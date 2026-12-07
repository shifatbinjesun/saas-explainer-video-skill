# Tools, skills and MCPs used

## Core stack
| Tool | Version | Role |
|---|---|---|
| HyperFrames CLI | 0.9.15 (pinned) | composition, preview, snapshot, 4K render |
| Three.js | module build vendored in `assets/lib` | the 3D engine (EffectComposer, RoomEnvironment, RoundedBoxGeometry, SVGLoader, Bloom/Bokeh/Output passes) |
| GSAP | `assets/lib/gsap.min.js` | HTML text timeline (word reveals, dissolves) |
| Python 3.12 | numpy, scipy, soundfile, librosa, Pillow, pymupdf | sound build, voice analysis, art extraction, QC crops |
| ffmpeg / ffprobe | | voice chain, loudness, re-mux, frame scans |
| faster-whisper | | chunked word-level transcription (EN + BN) |
| Phosphor icons (fill SVG) | | 3D glyph sources (must be closed paths) |
| Fonts | Geist, Geist Mono, Noto Sans Bengali Bold/ExtraBold | Latin + Bangla type |

## Claude skills used on this project
- `hyperframes`, `hyperframes-cli`: the render contract, snapshot and render commands.
- `media-use`: media handling and the audio mix guidance.
- `motion-craft`: timing, easing and hierarchy rules.
- `bb-motion-broll`: the one-shape "Thread" grammar (spring tracks, morph between states).
- `ffmpeg-video-ops`: encode, loudness, re-mux and frame extraction patterns.
- `allsheba-house-style`: the brand's tone and Bangla rules.
- `ai-video-storyboard`, `video`: shot planning and Flow prompts.
- Memory: Jisan, `video-qc-checklist`, `bangla-text-safety-rules`, `bangla-font-library`, `hybrid-engine-flow-director`, `flow-video-credits-x1`, `approve-stills-before-video`, `stop-when-good-enough`, `elevenlabs-emotion-tags`, `research-real-assets-always`, `no-default-themes-backgrounds`.

## MCPs and apps
- **Built-in browser:** Google Flow (labs.google) for stills and short Veo clips; the user signs in. Also used to create the GitHub repo.
- **Blender MCP:** available for real 3D models and renders when a GLB or PBR asset is needed (not needed here: everything was modelled in Three.js).
- **Premiere MCP bridge:** available for editorial work in Premiere if the user asks (not used here).

## Scripts in this skill
| Script | Does |
|---|---|
| `scripts/extract_ai_art.py` | renders `.ai`/PDF artwork at 900 dpi and crops each card or logo face automatically |
| `scripts/warp.py` | eased EN→target time warp from `timemap.json` |
| `scripts/vo_stats.py` | per-phrase voice RMS and spectral centroid, with the spread |
| `scripts/vo_match.py` | whole-voice tone match and level ride |
| `scripts/sfx_kit.py` | the synthesised SFX library, `put()` with pan, and the side-chain duck |
| `scripts/crop_sweep.py` | 1:1 4K crop sheets for the sharpness QC |
| `scripts/pop_scan.py` | 1-frame spike and dark-frame scan of an MP4 |
| `scripts/render_detached.ps1` | a 4K render that survives the session, with a PID |

## Templates
- `templates/engine_core.js`: renderer, composer, easing and keyframes, canvasTex 2×, glyph extrusion, card builder, Bangla-aware `T()`.
- `templates/thread.js`: the one-shape emphasis system.
- `templates/composition_skeleton.html`: CSS lanes and classes, word-reveal timeline, ice-dissolve layer, the language warp wrapper.
