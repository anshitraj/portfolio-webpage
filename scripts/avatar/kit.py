"""Small modelling kit: signed distance shapes to a mesh, hair strands, materials, render set-up."""
import bpy, numpy as np, math

def srgb(h):
    c = np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255
    return tuple(np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)) + (1.0,)

# ── shapes. p is (..., 3)
def V(*a): return np.array(a, dtype=np.float32)
def sphere(p, c, r): return np.linalg.norm(p - V(*c), axis=-1) - r
def ellipsoid(p, c, r):
    q = p - V(*c); r = V(*r); k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / (r * r), axis=-1)
    return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
def capsule(p, a, b, r0, r1=None):
    r1 = r0 if r1 is None else r1; a, b = V(*a), V(*b); ab = b - a
    t = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1); return np.linalg.norm(p - a - t[..., None] * ab, axis=-1) - (r0 + (r1 - r0) * t)
def path(p, pts, rs, k=.02):
    d = None
    for i in range(len(pts) - 1):
        e = capsule(p, pts[i], pts[i + 1], rs[i], rs[i + 1]); d = e if d is None else smin(d, e, k)
    return d
def smin(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
def smax(a, b, k): return -smin(-a, -b, k)
def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def lens2(x, z, a, up, lo):
    """Almond from two arcs. Half width a, heights up and lo."""
    R1 = (a * a + up * up) / (2 * up); R2 = (a * a + lo * lo) / (2 * lo)
    return np.maximum(np.hypot(x, z - (up - R1)) - R1, np.hypot(x, z + (lo - R2)) - R2)
def rot(v, axis, deg):
    t = math.radians(deg); c, s = math.cos(t), math.sin(t); x, y, z = v[..., 0], v[..., 1], v[..., 2]
    return np.stack({'x': (x, c * y - s * z, s * y + c * z), 'y': (c * x + s * z, y, -s * x + c * z), 'z': (c * x - s * y, s * x + c * y, z)}[axis], -1)

def surface(f, lo, hi, h):
    """Naive surface nets, then two Newton steps on to the exact surface."""
    lo, hi = V(*lo), V(*hi); n = np.ceil((hi - lo) / h).astype(int) + 1
    ax = [lo[i] + h * np.arange(n[i], dtype=np.float32) for i in range(3)]
    d = np.empty(n, np.float32)
    for i in range(0, n[0], 24):
        d[i:i + 24] = f(np.stack(np.meshgrid(ax[0][i:i + 24], ax[1], ax[2], indexing='ij'), -1))
    s = d < 0; c = np.zeros(n - 1, np.int8)
    corner = [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]
    cut = lambda a, o: a[o[0]:a.shape[0] - 1 + o[0], o[1]:a.shape[1] - 1 + o[1], o[2]:a.shape[2] - 1 + o[2]]
    for o in corner: c += cut(s, o)
    cell = (c > 0) & (c < 8); idx = np.full(cell.shape, -1, np.int64); idx[cell] = np.arange(cell.sum()); ijk = np.argwhere(cell)
    acc = np.zeros((len(ijk), 3), np.float32); cnt = np.zeros(len(ijk), np.float32)
    val = {o: cut(d, o)[cell] for o in corner}
    for a in corner:
        for x in range(3):
            if a[x]: continue
            b = tuple(v + (q == x) for q, v in enumerate(a)); da, db = val[a], val[b]; m = (da < 0) != (db < 0)
            t = np.where(m, da / np.where(m, da - db, 1), 0); q = np.tile(V(*a), (len(ijk), 1)); q[:, x] += t; acc[m] += q[m]; cnt[m] += 1
    v = lo + h * (ijk + acc / cnt[:, None]); faces = []
    for x in range(3):
        u, w = (x + 1) % 3, (x + 2) % 3; sl = [slice(None)] * 3; sl[x] = slice(0, -1); sr = [slice(None)] * 3; sr[x] = slice(1, None)
        a, b = s[tuple(sl)], s[tuple(sr)]; e = np.argwhere(a != b); e = e[(e[:, u] > 0) & (e[:, w] > 0) & (e[:, u] < n[u] - 1) & (e[:, w] < n[w] - 1)]
        def at(du, dw): q = e.copy(); q[:, u] -= du; q[:, w] -= dw; return idx[q[:, 0], q[:, 1], q[:, 2]]
        quad = np.stack([at(1, 1), at(0, 1), at(0, 0), at(1, 0)], 1); flip = ~a[e[:, 0], e[:, 1], e[:, 2]]; quad[flip] = quad[flip][:, ::-1]; faces.append(quad)
    v = v.astype(np.float32)
    for _ in range(2):
        g = grad(f, v); v -= np.clip(f(v), -h, h)[:, None] * g
    return v, np.concatenate(faces)
def grad(f, v, e=2e-3):
    g = np.stack([f(v + V(*(e * (i == q) for q in range(3)))) - f(v - V(*(e * (i == q) for q in range(3)))) for i in range(3)], -1)
    return g / np.maximum(np.linalg.norm(g, axis=-1, keepdims=True), 1e-9)

# ── into Blender
def mesh(name, v, faces, mat, colour=None, parent=None):
    me = bpy.data.meshes.new(name); faces = np.asarray(faces); k = faces.shape[1]
    me.vertices.add(len(v)); me.vertices.foreach_set('co', np.asarray(v, np.float32).ravel())
    me.loops.add(faces.size); me.loops.foreach_set('vertex_index', faces.astype(np.int32).ravel())
    me.polygons.add(len(faces)); me.polygons.foreach_set('loop_start', np.arange(len(faces), dtype=np.int32) * k); me.update(calc_edges=True); me.validate()
    me.shade_smooth()
    if colour is not None:
        a = me.color_attributes.new('tint', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.asarray(colour, np.float32).ravel())
    ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob); ob.data.materials.append(mat); ob.parent = parent; return ob
def solid(name, f, lo, hi, h, mat, colour=None, parent=None):
    v, q = surface(f, lo, hi, h); return mesh(name, v, q, mat, colour(v) if colour else None, parent)
def strands(name, pts, radius, mat, parent=None):
    """pts (n, m, 3), radius (n, m)"""
    n, m, _ = pts.shape; hc = bpy.data.hair_curves.new(name); hc.add_curves([m] * n)
    hc.attributes['position'].data.foreach_set('vector', pts.astype(np.float32).ravel())
    a = hc.attributes.get('radius') or hc.attributes.new('radius', 'FLOAT', 'POINT'); a.data.foreach_set('value', radius.astype(np.float32).ravel())
    ob = bpy.data.objects.new(name, hc); bpy.context.collection.objects.link(ob); hc.materials.append(mat); ob.parent = parent; return ob

def material(name, colour='#ffffff', rough=.5, tint=False, noise=None, **inputs):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(colour); b.inputs['Roughness'].default_value = rough
    for k, v in inputs.items(): b.inputs[k.replace('_', ' ')].default_value = v
    if tint: a = t.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'tint'; t.links.new(a.outputs[0], b.inputs['Base Color'])
    if noise:
        n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = noise[0]; n.inputs['Detail'].default_value = 3
        u = t.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = noise[1]; u.inputs['Distance'].default_value = .02; t.links.new(n.outputs[0], u.inputs['Height']); t.links.new(u.outputs[0], b.inputs['Normal'])
    return m
def hair_material(name, colour, rough=.38):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); o = t.nodes.new('ShaderNodeOutputMaterial'); h = t.nodes.new('ShaderNodeBsdfHairPrincipled')
    h.parametrization = 'COLOR'; h.inputs['Color'].default_value = srgb(colour); h.inputs['Roughness'].default_value = rough; h.inputs['Radial Roughness'].default_value = .5; h.inputs['Random Roughness'].default_value = .2
    t.links.new(h.outputs[0], o.inputs[0]); return m

def studio(size, samples, ortho=None, cam=(0, -14, 0), target=(0, 0, 0), lens=85):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; p = bpy.context.preferences.addons['cycles'].preferences
    for kind in ('OPTIX', 'CUDA'):
        try: p.compute_device_type = kind; p.get_devices()
        except Exception: continue
        if any(d.type == kind for d in p.devices):
            for d in p.devices: d.use = d.type == kind
            s.cycles.device = 'GPU'; print('render on', kind); break
    s.cycles.samples = samples; s.cycles.use_denoising = True; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .02
    s.render.use_persistent_data = True; s.render.film_transparent = True; s.render.resolution_x, s.render.resolution_y = size
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.55, .62, .6, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .32
    c = bpy.data.cameras.new('cam'); c.lens = lens; ob = bpy.data.objects.new('cam', c); bpy.context.collection.objects.link(ob); ob.location = cam; s.camera = ob
    aim(ob, target)
    if ortho: c.type = 'ORTHO'; c.ortho_scale = ortho
    return ob
def aim(ob, target):
    from mathutils import Vector
    ob.rotation_euler = (Vector(target) - Vector(ob.location)).to_track_quat('-Z', 'Y').to_euler()
def light(loc, size, power, colour, target=(0, 0, 0)):
    l = bpy.data.lights.new('l', 'AREA'); l.size = size; l.energy = power; l.color = srgb(colour)[:3]; ob = bpy.data.objects.new('l', l); bpy.context.collection.objects.link(ob); ob.location = loc; aim(ob, target); return ob

def orbit():
    """Everything that is not the model, on one turntable. Moving the camera and lights instead of the
    figure gives the same picture, and Cycles keeps the hair it has already prepared."""
    rig = bpy.data.objects.new('rig', None); bpy.context.collection.objects.link(rig)
    for o in bpy.data.objects:
        if o.type in ('CAMERA', 'LIGHT'): o.parent = rig
    return rig
