"""The head. Units: 1 is half the width of the face. Origin sits between the eyes, front is -y, up is z."""
from kit import *
rng = np.random.default_rng(7)
EYE, EYE_R = (.43, -.70, 0.0), .315

def almond(p, sx):
    """Eye opening, as a distance in the face plane."""
    x = (p[..., 0] - sx * .435) * sx; z = p[..., 2] - .0 - .06 * x
    return lens2(x, z, .262, .078, .094)
MOUTH = [(-.44, -.86, -.895), (-.24, -1.0, -.985), (0, -1.045, -1.005), (.24, -1.0, -.970), (.45, -.85, -.872)]
def mouth_line(x): return np.interp(x, [m[0] for m in MOUTH], [m[2] for m in MOUTH])
def lips(p):
    up = path(p, [(-.39, -.84, -.915), (-.24, -.975, -.955), (-.08, -1.045, -.952), (0, -1.05, -.965), (.08, -1.045, -.946), (.24, -.97, -.938), (.40, -.83, -.888)], [.010, .034, .043, .040, .043, .034, .010], .03)
    lo = path(p, [(-.34, -.87, -.955), (-.17, -1.0, -1.035), (0, -1.035, -1.06), (.17, -1.0, -1.026), (.35, -.86, -.928)], [.012, .046, .058, .046, .012], .03)
    return smin(up, lo, .02)
def skull(p):
    d = ellipsoid(p, (0, .14, .42), (1.0, 1.14, 1.0))
    d = smin(d, ellipsoid(p, (0, -.10, -.36), (.96, .92, 1.0)), .3)
    d = smin(d, ellipsoid(p, (0, -.20, -.96), (.86, .76, .58)), .3)
    return smin(d, ellipsoid(p, (0, -.72, -1.36), (.36, .29, .24)), .32)
NECK = -9.0   # the full figure cuts the neck off inside its collar
def face(p, shut=False):
    ax = np.abs(p[..., 0]); q = np.stack([ax, p[..., 1], p[..., 2]], -1)
    d = skull(p)
    d = smin(d, ellipsoid(q, (.56, -.60, -.42), (.30, .27, .22)), .30)                         # cheeks
    d = smin(d, capsule(q, (.12, -.93, .20), (.62, -.79, .235), .10, .07), .20)                # brow ridge
    d = smax(d, -ellipsoid(q, (.44, -1.16, .0), (.30, .20, .17)), .24)                         # sockets
    d = smin(d, sphere(q, EYE, EYE_R + .032), .10)                                             # lids over the eyeball
    d = smin(d, path(p, [(0, -.90, .12), (0, -1.02, -.14), (0, -1.17, -.42)], [.105, .11, .13], .1), .16)
    d = smin(d, ellipsoid(p, (0, -1.215, -.50), (.165, .15, .135)), .12)                       # nose tip
    d = smin(d, ellipsoid(q, (.155, -1.07, -.545), (.105, .125, .095)), .07)                   # wings
    d = smax(d, -ellipsoid(q, (.082, -1.17, -.635), (.052, .075, .05)), .04)                   # nostrils
    d = smin(d, ellipsoid(p, (0, -.82, -.93), (.46, .20, .27)), .24)                           # muzzle
    d = smin(d, lips(p), .035)
    crease = np.abs(p[..., 2] - mouth_line(p[..., 0])) + np.maximum(ax - .43, 0) * 3
    d = smax(d, -np.maximum.reduce([crease - .012, -d - .055, p[..., 1] + .5]), .03)                     # line between the lips
    for sx in (-1, 1):
        if not shut: d = smax(d, -np.maximum(almond(p, sx), p[..., 1] + .62), .022)
    neck = capsule(p, (0, .30, -.9), (0, .40, -2.7), .72, .80)
    return smax(smin(d, neck, .16), NECK - p[..., 2], .02)
def ear(p):
    q = np.stack([np.abs(p[..., 0]), p[..., 1], p[..., 2]], -1) - V(1.0, .12, -.10); q = rot(rot(q, 'z', 24), 'x', -10)
    d = ellipsoid(q, (.05, 0, 0), (.09, .21, .33)); d = smin(d, ellipsoid(q, (.03, -.03, -.27), (.07, .11, .12)), .1)
    return smax(d, -ellipsoid(q, (.155, .01, .04), (.085, .125, .20)), .05)

def azimuth(v): return np.degrees(np.arctan2(np.abs(v[..., 0]), -(v[..., 1] - .1)))
def beard(v):
    """0 to 1: how much beard grows here. Short and dark on the chin, light stubble along the jaw,
    clean cheeks, and a thin moustache that parts under the nose and turns down past the mouth."""
    a = azimuth(v); x, z = v[..., 0], v[..., 2]; ax = np.abs(x)
    line = np.interp(a, [0, 14, 22, 32, 46, 62, 76, 86, 94], [-1.215, -1.20, -1.14, -1.08, -1.00, -.80, -.42, .02, .24])
    full = np.interp(a, [0, 24, 38, 56, 74, 92], [1, 1, .80, .56, .46, .40])
    soft = np.interp(a, [20, 50], [.06, .20]); m = step(soft, -.10 - soft * .4, z - line) * step(100, 86, a) * full
    m *= step(-1.78, -1.56, z) * step(.0, -.24, v[..., 1] - np.interp(z, [-1.60, -1.1], [-.34, .42]))
    centre = np.interp(ax, [0, .06, .16, .30, .40, .47, .50], [-.852, -.846, -.844, -.868, -.910, -.985, -1.08])
    tash = step(.050, .012, np.abs(z - centre) - np.interp(ax, [0, .05, .16, .32, .46, .52], [.0, .016, .034, .034, .028, .022])) * step(.012, .06, ax) * step(.56, .50, ax) * (v[..., 1] < -.5)
    link = step(.060, .015, np.abs(ax - np.interp(z, [-1.25, -1.08, -.92], [.46, .50, .49]))) * step(-1.30, -1.2, z) * step(-.90, -.98, z) * (v[..., 1] < -.4)
    patch = step(.10, .0, ax) * step(-1.105, -1.14, z) * step(-1.32, -1.24, z) * (v[..., 1] < -.5)
    mid_ = step(.07, .02, ax) * step(-.80, -.83, z) * step(-.90, -.87, z) * (v[..., 1] < -.5) * .5
    return np.clip(np.maximum.reduce([m, tash, mid_, link * .80, patch * .42]), 0, 1) * step(.010, .032, lips(v))
def hairline(v):
    """Positive inside the hair."""
    x, y, z = v[..., 0], v[..., 1], v[..., 2]; a = np.degrees(np.arctan2(x, -(y - .1))); s = np.abs(a)
    front = np.interp(a, [-100, -78, -62, -45, -25, 0, 25, 45, 60, 76, 100], [.02, .08, .50, .82, .95, .93, .97, .90, .56, .10, .02])
    return z - np.where(s > 100, np.interp(s, [100, 118, 140, 180], [.0, -.55, -.80, -.86]), front)

def lid_line(v, sx):
    x = (v[..., 0] - sx * .435) * sx; return np.maximum(np.abs(v[..., 2] - (-.062 + .05 * x + .75 * x * x)) - .014, np.abs(x) - .25)
def tint(v, shut=False):
    c = np.tile(np.array(srgb('#d1966b')), (len(v), 1)); a = np.abs(v[:, 0])
    def mix(m, h): c[:] = c * (1 - m[:, None]) + np.array(srgb(h)) * m[:, None]
    mix(.45 * np.exp(-((a - .52) / .26) ** 2 - ((v[:, 2] + .48) / .22) ** 2) * (v[:, 1] < -.3), '#c96f50')        # warm cheeks
    mix(.40 * np.exp(-(v[:, 0] / .2) ** 2 - ((v[:, 2] + .52) / .16) ** 2) * (v[:, 1] < -1), '#c4694c')              # nose
    mix(.35 * np.exp(-((a - .43) / .3) ** 2 - ((v[:, 2] - .02) / .2) ** 2) * (v[:, 1] < -.5), '#a0623f')            # around the eyes
    mix(step(.030, .010, lips(v)) * (v[:, 1] < -.6), '#c9756a')
    lash = np.minimum(lid_line(v, -1), lid_line(v, 1)) if shut else np.minimum(almond(v, -1), almond(v, 1)); mix(step(.022, .0, lash) * (1 if shut else step(-.004, .02, v[:, 2])) * (v[:, 1] < -.6), '#1d100b')   # lash line
    mix(step(.022, .004, np.abs(v[:, 2] - mouth_line(v[:, 0])) + np.maximum(a - .42, 0) * 3) * (v[:, 1] < -.6) * step(.10, .05, lips(v)), '#5d2a26')
    mix(.50 * beard(v) * step(.0, .02, np.abs(v[:, 2] - mouth_line(v[:, 0]))), '#3a271c'); h = hairline(v); mix(np.where(v[:, 1] > .2, step(-.10, .22, h) * .92, step(-.02, .10, h)), '#17100d')
    return c

def hairs(v, n, m, length, radius, rng, steps=5):
    """Short hairs that leave the skin along n and lie down along m."""
    t = np.linspace(0, 1, steps)[None, :, None]; L = length[:, None, None]
    lift, lie = n[:, None] * (t * .55), m[:, None] * (t ** 1.35 * .9)
    return v[:, None] + L * (lift + lie), radius * (1 - .8 * np.linspace(0, 1, steps) ** 1.5)[None].repeat(len(v), 0)

def scalp_hair(parent, mat, locks=2600, per=34, steps=18):
    """Short sides, longer tousled top. Each lock leaves the scalp, stands up, bends over and ends in a point."""
    C = V(0, .16, .42); d = rng.normal(size=(20000, 3)); d /= np.linalg.norm(d, axis=1, keepdims=True); d = d.astype(np.float32)
    r = np.full(len(d), 1.0, np.float32)
    for _ in range(12): r -= skull(C + d * r[:, None])
    root = C + d * r[:, None]; keep = hairline(root) > .0; d, r, root = d[keep], r[keep], root[keep]
    pick = [0]; near = np.linalg.norm(root - root[0], axis=1)                                   # even spacing
    while len(pick) < locks: i = int(near.argmax()); pick.append(i); near = np.minimum(near, np.linalg.norm(root - root[i], axis=1))
    d, r, root = d[pick], r[pick], root[pick]; n = len(d); x, y, z = d.T; edge = hairline(root)
    top = step(.16, .62, z); front = step(.15, -.55, y); side = 1 - top; away = np.tanh((x - .10) * 5)
    # Combed away from a loose parting: up and back at the front, forward from the crown, back and down at the sides.
    flow = np.stack([step(.50, .95, z) * away * (.30 - .06 * front) + side * np.sign(x) * .08,
                     top * (.42 * front - .30 * (1 - front)) + side * .55,
                     top * (.10 + .34 * front) - side * .55], 1)
    group = rng.normal(size=(170, 3)) * .42; home = d[rng.choice(n, 170, replace=False)]; mine = np.argmax(d @ home.T, 1)     # neighbours lean together
    flow += group[mine] * (step(.35, .9, z) * .9 + .12)[:, None] + rng.normal(size=flow.shape) * (.10 * top + .05)[:, None]
    # Outline from the photo: tallest above the forehead, close to the head by the ears and the neck.
    out = (.45 + .17 * front) * top + .23 * side * step(-.50, .35, z)
    out *= 1 + (rng.normal(size=170) * .22).clip(-.4, .5)[mine] * top + .10 * rng.normal(size=n)
    out *= .22 + .78 * step(-.02, .48, edge); out = np.maximum(out, .035)
    t = np.linspace(0, 1, steps); reach = (.40 + .20 * rng.random(n)) * (top * 1.0 + side * .62)
    dt = d[:, None] + flow[:, None] * (reach[:, None] * t[None] ** 1.5)[..., None]; dt /= np.linalg.norm(dt, axis=-1, keepdims=True)
    droop = (.06 + .22 * rng.random((n, 1))) * (top * (1 - .7 * front))[:, None]
    swell = np.sin(np.minimum(t * 1.12, 1) * math.pi / 2)[None] - droop * np.maximum(t - .68, 0)[None]
    base = np.stack([np.full(n, 1.0)] * steps, 1).astype(np.float32); P = dt.astype(np.float32)
    for _ in range(8): base -= skull(C + P * base[..., None])
    guide = C + P * (base + out[:, None] * swell)[..., None]
    tan = np.gradient(guide, axis=1); tan /= np.linalg.norm(tan, axis=-1, keepdims=True)
    u = np.cross(tan, P); u /= np.maximum(np.linalg.norm(u, axis=-1, keepdims=True), 1e-6); w = np.cross(tan, u)
    turn = (rng.random(170) * 6.28)[mine][:, None] + t[None] * (1.2 + 1.2 * rng.random(n))[:, None]; amp = (.006 + .042 * t ** 1.4)[None] * (.5 + .7 * rng.random((n, 1))) * (.25 + .75 * top[:, None])
    guide = guide + (np.cos(turn) * amp)[..., None] * u + (np.sin(turn) * amp)[..., None] * w
    a = rng.random((n, per)) * 6.28; q = np.sqrt(rng.random((n, per))); fat = (.034 + .020 * rng.random((n, 1)))[..., None] * (1 - .90 * t[None, None] ** 1.35)
    off = q[..., None] * fat; twist = a[..., None] + t[None, None] * .8
    pts = guide[:, None] + (np.cos(twist) * off)[..., None] * u[:, None] + (np.sin(twist) * off * .7)[..., None] * w[:, None]
    # Strands in a lock stop at different heights, so the point is soft.
    short = 1 - .26 * rng.random((n, per, 1, 1)) ** 2; pts = pts[:, :, :1] + (pts - pts[:, :, :1]) * short
    pts = pts.reshape(-1, steps, 3); pts = pts + rng.normal(size=(len(pts), 1, 3)) * .012 * t[None, :, None]
    rad = .0054 * (1 - .78 * t ** 2); strands('hair', pts, np.tile(rad, (len(pts), 1)), mat, parent)

def shirt_print(path_, seed=5):
    """White cloth with brushed navy blocks, drawn to look like the shirt in the photo."""
    r = np.random.default_rng(seed); N = 1400; a = np.zeros((N, N), np.float32)
    def block(x, y, w, h, hollow=0):
        x, y, w, h = map(int, (x, y, w * 1.62, h * 1.62)); hollow = int(hollow * 1.5); yy, xx = np.mgrid[0:h, 0:w]; e = 5 * np.sin(yy * .9 + r.random() * 6) + r.normal(size=(h, 1)) * 3
        m = (xx > 4 + e) & (xx < w - 5 + e); m &= (r.random((h, 1)) > .10) | (r.random((h, w)) > .55)
        if hollow: m &= ~((xx > hollow) & (xx < w - hollow) & (yy > hollow) & (yy < h - hollow))
        X, Y = np.meshgrid((x + np.arange(w)) % N, (y + np.arange(h)) % N); a[Y, X] = np.maximum(a[Y, X], m)
    g = 233
    for i in range(N // g):
        for j in range(N // g):
            x, y = i * g + r.integers(0, 90) + (j % 2) * 70, j * g + r.integers(0, 90); k = r.random()
            if k < .42: block(x, y, r.integers(44, 92), r.integers(70, 130))
            elif k < .56: block(x, y, 120, 126, 26)
            elif k < .74: block(x, y, 30, 118); block(x, y + 142, 96, 30)
            elif k < .88: block(x, y, 104, 30); block(x + 107, y, 32, 100)
            else: block(x, y, 36, 88); block(x + 78, y + 42, 34, 62)
    img = bpy.data.images.new('print', N, N); c0, c1 = np.array([.86, .88, .90]), np.array([.07, .11, .19]); px = np.ones((N, N, 4), np.float32); px[..., :3] = c0 * (1 - a[..., None]) + c1 * a[..., None]
    img.pixels.foreach_set(px.ravel()); img.pack(); return img
def cloth(name, img, scale):
    m = material(name, rough=.85, Sheen_Weight=.25); t = m.node_tree; b = t.nodes['Principled BSDF']; g = t.nodes.new('ShaderNodeTexCoord'); mp = t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale,) * 3
    i = t.nodes.new('ShaderNodeTexImage'); i.image = img; i.projection = 'BOX'; i.projection_blend = .04
    t.links.new(g.outputs['Object'], mp.inputs[0]); t.links.new(mp.outputs[0], i.inputs[0]); t.links.new(i.outputs[0], b.inputs['Base Color'])
    n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 46; u = t.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = .22; u.inputs['Distance'].default_value = .02; t.links.new(n.outputs[0], u.inputs['Height']); t.links.new(u.outputs[0], b.inputs['Normal'])
    return m

def eyes(parent):
    white = material('white', '#e9e4dc', .18, Coat_Weight=1.0, Subsurface_Weight=.15, Subsurface_Scale=.05)
    m = material('iris', tint=True, rough=.12, Coat_Weight=1.0)
    look = V(.0, -1, .0)
    for sx in (-1, 1):
        c = V(sx * EYE[0], EYE[1], EYE[2]); v, q = surface(lambda p: sphere(p, c, EYE_R), c - .36, c + .36, .012); n = (v - c) / EYE_R
        ax = V(-sx * .05, -1, -.015); ax = ax / np.linalg.norm(ax); a = np.degrees(np.arccos(np.clip(n @ ax, -1, 1))); ring = np.interp(a, [0, 9.5, 10.5, 15, 21.5, 23.5, 25], range(7))
        pal = np.array([srgb(h) for h in ('#050404', '#050404', '#2c170c', '#4d2e18', '#36200f', '#1a0f0a', '#e6e0d8')]); lo = np.floor(ring).astype(int).clip(0, 5); f = (ring - lo)[:, None]
        mesh('eye', v, q, m, pal[lo] * (1 - f) + pal[lo + 1] * f, parent)

SPECS_Z = EYE[2] - .02
def poly_sdf(x, z, pts):
    """Distance to a closed outline, negative inside."""
    P = np.array(pts, np.float32); d = np.full(x.shape, 1e9, np.float32); s = np.ones(x.shape, np.float32)
    for i in range(len(P)):
        a, b = P[i], P[i - 1]; ex, ez = b - a; wx, wz = x - a[0], z - a[1]; t = np.clip((wx * ex + wz * ez) / (ex * ex + ez * ez), 0, 1); d = np.minimum(d, (wx - ex * t) ** 2 + (wz - ez * t) ** 2)
        c1, c2, c3 = z >= a[1], z < b[1], ex * wz > ez * wx; s = np.where((c1 & c2 & c3) | (~c1 & ~c2 & ~c3), -s, s)
    return s * np.sqrt(d)
def specs(parent):
    """The black six-sided pair, traced from the selfie: thick acetate, smoked lenses."""
    k = 1 / 292; at = lambda q: [((x - 728) * k, -(y - 662) * k + SPECS_Z) for x, y in q]
    outer = at([(772, 622), (800, 594), (840, 586), (1002, 594), (1052, 622), (1048, 698), (1002, 726), (932, 758), (834, 758), (796, 734), (770, 692)]); hole = at([(792, 650), (810, 616), (852, 605), (990, 616), (1004, 664), (976, 712), (932, 738), (844, 740), (812, 718)])
    black = material('acetate', '#08080a', .16, Coat_Weight=1.0, Coat_Roughness=.04); smoke = material('smoke', '#0c0c10', .06, Coat_Weight=1.0, Coat_Roughness=.02, Specular_IOR_Level=.8)
    front = lambda x: -1.30 + .25 * np.abs(x) ** 2.4
    def frame(p):
        x, z = np.abs(p[..., 0]), p[..., 2]; y = p[..., 1] - front(x); d = smax(smax(poly_sdf(x, z, outer) - .012, -poly_sdf(x, z, hole), .02), np.abs(y) - .055, .035)
        return smin(d, capsule(np.stack([p[..., 0], y, z], -1), (-.16, 0, SPECS_Z + .035), (.16, 0, SPECS_Z + .035), .048), .05)
    solid('frame', frame, (-1.24, -1.42, SPECS_Z - .42), (1.24, -.72, SPECS_Z + .34), .013, black, parent=parent)
    solid('lenses', lambda p: smax(poly_sdf(np.abs(p[..., 0]), p[..., 2], hole) - .02, np.abs(p[..., 1] - front(np.abs(p[..., 0])) - .01) - .018, .01), (-1.1, -1.40, SPECS_Z - .36), (1.1, -.80, SPECS_Z + .28), .013, smoke, parent=parent)
    for sx in (-1, 1):
        def temple(p): q = p * V(1, 1, .62); return path(q, [(sx * 1.10, -.97, (SPECS_Z + .03) * .62), (sx * 1.17, -.35, (SPECS_Z + .02) * .62), (sx * 1.15, .20, (SPECS_Z - .04) * .62), (sx * 1.08, .42, (SPECS_Z - .22) * .62)], [.058, .048, .042, .034], .03)
        lo, hi = sorted((sx * .98, sx * 1.27)); solid('temple', temple, (lo, -1.08, SPECS_Z - .42), (hi, .52, SPECS_Z + .20), .016, black, parent=parent)

def build(parent=None, blink=False):
    skin = material('skin', tint=True, rough=.46, noise=(60, .05), Subsurface_Weight=.22, Subsurface_Scale=.10, Coat_Weight=.08, Coat_Roughness=.35); skin.node_tree.nodes['Principled BSDF'].inputs['Subsurface Radius'].default_value = (1.0, .35, .18)
    black = hair_material('hair', '#0b0909', .30); short = hair_material('beard', '#17100d', .5)
    v, q = surface(face, (-1.2, -1.5, -2.6), (1.2, 1.4, 1.6), .019); mesh('face', v, q, skin, tint(v), parent)
    if blink: shut = lambda p: face(p, True); v2, q2 = surface(shut, (-1.2, -1.5, -2.6), (1.2, 1.4, 1.6), .019); mesh('face shut', v2, q2, skin, tint(v2, True), parent).hide_render = True
    f2 = lambda p: ear(p); solid('ears', f2, (-1.3, -.25, -.55), (1.3, .5, .35), .016, skin, tint, parent)
    eyes(parent); scalp_hair(parent, black)
    # A dark cap under the locks, so no skin shows between them.
    cap = lambda p: np.maximum(skull(p) - .035, -np.minimum(hairline(p) - .24, p[..., 2] - .42)); solid('cap', cap, (-1.3, -1.3, -.8), (1.3, 1.5, 1.7), .035, material('cap', '#0c0908', .8), parent=parent)
    tri = v[q]; n = np.cross(tri[:, 2] - tri[:, 0], tri[:, 3] - tri[:, 1]); area = np.linalg.norm(n, axis=1) * .5; n = n / np.maximum(area[:, None] * 2, 1e-9); mid = tri.mean(1); out = grad(face, mid)
    def grow(weight, count, length, radius, comb, mat, name):
        w = area * weight; i = rng.choice(len(q), count, p=w / w.sum()); a, b = rng.random((2, count, 1)); p = (tri[i, 0] * (1 - a) + tri[i, 1] * a) * (1 - b) + (tri[i, 3] * (1 - a) + tri[i, 2] * a) * b
        c = comb(p) + rng.normal(size=p.shape) * .22; c -= (c * out[i]).sum(1, keepdims=True) * out[i]; c /= np.linalg.norm(c, axis=1, keepdims=True)
        pts, r = hairs(p, out[i], c, length(p) * (.7 + .6 * rng.random(count)), radius, rng); strands(name, pts, r, mat, parent)
    grow(beard(mid) ** 1.5, 26000, lambda p: (.016 + .034 * beard(p) ** 1.4) * np.where(p[:, 2] > -1.08, .72, 1), .0034, lambda p: np.stack([np.sign(p[:, 0]) * .25 - p[:, 0] * .4, np.full(len(p), -.12), -np.ones(len(p))], 1), short, 'beard')
    bx = lambda p: np.abs(p[:, 0]); arch = lambda x: np.interp(x, [.10, .24, .46, .66, .82], [.222, .236, .254, .240, .165]); thick = lambda x: np.interp(x, [.08, .13, .3, .55, .74, .84], [.0, .036, .048, .042, .025, .0])
    grow(step(.018, -.012, np.abs(mid[:, 2] - arch(bx(mid))) - thick(bx(mid))) * (bx(mid) > .085) * (bx(mid) < .82) * (mid[:, 1] < -.4), 6600, lambda p: np.full(len(p), .078), .0050, lambda p: np.stack([np.sign(p[:, 0]) * np.interp(bx(p), [.1, .2, .5], [.35, .9, 1]), np.zeros(len(p)), np.interp(bx(p), [.1, .22, .5, .8], [1.0, .55, .05, -.5])], 1), black, 'brows')
    side = lambda p: np.where(np.degrees(np.arctan2(bx(p), -(p[:, 1] - .1))) > 58, hairline(p), -1.0)
    grow(step(-.03, .05, side(mid)) * step(1.55, 1.15, side(mid)), 80000, lambda p: (.030 + .15 * step(.0, .75, hairline(p))) * (.34 + .66 * step(-.45, -.05, p[:, 2])), .0044, lambda p: np.stack([np.zeros(len(p)), np.full(len(p), .6), -np.ones(len(p))], 1), black, 'taper')


def bust_shirt(parent, img, lift=.40):
    """Shoulders, open collar and placket."""
    up = bpy.data.objects.new('body', None); bpy.context.collection.objects.link(up); up.parent = parent; up.location = (0, 0, lift); parent = up
    m = cloth('shirt', img, .26); skin = bpy.data.materials['skin']
    def torso(p):
        d = ellipsoid(p, (0, .42, -5.0), (2.5, 1.28, 2.6)); q = np.stack([np.abs(p[..., 0]), p[..., 1], p[..., 2]], -1); return smin(d, ellipsoid(q, (1.86, .45, -3.95), (.92, .92, 1.15)), .6)
    vee = lambda p: np.maximum(np.abs(p[..., 0]) - np.interp(p[..., 2], [-3.30, -2.45, -1.9], [.0, .46, .80]), p[..., 1] - .15)
    solid('chest', lambda p: smin(torso(p) + .045, capsule(p, (0, .40, -2.5), (0, .44, -3.1), .70, .95), .5), (-1.7, -1.3, -3.9), (1.7, 1.5, -1.8), .04, skin, lambda v: np.tile(np.array(srgb('#cc9066')), (len(v), 1)), parent)
    strip = lambda p: smin(torso(p), np.maximum(torso(p) - .03, np.abs(p[..., 0] - .04) - .15), .02)
    shell = lambda p: smax(smax(np.where(p[..., 1] < 0, strip(p), torso(p)), -(torso(p) + .09), .02), -np.minimum(vee(p), capsule(p, (0, .34, -1.5), (0, .36, -2.7), .90, .93)), .03)
    solid('shirt', shell, (-3.0, -1.4, -5.8), (3.0, 1.9, -2.0), .034, m, parent=parent)
    # Collar: up the neck, over the fold, then down to a point at each side of the front.
    A = np.linspace(-1, 1, 121); S = np.linspace(0, 1, 26); th = A * math.radians(171); s_ = np.abs(A)
    rx, ry = .93, .92; pts = []
    for i, a in enumerate(th):
        dirx, diry = math.sin(a), math.cos(a); open_ = step(.55, 1, s_[i]); low = -2.32 - .74 * step(.42, 1, s_[i]); high = low + .40 - .37 * step(.80, .99, s_[i]); drop = .44 + .34 * step(.70, .97, s_[i])
        for u in S:
            if u < .42: k = u / .42; r = 1 + .02 * k; z = low + (high - low) * k
            else: k = (u - .42) / .58; r = 1.02 + .07 * math.sin(min(k * 5, 1) * math.pi / 2) + (.30 + .16 * open_) * k; z = high + .05 * math.sin(min(k * 4, 1) * math.pi) - drop * k ** 1.05
            pts.append((dirx * rx * r + math.copysign(.24 * open_ * max(0, u - .42), dirx), .34 + diry * ry * r - .10 * open_ - .16 * open_ * max(0, u - .42), z))
    P = np.array(pts, np.float32); w = len(S); q = [(i * w + j, i * w + j + 1, (i + 1) * w + j + 1, (i + 1) * w + j) for i in range(len(A) - 1) for j in range(w - 1)]; ob = mesh('collar', P, q, m, parent=parent)
    k = ob.modifiers.new('s', 'SOLIDIFY'); k.thickness = .045; k.offset = 0; b = ob.modifiers.new('b', 'SUBSURF'); b.levels = b.render_levels = 1
    btn = material('button', '#1b2331', .35)
    for z in (-3.52, -4.35):
        y = -1.3
        for _ in range(30): y += float(torso(V(.05, y, z)[None])[0]) * .9
        c = (.05, y - .02, z); solid('button', lambda p: ellipsoid(p, c, (.075, .03, .075)), V(*c) - .1, V(*c) + .1, .012, btn, parent=parent)
