# saas-explainer-video: a Claude skill for premium 3D SaaS explainer films

This is a complete, battle-tested playbook (as a Claude Code skill) for building **premium 3D product and SaaS explainer films in code**: HyperFrames for composition and type, Three.js for every 3D element, a Python sound build for the music edit, synthesised SFX and the voice master. It also covers language versions (English → Bangla) produced from one timeline with an eased time warp.

It was distilled from the **All Sheba "ONE CARD. A CONNECTED WORLD."** NFC-card film (December 2026, 65 s EN and 73 s BN, 3840×2160). It records every correction the director gave, so the next film starts where this one ended.

![Final film frames](assets/final-film-frames.jpg)

## What it guarantees
- **Crystal-clear 3D at 4K.** No depth of field, no motion blur, clear glass, art taken from vectors at 900 dpi, 2× UI textures, MSAA 4, low bloom, and 1:1 crop QC before every render.
- **Text never on elements.** Plain or theme-colour lanes, ice scrims, one-line pills, and text that exits before an object enters its lane.
- **Word-synced motion.** Every change lands on a spoken word or half-bar, the engine is a deterministic `render(t)`, and language versions come from a warped timeline.
- **Smooth transitions.** Soft ice dissolves above the text at every cut, a scan for 1-frame pops, and no dark close-ups or blank frames.
- **Pro sound.** A bar-spliced music edit, voice-keyed ducking, a fully synthesised SFX kit placed from engine events, whole-voice tone match and level ride, a −14 LUFS master, and a re-mux after the render.
- **Bangla done right.** Noto Sans Bengali Bold/ExtraBold, line-height ≥ 1.45, whole-word reveals, and no দাঁড়ি or commas on screen.

![Blur fix: before and after](assets/blur-fix-before-after.jpg)

![Text lanes: before and after](assets/text-lanes-before-after.jpg)

## Pipeline
```mermaid
flowchart LR
  A[Brief + brand .ai/.pdf + refs] --> B[Research & look board]
  B --> C[VO transcription<br/>word times + BPM grid]
  C --> D[Director's plan<br/>rhythm map + shot list<br/>Flow budget]
  D -->|approved| E[Assets<br/>900 dpi art from vectors<br/>SVG glyphs -> extruded 3D]
  E --> F[Build<br/>HyperFrames text + dissolves<br/>Three.js engine render t]
  C --> G[Sound build<br/>music bar-splice + duck<br/>synth SFX cue sheet<br/>VO chain + vo_match<br/>-14 LUFS master]
  F --> H[QC gates<br/>check, 2 s sweep,<br/>4K 1:1 crops, text lanes]
  G --> H
  H --> I[1080p preview<br/>pop scan -> user OK]
  I --> J[4K render detached<br/>--workers 1]
  J --> K[Frame scan + re-mux master<br/>deliver]
  K --> L[Language version<br/>timemap warp, swap text,<br/>re-QC, render]
```

## Repository layout
```
SKILL.md                         the skill: standing rules, workflow, done-checklist
references/
  01-mistakes-and-fixes.md       every mistake, the user's words, the fix, the rule
  02-planning-and-director.md    intake, research, director's plan, Flow budget
  03-3d-engine-and-sharpness.md  renderer, materials, models, the sharpness checklist
  04-text-and-layout.md          lanes, scrims, pills, reveals, Bangla typography, end card
  05-sync-and-language-versions.md  word timing, music grid, eased EN->BN time warp
  06-sound-music-sfx-voice.md    voice chain, vo_match, music edit, SFX recipes, master
  07-transitions-keyframes-fx.md easing kit, K() keyframes, dissolves, the Thread, FX
  08-qc-and-render.md            QC gates, 4K crops, pop scan, detached render, re-mux
  09-tools-and-skills.md         stack, skills, MCPs, scripts, templates
scripts/                         warp.py, vo_stats.py, vo_match.py, sfx_kit.py,
                                 extract_ai_art.py, crop_sweep.py, pop_scan.py, render_detached.ps1
templates/                       engine_core.js, thread.js, composition_skeleton.html
assets/                          guideline images
```

## Install
Copy the folder to `~/.claude/skills/saas-explainer-video/` (Windows: `%USERPROFILE%\.claude\skills\saas-explainer-video\`). Claude loads it automatically for explainer and product-film requests, or when you name the skill.

Requirements: Node with `npx hyperframes@0.9.15`; Python 3.12 with numpy, scipy, soundfile, librosa, Pillow, pymupdf and faster-whisper; ffmpeg; a GPU for WebGL rendering.
