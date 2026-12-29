"""Me on the slide, and what happens after it: sitting with both arms up, landing, then asleep on one side.
   pose.py <out> slide <samples> <angles>     pose.py <out> nap <samples> <steps 0..1>     pose.py <out> jump <samples> <angles>"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from head import *
from mathutils import Euler, Vector, Matrix
import head as H; H.NECK = -1.80
args = sys.argv[sys.argv.index('--') + 1:]; out, mode, samples = args[0], args[1], int(args[2]); steps = [float(a) for a in args[3].split(',')]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.preferences.addon_enable(module='cycles')
def empty(name, parent=None): o = bpy.data.objects.new(name, None); bpy.context.collection.objects.link(o); o.parent = parent; return o
SEAT = V(0, .1, -5.60)
root = empty('root'); head = empty('head', root); build(head, blink=True); H.specs(head)
skin = bpy.data.materials['skin']; flesh = lambda v: np.tile(np.array(srgb('#cf946a')), (len(v), 1)); side = lambda p: np.stack([np.abs(p[..., 0]), p[..., 1], p[..., 2]], -1)
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'body.py'), encoding='utf-8').read()
exec(src[src.index('def motifs'):src.index('def tube')])                    # the same cloth and materials as the standing figure
exec(src[src.index('def tube'):src.index('ZS =')])
exec(src[src.index('def foot(p)'):src.index("solid('shoes'")])
exec(src[src.index('def sole(p)'):src.index("solid('soles'")])
leather = material('leather', tint=True, rough=.5); gum = material('gum', '#b9834f', .55); leatherette = material('strap', '#1c1613', .5)
unit = lambda v: v / np.linalg.norm(v)
def turn_to(d):
    """Rotation that takes straight down to direction d, the short way."""
    a = V(0, 0, -1); d = unit(d); v = np.cross(a, d); c = float(a @ d); K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return (np.eye(3) + K + K @ K / (1 + c)).astype(np.float32)
def body(elbow, wrist, knee, ankle):
    E, W, K, A = (V(*x) for x in (elbow, wrist, knee, ankle)); S, HIP = V(1.06, .10, -2.42), V(.42, .10, -4.98); made = []
    def add(*a, **k): made.append(solid(*a, **k, parent=root))
    fore, L = unit(W - E), float(np.linalg.norm(W - E)); thigh, TL = unit(K - HIP), float(np.linalg.norm(K - HIP)); shin, SL = unit(A - K), float(np.linalg.norm(A - K))
    box = lambda pts, r: (np.min(pts, 0) - r, np.max(pts, 0) + r)
    both = lambda lo, hi: (V(-hi[0], lo[1], lo[2]), hi)
    ZS = [-5.9, -5.2, -4.2, -3.2, -2.5, -2.15, -1.9]
    def torso(p):
        d = tube(p, ZS, [1.02, 1.04, 1.02, 1.03, 1.06, .96, .66], [.70, .70, .69, .68, .62, .56, .50]); d = smax(d, -(p[..., 2] + 5.36), .5)
        d = smin(d, path(side(p), [(.55, .12, -2.18), tuple(S), tuple(E + fore * .06)], [.34, .37, .34], .16), .22)
        return smin(d, ellipsoid(p, (0, .30, -2.62), (1.02, .80, .80)), .34)
    def coat(p):
        q = side(p); lap = smin(capsule(q, HIP, HIP + thigh * TL, .62, .58), capsule(p, (0, HIP[1], HIP[2]), V(0, *(HIP + thigh * TL * .96)[1:]), .58, .50), .3)
        lap = smax(lap, (q - HIP) @ thigh - TL * .90, .05); d = smin(torso(p), lap, .42)
        return smax(d, -np.maximum.reduce([np.abs(p[..., 0]) - np.interp(p[..., 2], [-2.95, -2.0], [.015, .17]), p[..., 1] + .1, -2.95 - p[..., 2]]), .03)
    lo, hi = both(*box([V(1.2, 1.3, -1.7), V(1.2, -.9, -5.7), E, K, HIP], .72)); add('kurta', coat, lo, hi, .034, purple)
    ring = lambda p, a, b, r, z0, z1: smax(np.abs(np.hypot(p[..., 0] / a, (p[..., 1] - .33) / b) - 1) * min(a, b) - r, np.abs(p[..., 2] - (z0 + z1) / 2 - .16 * (p[..., 1] - .33)) - (z1 - z0) / 2, .03)
    add('collar', lambda p: smax(ring(p, .83, .80, .036, -2.22, -1.76), -np.maximum(np.abs(p[..., 0]) - .15, p[..., 1] + .1), .03), (-1, -.7, -2.4), (1, 1.4, -1.5), .02, plain)
    add('tee', lambda p: smax(tube(p, ZS, [1.0] * 5 + [.84, .60], [.62, .62, .6, .60, .545, .49, .40]), p[..., 1] + .1, .02), (-.5, -.8, -3.3), (.5, .1, -1.8), .025, dark)
    for i in range(6):
        z = -2.98 - i * .135; y = -.9
        for _ in range(25): y += float(coat(V(.12, y, z)[None])[0]) * .9
        c = V(0, y - .03, z); add('stud', lambda p: sphere(p, c, .026), c - .04, c + .04, .008, gold)
    # Forearm, rolled cuff, watch. The hand is the standing one, turned to follow the arm.
    arm = lambda p: path(side(p), [tuple(E), tuple(E + fore * L * .5), tuple(W)], [.20, .185, .145], .08); Rh = turn_to(fore)
    def hand(p):
        q = (side(p) - W) @ Rh + V(1.43, -.20, -4.72); d = ellipsoid(q, (1.43, -.25, -5.0), (.135, .19, .25))
        for y, l in ((-.40, .30), (-.30, .36), (-.20, .35), (-.10, .28)): d = smin(d, path(q, [(1.43, y + .02, -5.12), (1.42, y, -5.12 - l * .6), (1.37, y + .02, -5.12 - l)], [.062, .058, .050], .03), .035)
        return smin(d, path(q, [(1.40, -.36, -4.90), (1.34, -.47, -5.05), (1.33, -.48, -5.20)], [.07, .064, .052], .04), .06)
    lo, hi = box([E, W, W + fore * .95], .42); lo[0] = max(lo[0], 0) if lo[0] > .02 else -hi[0]
    for sx in ((1, -1) if lo[0] > 0 else (1,)):
        l2, h2 = (lo, hi) if sx > 0 else (V(-hi[0], lo[1], lo[2]), V(-lo[0], hi[1], hi[2])); add('arms', lambda p: smin(arm(p), hand(p), .10), l2, h2, .024, skin, flesh)
        add('cuffs', lambda p: smax(capsule(side(p), E - fore * .3, E + fore * .7, .375, .37), np.abs((side(p) - E) @ fore - .16) - .20, .05), l2, h2, .028, dark)
    add('strap', lambda p: smax(arm(p) - .035, np.abs((side(p) - W) @ fore + .10) - .055, .02) + np.where(p[..., 0] < 0, 1, 0), W - .4, W + .4, .012, leatherette)
    c = W - fore * .10 + V(.17, 0, 0); add('watch', lambda p: ellipsoid(p, c, (.035, .085, .085)), c - .12, c + .12, .008, gold)
    def legs(p):
        q = side(p); d = path(q, [tuple(HIP), tuple(K), tuple(A)], [.48, .47, .43], .10); return smax(d + .02 * np.sin(((q - K) @ shin) * 7 + p[..., 0] * 5) * step(.2, .9, (q - K) @ shin), (q - K) @ shin - SL, .06)
    lo, hi = both(*box([HIP, K, A], .62)); add('trousers', legs, lo, hi, .034, linen)
    Rf = turn_to(shin); at = V(.70, .10, -7.66); std = lambda p: (side(p) - A) @ Rf + at; back = lambda q: (np.asarray(q, np.float32) - at) @ Rf.T + A
    corners = np.array([back(V(x, y, z)) for x in (.25, 1.3) for y in (-1.1, .7) for z in (-8.3, -7.4)]); lo, hi = both(corners.min(0), corners.max(0))
    one = lambda f: lambda p: np.maximum(f(std(p)), .02 - std(p)[..., 0])                # the shape holds a pair; spread legs would show the other one between them
    add('shoes', one(shoe), lo, hi, .020, leather, lambda v: shoe_tint(std(v))); add('soles', one(sole), lo, hi, .022, gum)
    return made
lerp = lambda a, b, t: tuple(np.array(a) + (np.array(b) - np.array(a)) * t)
SIT = dict(elbow=(1.90, -.10, -1.72), wrist=(2.12, -.40, -.55), knee=(.56, -1.50, -5.06), ankle=(.66, -2.92, -5.62))
REST = dict(elbow=(1.50, -.25, -3.52), wrist=(.98, -1.10, -4.30), knee=(.56, -1.50, -5.02), ankle=(.70, -2.88, -5.50))
NAP = dict(elbow=(1.02, -.92, -3.20), wrist=(.30, -1.12, -2.35), knee=(.48, -1.32, -5.86), ankle=(.50, -.30, -7.18))
JUMP = dict(elbow=(1.86, -.05, -1.66), wrist=(2.42, -.20, -.62), knee=(1.02, -1.02, -5.62), ankle=(1.42, .06, -6.62))
def place(roll, lean, nod):
    head.rotation_euler = (math.radians(1 + nod), math.radians(-4 - roll * .12), 0); pivot = Vector((0, .35, -1.75)); head.location = pivot - Euler(head.rotation_euler).to_matrix() @ pivot + Vector((0, 0, -.24))
    M = Euler((math.radians(-lean), 0, 0)).to_matrix(); seat = Vector(SEAT); B = Matrix.Rotation(math.radians(roll), 3, 'Y')
    edge = Vector((1.36, 0, 0)) * (1 if roll > 0 else 0)                       # tips over the hip, so the lower side rests on the ground
    root.rotation_mode = 'XYZ'; full = B @ M; root.rotation_euler = full.to_euler(); lift = Vector((0, 0, 1.0 * math.sin(math.radians(roll)))); root.location = seat - full @ seat + lift
PX = 60; EL = math.radians(14)
def camera(w, h, cx, cz):
    s = bpy.context.scene; d = 40; o = studio((w, h), samples, ortho=max(w, h) / PX, cam=(cx, -d * math.cos(EL), cz + d * math.sin(EL)), target=(cx, 0, cz)); return o
light_ = lambda: (light((-7, -11, 6), 6, 2300, '#fff1df', (0, 0, -3)), light((8.5, -9, -1), 7, 620, '#cfe6da', (0, 0, -4)), light((7, 8, 3), 5, 1500, '#9fd9b6', (0, 0, -3)), light((-7, 8, 2), 5, 900, '#ffd9b0', (0, 0, -4)), light((0, -12, -9), 8, 300, '#ffffff', (0, 0, -6)))
def eyes(shut):
    bpy.data.objects['face'].hide_render = shut; bpy.data.objects['face shut'].hide_render = not shut
    for o in bpy.data.objects:
        if o.name.startswith('eye'): o.hide_render = shut
R = bpy.context.scene.render
if mode == 'slide':
    body(**SIT); place(0, 10, -4); camera(460, 570, 0, -1.75); light_(); eyes(False); rig = orbit()
    for a in steps: rig.rotation_euler[2] = -math.radians(a); R.filepath = f'{out}_{a:05.1f}.png'; bpy.ops.render.render(write_still=True)
elif mode == 'jump':
    body(**JUMP); place(0, 6, -10); camera(560, 660, 0, -2.55); light_(); eyes(False); rig = orbit()
    for a in steps: rig.rotation_euler[2] = -math.radians(a); R.filepath = f'{out}_{a:05.1f}.png'; bpy.ops.render.render(write_still=True)
else:
    camera(840, 640, -1.9, -2.9); light_()
    e = lambda t: t * t * (3 - 2 * t)
    for t in steps:
        drop, fall = e(min(t / .35, 1)), max(0, (t - .35) / .65); fall = fall ** 2.2
        pose = {k: lerp(lerp(SIT[k], REST[k], drop), NAP[k], e(min(fall * 1.15, 1))) for k in SIT}
        made = body(**pose); place(-90 * fall, 10 * (1 - fall), -4 + 14 * drop * (1 - fall)); eyes(t > .22); R.filepath = f'{out}_{t:.3f}.png'; bpy.ops.render.render(write_still=True)
        for o in made: m = o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(m)
