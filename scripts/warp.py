"""Eased time warp between two versions of a film (e.g. EN -> BN).
timemap.json: {"anchors": [[en_t, bn_t], ...]}  (first [0,0], last [en_end, bn_end]).
Within each anchor segment: 1x speed for r=min(.3,L/3,M/3) at both ends, constant speed in the middle,
so motion never jumps speed at an anchor. Mirror this in JS as window.__B2E (bn->en) for the picture."""
import json, sys
def load(path): return json.load(open(path, encoding='utf8'))['anchors']
def _seg(M, e):
    for (a, A), (b, B) in zip(M, M[1:]):
        if e <= b: return a, A, b, B
    return M[-2][0], M[-2][1], M[-1][0], M[-1][1]
def e2b(M, e):
    a, A, b, B = _seg(M, e); L = b - a; Mm = B - A; r = min(.3, L / 3, Mm / 3); v = (L - 2 * r) / (Mm - 2 * r); x = e - a
    t = x if x < r else (r + (x - r) / v if x < L - r else Mm - (L - x))
    return round(A + t, 3)
if __name__ == '__main__':
    M = load(sys.argv[1]); print([e2b(M, float(x)) for x in sys.argv[2:]])
