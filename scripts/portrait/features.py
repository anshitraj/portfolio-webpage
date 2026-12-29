"""Draws the brows and the skin around the eyes onto the painted head.   features.py <work folder>
   What never moves goes into the picture. The eyes and the specs stay as shapes in Portrait.tsx; the lines printed here are its EYES."""
import base64, re, sys
import numpy as np
OUT = sys.argv[1]; r = np.random.default_rng(5)
f = lambda v: f'{v:.0f}'
def poly(pts, close=True):
    """Smooth closed curve through points (Catmull-Rom)."""
    P = np.array(pts, float); n = len(P); d = f'M{f(P[0][0])} {f(P[0][1])}'
    for i in range(n if close else n - 1):
        p0, p1, p2, p3 = (P[(i + k) % n] if close else P[min(max(i + k, 0), n - 1)] for k in (-1, 0, 1, 2)); a = p1 + (p2 - p0) / 6; b = p2 - (p3 - p1) / 6
        d += f'C{f(a[0])} {f(a[1])} {f(b[0])} {f(b[1])} {f(p2[0])} {f(p2[1])}'
    return d + ('Z' if close else '')
def sliver(x, y, a, l, bend, w):
    b = a + bend; mx, my = x + np.cos(a) * l * .5, y + np.sin(a) * l * .5; ex, ey = mx + np.cos(b) * l * .5, my + np.sin(b) * l * .5; n = (-np.sin(a) * w / 2, np.cos(a) * w / 2); q = lambda v: f'{v:.1f}'
    return f'M{q(x - n[0])} {q(y - n[1])}Q{q(mx - n[0])} {q(my - n[1])} {q(ex)} {q(ey)}Q{q(mx + n[0])} {q(my + n[1])} {q(x + n[0])} {q(y + n[1])}Z'
EL, ER = (588, 670), (872, 670)
def eye(cx, cy, s):
    m = lambda x: f'{cx + x * s * 1.1:.1f}'; y = lambda v: f'{cy + v * 1.12:.1f}'
    shape = f'M{m(-66)} {y(10)}C{m(-46)} {y(-14)} {m(-20)} {y(-29)} {m(8)} {y(-29)}C{m(36)} {y(-29)} {m(56)} {y(-16)} {m(68)} {y(1)}C{m(52)} {y(17)} {m(28)} {y(25)} {m(2)} {y(25)}C{m(-26)} {y(25)} {m(-50)} {y(19)} {m(-66)} {y(10)}Z'
    lid = f'M{m(-69)} {y(12)}C{m(-48)} {y(-17)} {m(-20)} {y(-34)} {m(8)} {y(-34)}C{m(38)} {y(-34)} {m(60)} {y(-20)} {m(75)} {y(5)}C{m(56)} {y(-9)} {m(36)} {y(-21)} {m(8)} {y(-21)}C{m(-18)} {y(-21)} {m(-46)} {y(-7)} {m(-69)} {y(12)}Z'
    fold = f'M{m(-54)} {y(-18)}C{m(-28)} {y(-43)} {m(26)} {y(-49)} {m(72)} {y(-20)}'; low = f'M{m(-48)} {y(20)}C{m(-20)} {y(31)} {m(34)} {y(29)} {m(66)} {y(7)}'; bag = f'M{m(-44)} {y(40)}C{m(-16)} {y(53)} {m(26)} {y(52)} {m(54)} {y(38)}'; shut = f'M{m(-68)} {y(9)}C{m(-30)} {y(29)} {m(38)} {y(28)} {m(73)} {y(3)}'
    return dict(shape=shape, lid=lid, fold=fold, low=low, bag=bag, shut=shut)
def brow(s, cx=729):
    d = ''
    for _ in range(300):
        u = r.random() ** .95; x = 44 + 186 * u; top, bot = np.interp(u, [0, .35, .7, 1], [562, 550, 556, 586]), np.interp(u, [0, .35, .8, 1], [604, 604, 598, 606]); a = min(-np.pi / 2 + 1.15 * (.32 + u), .3); d += sliver(cx + s * x, r.uniform(top + 8, bot), a if s > 0 else np.pi - a, r.uniform(20, 34), .35 * s, 3.6)
    return poly([(cx + s * x, y) for x, y in [(46, 570), (50, 592), (100, 597), (165, 592), (222, 600), (200, 576), (158, 562), (100, 557)]]), d
DEFS = '''<defs><filter id="b8" x="-40%" y="-90%" width="180%" height="280%"><feGaussianBlur stdDeviation="8"/></filter></defs>'''
B = [brow(-1), brow(1)]; still = ''
for c, s in ((EL, -1), (ER, 1)):
    e = eye(*c, s); cx, cy = c
    still += f'''<ellipse cx="{cx + 6 * s}" cy="{cy - 25}" rx="80" ry="22" fill="#7a452c" opacity=".38" filter="url(#b8)"/><path d="{e['low']}" fill="none" stroke="#6b3b26" stroke-width="4" stroke-linecap="round" opacity=".7"/><path d="{e['bag']}" fill="none" stroke="#9a5d40" stroke-width="5" stroke-linecap="round" opacity=".35"/><path d="{e['fold']}" fill="none" stroke="#713f29" stroke-width="5" stroke-linecap="round" opacity=".8"/>'''
still += f'<path d="{B[0][0]}{B[1][0]}" fill="#1b1310" opacity=".72"/><path d="{B[0][1]}{B[1][1]}" fill="#120c0a"/>'
open(f'{OUT}/head.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 1440" width="1400" height="1440">{DEFS}<image width="1400" height="1440" href="data:image/png;base64,{base64.b64encode(open(f"{OUT}/l_head.png", "rb").read()).decode()}"/>{still}</svg>')
rnd = lambda d: re.sub(r'-?\d+\.\d+', lambda m: str(round(float(m[0]))), d)
for c, s in ((EL, -1), (ER, 1)): print(dict(cx=c[0], cy=c[1], white=rnd(eye(*c, s)['shape']), lid=rnd(eye(*c, s)['lid'])))
