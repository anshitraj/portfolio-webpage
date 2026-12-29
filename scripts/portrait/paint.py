"""Turns the selfie into a painted cartoon, in two layers: head and body.   paint.py <photo> <work folder>
   Every area is rebuilt from flat, brush-like tones. The skin under the specs is carried across from the cheeks and forehead."""
import sys, cv2, numpy as np
SRC, OUT = sys.argv[1:3]
K = 1400 / 720; Y0 = 95; W, H = 1400, 1440
at = lambda pts: np.array([((x) * K, (y - Y0) * K) for x, y in pts], float)
ph = cv2.imread(SRC); assert ph.shape[:2] == (1280, 720), ph.shape
ph = cv2.fastNlMeansDenoisingColored(ph, None, 2, 4, 5, 15); im = cv2.resize(ph[Y0:Y0 + 741], (W, H), interpolation=cv2.INTER_CUBIC)
lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
g = lambda a, s: cv2.GaussianBlur(a.astype(np.float32), (0, 0), s)
def curve(pts, n=16):
    A = np.array(pts, float); o = []
    for i in range(len(A)):
        p0, p1, p2, p3 = (A[(i + k) % len(A)] for k in (-1, 0, 1, 2)); t = np.linspace(0, 1, n, endpoint=False)[:, None]
        o.append(.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t ** 2 + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
    return np.concatenate(o)
def fill(pts, soft=0):
    a = np.zeros((H, W), np.uint8); cv2.fillPoly(a, [np.round(pts * 8).astype(np.int32)], 255, cv2.LINE_AA, 3); return (g(a, soft) if soft else a.astype(np.float32)) / 255
# ── who is me and who is wall: the wall is pink and bright
bg = np.median(lab[:300, list(range(0, 200)) + list(range(1200, 1400))].reshape(-1, 3), 0)
dist = np.sqrt(((lab - bg) ** 2 * [.8, 1.6, 1.6]).sum(-1)); gc = np.full((H, W), cv2.GC_PR_BGD, np.uint8); gc[dist > 60] = cv2.GC_PR_FGD; gc[lab[..., 0] < 95] = cv2.GC_FGD
gc[:60] = cv2.GC_BGD; gc[(yy < 1000) & ((xx < 215) | (xx > 1190))] = cv2.GC_BGD; gc[fill(at([(222, 400), (512, 400), (505, 560), (470, 650), (365, 690), (270, 650), (232, 560)])) > .5] = cv2.GC_FGD
s = 2; sg = gc[::s, ::s].copy(); cv2.grabCut(im[::s, ::s].copy(), sg, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
fg = cv2.resize(((sg == 1) | (sg == 3)).astype(np.uint8) * 255, (W, H), interpolation=cv2.INTER_LINEAR); n, lb, st, _ = cv2.connectedComponentsWithStats((fg > 127).astype(np.uint8)); fg = np.where(lb == 1 + st[1:, 4].argmax(), fg, 0).astype(np.float32)
fg = sm(.35, .65, g(fg / 255, 2.2))
A = lambda p: np.array(p, float); rng = np.random.default_rng(3)
SPECS = A([(404, 600), (432, 590), (482, 572), (560, 568), (622, 572), (662, 586), (692, 622), (712, 640), (748, 640), (770, 624), (798, 592), (840, 584), (930, 586), (1002, 592), (1057, 622), (1052, 700), (1002, 727), (932, 762), (832, 762), (794, 736), (766, 692), (748, 668), (710, 668), (690, 692), (662, 732), (626, 754), (540, 754), (498, 740), (440, 712), (408, 692)])
NECK = A([(496, 1000), (512, 1120), (522, 1260), (560, 1352), (616, 1445), (706, 1445), (716, 1330), (760, 1272), (880, 1200), (936, 1080), (930, 1000)]); FACE = A([(432, 660), (432, 760), (440, 850), (468, 955), (500, 1036), (560, 1108), (640, 1152), (720, 1162), (800, 1150), (872, 1096), (940, 1016), (978, 905), (998, 800), (1008, 690), (1000, 560), (960, 380), (720, 300), (520, 380), (450, 540)])
def kuwahara(a, r=9, sharp=8):
    """Smooths like a brush: each spot takes the calmest of the eight wedges around it, so edges stay crisp."""
    y, x = np.mgrid[-r:r + 1, -r:r + 1]; ang = np.arctan2(y, x); d2 = x * x + y * y; ms, vs = [], []
    for k in range(8):
        w = np.cos(np.clip(np.abs(np.angle(np.exp(1j * (ang - k * np.pi / 4)))) * 2, 0, np.pi / 2)) ** 1.2 * np.exp(-d2 / (2 * (r * .55) ** 2)) * (d2 <= r * r); w[r, r] = .12; w = (w / w.sum()).astype(np.float32); m = cv2.filter2D(a, -1, w); ms.append(m); vs.append(np.maximum(cv2.filter2D(a * a, -1, w) - m * m, 0))
    m, v = np.stack(ms), np.stack(vs); q = 1 / (1 + (v / 14) ** (sharp / 2)); return (m * q).sum(0) / q.sum(0)
hexs = lambda cs: np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in cs], float)
def tone(L, stops, cols, steps, soft=.3, flat=.8):
    """Lightness to colour, in flat steps with a short soft edge."""
    s = np.array(stops, float); u = np.interp(L, s, np.linspace(0, 1, len(s))) * steps; k = np.floor(u); t = np.clip((u - k - .5) / soft + .5, 0, 1); t = t * t * (3 - 2 * t); u = (flat * (k + t) + (1 - flat) * u) / steps; C = hexs(cols); p = np.linspace(0, 1, len(cols)); return np.stack([np.interp(u, p, C[:, i]) for i in range(3)], -1)
L = lab[..., 0]; blob = lambda cx, cy, rx, ry: np.exp(-(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2))
# ── under the specs there is no photo: carry the skin across from brow to cheek
sp = fill(curve(SPECS, 6)); hole = cv2.dilate((sp > .02).astype(np.uint8), np.ones((17, 17), np.uint8)); src = L.copy(); shade = fill(curve(A([(430, 540), (720, 540), (1010, 540), (1010, 790), (930, 822), (830, 818), (786, 748), (752, 706), (706, 706), (676, 748), (640, 806), (540, 818), (440, 790)])), 0); block = ((hole > 0) | (shade > .5) | ((L < 118) & (yy > 480) & (yy < 640))).astype(np.uint8); facem = fill(curve(FACE)); block = block | (facem < .9).astype(np.uint8)
sk = cv2.inpaint(np.clip(src, 0, 255).astype(np.uint8)[::4, ::4], block[::4, ::4], 5, cv2.INPAINT_TELEA); sk = g(cv2.resize(sk, (W, H), interpolation=cv2.INTER_CUBIC), 9)
sk = sk - 26 * blob(676, 640, 40, 62) - 28 * blob(786, 640, 40, 62) + 16 * blob(730, 660, 24, 90) - 10 * blob(590, 622, 90, 30) - 12 * blob(866, 622, 90, 30) + 5 * blob(560, 760, 90, 40) + 5 * blob(890, 760, 90, 40)
join = cv2.dilate(np.maximum(hole, shade > .5).astype(np.uint8), np.ones((61, 61), np.uint8)) * (facem > .5) * (1 - fill(curve(A([(440, 440), (1000, 440), (1000, 545), (440, 545)])), 0)); mix = np.maximum(g(join.astype(np.float32), 14), hole * (facem > .5)); Lb = sk * mix + L * (1 - mix)
# ── regions
neck = fill(curve(NECK, 6), 1.2); skin = np.maximum(facem, neck); ears = fill(A([(392, 640), (440, 640), (446, 860), (425, 850), (398, 770)]), 1); hair = sm(104, 84, g(L, 1.2)) * sm(700, 560, yy) * (1 - np.clip(sp * 1.2, 0, 1)); hair = np.maximum(hair, sm(140, 120, g(L, 2)) * (1 - fill(curve(A([(520, 420), (600, 350), (720, 330), (860, 340), (950, 420), (985, 560), (985, 700), (440, 700), (440, 600)])), 14)) * sm(660, 600, yy) * (1 - ears) * (1 - sp))
FH = fill(curve(A([(470, 560), (500, 470), (560, 400), (660, 350), (760, 340), (870, 350), (945, 420), (985, 540), (1000, 700), (440, 700), (446, 600)])), 5); hair = np.where((yy < 660) & (sp < .5), np.maximum(hair, (1 - FH) * (1 - ears) * sm(660, 630, yy)), hair)
light = sm(128, 158, g(L, 1.0)) * (1 - FH) * sm(620, 590, yy) * (1 - ears) * sm(26, 10, g(np.abs(lab[..., 1] - bg[1]) + np.abs(lab[..., 2] - bg[2]), 1.5)); fg = sm(.5, .95, g(fg, 1.6)) * (1 - light)
inFace = fill(curve(FACE)); arm = np.maximum(hole.astype(np.float32), sp) * (1 - inFace) * sm(560, 575, yy); hair = hair * (1 - fill(A([(474, 548), (560, 536), (720, 530), (900, 536), (984, 548), (984, 720), (474, 720)]), 3)); side = np.maximum(fill(curve(A([(388, 560), (470, 560), (462, 620), (446, 690), (436, 712), (428, 680), (412, 630), (392, 600)])), 1.5), fill(curve(A([(985, 560), (1085, 560), (1066, 606), (1034, 640), (1018, 690), (1006, 716), (996, 680), (984, 620)])), 1.5)); fg = np.where(arm > .3, np.maximum(side, ears * (xx < 720)), fg); hair = np.maximum(hair, g(side, 2))
rim = fill(curve(FACE), 7) * (1 - fill(curve(FACE), 0)); shirt = sm(1000, 1020, yy) * (1 - skin); shirt = shirt * (1 - sm(1000, 1010, yy) * 0)
# ── paint
S = kuwahara(kuwahara(Lb, 10), 8); fine = kuwahara(Lb, 5); mid = kuwahara(cv2.bilateralFilter(Lb.astype(np.float32), 13, 26, 8), 6, 10); S = np.where(mid < 96, mid, S * .7 + mid * .3)            # beard and lines keep more detail
face_ = tone(S + 4, [18, 48, 78, 104, 128, 150, 172, 196, 222], ['#14100e', '#2b1c16', '#5c3524', '#925638', '#bb764e', '#d5946a', '#e6b089', '#f3caa6', '#fde3c8'], 9)
warm = 13 * blob(520, 830, 90, 60) + 13 * blob(925, 830, 80, 60) + 8 * blob(728, 800, 60, 40); face_ += warm[..., None] * [.7, -.45, -.2]
lipm = fill(curve(A([(615, 938), (668, 912), (712, 918), (752, 910), (818, 940), (770, 976), (716, 990), (662, 976)]), 10), 3); lip_ = tone(S, [50, 90, 120, 150, 180], ['#3c1a15', '#7e4035', '#a96052', '#c88372', '#e5ab99'], 6); face_ = face_ * (1 - lipm[..., None] * .8) + lip_ * lipm[..., None] * .8
hl = cv2.createCLAHE(2.6, (6, 6)).apply(np.clip(L * 1.6, 0, 255).astype(np.uint8)).astype(np.float32); hk = kuwahara(hl, 5, 10); hs = kuwahara(hl, 9)
hair_ = tone(hk * .7 + hs * .3, [30, 70, 105, 140, 180, 230], ['#0b0908', '#171210', '#271e1a', '#40322b', '#66534a', '#9a8579'], 6, .22, .86)
sL = kuwahara(cv2.createCLAHE(2.0, (8, 8)).apply(np.clip(L, 0, 255).astype(np.uint8)).astype(np.float32), 5, 10); shirt_ = tone(sL, [30, 65, 100, 135, 170, 215], ['#0d0e10', '#17191c', '#292c30', '#454a4f', '#6b7175', '#959b9a'], 5, .2, .9)
ear_ = tone(S - 6, [40, 80, 120, 160, 200], ['#4c2b1e', '#8a5135', '#b87650', '#d39a70', '#e9b992'], 5)
out = face_.copy(); 
hair_ = hair_ * (1 - side[..., None]) + np.array([20, 15, 13]) * side[..., None]
for m, c in ((ears * (1 - facem), ear_), (shirt, shirt_), (hair, hair_)): out = out * (1 - m[..., None]) + c * m[..., None]
# ── ink: dark lines where the picture turns sharply
G = g(L, 1.4); dog = g(L, 1.9) - .985 * g(L, 3.1); ink = 1 - np.where(dog > .4, 1, 1 + np.tanh(.55 * (dog - .4))); ink = g(np.clip(ink, 0, 1), 1.1) * (1 - .8 * fill(curve(A([(480, 560), (520, 460), (600, 440), (760, 440), (900, 420), (980, 540), (980, 620), (470, 620)])), 20)) * (1 - np.clip(g(cv2.dilate(np.maximum(hole, shade > .5).astype(np.float32), np.ones((35, 35), np.uint8)), 6), 0, 1) * facem); out *= (1 - (.62 * ink * np.clip(facem + neck + shirt, 0, 1))[..., None])
# the chin throws a shadow on the neck
al = np.clip(fg, 0, 1)
chip = g(((xx > 880) & (xx < 1010) & (yy > 900) & (yy < 1080) & (facem < .5) & (L > 92)).astype(np.float32), 1.2)[..., None]; out = out * (1 - chip) + np.array([20, 20, 22]) * chip; al = al * (1 - chip[..., 0] * sm(1012, 1000, yy))
# ── head and body come apart, so the head can tilt: carry neck and collar on a little way under the chin
head = np.clip(np.maximum(np.maximum(facem, ears), sm(985, 960, yy) * (1 - 0 * yy)), 0, 1) * al; head = head * np.where(yy > 960, facem, 1)
solid = ((head < .02) & (al > .98)).astype(np.uint8); band = (cv2.distanceTransform((1 - solid) * 255, cv2.DIST_L2, 5) < 64) & (yy > 985) & (facem > 0); _, lab_ = cv2.distanceTransformWithLabels((1 - solid) * 255, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
idx = np.zeros(lab_.max() + 1, np.int64); ys, xs = np.nonzero(solid); idx[lab_[ys, xs]] = ys * W + xs; near = out.reshape(-1, 3)[idx[lab_]]; near = np.stack([g(near[..., k], 5) for k in range(3)], -1)
shade_ = 1 - .42 * sm(1190, 1080, yy - 0 * xx) * neck; base = out * shade_[..., None]; body = np.where(band[..., None], near * shade_[..., None], base); ba = np.where(band, 1, al * (1 - head) * (yy > 940))
save = lambda n, c, a: cv2.imwrite(f'{OUT}/{n}', np.dstack([c[..., ::-1], a * 255]).clip(0, 255).astype(np.uint8)); save('l_head.png', out, head); save('l_body.png', body, ba)
