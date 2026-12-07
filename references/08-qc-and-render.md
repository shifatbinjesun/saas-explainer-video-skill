# QC gates and rendering

## Gate 1: lint
`npx hyperframes@0.9.15 check` (lint, runtime, layout, motion, contrast). Fix all errors; review the warnings.

## Gate 2: full-film snapshot sweep
`npx hyperframes@0.9.15 snapshot --at 1,3,4.5,6,8,...` (every 2 s, plus each transition and each moment an object moves toward text). Read every contact sheet and check:
- text on elements, clipping, touching lines, alignment, empty or blank frames;
- objects clipped at the frame edge, colliding objects, things peeking in early;
- দাঁড়ি or commas in Bangla, full stops on kinetic words.

## Gate 3: 4K sharpness
```
npx hyperframes@0.9.15 snapshot --at <times> --zoom 0,0,1920,1080 --zoom-scale 2
python scripts/crop_sweep.py <snapshot_dir>
```
This gives 900×600 crops at 1:1 of 4K: auto-picked detail regions, plus crops centred on royal-blue icons and the crimson drop. Every card, QR code, icon edge, glass tile and panel text must look as sharp as the HTML text. If anything is soft, see reference 03 before rendering.

## Gate 4: preview
Render at 1080p (`render . --workers 1 -o preview.mp4`), run `scripts/pop_scan.py preview.mp4` (1-frame luminance spikes over 12/255 both ways, and frames below 60/255), and send it to the user. Wait for the OK.

## Final render (4K)
```powershell
# survives the end of the agent session (Start-Process children were killed with the parent)
$cmd='cmd /c "cd /d <project> && npx hyperframes@0.9.15 render . -q delivery --resolution 4k --workers 1 -o <out.mp4> > <log> 2>&1"'
(Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{CommandLine=$cmd}).ProcessId
```
- `--workers 1` is mandatory for WebGL at 4K.
- It runs at about 52–65 frames/min (2193 frames took 39 min). Give ETAs from a measured rate (sample the `"done":N` counter 45–90 s apart).
- Watch the **process ID** until it exits. Don't grep the log for "error": the lint line "0 error(s)" matches.
- Stop a render with `taskkill /PID <pid> /T /F`.

## After rendering
1. `ffprobe`: 3840×2160, the expected duration, and an audio stream.
2. `scripts/pop_scan.py final.mp4`: clean.
3. Re-mux `mix_master.wav` (reference 06) and measure loudness.
4. Deliver to `08_DELIVERY/final/<NAME>_4K.mp4` and send the file.

## Memory
Add any new rule the user teaches to your QC checklist (memory or project notes) immediately, with the date, the user's words, and how to apply it.
