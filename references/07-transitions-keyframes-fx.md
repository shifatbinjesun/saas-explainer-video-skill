# Transitions, keyframes, easing and FX

## Easing kit (engine)
```js
const C=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), P=(t,a,b)=>C((t-a)/(b-a));
const EZ={out:x=>1-(1-x)**3, expo:x=>x>=1?1:1-2**(-10*x), io:x=>x<.5?4*x*x*x:1-(-2*x+2)**3/2,
  sio:x=>-(Math.cos(Math.PI*x)-1)/2, back:x=>{const c1=1.5,c3=c1+1;return 1+c3*(x-1)**3+c1*(x-1)**2}, q:...};
function K(t,keys){ /* [[time,value,ease]]: value may be an array (camera pos/target); ease applies to the segment arriving at the key */ }
const pop=(t,t0,d=.5)=>EZ.back(P(t,t0,t0+d));   // entrances of glyphs and chips
const ex =(t,t0,d=.45)=>EZ.expo(P(t,t0,t0+d));  // UI rows and panels
```
- Camera: `K(t,[[t0,[x,y,z]],[t1,[x,y,z],'io'],...])` for position and target separately. Slow push-in of 3–6% on holds, and an ease-in-out between framings. No linear moves except loops.
- Entrances use `expo.out` (0.3–0.5 s); exits use `power2.in` (0.2–0.3 s); pops use back-ease (0.5 s) only for small glyphs.
- Idle life: a gentle bob (`.06*sin(t*1.1+i*2)`) and a slow sway rotation, so frames are never dead.

## Transitions used (and why)
| Transition | How | Where |
|---|---|---|
| **Ice dissolve** (default cut cover) | a full-frame `#EEF3FB` div at z-index 6 (above text and plates). Fade in .14–.16 s, hold .1–.3 s, fade out .2 s, `sine.inOut` | every scene change: `[6.16,6.32,6.74,6.98]`, `[12.2,12.28,12.38,12.5]`, `[22.7,22.86,23.02,23.22]`, `[29.98,30.12,30.62,30.86]`, `[39.26,39.4,39.6,39.8]`, `[53.3,53.44,53.6,53.82]` (EN times) |
| Card-edge lens wipe | the card crosses the lens in camera space | hook → reveal |
| NFC ring iris | a ring of light expands from the NFC symbol, with a rounded `#iris` box-shadow mask | reveal → tap |
| Push through the screen | the camera dollies into the phone UI | tap → profile |
| Card flip wipe | the card flips and its back fills the frame | health → privileges |
| Thread morph | one shape morphs underline → pill → bar → rule and lands on words (`thread.js`, closed-form springs) | emphasis across the film |

Rules: no dark extreme close-ups (the lens wipe must stay light), no blank frames, and a full-white hold ≤ 0.4 s. Every transition gets a whoosh peaking on the cut. Check the transition frames one by one after rendering.

## "The Thread" (`templates/thread.js`)
A single HTML shape that never cuts. Keys are `[time, kind, targets, colour, textColour]` with kinds `under`, `pill`, `bar`, `rule` and `hide`. Each property follows a sum of closed-form spring responses (`sp(x,[ω,ζ])`; MORPH [19,.86], FAST [27,.9], SLOW [15,.95]), so it is computed from time alone and seek-safe. It measures its target words' boxes, so it fits Bangla or English text automatically.

## FX
- **Light sweep:** an additive shader plane on the card (a Gaussian band moving across UV), plus a `shimmer` SFX.
- **Glow:** additive `MeshBasicMaterial` at colour ×2.4 with `toneMapped:false` for rings, beams and pulses. Bloom stays low (≈.28, threshold 1.05), so glow never washes out text.
- **Beams and pulses (orbit):** cylinders stretched between the card and each glyph, with opacity pulses; travelling sprites ease along them, and the glyph swells (`+.25·gauss`) on arrival.
- **Per-word glyph swell:** the category glyph scales up on its spoken word, and the camera tracks that pedestal.
- **Near-camera fade:** glyphs scale to 0 between 4.0 and 2.4 units from the camera, so nothing fills the lens.
- **Film grain:** a light, static-seeded grain is fine. No vignette crush, no chromatic aberration.
- **Not used (rejected):** depth of field, whip blur, letter-by-letter Bangla reveals, glitch, stock wipes.
