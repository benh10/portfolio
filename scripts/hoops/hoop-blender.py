# Outdoor park hoop, modeled to the game's numbers (meters, Y-up after export).
# Blender is Z-up: game (x, y, z) -> blender (x, -z, y).
import bpy, bmesh, math
from mathutils import Vector, Matrix
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene

RIM_Y, RIM_R, BOARD_Z = 3.05, 0.25, -0.42
BW, BH, BB = 1.83, 1.07, 2.92
def G(x, y, z):  # game coords -> blender
    return Vector((x, -z, y))

def mat(name, col, rough=0.5, metal=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*col, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    return m
def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple(((v+0.055)/1.055)**2.4 if v > 0.04045 else v/12.92 for v in c)
STEEL = mat("pole", srgb("#2c3a35"), 0.55, 0.6)      # park green-black steel
BOARD = mat("board", srgb("#f2efe8"), 0.45, 0.1)     # painted steel, off-white
TRIM = mat("trim", srgb("#ef6a2a"), 0.5, 0.1)        # brand orange markings
RIM = mat("rim", srgb("#ef6a2a"), 0.35, 0.5)
BOLT = mat("bolt", srgb("#8d9290"), 0.35, 0.9)
BASE = mat("footing", srgb("#9a968c"), 0.9, 0.0)

def obj(name, me, m):
    o = bpy.data.objects.new(name, me); S.collection.objects.link(o)
    o.data.materials.append(m); return o
def bevel(o, w, seg=3):
    md = o.modifiers.new("b", "BEVEL"); md.width = w; md.segments = seg; md.limit_method = 'ANGLE'
    return o
def box(name, m, size, at, bw=0.004):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x*size[0], v.co.y*size[1], v.co.z*size[2]))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); o = obj(name, me, m); o.location = at
    return bevel(o, bw) if bw > 0 else o

# --- gooseneck pole: square steel tube along a curve ---------------------------
PZ = BOARD_Z - 1.15              # pole stands 1.15 m behind the board face
top = 3.55
pts = [G(0, 0, PZ), G(0, 2.6, PZ), G(0, top, PZ), G(0, top + 0.05, PZ + 0.35),
       G(0, BB + BH*0.62, BOARD_Z - 0.32)]
cu = bpy.data.curves.new("neck", "CURVE"); cu.dimensions = '3D'
sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
for p, co in zip(sp.bezier_points, pts):
    p.co = co; p.handle_left_type = p.handle_right_type = 'AUTO'
cu.bevel_mode = 'OBJECT'
prof = bpy.data.curves.new("prof", "CURVE"); ps = prof.splines.new('POLY'); ps.points.add(3)
r = 0.06
for i, (x, y) in enumerate([(-r, -r), (r, -r), (r, r), (-r, r)]): ps.points[i].co = (x, y, 0, 1)
ps.use_cyclic_u = True
po = bpy.data.objects.new("prof", prof); S.collection.objects.link(po)
cu.bevel_object = po; cu.use_fill_caps = True; cu.resolution_u = 16
neck = obj("pole", cu, STEEL)
bpy.context.view_layer.objects.active = neck; neck.select_set(True)
bpy.ops.object.convert(target='MESH'); bpy.data.objects.remove(po)
bevel(neck, 0.012, 2)
# base plate + concrete footing
box("plate", STEEL, (0.34, 0.34, 0.02), G(0, 0.01, PZ), 0.005)
box("footing", BASE, (0.6, 0.6, 0.06), G(0, -0.02, PZ), 0.02)
for dx in (-0.13, 0.13):
    for dz in (-0.13, 0.13):
        box("nut", BOLT, (0.03, 0.03, 0.03), G(dx, 0.035, PZ + dz), 0.006)

# --- backboard: rectangular painted steel with a rolled frame -----------------
bz = BOARD_Z - 0.02
box("board", BOARD, (BW, 0.04, BH), G(0, BB + BH/2, bz), 0.012)
# frame channel on the back
box("frame", STEEL, (BW - 0.06, 0.05, 0.05), G(0, BB + 0.06, bz - 0.04), 0.008)
box("frame", STEEL, (BW - 0.06, 0.05, 0.05), G(0, BB + BH - 0.06, bz - 0.04), 0.008)
for x in (-BW/2 + 0.06, 0, BW/2 - 0.06):
    box("frame", STEEL, (0.05, 0.05, BH - 0.1), G(x, BB + BH/2, bz - 0.04), 0.008)
# painted border + shooter square (thin raised paint)
t, fz = 0.05, BOARD_Z + 0.0015
def frame(w, h, cy, m, name):
    box(name, m, (w, 0.003, t), G(0, cy + h/2 - t/2, fz), 0.0)
    box(name, m, (w, 0.003, t), G(0, cy - h/2 + t/2, fz), 0.0)
    box(name, m, (t, 0.003, h - 2*t), G(-w/2 + t/2, cy, fz), 0.0)
    box(name, m, (t, 0.003, h - 2*t), G(w/2 - t/2, cy, fz), 0.0)
frame(BW - 0.02, BH - 0.02, BB + BH/2, TRIM, "border")
frame(0.59, 0.45, RIM_Y + 0.15 + 0.225, TRIM, "square")
# face bolts
for x in (-0.66, -0.22, 0.22, 0.66):
    for y in (BB + 0.13, BB + BH - 0.13):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.012, segments=12, ring_count=6,
                                             location=G(x, y, BOARD_Z + 0.002))
        b = bpy.context.object; b.scale = (1, 0.35, 1); b.name = "bolt"; b.data.materials.append(BOLT)

# --- rim: solid rod ring, mounting plate with gussets, net hooks -------------
bpy.ops.mesh.primitive_torus_add(major_radius=RIM_R + 0.008, minor_radius=0.009,
                                 major_segments=64, minor_segments=12, location=G(0, RIM_Y, 0))
rim = bpy.context.object; rim.name = "rim"; rim.data.materials.append(RIM)
box("rimplate", RIM, (0.26, 0.012, 0.15), G(0, RIM_Y - 0.06, BOARD_Z + 0.006), 0.003)
depth = -BOARD_Z - RIM_R
box("rimarm", RIM, (0.11, depth, 0.012), G(0, RIM_Y - 0.008, BOARD_Z + depth/2 + 0.01), 0.002)
for x in (-0.05, 0.05):
    bm = bmesh.new()
    v = [bm.verts.new(G(x, RIM_Y - 0.012, BOARD_Z + 0.012)), bm.verts.new(G(x, RIM_Y - 0.012, BOARD_Z + depth)),
         bm.verts.new(G(x, RIM_Y - 0.13, BOARD_Z + 0.012))]
    f = bm.faces.new(v); bmesh.ops.solidify(bm, geom=[f], thickness=0.008)
    me = bpy.data.meshes.new("gusset"); bm.to_mesh(me); obj("gusset", me, RIM)
for i in range(16):
    a = (i + 0.5) / 16 * math.tau
    p = G(math.cos(a) * (RIM_R + 0.008), RIM_Y - 0.012, math.sin(a) * (RIM_R + 0.008))
    bpy.ops.mesh.primitive_torus_add(major_radius=0.008, minor_radius=0.0025, major_segments=10,
                                     minor_segments=5, location=p, rotation=(math.pi/2, 0, -a))
    h = bpy.context.object; h.name = "hook"; h.data.materials.append(RIM)

for o in S.objects:
    if o.type == 'MESH':
        for p in o.data.polygons: p.use_smooth = True
        o.data.set_sharp_from_angle(angle=math.radians(35)) if hasattr(o.data, "set_sharp_from_angle") else None

# join by material to keep draw calls low
bpy.ops.object.select_all(action='DESELECT')
for o in S.objects:
    if o.type == 'MESH':
        bpy.context.view_layer.objects.active = o; o.select_set(True)
        for md in list(o.modifiers):
            try: bpy.ops.object.modifier_apply(modifier=md.name)
            except RuntimeError: o.modifiers.remove(md)
        o.select_set(False)
by = {}
for o in S.objects:
    if o.type == 'MESH': by.setdefault(o.data.materials[0].name, []).append(o)
for name, objs in by.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); objs[0].name = name
bpy.ops.export_scene.gltf(filepath="/tmp/hoopblend/hoop.glb", export_format='GLB', export_yup=True,
                          export_apply=True, export_normals=True)
bpy.ops.wm.save_as_mainfile(filepath="/tmp/hoopblend/hoop.blend")
