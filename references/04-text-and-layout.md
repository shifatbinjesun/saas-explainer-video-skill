# On-screen text and layout

## The rule
Text always sits on a **plain background** (cyclorama, ice white, full blue) or on a **theme-colour surface** (an ice scrim or a royal pill). It **never** sits on an object, icon, thread, panel or plate subject. When a lane isn't clear, move the camera or the crop, not the text. When an object will move into the text, the text exits first.

## Lanes (1920×1080 logical)
| Lane | Where | Use |
|---|---|---|
| L (left column) | x 150, headlines at y 330–560 | Hero words while the 3D sits centre-right |
| C (centre) | full width, centred | Hook lines, question lines |
| B (bottom) | y ≈ 840–1000, centred | Hook sentence, footnotes (mono 26–28 px) |
| Top chip lane | x 150, y 160 | Category chips (96 px) above pedestal glyphs |

Keep text 5% or more inside the frame, and at least 24 px between text boxes. Reserve space for the longest string: layouts never reflow.

## Surfaces
- **Ice scrim** behind text over any busy plate: `linear-gradient(90deg, rgba(238,244,252,.95) 0, rgba(238,244,252,.88) 30%, rgba(238,244,252,0) 46%)`, and crop the plate so its subject sits right of 50%.
- **Pill** (`thread.js` "pill"): a royal or electric rounded box under the stressed word, with white text. It wraps **one line only**. For a two-line phrase, the first line is plain navy and the pill takes the second.
- **Underline / rule** from the same Thread shape for emphasis on a single word.

## Reveals
- Per word (`<span class="w" data-t="WORD_TIME">`), with `expo.out` 0.42 s from `opacity 0, y +min(40, fs*.33), blur 6px`, starting 0.06 s before the word. Text is fully solid within about 0.1–0.2 s; no long grey blur-ins.
- Exit with `data-out="t"`: `opacity 0, y −12, blur 4px` over 0.24 s (`power2.in`), finishing before any object enters the lane or a dissolve starts.
- Bangla: whole-word spans only (conjuncts must never split). The `.ch` per-character effect is for Latin only.

## Typography
- Latin: Geist 600 (headlines letter-spacing −.025 to −.04 em), Geist Mono for kickers (uppercase, tracking .14–.16 em).
- Bangla: Noto Sans Bengali **ExtraBold** for headlines (`.bn{font-weight:800}`) and **Bold** for UI and small text. Line-height ≥ 1.45, letter-spacing 0, no `text-transform`, no text-stroke.
- Kinetic words have no full stops ("Tap Connect Share"). Teasers use "..." ("আর এটাই শেষ নয়..."). Bangla on-screen text has **no দাঁড়ি (।) and no commas**. Separate phrases with an inline gap `<span style="display:inline-block;width:.85em"></span>` or a line break.
- Kicker line above the headline (mono, 28 px, 75% opacity), headline at 84–96 px, sub line at 34 px (opacity .78) with ≥ 24 px clearance.

## Logo and end card
- The official lockup only: the mark (`as_mark.png`) centred over the wordmark (`as_wordmark.png`) on one axis, extracted from the logo `.ai`.
- End card: the lockup on the left, the three 3D cards fanned on the right inside a soft ring, the tagline ("One card." navy / "A connected world." electric with an underline), the end line, and the web address and phone in mono. It holds until the very last frame and stays alive (slow drift, light sweep, ring).

## QC for text
At every 2 s, and at every frame where an object moves:
1. Does any glyph, card, panel or thread touch the text's bounding box (with 24 px padding)?
2. Is the line clipped by the frame or a mask? Bangla matras need line-height ≥ 1.45.
3. Is every block aligned to one edge or axis, and is the vertical rhythm even?
4. Are there any দাঁড়ি or commas in Bangla, or full stops on kinetic words?
