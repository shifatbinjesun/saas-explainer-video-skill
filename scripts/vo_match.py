"""One voice, one tone, one level. vo_match(x, SR) -> processed (channels, samples) float array.
1) STFT tone-match: each ~1 s voiced window's 24-band spectral shape is matched to the read's median (+-8 dB).
2) Level ride on voiced speech (0.6 s RMS, +-6 dB, pauses hold), smoothed; overall RMS restored.
CLI: python vo_match.py in.wav out.wav"""
import numpy as np, scipy.signal as sg
def vo_match(x, SR):
    hop = 1024; m = x.mean(0)
    f, _, Z = sg.stft(m, SR, nperseg=4096, noverlap=4096 - hop); P = np.abs(Z) ** 2
    edges = np.geomspace(90, 14000, 25); nb = len(edges) - 1; bi = np.digitize(f, edges) - 1
    E = np.stack([P[bi == k].sum(0) for k in range(nb)]) + 1e-12
    tot = E.sum(0); voiced = (tot > np.percentile(tot, 45)).astype(float)
    ker = np.hanning(int(1.0 / (hop / SR)) | 1)
    Es = np.stack([np.convolve(E[k] * voiced, ker, 'same') for k in range(nb)]) / (np.convolve(voiced, ker, 'same') + 1e-9)[None]
    shape = Es / Es.sum(0, keepdims=True)
    target = np.median((E / E.sum(0, keepdims=True))[:, voiced > 0], axis=1)[:, None]
    gdb = np.nan_to_num(np.clip(10 * np.log10(target / (shape + 1e-15)), -8, 8))
    lc = np.log(np.sqrt(edges[:-1] * edges[1:])); lf = np.log(np.maximum(f, 1))
    G = np.stack([np.interp(lf, lc, gdb[:, j]) for j in range(gdb.shape[1])], 1); G[f < 80] = 0; G = 10 ** (G / 20)
    y = np.stack([sg.istft(sg.stft(c, SR, nperseg=4096, noverlap=4096 - hop)[2] * G, SR, nperseg=4096, noverlap=4096 - hop)[1][:x.shape[1]] for c in x])
    box = lambda v, n: np.convolve(v, np.ones(n) / n, 'same')
    e2 = np.sqrt(np.maximum(box(y.mean(0) ** 2, int(.6 * SR)), 1e-12)); vm = e2 > np.percentile(e2, 45)
    tgt = np.median(e2[vm]); idx = np.where(vm)[0]
    g = np.interp(np.arange(len(e2)), idx, np.clip(tgt / e2[idx], .5, 2.0)); g = box(box(g, int(.25 * SR)), int(.25 * SR))
    y = y * g[None]
    return y * (np.sqrt(np.mean(x ** 2)) / np.sqrt(np.mean(y ** 2)))
if __name__ == '__main__':
    import sys, soundfile as sf
    a, sr = sf.read(sys.argv[1], always_2d=True); out = vo_match(a.T, sr); sf.write(sys.argv[2], out.T, sr)
