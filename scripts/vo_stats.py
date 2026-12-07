"""Per-phrase voice level (RMS dB) and brightness (spectral centroid). Usage: python vo_stats.py vo.wav words.txt
words.txt: one phrase per line starting with its start time ("12.3 word@12.3 | ...")."""
import numpy as np, librosa, sys
y, sr = librosa.load(sys.argv[1], sr=24000, mono=True)
st = [float(l.split()[0]) for l in open(sys.argv[2], encoding='utf8') if l.strip()] + [len(y) / sr]
R, C = [], []
for a, b in zip(st, st[1:]):
    s = y[int(a * sr):int(b * sr)]
    if len(s) < sr * .5: continue
    r = librosa.feature.rms(y=s)[0]; m = r > np.percentile(r, 40)
    if m.sum() < 5: continue
    R.append(20 * np.log10(r[m].mean())); C.append(librosa.feature.spectral_centroid(y=s, sr=sr)[0][m].mean())
    print(f'{a:6.2f}  rms {R[-1]:6.1f} dB  centroid {C[-1]:5.0f} Hz')
print('RMS spread %.1f dB (sd %.2f)   centroid sd %.0f Hz' % (max(R) - min(R), np.std(R), np.std(C)))
