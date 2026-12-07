---
name: saas-explainer-video
description: Make a premium 3D SaaS / product explainer video (16:9, up to 4K) in code with HyperFrames and Three.js - exact brand artwork, crystal-clear 3D, text that never sits on elements, word-synced motion, synthesised sound effects, a leveled voiceover and optional localised versions (for example Bangla). Use for any SaaS, app, fintech, NFC card or product explainer, launch film or ad built in code rather than stock templates, and whenever the user says "SaaS explainer", "explainer video", "3D explainer", "product film", "launch video", "make a language version", or names this skill. Built from the All Sheba "ONE CARD. A CONNECTED WORLD." production and every correction made on it.
---

# SaaS Explainer Video (3D engine film)

This skill is a **director's playbook**. It records how the All Sheba NFC-card explainer was built, every mistake made on it, and how each one was fixed. Follow it from the first message, and do it without being told again. The user's own words are the standard: *"crystal clear, no blurry elements"*, *"text always on a plain background, never on any element"*, *"smooth transitions, nothing pops up for a millisecond"*, *"plan the duration first"*.

Read the references when you reach that stage. Each one is short and concrete:

| Stage | Read |
|---|---|
| Every project: what went wrong before and the fix | `references/01-mistakes-and-fixes.md` |
| Brief, research, director's plan, Flow budget | `references/02-planning-and-director.md` |
| Three.js engine, models, materials, **sharpness at 4K** | `references/03-3d-engine-and-sharpness.md` |
| On-screen text, lanes, scrims, Bangla type | `references/04-text-and-layout.md` |
| Voice timing, word sync, language versions (time warp) | `references/05-sync-and-language-versions.md` |
| Music edit, SFX synthesis, voice chain, leveling, master | `references/06-sound-music-sfx-voice.md` |
| Transitions, keyframes, easing, FX, "The Thread" | `references/07-transitions-keyframes-fx.md` |
| QC gates, 4K crops, pop scan, detached 4K render | `references/08-qc-and-render.md` |
| Tools, skills and MCPs used, and when | `references/09-tools-and-skills.md` |

Scripts are in `scripts/`, code templates in `templates/`, and before/after examples in `assets/`.

## Standing rules (never break these)

**Working with the user**
1. Keep answers short. Before a heavy task (long renders, paid generation), state the rough cost and time and ask first.
2. Follow the user's own memory, style guide or house rules when they exist; they override these defaults.
3. Keep the user's exact wording for every line they dictate. Suggest changes, and apply them only after a yes.
4. Deliver the video and visible progress. Don't write handoff or report documents unless asked.
5. Don't download files unless asked. Don't regenerate in loops: one fix attempt per complaint, then show the result.
6. Plan first. Time the voiceover, then write the shot list (duration, motion, transition, text, source) before spending any generation credits. Flow videos are x1, 4–6 s, and only for a few hero moments, with stills approved first.

**Picture**
7. **Nothing blurry, ever.** No depth-of-field, no whip or motion blur, no upscaled AI plates, no frosted glass in front of icons, no bloom halos on text. Cards come from the vector source at ≥900 dpi. Canvas UI is drawn at 2× resolution. MSAA 4 at DPR 2. Verify with 1:1 crops of a 4K snapshot **before** rendering (`scripts/crop_sweep.py`).
8. **Text never sits on any element**: objects, icons, threads, panels or plate subjects. It goes on a plain background or a theme-colour surface. If a lane isn't clear, move the camera or the crop, not the text. Text that would meet an object must exit before the object arrives.
9. Exact brand artwork only: real card faces, the official logo lockup (mark centred over the wordmark). No invented logos, no faces on profiles (use a monogram), no brand logos of third parties.
10. Premium, project-specific look. No default themes, grid or geometric backgrounds, or stock fonts. Ice-white to royal-blue palette with full-blue acts for variation. Soft glow, never washed out.
11. Kinetic words have no full stops ("Tap Connect Share"). Teasers use "...". Bangla on-screen text has **no দাঁড়ি (।) and no commas**: separate phrases with space or a line break.
12. Bangla type: a bold Bangla font (Noto Sans Bengali ExtraBold for headlines, Bold for UI), line-height ≥ 1.45, no letter-spacing, whole-word reveals only, and two-line layouts when a line runs toward an object.

**Motion and sound**
13. Transitions are soft and visible (about 0.3–1.0 s) and motivated by the story. Hide cuts under an ice dissolve layered **above** the text. No dark extreme close-ups, no blank frames, no 1-frame flashes. A full-white hold lasts ≤ 0.4 s.
14. Every change lands on a spoken word or a half-bar (±2 frames). The picture is a deterministic function of time, so seeking always gives the same frame.
15. Original SFX synthesised in code (no third-party audio), panned with the object, and never covering a word.
16. Voice: one level and one tone for the whole read. Auto-match each phrase's tone to the median, ride the level to within about 1 dB, master at −14 LUFS / −1.2 dBTP, then re-mux the master WAV after the render.

## Workflow

1. **Intake.** Read the directive, brand files (.ai, .pdf) and reference videos. Extract the facts, products and claims. Load any project memory or style guide (QC checklist, language rules).
2. **Research and look.** Get references for a premium 3D explainer and pick a project-specific palette, type and set. Show a direction board.
3. **Voice first.** Transcribe the VO in chunks with word timings. Find the music BPM and bar grid. Write the **director's plan**: acts, a rhythm map (where it's slow and where it's fast), and a shot list with in and out times, VO words, source, motion, transition and text (EN + BN). Get the user's approval.
4. **Assets.** Extract card faces and the logo from the vector files at 900 dpi. Get 3D icons as SVG and extrude them. Generate Flow stills or videos only where the engine can't do the job, and only within the approved budget.
5. **Build.** Use HyperFrames for the composition (HTML text, word reveals, dissolves) and a Three.js engine canvas for every 3D element. Everything is a function of `t`. Use `templates/`.
6. **Sound.** Edit the music on bars, synthesise the SFX cue sheet from the engine's event times, process and level the voice, duck the music, master. See reference 06.
7. **QC.** Run `hyperframes check`, take a snapshot every 2 s, and check 1:1 4K crops of every 3D element. Look for text-on-element, clipping, touching lines and alignment. Fix, then re-check only what changed.
8. **Preview.** Render 1080p, run the pop and dark-frame scan, then send it. Wait for the user's OK.
9. **Final.** Render 4K detached (`scripts/render_detached.ps1`, `--workers 1`). Scan every frame, re-mux the mastered audio, check loudness, deliver.
10. **Language version.** Copy the project, build an EN→BN time map from the Bangla VO, warp the timeline and SFX, swap the text, re-QC and render (reference 05).

## Before you say "done"

- [ ] 1:1 crops of the 4K snapshot are sharp: cards, card text, QR codes, icons, glass, panels, UI text.
- [ ] No text overlaps any element in any frame (check the frames where objects move toward text).
- [ ] No দাঁড়ি or commas in Bangla on-screen text, and no full stops on kinetic words.
- [ ] Pop scan is clean: no 1-frame luminance spikes, no frame darker than 60/255 unless intended.
- [ ] Voice phrases are within about 1 dB, the tone is even, the master is −14 LUFS, and the master WAV was re-muxed.
- [ ] Duration matches the VO, and the end card holds until the last frame.
- [ ] The file is 3840×2160, the right length, and checked frame by frame.
