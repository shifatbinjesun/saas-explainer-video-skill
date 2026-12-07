"""Synthesised SFX kit (no third-party audio) + placement + voice-keyed music ducking.
All sounds are numpy arrays at SR. put(buf, sig, t, pan, gain) places a cue at film time t (pass MAP=warp for other languages)."""
import numpy as np, scipy.signal as sg, subprocess
SR = 48000; rng = np.random.default_rng(11)
MAP = lambda t: t   # replace with lambda t: warp.e2b(M, t) for a language version
T = lambda n: np.arange(n) / SR
def ff(*a): subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], check=True)
def load(p):
    sr, x = wf.read(p); x = x.astype(np.float32) / (32768 if x.dtype == np.int16 else 1)
    return (x.T if x.ndim == 2 else np.stack([x, x]))
T = lambda n: np.arange(n) / SR
def lp(x, f, o=2): b, a = sg.butter(o, f / (SR / 2), 'low'); return sg.lfilter(b, a, x)
def hp(x, f, o=2): b, a = sg.butter(o, f / (SR / 2), 'high'); return sg.lfilter(b, a, x)
def bp(x, f1, f2, o=2): b, a = sg.butter(o, [f1 / (SR / 2), f2 / (SR / 2)], 'band'); return sg.lfilter(b, a, x)
def put(buf, sig, t, pan=0.0, g=1.0):
    i = int(MAP(t) * SR); L = sig.shape[-1]; j = min(buf.shape[1], i + L)
    if j <= i or i < 0: return
    l = np.cos((pan + 1) * np.pi / 4) * 1.414; r = np.sin((pan + 1) * np.pi / 4) * 1.414
    buf[0, i:j] += sig[:j - i] * g * l; buf[1, i:j] += sig[:j - i] * g * r
def sweep_noise(n, f0, f1, prog):
    x = rng.standard_normal(n); bands = np.geomspace(f0, f1, 7); out = np.zeros(n); pos = prog * (len(bands) - 1)
    for i, fc in enumerate(bands): out += bp(x, max(40, fc * .6), min(20000, fc * 1.6)) * np.clip(1 - np.abs(pos - i), 0, 1)
    return out
def whoosh(dur=.5, peak=.65, f0=200, f1=5000, amp=.2):
    n = int(dur * SR); t = T(n) / dur; e = np.where(t < peak, (t / peak) ** 2.4, np.exp(-(t - peak) * 10))
    return sweep_noise(n, f0, f1, np.clip(t / peak, 0, 1) ** .8) * e * amp * 2.2
def boom(amp=.4, f=44, dec=2.2):
    n = int(1.8 * SR); t = T(n); fr = f + 70 * np.exp(-t * 18)
    return (np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * dec) + lp(rng.standard_normal(n), 800) * np.exp(-t * 16) * .4) * amp
def chime(notes=(88, 95, 100), amp=.06, dec=3.0):
    n = int(2.4 * SR); t = T(n); x = np.zeros(n)
    for i, m in enumerate(notes):
        f = 440 * 2 ** ((m - 69) / 12); x += (np.sin(2 * np.pi * f * t) + .25 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 7)) * np.exp(-t * dec) * np.minimum(1, t / .002) / (1 + i * .35)
    return x * amp
def glass(amp=.07, f=2600):
    n = int(.9 * SR); t = T(n); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (6 + 5 * k)) / k for k in (1, 2.41, 3.93)) * amp
def pop(amp=.12, f=480):
    n = int(.16 * SR); t = T(n); fr = f * (1 + 1.3 * np.exp(-t * 60)); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 30) * amp
def thud(amp=.2):
    n = int(.35 * SR); t = T(n); fr = 58 + 120 * np.exp(-t * 40); return (np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 15) + lp(rng.standard_normal(n), 2400) * np.exp(-t * 70) * .3) * amp
def tick(f=2600, amp=.045):
    n = int(.04 * SR); t = T(n); return (np.sin(2 * np.pi * f * t) + .4 * hp(rng.standard_normal(n), 5000)) * np.exp(-t * 140) * amp
def key(amp=.03):
    n = int(.05 * SR); t = T(n); return bp(rng.standard_normal(n), 1800, 6000) * np.exp(-t * 160) * amp
def riser(dur, amp=.12):
    n = int(dur * SR); t = T(n) / dur; tone = np.sin(2 * np.pi * np.cumsum(180 * 4 ** t) / SR) * .3
    return (sweep_noise(n, 300, 8000, t) * 1.5 + tone) * t ** 2.4 * amp
def snap(amp=.09):
    n = int(.5 * SR); t = T(n); fr = 1800 * np.exp(-t * 7); return (np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 12) + hp(rng.standard_normal(n), 3000) * np.exp(-t * 90) * .6) * amp
def shimmer(dur=1.2, amp=.05):
    n = int(dur * SR); t = T(n); x = hp(rng.standard_normal(n), 6000) * (np.sin(np.pi * t / dur) ** 2)
    return x * amp
def ring2(amp=.05):  # soft phone ring (two tones)
    n = int(.42 * SR); t = T(n); return (np.sin(2 * np.pi * 880 * t) + np.sin(2 * np.pi * 1320 * t)) * .5 * np.minimum(1, t / .01) * np.exp(-t * 6) * amp


def duck_curve(VO, N, depth=.55):
    """Side-chain from the voice envelope: attack 50 ms, release 380 ms, up to ~-7 dB."""
    env = np.sqrt(np.maximum(lp(VO.mean(0) ** 2, 12), 0))
    att, rel = np.exp(-1 / (.05 * SR)), np.exp(-1 / (.38 * SR)); s = np.zeros(N); v = 0.0
    for i in range(0, N, 48):
        e = env[i]; v = att * v + (1 - att) * e if e > v else rel * v + (1 - rel) * e; s[i:i + 48] = v
    return 1 - depth * np.clip(s / (np.percentile(s[s > 0], 90) + 1e-9), 0, 1)
