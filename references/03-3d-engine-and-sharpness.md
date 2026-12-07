# The 3D engine and sharpness at 4K

The film runs on a Three.js canvas (`<canvas id="gl">`) inside a HyperFrames composition. The engine is **deterministic**: every object's state is computed from `t` alone in `render(t)`. HyperFrames dispatches `hf-seek` with the time, and the engine renders that exact frame. See `templates/engine_core.js`.

## Renderer and post
```js
const R=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
R.setPixelRatio(DPR); R.toneMapping=THREE.ACESFilmicToneMapping; R.outputColorSpace=THREE.SRGBColorSpace;
R.shadowMap.enabled=true; R.shadowMap.type=THREE.VSMShadowMap;           // soft shadows, radius 10, 16 samples
scene.environment=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(R),.04).texture;
// composer: MSAA render target (4 samples at DPR 2, 8 at DPR 1), half-float
const composer=new EffectComposer(R,new THREE.WebGLRenderTarget(W*DPR,H*DPR,{samples:DPR>1?4:8,type:THREE.HalfFloatType}));
composer.addPass(new RenderPass(scene,cam));
const bokeh=new BokehPass(scene,cam,{focus:8,aperture:.0016,maxblur:.004}); composer.addPass(bokeh); bokeh.enabled=false; // DOF OFF
const bloom=new UnrealBloomPass(new THREE.Vector2(W,H),.28,.5,1.05); composer.addPass(bloom);  // low, high threshold
// a whip-blur ShaderPass may exist, but stays disabled (whip.enabled=false)
composer.addPass(new OutputPass());
```
Lights: a hemisphere (white / `#b8c6e0`, .75), a key directional (2.2, shadows 2048), a blue rim directional (`#6fa8ff`, 2.0), and a spotlight beam for reveals. A seamless cyclorama (floor, curve, wall) with fog takes the background colour (day `#E4EDFB`, night `#050C22`).

## Sharpness checklist (the user's top priority)
1. **No depth of field.** `bokeh.enabled=false`. If DOF is ever wanted for a non-hero background, keep the aperture ≤ .0002 and never on a frame with text or a card.
2. **No motion blur or whip pass.** Use a soft ice dissolve to hide fast moves instead.
3. **MSAA:** 4 samples at DPR 2 (4K), 8 at DPR 1. `antialias:true` on the renderer.
4. **Textures:** `anisotropy = renderer.capabilities.getMaxAnisotropy()`, `LinearMipmapLinearFilter`, sRGB colour space.
5. **Canvas UI textures (panels, phone screen): 2× supersampled**, painted in logical coordinates:
```js
function canvasTex(w,h){const SS=2;const c=document.createElement('canvas');c.width=w*SS;c.height=h*SS;
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=MAXANI;t.generateMipmaps=true;
  t.minFilter=THREE.LinearMipmapLinearFilter;const x=c.getContext('2d');x.scale(SS,SS);return {c,x,t};}
```
   Painters must use the logical w and h (never `c.width`), so the scale is invisible to them.
6. **Brand art from vectors at ≥ 900 dpi** (`scripts/extract_ai_art.py`): the card faces came out at ≈3100×1940 px, larger than the card ever appears on a 4K frame. Photos embedded in the .ai keep their own resolution: say so to the user rather than upscaling them.
7. **Glass:** transmission materials blur whatever is behind them by their roughness. Glass that holds an icon uses roughness ≤ .03, clearcoatRoughness .02 and thickness .25. Frosted glass (roughness .24) only where nothing has to be read through it.
8. **Bloom:** strength ≈ .28 and threshold 1.05. At .45 and threshold 1.0, the white card text got a halo that reads as blur.
9. **Verify:** `hyperframes snapshot --at ... --zoom 0,0,1920,1080 --zoom-scale 2` gives true 3840×2160 frames. Run `scripts/crop_sweep.py` (auto-picked detail crops plus colour-targeted crops of icons) and look at every crop at 1:1.
10. **4K render:** `--workers 1` (parallel workers ran out of GPU memory and dropped the 3D).

## Models and elements (all built in code)
- **Icons → real 3D:** Phosphor "fill" SVGs extruded with `SVGLoader` + `ExtrudeGeometry({depth:34,bevelEnabled:true,bevelThickness:7,bevelSize:4.5,bevelSegments:4,curveSegments:14})`, centred, scaled `size/256` with the y-axis flipped. SVGs must be **closed shapes**: an open-path fork-knife rendered as black boxes. Test each new glyph.
- **The card:** a rounded-rect `ExtrudeGeometry` body (depth .036, bevel .004) in black clearcoat, with front and back `ShapeGeometry` planes (UVs remapped to the card) carrying the exact art (`roughness .55, clearcoat .75, alphaTest .5`), plus an additive light-sweep shader plane. Aspect ratio from the art (2063×1293).
- **Phone:** a rounded box in titanium plus a black-glass screen with the canvas UI (1080×2300 logical) painted per frame: status bar, monogram ring, name, role, buttons, contact rows, social chips, toast.
- **Panels:** `RoundedBoxGeometry` porcelain backs with a canvas-UI plane in front (health 2080×1240, Rx 720×960, terminal, service panels). Glyph badges sit just above the panel's top-left corner and never overlap its text.
- **Pedestals:** cylinders (r .62/.7, 64 segments) in a 7-item arc, a glow ring, a glyph on top. The camera tracks the active one.
- **Orbit:** the card at the centre with glyphs on rings; beams via `beamBetween()` (stretched cylinders) and travelling pulse sprites.
- **Materials palette:** porcelain, royal and electric clearcoat plastics, crimson (blood drop), glass, titanium, black glass (phone screen), pedestal, graphite, cardEdge. Glow uses additive `MeshBasicMaterial` with `toneMapped:false`.
- **Shadows:** a soft blob plane under each hero, plus VSM shadows from the key light.

## Canvas text painter (Bangla-aware)
```js
function T(c,s,x,y,size,weight,color,o={}){const bn=/[ঀ-৿]/.test(s);
  if(bn){o=Object.assign({},o,{ls:0});size=Math.round(size*(o.mono?1.12:1));if(o.mono)weight=600;}
  c.font=bn?`${weight} ${size}px KohinoorBN, Geist`:`${weight} ${size}px ${o.mono?'GeistMono':'Geist'}`; ...}
```
The family "KohinoorBN" is redefined in CSS to Noto Sans Bengali Bold (100–700) and ExtraBold (701–900). `build()` awaits `document.fonts.load()` for it before painting.

## Groups and visibility
Scenes are groups `G[0..8]` with time windows (`setVis`). Objects outside their beat are `visible=false`, so nothing peeks into a frame early.
