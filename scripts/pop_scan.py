"""Scan an MP4 for 1-frame pops (luma spikes > 12/255 vs both neighbours) and dark frames (< 60/255).
Usage: python pop_scan.py film.mp4 [fps=30]"""
import subprocess, sys
fps = float(sys.argv[2]) if len(sys.argv) > 2 else 30
out = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-vf', 'scale=320:-1,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-', '-f', 'null', '-'], capture_output=True, text=True).stdout
ys = [float(l.split('=')[1]) for l in out.splitlines() if 'YAVG' in l]; bad = 0
print('frames', len(ys), 'min luma', round(min(ys), 1))
for i in range(1, len(ys) - 1):
    d1, d2 = ys[i] - ys[i - 1], ys[i] - ys[i + 1]
    if (abs(d1) > 12 and abs(d2) > 12 and d1 * d2 > 0) or ys[i] < 60: bad += 1; print('CHECK frame', i, f'{i / fps:.2f}s', round(ys[i - 1]), round(ys[i]), round(ys[i + 1]))
print('clean' if not bad else f'{bad} frames to check')
