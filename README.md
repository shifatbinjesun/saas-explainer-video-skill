# SaaS Explainer Video Skill for Claude Code: Build 3D Product Explainer Videos in Code (4K)

**An open-source Claude Code skill that turns a product brief into a premium 3D SaaS explainer video.** It uses HyperFrames for layout and typography, Three.js for every 3D element, and Python for the music edit, synthesised sound effects and voice mastering. It renders crisp 4K. There are no stock templates, no After Effects, and no blurry AI upscales.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Claude Code Skill](https://img.shields.io/badge/Claude%20Code-Skill-d97757)](https://docs.anthropic.com/en/docs/claude-code)
[![HyperFrames](https://img.shields.io/badge/HyperFrames-0.9.15-111)](https://hyperframes.heygen.com)
[![Three.js](https://img.shields.io/badge/Three.js-3D-black?logo=three.js)](https://threejs.org)
[![Output](https://img.shields.io/badge/Output-3840%C3%972160-success)](#example-film)

![3D SaaS explainer video made with the saas-explainer-video Claude skill: end card with NFC cards](assets/hero.jpg)

## Install in one line

**macOS / Linux**
```bash
curl -fsSL https://raw.githubusercontent.com/shifatbinjesun/saas-explainer-video-skill/main/install.sh | bash
```

**Windows (PowerShell)**
```powershell
irm https://raw.githubusercontent.com/shifatbinjesun/saas-explainer-video-skill/main/install.ps1 | iex
```

Restart Claude Code, then ask:

> Make a 3D SaaS explainer video for my product. Here is the script and the logo.

Run the same command again to update. An existing non-git copy is backed up first, never deleted.

<details>
<summary>Manual install (git clone)</summary>

```bash
# macOS / Linux
git clone https://github.com/shifatbinjesun/saas-explainer-video-skill.git ~/.claude/skills/saas-explainer-video
```
```powershell
# Windows
git clone https://github.com/shifatbinjesun/saas-explainer-video-skill.git "$HOME\.claude\skills\saas-explainer-video"
```
To install into one project only, clone into `<your-project>/.claude/skills/saas-explainer-video` instead. To use another skills folder, set `CLAUDE_SKILLS_DIR` before running an installer.
</details>

## Contents
- [What this skill does](#what-this-skill-does)
- [Example film](#example-film)
- [Requirements](#requirements)
- [Quick start](#quick-start)
- [How it works](#how-it-works)
- [The quality rules](#the-quality-rules)
- [Repository structure](#repository-structure)
- [Scripts](#scripts)
- [Localised versions](#localised-versions)
- [FAQ](#faq)
- [Contributing](#contributing)
- [License](#license)

## What this skill does
Claude Code loads this skill when you ask for a SaaS explainer, product demo film, launch video or 3D app explainer. It then works like a director with a fixed playbook:

1. **Plans first.** It times the voiceover word by word, finds the music's bar grid and writes a shot list (duration, motion, transition, on-screen text) before anything is built.
2. **Uses your real brand.** Cards, logos and UI come from your vector files at 900 dpi, with no invented logos.
3. **Builds every 3D element in code.** A deterministic Three.js engine (`render(t)`) means the same time always gives the same frame. It renders cards, extruded icons, glass panels, devices and orbit scenes.
4. **Keeps text readable.** Text sits in clear lanes and never on top of an object.
5. **Designs the sound.** It edits the music on bars, synthesises the SFX in code (no third-party audio), matches the voice tone and level, and masters at −14 LUFS.
6. **Checks before rendering.** It runs lint, a full snapshot sweep, 1:1 crops of the 4K frame for sharpness, and a 1-frame pop scan, then renders the final film in 4K.

## Example film
"ONE CARD. A CONNECTED WORLD.": a 65-second, 3840×2160 explainer for an NFC smart card, made end to end with this skill.

![Preview of a 3D SaaS explainer video built in code with HyperFrames and Three.js](assets/preview.gif)

![Twelve frames from the 3D product explainer: icons, NFC cards, phone profile, telemedicine panel, privileges, services and end card](assets/film-frames.jpg)

**Why it looks sharp at 4K:** the skill turns off depth of field and motion blur, uses clear glass, builds UI textures at 2× and keeps bloom low. Below is a 1:1 crop of a 4K frame before and after the sharpness checklist:

![Before and after: 4K 3D card render with depth of field versus the crisp sharpness checklist](assets/sharpness-before-after.jpg)

## Requirements
| Tool | Version | Used for |
|---|---|---|
| [Claude Code](https://docs.anthropic.com/en/docs/claude-code) | latest | runs the skill |
| [Node.js](https://nodejs.org) | 18+ | `npx hyperframes@0.9.15` (preview, snapshot, render) |
| [ffmpeg](https://ffmpeg.org) | 6+ | voice chain, loudness, re-mux, frame scans |
| [Python](https://www.python.org) | 3.10+ | sound build and QC scripts |
| GPU | any WebGL 2 GPU | 3D rendering (4K uses `--workers 1`) |

Python packages (optional, for the sound and QC scripts):
```bash
python -m pip install -r ~/.claude/skills/saas-explainer-video/scripts/requirements.txt
```

## Quick start
1. Make a project folder with your **script or voiceover**, your **logo and brand files** (`.ai`, `.pdf` or `.svg`), and any **music**.
2. Open Claude Code in that folder and say:
   > Use the saas-explainer-video skill. Make a 60-second 3D explainer for <product>. The voiceover is `vo.wav` and the brand file is `brand.ai`.
3. Claude shows you a director's plan (a shot list timed to your voice). Approve or edit it.
4. Claude builds the film, checks it and sends a 1080p preview.
5. After your OK, it renders the 4K master, re-muxes the mastered audio and delivers `FINAL_4K.mp4`.

## How it works
```mermaid
flowchart LR
  A[Brief, brand files, references] --> B[Research and look]
  B --> C[Voice timing<br/>word times + bar grid]
  C --> D[Director's plan<br/>rhythm map + shot list]
  D -->|approved| E[Assets<br/>900 dpi brand art<br/>SVG icons to 3D]
  E --> F[Build<br/>HyperFrames text<br/>Three.js engine render t]
  C --> G[Sound<br/>bar-spliced music, synth SFX<br/>voice match, -14 LUFS]
  F --> H[QC<br/>lint, snapshot sweep,<br/>4K 1:1 crops, text lanes]
  G --> H
  H --> I[1080p preview<br/>pop scan, your OK]
  I --> J[4K render]
  J --> K[Re-mux master audio<br/>deliver]
```

## The quality rules
These rules are in [`SKILL.md`](SKILL.md) and Claude applies them on every project:

- **Nothing blurry.** No depth of field, motion blur or upscaled AI plates. Brand art comes from vectors at 900 dpi, canvas UI is drawn at 2×, and the renderer uses MSAA 4 at DPR 2.
- **Text never on elements.** Text goes on plain lanes, scrims or one-line pills, and exits before an object moves into its lane.
- **Word-synced motion.** Every change lands on a spoken word or half-bar, within ±2 frames.
- **Smooth transitions.** Soft ice dissolves cover every cut, with no 1-frame flashes and no dark close-ups.
- **Clean sound.** One voice tone and level, original synthesised SFX that never cover a word, and a −14 LUFS / −1.2 dBTP master.
- **Real brand.** Exact artwork and the official logo lockup, with no invented logos.

Every mistake made on the example production, and its fix, is in [`references/01-mistakes-and-fixes.md`](references/01-mistakes-and-fixes.md).

## Repository structure
```
SKILL.md                              the skill: standing rules, workflow, done-checklist
install.sh / install.ps1              one-line installers (macOS/Linux, Windows)
references/
  01-mistakes-and-fixes.md            every mistake, the feedback and the rule it became
  02-planning-and-director.md         intake, research, director's plan, generation budget
  03-3d-engine-and-sharpness.md       renderer, materials, models, the 4K sharpness checklist
  04-text-and-layout.md               text lanes, scrims, pills, reveals, typography, end card
  05-sync-and-language-versions.md    word timing, music grid, eased time warp for languages
  06-sound-music-sfx-voice.md         voice chain, vo_match, music edit, SFX recipes, master
  07-transitions-keyframes-fx.md      easing kit, keyframes, dissolves, "The Thread", FX
  08-qc-and-render.md                 QC gates, 4K crops, pop scan, detached render, re-mux
  09-tools-and-skills.md              stack, companion skills, scripts, templates
scripts/                              Python and PowerShell helpers (see below)
templates/                            engine_core.js, thread.js, composition_skeleton.html
assets/                               guide images
```

## Scripts
| Script | What it does |
|---|---|
| `scripts/extract_ai_art.py` | renders `.ai`/PDF artwork at 900 dpi and crops each card or logo automatically |
| `scripts/vo_match.py` | matches the voice's tone and levels it across the whole read |
| `scripts/vo_stats.py` | per-phrase voice level and brightness, with the spread |
| `scripts/sfx_kit.py` | synthesised SFX library (whoosh, boom, chime, glass, pop, tick, riser...) with panning and ducking |
| `scripts/warp.py` | eased time warp from one language's timeline to another |
| `scripts/crop_sweep.py` | 1:1 4K crop sheets for the sharpness check |
| `scripts/pop_scan.py` | finds 1-frame flashes and dark frames in an MP4 |
| `scripts/render_detached.ps1` | starts a 4K render that keeps running after the session ends (Windows) |

## Localised versions
The skill makes language versions from one timeline. It times the new voiceover, builds an eased time map, warps the picture and SFX to it, swaps the text and checks again. Script-specific typography rules (for example, Bangla: a bold Noto Sans Bengali, line-height ≥ 1.45, whole-word reveals, no danda or commas on screen) are in [`references/04-text-and-layout.md`](references/04-text-and-layout.md) and [`references/05-sync-and-language-versions.md`](references/05-sync-and-language-versions.md).

## FAQ
**What is a Claude Code skill?**
A folder with a `SKILL.md` file and supporting files. Claude Code reads it when a request matches and follows its instructions, scripts and templates. [Learn more](https://docs.anthropic.com/en/docs/claude-code).

**Do I need After Effects, Blender or a video template?**
No. The whole film is HTML, JavaScript (Three.js) and Python, rendered to MP4 by HyperFrames.

**Can it make vertical videos for Reels, Shorts or TikTok?**
Yes. Ask for 9:16 and Claude adapts the text lanes and camera framing. The rules on sharpness, text and sound stay the same.

**How long does a 4K render take?**
About 30–40 minutes for a 65-second film on a single consumer GPU (about 55–65 frames a minute). A 1080p preview is much faster.

**Can I use my own voiceover and music?**
Yes. That's the intended workflow: the film is cut to your voice and to your music's bar grid.

**Is it free?**
The skill is MIT-licensed. You need your own Claude Code plan; HyperFrames, Three.js, ffmpeg and Python are free.

## Contributing
Issues and pull requests are welcome: new SFX recipes, engine templates, QC scripts and fixes. Keep the quality rules intact, and include a before/after frame with any visual change.

## License
[MIT](LICENSE). The example film frames show a real client's brand and are included for demonstration only.

---
**Keywords:** SaaS explainer video, 3D explainer video, product explainer, app demo video, launch video, Claude Code skill, Claude skills, AI video production, HyperFrames, Three.js video, motion graphics in code, 4K explainer, NFC card animation, programmatic video.
