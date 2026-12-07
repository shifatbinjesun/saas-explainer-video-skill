# Planning: brief, research and the director's plan

## 1. Intake (first message of a project)
- Read the whole directive, plus every brand file: `.ai` card artwork, the logo `.ai`, the company profile PDF, and the reference videos.
- Extract the facts into `01_RESEARCH/` (products, plans, claims, phone numbers, services). Never invent numbers or claims; mark anything illustrative.
- Use this project layout:
```
01_RESEARCH  02_REFERENCE  03_SCRIPT  04_STORYBOARD  05_PRODUCTION/film (EN) + film_bn (BN)
06_AUDIO (build_sound.py, bn/)  07_QA  08_DELIVERY/preview + final  work/ (scripts, art)
```
- State the cost estimate (as a percentage of the weekly limit) and the plan in a few lines, then start.

## 2. Research and look
- Find references for premium 3D SaaS explainers (Apple-style product films, Stripe/Revolut card films). Note the camera language, palette and type.
- Choose the look per project: never a default theme or a grid or geometric background.
- All Sheba look: ice white `#EEF3FB` → periwinkle → royal `#1F49D8` / electric `#2F8BFF` / navy `#0A1430`, on a seamless cyclorama (floor curving into the wall). Two **full-blue acts** for variation (reveal and orbit). Soft key light with a blue rim.
- Type: Geist / Geist Mono for Latin, Noto Sans Bengali (Bold/ExtraBold) for Bangla.

## 3. Voice first, then the plan
1. Transcribe the VO in chunks (`faster-whisper`, about 20 s chunks) to get word times. Save them to `work/words.txt` as `start word@t | word@t ...`.
2. Find the music BPM and bar grid (107.7 BPM → bar 2.229 s; bars at 1.35, 3.58, 5.81, **8.04 drop**...).
3. Write `04_STORYBOARD/DIRECTOR_PLAN_*.md`:
   - **Source legend:** E = engine (Three.js/HTML), FS = Flow still used as a plate, FV = Flow video (4–6 s only).
   - **Rhythm map:** acts with tempo (slow, build, drop, fast), average shot length and feel.
   - **Shot list:** in–out, duration, VO words, source, picture and motion, transition out, on-screen text (EN and BN, position and size).
   - **Flow budget:** credits per item and the total, with x1 per video.
4. Also write `SHOT_LIST.csv` (shot, scene, start, end, vo_anchor, camera, hero, transition_out, sfx). The SFX cue sheet is built from this.
5. Get the user's approval of the plan before generating anything.

Example rhythm map (65 s EN):

| Act | Time | Tempo | Feel |
|---|---|---|---|
| Hook | 0–6.5 | slow → tense | three glass tiles; the thread snaps on "disconnected" |
| Reveal | 6.5–12.4 | build → drop | full blue; card rises; light sweep; three cards fan out on the drop |
| Tap & profile | 12.4–23 | medium | phone tap, profile builds row by row, edit "Executive → Manager" |
| Health | 23–30.3 | medium | 24/7 panel, call card, Rx sheet, shield |
| Privileges | 30.3–39.6 | fast | one pedestal glyph per category word |
| Beyond | 39.6–49.5 | fast | one glass service panel per beat |
| Ecosystem | 49.5–53.8 | slow, grand | card in the centre of an orbit of glyphs, beams |
| Logo | 53.8–65 | still | official lockup, three cards, end line |

## 4. Google Flow (only when the engine can't do it)
- Generate stills first (free), show them, and get approval. Only then make videos, x1, 4–6 s.
- Use the original character names to pass third-party blocks. Never put card text in a Flow video (it warps).
- A Flow still used as a plate must never be enlarged beyond its native resolution in the final. If it's soft at 4K, **rebuild it in the engine** (that's what the Bangla version did, and the user preferred it).

## 5. Ask only real decisions
Ask the user only for things they must decide: plan approval, still approval, the render go-ahead. Everything else is the director's call: state it and continue.
