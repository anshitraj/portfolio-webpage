"""The whole figure, in the purple kurta from the photo. Same units as the head."""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from head import *
from mathutils import Euler, Vector
import head as H; H.NECK = -1.80
args = sys.argv[sys.argv.index('--') + 1:]; out, w, h, samples = args[0], int(args[1]), int(args[2]), int(args[3]); angles = [float(a) for a in args[4].split(',')]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.preferences.addon_enable(module='cycles')
def empty(name, parent=None): o = bpy.data.objects.new(name, None); bpy.context.collection.objects.link(o); o.parent = parent; return o
root = empty('root'); head = empty('head', root); build(head)
head.rotation_euler = (math.radians(1), math.radians(-4), 0); pivot = Vector((0, .35, -1.75)); head.location = pivot - Euler(head.rotation_euler).to_matrix() @ pivot + Vector((0, 0, -.24))
skin = bpy.data.materials['skin']; flesh = lambda v: np.tile(np.array(srgb('#cf946a')), (len(v), 1)); side = lambda p: np.stack([np.abs(p[..., 0]), p[..., 1], p[..., 2]], -1)
def motifs():
    N = 1024; r = np.random.default_rng(3); a = np.zeros((N, N), np.float32); yy, xx = np.mgrid[0:N, 0:N]
    for i in range(4):
        for j in range(8):
            cx, cy = (i + .5 * (j % 2)) * 256 + 64, j * 128 + 64
            for dx, dy in ((0, 17), (0, -17), (17, 0), (-17, 0)):
                X, Y = (xx - cx - dx + N / 2) % N - N / 2, (yy - cy - dy + N / 2) % N - N / 2; a = np.maximum(a, (np.hypot(X, Y) < 9.5).astype(np.float32))
    img = bpy.data.images.new('motif', N, N); px = np.ones((N, N, 4), np.float32); px[..., :3] = np.array([.25, .085, .29]) * (1 - a[..., None]) + np.array([.84, .66, .38]) * a[..., None]; img.pixels.foreach_set(px.ravel()); img.pack(); return img
purple = cloth('kurta', motifs(), .40); purple.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .52
plain = material('plain', '#4d1b57', .55, Sheen_Weight=.3); dark = material('dark', '#232127', .8); linen = material('linen', '#ebe5d8', .85, noise=(9, .25), Sheen_Weight=.2); gold = material('gold', '#d9b36a', .3, Metallic=.9)
def tube(p, zs, As, Bs, fold=0):
    z = p[..., 2]; a, b = np.interp(z, zs, As), np.interp(z, zs, Bs); y = p[..., 1] - .10; phi = np.arctan2(y, p[..., 0]); k = 1 + fold * step(-3.4, -5.6, z) * np.sin(phi * 7 + z * .9)
    return (np.hypot(p[..., 0] / (a * k), y / (b * k)) - 1) * np.minimum(a, b)
ZS = [-5.95, -5.2, -4.2, -3.2, -2.5, -2.15, -1.9]
def coat(p):
    d = tube(p, ZS, [1.30, 1.20, 1.06, 1.04, 1.06, .96, .66], [.80, .76, .70, .68, .62, .56, .50], .035)
    d = smin(d, capsule(side(p), (.55, .12, -2.18), (1.06, .10, -2.42), .34, .36), .25); d = smin(d, capsule(side(p), (1.08, .10, -2.46), (1.40, .02, -3.62), .37, .34), .16)
    d = smin(d, ellipsoid(p, (0, .30, -2.62), (1.02, .80, .80)), .34)
    d = smax(d, -(p[..., 2] + 5.92), .05); return smax(d, -np.maximum.reduce([np.abs(p[..., 0]) - np.interp(p[..., 2], [-2.95, -2.0], [.015, .17]), p[..., 1] + .1, -2.95 - p[..., 2]]), .03)
solid('kurta', coat, (-1.95, -1.0, -6.1), (1.95, 1.45, -1.70), .030, purple, parent=root)
ring = lambda p, a, b, r, z0, z1: smax(np.abs(np.hypot(p[..., 0] / a, (p[..., 1] - .33) / b) - 1) * min(a, b) - r, np.abs(p[..., 2] - (z0 + z1) / 2 - .16 * (p[..., 1] - .33)) - (z1 - z0) / 2, .03)
solid('collar', lambda p: smax(ring(p, .83, .80, .036, -2.22, -1.76), -np.maximum(np.abs(p[..., 0]) - .15, p[..., 1] + .1), .03), (-1, -.7, -2.4), (1, 1.4, -1.5), .02, plain, parent=root)
solid('tee', lambda p: smax(tube(p, ZS, [1.0] * 5 + [.84, .60], [.62, .62, .6, .60, .545, .49, .40]), p[..., 1] + .1, .02), (-.5, -.8, -3.3), (.5, .1, -1.8), .025, dark, parent=root)
solid('strip', lambda p: smax(np.abs(p[..., 0]) - .085, np.abs(coat(np.stack([p[..., 0] * 0 + .12, p[..., 1], p[..., 2]], -1))) - .025, .02) + np.where((p[..., 2] < -3.75) | (p[..., 2] > -2.92) | (p[..., 1] > 0), 1, 0), (-.2, -.9, -3.85), (.2, -.2, -2.85), .012, plain, parent=root)
for i in range(6):
    z = -2.98 - i * .135; y = -.9
    for _ in range(25): y += float(coat(V(.12, y, z)[None])[0]) * .9
    c = V(0, y - .03, z); solid('stud', lambda p: sphere(p, c, .026), c - .04, c + .04, .008, gold, parent=root)
def arm(p): return path(side(p), [(1.36, .03, -3.5), (1.44, -.06, -4.15), (1.43, -.20, -4.72)], [.20, .185, .145], .08)
def hand(p):
    q = side(p); d = ellipsoid(q, (1.43, -.25, -5.0), (.135, .19, .25))
    for i, (y, l) in enumerate(((-.40, .30), (-.30, .36), (-.20, .35), (-.10, .28))): d = smin(d, path(q, [(1.43, y + .02, -5.12), (1.42, y, -5.12 - l * .6), (1.37, y + .02, -5.12 - l)], [.062, .058, .050], .03), .035)
    return smin(d, path(q, [(1.40, -.36, -4.90), (1.34, -.47, -5.05), (1.33, -.48, -5.20)], [.07, .064, .052], .04), .06)
solid('arms', lambda p: smin(arm(p), hand(p), .10), (-1.75, -.75, -5.65), (1.75, .4, -3.3), .022, skin, flesh, root)
solid('cuffs', lambda p: smax(capsule(side(p), (1.385, .03, -3.55), (1.43, -.02, -3.88), .375, .37), np.maximum(-(p[..., 2] + 3.90 + .1 * (side(p)[..., 0] - 1.4)), p[..., 2] + 3.52), .05), (-1.9, -.5, -4.05), (1.9, .55, -3.4), .024, dark, parent=root)
solid('strap', lambda p: smax(arm(p) - .035, np.abs(p[..., 2] + 4.62) - .055, .02) + np.where(p[..., 0] < 0, 1, 0), (1.1, -.5, -4.75), (1.75, .2, -4.5), .012, material('strap', '#1c1613', .5), parent=root)
solid('watch', lambda p: ellipsoid(p, (1.60, -.20, -4.62), (.035, .085, .085)), (1.5, -.33, -4.75), (1.68, -.08, -4.5), .008, gold, parent=root)
def legs(p):
    q = side(p); d = path(q, [(.50, .10, -5.5), (.60, .08, -6.6), (.68, .10, -7.7)], [.50, .50, .46], .02); return smax(d + .022 * np.sin(p[..., 2] * 7 + p[..., 0] * 5) * step(-6.2, -7.3, p[..., 2]), -(p[..., 2] + 7.72), .06)
solid('trousers', legs, (-1.3, -.7, -7.85), (1.3, .9, -5.2), .032, linen, parent=root)
def foot(p):
    q = side(p) - V(.70, .0, 0); q = rot(q, 'z', 16); return q
def shoe(p): q = foot(p); d = smin(ellipsoid(q, (0, -.34, -7.98), (.31, .52, .24)), ellipsoid(q, (0, .14, -7.86), (.27, .33, .34)), .2); return smax(d, -(p[..., 2] + 8.10), .03)
def shoe_tint(v):
    q = foot(v); c = np.tile(np.array(srgb('#f1ece2')), (len(v), 1)); s = q[:, 1] * .86 + (q[:, 2] + 7.9) * .55; m = np.zeros(len(v))
    for k in (-.02, .10, .22): m = np.maximum(m, step(.034, .024, np.abs(s - k)))
    m *= (np.abs(q[:, 0]) > .15) * step(-8.08, -8.04, v[:, 2]) * step(-7.72, -7.78, v[:, 2]); return c * (1 - m[:, None]) + np.array(srgb('#7d2436')) * m[:, None]
solid('shoes', shoe, (-1.35, -1.05, -8.15), (1.35, .65, -7.4), .016, material('leather', tint=True, rough=.5), shoe_tint, root)
def sole(p): q = foot(p); d = smin(ellipsoid(q, (0, -.34, -8.15), (.36, .58, .5)), ellipsoid(q, (0, .14, -8.15), (.32, .38, .5)), .2); return smax(d, np.abs(p[..., 2] + 8.15) - .075, .04)
solid('soles', sole, (-1.4, -1.1, -8.3), (1.4, .7, -8.0), .018, material('gum', '#b9834f', .55), parent=root)
lace = material('lace', '#fbf8f0', .7)
for sx in (-1, 1):
    for i in range(4):
        y0 = -.42 + i * .13; pts = []
        for x in np.linspace(-.15, .15, 5):
            z = -7.3
            for _ in range(40):
                q = rot(V(x, y0, z), 'z', -16) + V(.70, 0, 0); z -= float(shoe(q[None])[0]) * .8
            q = rot(V(x, y0, z + .012), 'z', -16) + V(.70, 0, 0); pts.append((q[0] * sx, q[1], q[2]))
        P = np.array(pts); solid('lace', lambda p: path(p, [tuple(a) for a in P], [.026] * 5, .01), P.min(0) - .05, P.max(0) + .05, .011, lace, parent=root)
cam = studio((w, h), samples, cam=(0, -40, -2.6), target=(0, 0, -3.12), lens=117)
light((-7, -11, 6), 6, 2300, '#fff1df', (0, 0, -3)); light((8.5, -9, -1), 7, 620, '#cfe6da', (0, 0, -4)); light((7, 8, 3), 5, 1500, '#9fd9b6', (0, 0, -3)); light((-7, 8, 2), 5, 900, '#ffd9b0', (0, 0, -4)); light((0, -12, -9), 8, 300, '#ffffff', (0, 0, -6))
rig = orbit()
for a in angles:
    rig.rotation_euler[2] = -math.radians(a); bpy.context.scene.render.filepath = f'{out}_{a:03.0f}.png'; bpy.ops.render.render(write_still=True)
