"""
English Adventure Academy — Lantern Floor 3D Cinema Studio (Blender 5.3 EEVEE)
==============================================================================
Builds and renders 3 Pixar/Tangled-inspired 1920x1080 30fps 3D cinematic sequences
for season2/floor.html into C:\\UE5_Lantern_Renders\\:
  1. SEQ_01_LanternBay_Loop (180 frames / 6.0s seamless loop, 16:9 twilight bay)
  2. SEQ_02_VS_Clash        (75 frames  / 2.5s 1v1 energy clash on pure black)
  3. SEQ_03_Victory_Lanterns(90 frames  / 3.0s sky lantern & firework release on pure black)
"""

import os
import sys
import math
import random
import bpy
import bmesh
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
MODE = "preview"
ONLY = "all"
OUT_ROOT = r"C:\UE5_Lantern_Renders"
for i, a in enumerate(argv):
    if a == "--mode" and i + 1 < len(argv):
        MODE = argv[i + 1].lower()
    elif a == "--only" and i + 1 < len(argv):
        ONLY = argv[i + 1].lower()
    elif a == "--out" and i + 1 < len(argv):
        OUT_ROOT = argv[i + 1]

os.makedirs(OUT_ROOT, exist_ok=True)

TEAM_HEX = [
    (0.98, 0.24, 0.56),  # Vibrant Pink  #FA3D8F
    (0.18, 0.56, 1.00),  # Vibrant Blue  #2E8FFF
    (1.00, 0.62, 0.08),  # Warm Amber    #FF9E14
    (0.12, 0.80, 0.52),  # Lush Emerald  #1FCC85
]
GOLD_DEEP = (1.00, 0.54, 0.08)
GOLD_WARM = (1.00, 0.72, 0.20)
CYAN_GLOW = (0.14, 0.90, 0.88)


def reset_scene(width=1920, height=1080, fps=30, samples=24, glare_strength=0.45, glare_threshold=1.0, glare_size=0.65):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = 'BLENDER_EEVEE'
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.resolution_percentage = 100
    scene.render.fps = fps
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGB'
    scene.render.image_settings.compression = 15

    scene.eevee.taa_render_samples = samples
    try:
        scene.eevee.use_raytracing = True
    except Exception:
        pass

    try:
        scene.view_settings.view_transform = 'AgX'
        scene.view_settings.look = 'AgX - Punchy'
    except Exception:
        pass
    scene.view_settings.exposure = 0.0

    # Silky circular Bloom glare (Blender 5.3 Title-Case enum values!)
    ng = bpy.data.node_groups.new("CinemaBloom", "CompositorNodeTree")
    scene.compositing_node_group = ng
    ng.interface.new_socket("Image", in_out='OUTPUT', socket_type='NodeSocketColor')
    rl = ng.nodes.new("CompositorNodeRLayers")
    gl = ng.nodes.new("CompositorNodeGlare")
    out = ng.nodes.new("NodeGroupOutput")
    gl.inputs["Type"].default_value = 'Bloom'
    gl.inputs["Quality"].default_value = 'High'
    gl.inputs["Threshold"].default_value = glare_threshold
    gl.inputs["Smoothness"].default_value = 0.25
    gl.inputs["Strength"].default_value = glare_strength
    gl.inputs["Saturation"].default_value = 1.25
    gl.inputs["Size"].default_value = glare_size
    ng.links.new(rl.outputs["Image"], gl.inputs["Image"])
    ng.links.new(gl.outputs["Image"], out.inputs["Image"])

    world = bpy.data.worlds.new("CinemaWorld")
    scene.world = world
    return scene


def make_emission_mat(name, color, strength=4.0):
    mat = bpy.data.materials.new(name)
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (color[0], color[1], color[2], 1.0)
    em.inputs["Strength"].default_value = strength
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return mat


def make_paper_lantern_mat(name, base_col, strength=3.6):
    """Rich Tangled-style paper lantern shader: glowing candle belly, deep saturated paper dome, subtle horizontal paper ribs."""
    mat = bpy.data.materials.new(name)
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")

    # Vertical gradient: warm bright golden flame near bottom -> rich team/amber color -> deeper shaded top
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.08
    ramp.color_ramp.elements[0].color = (
        min(1.0, base_col[0] * 0.45 + 0.55),
        min(1.0, base_col[1] * 0.45 + 0.50),
        min(1.0, base_col[2] * 0.45 + 0.25),
        1.0
    )
    e1 = ramp.color_ramp.elements.new(0.45)
    e1.color = (base_col[0], base_col[1], base_col[2], 1.0)
    ramp.color_ramp.elements[1].position = 0.92
    ramp.color_ramp.elements[1].color = (base_col[0] * 0.45, base_col[1] * 0.42, base_col[2] * 0.45, 1.0)

    # Subtle paper-lantern ribs via Wave texture
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.wave_type = 'BANDS'
    wave.bands_direction = 'Z'
    wave.inputs["Scale"].default_value = 5.5
    wave.inputs["Distortion"].default_value = 0.0
    mix_rib = nt.nodes.new("ShaderNodeMix")
    mix_rib.data_type = 'RGBA'
    mix_rib.blend_type = 'MULTIPLY'
    mix_rib.inputs["Factor"].default_value = 0.22
    mix_rib.inputs[7].default_value = (0.55, 0.45, 0.38, 1.0)

    # Strength gradient (brighter at candle core, softer at top)
    sramp = nt.nodes.new("ShaderNodeMapRange")
    sramp.inputs["From Min"].default_value = 0.0
    sramp.inputs["From Max"].default_value = 1.0
    sramp.inputs["To Min"].default_value = strength * 1.45
    sramp.inputs["To Max"].default_value = strength * 0.65

    nt.links.new(tc.outputs["Generated"], sep.inputs["Vector"])
    nt.links.new(tc.outputs["Generated"], wave.inputs["Vector"])
    nt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
    nt.links.new(sep.outputs["Z"], sramp.inputs["Value"])
    nt.links.new(ramp.outputs["Color"], mix_rib.inputs[6])
    nt.links.new(wave.outputs["Fac"], mix_rib.inputs["Factor"])
    nt.links.new(mix_rib.outputs[2], em.inputs["Color"])
    nt.links.new(sramp.outputs["Result"], em.inputs["Strength"])
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return mat


def make_pbr_mat(name, color, roughness=0.5, metallic=0.0, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name)
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (color[0], color[1], color[2], 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if emission is not None and emission_strength > 0:
        bsdf.inputs["Emission Color"].default_value = (emission[0], emission[1], emission[2], 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def create_crafted_lantern_mesh(name="CraftedLantern", paper_mat=None, frame_mat=None):
    """Multi-material 3D Pixar paper lantern: glowing paper body (slot 0) + carved wooden top cap & bottom rim (slot 1)."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    segs = 14

    def add_lathe(rings, mat_idx, cap_top=False, cap_bot=False):
        vrings = []
        for z, r in rings:
            ring = []
            for s in range(segs):
                a = 2.0 * math.pi * s / segs
                ring.append(bm.verts.new((math.cos(a) * r, math.sin(a) * r, z)))
            vrings.append(ring)
        for i in range(len(vrings) - 1):
            r1, r2 = vrings[i], vrings[i + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                f = bm.faces.new((r1[s], r1[sn], r2[sn], r2[s]))
                f.material_index = mat_idx
                f.smooth = True
        if cap_top:
            f = bm.faces.new(vrings[-1])
            f.material_index = mat_idx
        if cap_bot:
            f = bm.faces.new(list(reversed(vrings[0])))
            f.material_index = mat_idx

    # Slot 0: Glowing paper lantern body (classic rounded Tangled silhouette)
    add_lathe([
        (-0.46, 0.25),
        (-0.36, 0.34),
        (-0.08, 0.43),
        (0.24, 0.46),
        (0.46, 0.39),
        (0.58, 0.27),
    ], mat_idx=0)

    # Slot 1: Dark carved wooden bottom ring & top crown cap
    add_lathe([
        (-0.56, 0.23),
        (-0.56, 0.28),
        (-0.45, 0.29),
        (-0.45, 0.24),
    ], mat_idx=1)
    add_lathe([
        (0.56, 0.29),
        (0.64, 0.31),
        (0.71, 0.16),
        (0.75, 0.05),
    ], mat_idx=1, cap_top=True)

    bm.to_mesh(mesh)
    bm.free()
    if paper_mat:
        mesh.materials.append(paper_mat)
    if frame_mat:
        mesh.materials.append(frame_mat)
    return mesh


def create_beveled_tile_mesh(name="BeveledTile", sx=1.74, sy=1.74, sz=0.14):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=bm.verts)
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=0.06, segments=3, affect='EDGES', clamp_overlap=True)
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons:
        p.use_smooth = True
    return mesh


def create_star_spark_mesh(name="DiamondSpark"):
    """Crisp 3D 6-point diamond star shard for magical sparkles & fireworks."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    pts = [
        (0, 0, 0.32), (0, 0, -0.32),
        (0.14, 0, 0), (-0.14, 0, 0),
        (0, 0.14, 0), (0, -0.14, 0),
    ]
    v = [bm.verts.new(p) for p in pts]
    faces = [
        (0, 2, 4), (0, 4, 3), (0, 3, 5), (0, 5, 2),
        (1, 4, 2), (1, 3, 4), (1, 5, 3), (1, 2, 5),
    ]
    for f in faces:
        bm.faces.new([v[i] for i in f])
    bm.to_mesh(mesh)
    bm.free()
    return mesh


def add_camera(scene, location, target, lens=28.0):
    cam_data = bpy.data.cameras.new("HeroCam")
    cam_data.lens = lens
    cam_data.clip_end = 500.0
    cam_obj = bpy.data.objects.new("HeroCam", cam_data)
    scene.collection.objects.link(cam_obj)
    cam_obj.location = Vector(location)
    direction = Vector(target) - Vector(location)
    cam_obj.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
    scene.camera = cam_obj
    return cam_obj


def add_light(scene, name, ltype, loc, energy, color=(1, 1, 1), size=2.0, rot=(0, 0, 0), shadow=False):
    ld = bpy.data.lights.new(name, type=ltype)
    ld.energy = energy
    ld.color = color
    ld.use_shadow = shadow
    if ltype == 'POINT':
        ld.shadow_soft_size = size
    elif ltype == 'AREA':
        ld.size = size
    obj = bpy.data.objects.new(name, ld)
    scene.collection.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = rot
    return obj


# ============================================================================
# SCENE 1: LANTERN FESTIVAL BAY (180-frame / 6.0s SEAMLESS LOOP)
# ============================================================================
def build_and_render_seq1():
    print("\n=== Building SEQ_01: Pixar Lantern Festival Bay (Seamless 6s Loop) ===")
    scene = reset_scene(
        width=1920, height=1080, fps=30,
        samples=24 if MODE == "preview" else 18,
        glare_strength=0.64, glare_threshold=0.82, glare_size=0.74
    )
    scene.frame_start = 1
    scene.frame_end = 180

    # --- 1. Rich Twilight Jewel Sky + Procedural Glowing Northern Lights Aurora ---
    nt = scene.world.node_tree
    nt.nodes.clear()
    w_out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = (0.04, 0.16, 0.28, 1.0)
    e1 = ramp.color_ramp.elements.new(0.08)
    e1.color = (0.08, 0.28, 0.39, 1.0)    # luminous teal-aqua horizon glow
    e2 = ramp.color_ramp.elements.new(0.24)
    e2.color = (0.018, 0.075, 0.20, 1.0)  # deep storybook twilight blue
    ramp.color_ramp.elements[1].position = 0.56
    ramp.color_ramp.elements[1].color = (0.005, 0.016, 0.068, 1.0)

    # Procedural Northern Lights Aurora baked right into World Sky (reflects in water too!)
    au_wave = nt.nodes.new("ShaderNodeTexWave")
    au_wave.wave_type = 'BANDS'
    au_wave.bands_direction = 'DIAGONAL'
    au_wave.inputs["Scale"].default_value = 2.8
    au_wave.inputs["Distortion"].default_value = 6.5
    au_wave.inputs["Detail"].default_value = 3.0
    # Vertical altitude mask for aurora (World Generated Z: horizon=0.0, top of 26mm frame=~0.35)
    au_alt = nt.nodes.new("ShaderNodeValToRGB")
    au_alt.color_ramp.elements[0].position = 0.06
    au_alt.color_ramp.elements[0].color = (0.0, 0.0, 0.0, 1.0)
    am1 = au_alt.color_ramp.elements.new(0.18)
    am1.color = (1.0, 1.0, 1.0, 1.0)
    au_alt.color_ramp.elements[1].position = 0.36
    au_alt.color_ramp.elements[1].color = (0.0, 0.0, 0.0, 1.0)
    # Aurora threshold so ribbons feel wispy & organic
    au_thresh = nt.nodes.new("ShaderNodeMapRange")
    au_thresh.inputs["From Min"].default_value = 0.38
    au_thresh.inputs["From Max"].default_value = 0.88
    au_thresh.inputs["To Min"].default_value = 0.0
    au_thresh.inputs["To Max"].default_value = 0.72
    au_mul = nt.nodes.new("ShaderNodeMath")
    au_mul.operation = 'MULTIPLY'
    # Emerald-turquoise to soft sky-cyan aurora palette
    au_col = nt.nodes.new("ShaderNodeValToRGB")
    au_col.color_ramp.elements[0].position = 0.08
    au_col.color_ramp.elements[0].color = (0.04, 0.88, 0.62, 1.0)
    au_col.color_ramp.elements[1].position = 0.30
    au_col.color_ramp.elements[1].color = (0.24, 0.56, 1.00, 1.0)
    # Add aurora on top of twilight sky
    sky_add = nt.nodes.new("ShaderNodeMix")
    sky_add.data_type = 'RGBA'
    sky_add.blend_type = 'ADD'

    nt.links.new(tc.outputs["Generated"], sep.inputs["Vector"])
    nt.links.new(tc.outputs["Generated"], au_wave.inputs["Vector"])
    nt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
    nt.links.new(sep.outputs["Z"], au_alt.inputs["Fac"])
    nt.links.new(sep.outputs["Z"], au_col.inputs["Fac"])
    nt.links.new(au_wave.outputs["Fac"], au_thresh.inputs["Value"])
    nt.links.new(au_alt.outputs["Color"], au_mul.inputs[0])
    nt.links.new(au_thresh.outputs["Result"], au_mul.inputs[1])
    nt.links.new(au_mul.outputs["Value"], sky_add.inputs["Factor"])
    nt.links.new(ramp.outputs["Color"], sky_add.inputs[6])
    nt.links.new(au_col.outputs["Color"], sky_add.inputs[7])
    nt.links.new(sky_add.outputs[2], bg.inputs["Color"])
    bg.inputs["Strength"].default_value = 1.45
    nt.links.new(bg.outputs["Background"], w_out.inputs["Surface"])
    world_aurora_phase = au_wave.inputs["Phase Offset"]

    # --- 2. Reflective Shimmering Lagoon Water ---
    bpy.ops.mesh.primitive_plane_add(size=260, location=(0, 85, 0.0))
    water = bpy.context.active_object
    water.name = "LagoonWater"
    wmat = bpy.data.materials.new("LagoonWaterMat")
    wnt = wmat.node_tree
    bsdf = wnt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (0.012, 0.095, 0.17, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.06
    bsdf.inputs["Metallic"].default_value = 0.35
    bsdf.inputs["IOR"].default_value = 1.333
    tc_w = wnt.nodes.new("ShaderNodeTexCoord")
    noise = wnt.nodes.new("ShaderNodeTexNoise")
    noise.noise_dimensions = '4D'
    noise.inputs["Scale"].default_value = 34.0
    noise.inputs["Detail"].default_value = 6.0
    noise.inputs["Roughness"].default_value = 0.48
    bump = wnt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.16
    bump.inputs["Distance"].default_value = 0.06
    wnt.links.new(tc_w.outputs["Object"], noise.inputs["Vector"])
    wnt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    wnt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    water.data.materials.append(wmat)
    water_noise_w = noise.inputs["W"]

    # --- 3. Beveled Pixar Stone Plaza + Soft Warm Golden Seams ---
    stone_mat = make_pbr_mat("PlazaStone", (0.14, 0.19, 0.27), roughness=0.45)
    trim_mat = make_pbr_mat("PlazaTrim", (0.28, 0.25, 0.23), roughness=0.52)
    wood_mat = make_pbr_mat("WarmTimber", (0.22, 0.11, 0.05), roughness=0.58)
    lantern_frame_mat = make_pbr_mat("LanternWood", (0.11, 0.05, 0.03), roughness=0.55)
    gold_seam_mat = make_emission_mat("GoldSeam", (1.0, 0.72, 0.22), strength=3.4)
    snow_mat = make_pbr_mat("SnowCap", (0.76, 0.88, 0.98), roughness=0.45)
    pine_mat = make_pbr_mat("PineFoliage", (0.04, 0.22, 0.21), roughness=0.62)
    mtn_mat = make_pbr_mat("DistantMtn", (0.03, 0.09, 0.17), roughness=0.82)
    mtn_snow_mat = make_pbr_mat("MtnSnow", (0.18, 0.34, 0.48), roughness=0.68)

    # Pier base
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, -3.5, 0.34), scale=(16.8, 18.0, 0.68))
    pier = bpy.context.active_object
    pier.data.materials.append(stone_mat)

    # Glowing warm-golden recessed light channels between the beveled stone tiles!
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, -3.5, 0.72), scale=(14.4, 15.0, 0.05))
    seam_plane = bpy.context.active_object
    seam_plane.data.materials.append(gold_seam_mat)

    tile_mesh = create_beveled_tile_mesh("RoundedTile", sx=1.80, sy=1.80, sz=0.14)
    tile_mats = [
        make_pbr_mat("TileA", (0.24, 0.26, 0.31), roughness=0.35, metallic=0.06),
        make_pbr_mat("TileB", (0.21, 0.24, 0.29), roughness=0.38, metallic=0.05),
        make_pbr_mat("TileC", (0.27, 0.28, 0.32), roughness=0.33, metallic=0.08),
    ]
    for gx in range(-3, 4):
        for gy in range(-4, 3):
            tx = gx * 2.04
            ty = gy * 2.04 - 2.2
            m = tile_mesh.copy()
            m.materials.append(tile_mats[(gx * 3 + gy * 5) % 3])
            to = bpy.data.objects.new(f"Tile_{gx}_{gy}", m)
            scene.collection.objects.link(to)
            to.location = (tx, ty, 0.765)

    # Side stone parapets with rounded snow cushions
    for sx in (-8.4, 8.4):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(sx, -3.5, 1.05), scale=(1.1, 18.4, 1.25))
        wall = bpy.context.active_object
        wall.data.materials.append(trim_mat)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(sx, -3.5, 1.72), scale=(1.2, 18.5, 0.24))
        sc = bpy.context.active_object
        sc.data.materials.append(snow_mat)

    # --- 4. Four Framed Wooden Lantern Towers (Balanced Proportions, Zero Clipping!) ---
    post_positions = [
        (-8.2, -3.2, TEAM_HEX[0]),  # Pink front-left
        (8.2, -3.2, TEAM_HEX[1]),   # Blue front-right
        (-8.2, 3.8, TEAM_HEX[2]),   # Yellow back-left
        (8.2, 3.8, TEAM_HEX[3]),    # Green back-right
    ]
    hanging_lanterns = []
    for idx, (px, py, tcol) in enumerate(post_positions):
        inward = 1.0 if px < 0 else -1.0
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(px, py, 3.1), scale=(0.48, 0.48, 5.0))
        bpy.context.active_object.data.materials.append(wood_mat)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(px + inward * 0.85, py, 5.05), scale=(1.9, 0.28, 0.28))
        bpy.context.active_object.data.materials.append(wood_mat)
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.62, radius2=0.08, depth=0.48, location=(px, py, 5.82), rotation=(0, 0, math.pi / 4))
        bpy.context.active_object.data.materials.append(snow_mat)

        # Crafted multi-material hanging lantern (rich saturated glow + dark wooden cap/base!)
        lx = px + inward * 1.48
        lz = 4.25
        pmat = make_paper_lantern_mat(f"PostPaper_{idx}", tcol, strength=3.8)
        lmesh = create_crafted_lantern_mesh(f"PostLanternMesh_{idx}", pmat, lantern_frame_mat)
        lo = bpy.data.objects.new(f"PostLantern_{idx}", lmesh)
        scene.collection.objects.link(lo)
        lo.location = (lx, py, lz)
        lo.scale = (0.78, 0.78, 0.88)
        hanging_lanterns.append((lo, idx))
        add_light(scene, f"PostLight_{idx}", 'POINT', (lx, py, lz - 0.1), energy=480.0,
                  color=(min(1, tcol[0]*0.6+0.4), min(1, tcol[1]*0.6+0.35), min(1, tcol[2]*0.6+0.2)), size=0.9)

    # Festive bunting pennants strung between posts
    for side_idx, sx in enumerate((-8.2, 8.2)):
        for k in range(7):
            frac = (k + 0.5) / 7.0
            by = -3.0 + frac * 6.6
            sag = -0.42 * math.sin(frac * math.pi)
            bpy.ops.mesh.primitive_cone_add(
                vertices=3, radius1=0.38, radius2=0.02, depth=0.62,
                location=(sx + (0.3 if sx < 0 else -0.3), by, 4.78 + sag),
                rotation=(math.pi, 0, math.pi / 2)
            )
            fcol = TEAM_HEX[(k + side_idx * 2) % 4]
            bpy.context.active_object.data.materials.append(make_pbr_mat(f"Flag_{side_idx}_{k}", fcol, roughness=0.4, emission=fcol, emission_strength=0.4))

    # --- 5. Organic Sculpted Mountain Range & Lush Snowy Pines ---
    rng = random.Random(77)
    def add_pine(x, y, z, s):
        for tier in range(4):
            bpy.ops.mesh.primitive_cone_add(
                vertices=12,
                radius1=(1.50 - tier * 0.26) * s,
                radius2=0.14 * s,
                depth=(1.65 - tier * 0.14) * s,
                location=(x, y, z + (1.0 + tier * 0.85) * s)
            )
            c = bpy.context.active_object
            for p in c.data.polygons:
                p.use_smooth = True
            c.data.materials.append(pine_mat)
        # Rounded snow cap crown
        bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=0.52 * s, radius2=0.04 * s, depth=0.72 * s, location=(x, y, z + 4.02 * s))
        sn = bpy.context.active_object
        for p in sn.data.polygons:
            p.use_smooth = True
        sn.data.materials.append(snow_mat)

    for side in (-1, 1):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=10.0, location=(side * 17.5, 4.0, -4.8))
        hill = bpy.context.active_object
        hill.scale = (1.15, 2.3, 0.72)
        for p in hill.data.polygons:
            p.use_smooth = True
        hill.data.materials.append(mtn_mat)
        for tx, ty, ts in [
            (side * 11.4, -1.5, 1.05),
            (side * 13.0, 2.5, 1.35),
            (side * 10.8, 6.2, 1.15),
            (side * 14.8, 8.2, 1.55),
            (side * 12.2, 11.5, 1.25),
            (side * 16.5, 14.5, 1.65),
        ]:
            add_pine(tx, ty, 0.1, ts)

    # Smooth sculpted distant mountain ridge across the lagoon
    ridge_mesh = bpy.data.meshes.new("MountainRidge")
    bm = bmesh.new()
    nx, ny = 48, 14
    verts = []
    for iy in range(ny):
        row = []
        vf = iy / (ny - 1)
        for ix in range(nx):
            uf = ix / (nx - 1)
            x = (uf - 0.5) * 165.0
            y = 58.0 + vf * 48.0
            # Multi-harmonic natural ridge peaks
            h = (
                12.5 * math.sin(uf * math.pi * 3.0 + 0.5) ** 2
                + 8.5 * math.sin(uf * math.pi * 5.2 + 1.4) ** 2
                + 4.0 * math.cos(uf * math.pi * 9.0)
            ) * math.sin(vf * math.pi)
            z = max(-0.5, h)
            row.append(bm.verts.new((x, y, z)))
        verts.append(row)
    for iy in range(ny - 1):
        for ix in range(nx - 1):
            f = bm.faces.new((verts[iy][ix], verts[iy][ix+1], verts[iy+1][ix+1], verts[iy+1][ix]))
            f.smooth = True
            # Snow highlight on upper slopes
            avg_z = sum(v.co.z for v in f.verts) / 4.0
            f.material_index = 1 if avg_z > 10.5 else 0
    bm.to_mesh(ridge_mesh)
    bm.free()
    ridge_mesh.materials.append(mtn_mat)
    ridge_mesh.materials.append(mtn_snow_mat)
    ridge_obj = bpy.data.objects.new("MountainRidge", ridge_mesh)
    scene.collection.objects.link(ridge_obj)

    # Warm distant lakeside village windows twinkling along the far shore!
    vill_mat = make_emission_mat("VillageGlow", (1.0, 0.72, 0.28), strength=5.0)
    for vi in range(18):
        vx = rng.uniform(-34, 34)
        vy = 57.5
        vz = rng.uniform(0.5, 2.2)
        bpy.ops.mesh.primitive_cube_add(size=0.45, location=(vx, vy, vz))
        bpy.context.active_object.data.materials.append(vill_mat)

    # --- 6. Vivid Shimmering Northern Lights Aurora + Glowing Moon ---
    moon_mat = make_emission_mat("StoryMoon", (1.0, 0.94, 0.76), strength=3.2)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20, radius=3.4, location=(-22.0, 82.0, 27.5))
    moon = bpy.context.active_object
    moon.data.materials.append(moon_mat)

    aurora_objs = []

    # --- 7. Subtle Pinpoint Stars ---
    star_mat = make_emission_mat("StarMat", (0.90, 0.96, 1.0), strength=2.6)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.09, location=(0, 80, 30))
    sp = bpy.context.active_object
    smesh = sp.data
    smesh.materials.append(star_mat)
    bpy.data.objects.remove(sp, do_unlink=True)
    for si in range(95):
        so = bpy.data.objects.new(f"Star_{si}", smesh)
        scene.collection.objects.link(so)
        so.location = (rng.uniform(-65, 65), rng.uniform(62, 92), rng.uniform(14, 44))
        sc = rng.uniform(0.45, 1.1)
        so.scale = (sc, sc, sc)

    # --- 8. 44 Handcrafted Tangled-Style Floating 3D Paper Lanterns (Seamless 6s Loop) ---
    lantern_variants = [
        create_crafted_lantern_mesh("SkyL_GoldDeep", make_paper_lantern_mat("P_GoldDeep", GOLD_DEEP, 3.6), lantern_frame_mat),
        create_crafted_lantern_mesh("SkyL_GoldWarm", make_paper_lantern_mat("P_GoldWarm", GOLD_WARM, 3.8), lantern_frame_mat),
        create_crafted_lantern_mesh("SkyL_Pink", make_paper_lantern_mat("P_Pink", TEAM_HEX[0], 3.5), lantern_frame_mat),
        create_crafted_lantern_mesh("SkyL_Blue", make_paper_lantern_mat("P_Blue", TEAM_HEX[1], 3.5), lantern_frame_mat),
        create_crafted_lantern_mesh("SkyL_Yellow", make_paper_lantern_mat("P_Yellow", TEAM_HEX[2], 3.7), lantern_frame_mat),
        create_crafted_lantern_mesh("SkyL_Green", make_paper_lantern_mat("P_Green", TEAM_HEX[3], 3.5), lantern_frame_mat),
    ]
    floating_lanterns = []
    for li in range(44):
        x0 = rng.uniform(-24.0, 24.0)
        y0 = rng.uniform(9.0, 48.0)
        z_min = 2.0
        z_max = 22.0 + (y0 - 9.0) * 0.25
        u0 = rng.random()
        base_scale = rng.uniform(0.45, 0.92) * (0.72 + (y0 / 48.0) * 0.55)
        sway_amp = rng.uniform(0.35, 1.1)
        sway_phase = rng.uniform(0, 2 * math.pi)
        lmesh = lantern_variants[0 if li % 3 == 0 else (1 if li % 4 == 0 else 2 + (li % 4))]
        lo = bpy.data.objects.new(f"SkyLantern_{li}", lmesh)
        scene.collection.objects.link(lo)
        floating_lanterns.append((lo, x0, y0, z_min, z_max, u0, base_scale, sway_amp, sway_phase))

    # --- 9. 24 Soft Golden Firefly Dust Motes ---
    ff_mat = make_emission_mat("FireflyMat", GOLD_WARM, strength=4.2)
    ff_mesh = smesh.copy()
    ff_mesh.materials.clear()
    ff_mesh.materials.append(ff_mat)
    fireflies = []
    for fi in range(24):
        fo = bpy.data.objects.new(f"Firefly_{fi}", ff_mesh)
        scene.collection.objects.link(fo)
        fireflies.append((fo, rng.uniform(-9.0, 9.0), rng.uniform(-5.5, 10.0), rng.uniform(1.3, 4.8), rng.uniform(0, 6.28), rng.uniform(0.55, 1.05)))

    # --- 10. Studio Lighting & Hero Camera ---
    add_light(scene, "MoonKey", 'SUN', (12, -18, 22), energy=1.35, color=(0.55, 0.78, 1.0), rot=(0.72, 0.15, -0.45), shadow=True)
    add_light(scene, "WarmPlazaFill", 'AREA', (0, -3.2, 9.5), energy=560.0, color=(1.0, 0.76, 0.42), size=12.0, shadow=False)
    add_light(scene, "BayAuroraLight", 'POINT', (0, 24, 14), energy=1500.0, color=(0.18, 0.92, 0.82), size=6.0, shadow=False)

    cam = add_camera(scene, location=(0.0, -14.8, 4.75), target=(0.0, 12.0, 3.2), lens=26.0)

    total_frames = 180
    def apply_frame(f):
        t = (f - 1) / float(total_frames)
        ang = 2.0 * math.pi * t
        cam.location.x = math.sin(ang) * 0.22
        cam.location.z = 4.75 + math.sin(ang * 2.0) * 0.07
        water_noise_w.default_value = 1.5 + math.sin(ang) * 0.55
        world_aurora_phase.default_value = math.sin(ang) * 1.4

        for h_obj, idx in hanging_lanterns:
            h_obj.rotation_euler = (math.sin(ang * 2.0 + idx * 1.3) * 0.06, math.cos(ang + idx * 0.9) * 0.07, math.sin(ang + idx) * 0.12)

        for a_obj, phase_in, a_idx in aurora_objs:
            phase_in.default_value = math.sin(ang + a_idx * 1.7) * 2.0
            a_obj.location.z = (18.5 if a_idx == 0 else 22.0) + math.sin(ang + a_idx) * 0.65

        for lo, x0, y0, z_min, z_max, u0, base_s, sway_amp, sway_ph in floating_lanterns:
            u = (u0 + t) % 1.0
            z = z_min + u * (z_max - z_min)
            edge = min(u / 0.12, (1.0 - u) / 0.12, 1.0)
            s = base_s * (0.01 + 0.99 * edge)
            lo.location = (x0 + math.sin(ang + sway_ph) * sway_amp, y0 + math.cos(ang + sway_ph) * 0.45, z)
            lo.scale = (s, s, s)
            lo.rotation_euler = (math.sin(ang + sway_ph) * 0.07, math.cos(ang + sway_ph) * 0.07, ang * 0.5 + sway_ph)

        for fo, fx, fy, fz, ph, sc in fireflies:
            fo.location = (fx + math.sin(ang * 2.0 + ph) * 0.55, fy + math.cos(ang + ph) * 0.45, fz + math.sin(ang + ph * 1.5) * 0.4)
            pulse = sc * (0.45 + 0.55 * (0.5 + 0.5 * math.sin(ang * 3.0 + ph)))
            fo.scale = (pulse, pulse, pulse)

    seq_dir = os.path.join(OUT_ROOT, "SEQ_01_LanternBay_Loop")
    os.makedirs(seq_dir, exist_ok=True)
    frames_to_render = [1] if MODE == "preview" else range(1, total_frames + 1)
    for f in frames_to_render:
        scene.frame_set(f)
        apply_frame(f)
        scene.render.filepath = os.path.join(seq_dir, f"SEQ_01_{f:04d}.png")
        bpy.ops.render.render(write_still=True)
        if f % 30 == 0 or MODE == "preview":
            print(f"  SEQ_01 rendered frame {f}/{total_frames}")


# ============================================================================
# SCENE 2: 1v1 VS CLASH ENERGY BURST (75 frames / 2.5s on PURE BLACK)
# ============================================================================
def build_and_render_seq2():
    print("\n=== Building SEQ_02: Sleek 1v1 VS Clash Energy Burst (2.5s Screen Overlay) ===")
    scene = reset_scene(
        width=1920, height=1080, fps=30,
        samples=16,
        glare_strength=0.68, glare_threshold=0.8, glare_size=0.72
    )
    scene.frame_start = 1
    scene.frame_end = 75

    nt = scene.world.node_tree
    nt.nodes.clear()
    w_out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Color"].default_value = (0.0, 0.0, 0.0, 1.0)
    bg.inputs["Strength"].default_value = 0.0
    nt.links.new(bg.outputs["Background"], w_out.inputs["Surface"])

    add_camera(scene, location=(0.0, -16.0, 0.0), target=(0.0, 0.0, 0.0), lens=35.0)

    # Rich saturated neon-storybook colors (never clipped flat white!)
    mat_pink = make_emission_mat("VS_Pink", TEAM_HEX[0], strength=6.5)
    mat_cyan = make_emission_mat("VS_Cyan", CYAN_GLOW, strength=6.5)
    mat_gold = make_emission_mat("VS_Gold", GOLD_WARM, strength=7.5)
    mat_core = make_emission_mat("VS_Core", (1.0, 0.90, 0.55), strength=10.5)

    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=0.45, location=(-12, 0, 0))
    comet_l = bpy.context.active_object
    comet_l.data.materials.append(mat_pink)

    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=0.45, location=(12, 0, 0))
    comet_r = bpy.context.active_object
    comet_r.data.materials.append(mat_cyan)

    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=0.55, location=(0, 0, 0))
    core = bpy.context.active_object
    core.data.materials.append(mat_core)

    # 3 Sleek Thin Energy Shockwave Ribbons (razor-sharp glowing rings, NOT thick donuts!)
    rings = []
    for r_idx, (rmat, minor) in enumerate([
        (mat_gold, 0.022),
        (mat_cyan, 0.018),
        (mat_pink, 0.016),
    ]):
        bpy.ops.mesh.primitive_torus_add(
            major_segments=72, minor_segments=16,
            major_radius=1.0, minor_radius=minor,
            location=(0, 0, 0), rotation=(math.pi / 2, 0, 0)
        )
        r_obj = bpy.context.active_object
        r_obj.data.materials.append(rmat)
        rings.append(r_obj)

    # 12 Sleek Golden & Team Star-Rays
    rays = []
    for k in range(12):
        ang = 2.0 * math.pi * k / 12.0
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.09, radius2=0.005, depth=3.6, location=(0, 0, 0))
        ray = bpy.context.active_object
        ray.data.materials.append(mat_gold if k % 2 == 0 else (mat_pink if k % 4 == 1 else mat_cyan))
        rays.append((ray, ang))

    # 80 Crisp 3D Diamond Star Sparks
    rng = random.Random(101)
    spark_mesh = create_star_spark_mesh("VS_Diamond")
    sparks = []
    for si in range(80):
        ang = rng.uniform(0, 2 * math.pi)
        spd = rng.uniform(4.2, 14.0)
        dv = rng.uniform(-3.0, 3.0)
        sz = rng.uniform(0.45, 1.35)
        m = spark_mesh.copy()
        m.materials.append([mat_gold, mat_pink, mat_cyan, mat_core][si % 4])
        so = bpy.data.objects.new(f"Spark_{si}", m)
        scene.collection.objects.link(so)
        sparks.append((so, ang, spd, dv, sz))

    total_frames = 75
    def apply_frame(f):
        fade = 1.0 if f <= 56 else max(0.0, (75 - f) / 19.0)

        if f <= 20:
            p = (f - 1) / 19.0
            ease = p * p
            x = 11.5 * (1.0 - ease)
            z = math.sin(p * math.pi) * 1.3
            comet_l.location = (-x, 0, z)
            comet_r.location = (x, 0, -z)
            s = 0.4 + 0.8 * p
            comet_l.scale = (s * 2.2, s * 0.8, s * 0.8)
            comet_r.scale = (s * 2.2, s * 0.8, s * 0.8)
        else:
            comet_l.scale = (0.001, 0.001, 0.001)
            comet_r.scale = (0.001, 0.001, 0.001)

        if f < 19:
            core.scale = (0.001, 0.001, 0.001)
            for r in rings:
                r.scale = (0.001, 0.001, 0.001)
            for ray, _ in rays:
                ray.scale = (0.001, 0.001, 0.001)
            for so, *_ in sparks:
                so.scale = (0.001, 0.001, 0.001)
        else:
            dt = (f - 19) / 56.0
            core_s = math.exp(-dt * 5.2) * 2.4 * fade
            core.scale = (max(0.001, core_s),) * 3

            for r_idx, r in enumerate(rings):
                rdt = max(0.0, dt - r_idx * 0.065)
                if rdt <= 0:
                    r.scale = (0.001, 0.001, 0.001)
                else:
                    rr = 0.6 + (1.0 - (1.0 - min(1.0, rdt * 1.45)) ** 2) * 11.5
                    thick = max(0.001, (1.0 - rdt) * fade)
                    r.scale = (rr, rr, thick)
                    r.rotation_euler = (math.pi / 2 + r_idx * 0.14 * math.sin(rdt * 3), rdt * (1.1 if r_idx % 2 == 0 else -1.1), r_idx * 0.35)

            ray_s = math.sin(min(1.0, dt * 2.0) * math.pi) * fade
            for ray, ang in rays:
                a2 = ang + dt * 0.75
                dist = 1.6 + dt * 4.8
                ray.location = (math.cos(a2) * dist, 0, math.sin(a2) * dist)
                ray.rotation_euler = (0, -(a2 - math.pi / 2), 0)
                ray.scale = (max(0.001, ray_s * 0.75), max(0.001, ray_s * 0.75), max(0.001, ray_s * 1.5))

            for so, ang, spd, dv, sz in sparks:
                drag = 1.0 - math.exp(-dt * 3.0)
                dist = spd * drag
                x = math.cos(ang) * dist
                z = math.sin(ang) * dist - 1.6 * (dt * dt)
                y = dv * drag
                so.location = (x, y, z)
                so.rotation_euler = (0, -(ang - math.pi / 2), dt * 4.0)
                ss = max(0.001, sz * (1.0 - dt * 0.8) * fade)
                so.scale = (ss, ss, ss * 1.5)

    seq_dir = os.path.join(OUT_ROOT, "SEQ_02_VS_Clash")
    os.makedirs(seq_dir, exist_ok=True)
    frames_to_render = [27] if MODE == "preview" else range(1, total_frames + 1)
    for f in frames_to_render:
        scene.frame_set(f)
        apply_frame(f)
        scene.render.filepath = os.path.join(seq_dir, f"SEQ_02_{f:04d}.png")
        bpy.ops.render.render(write_still=True)
        if f % 25 == 0 or MODE == "preview":
            print(f"  SEQ_02 rendered frame {f}/{total_frames}")


# ============================================================================
# SCENE 3: VICTORY SKY LANTERN RELEASE + DISNEY FIREWORKS (90 frames / 3.0s)
# ============================================================================
def build_and_render_seq3():
    print("\n=== Building SEQ_03: Victory Sky Lantern Release & Disney Fireworks (3.0s) ===")
    scene = reset_scene(
        width=1920, height=1080, fps=30,
        samples=16,
        glare_strength=0.58, glare_threshold=0.85, glare_size=0.68
    )
    scene.frame_start = 1
    scene.frame_end = 90

    nt = scene.world.node_tree
    nt.nodes.clear()
    w_out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Color"].default_value = (0.0, 0.0, 0.0, 1.0)
    bg.inputs["Strength"].default_value = 0.0
    nt.links.new(bg.outputs["Background"], w_out.inputs["Surface"])

    add_camera(scene, location=(0.0, -18.0, 0.0), target=(0.0, 0.0, 0.0), lens=32.0)

    frame_mat = make_pbr_mat("WinFrameWood", (0.08, 0.04, 0.02), roughness=0.6)
    win_variants = [
        create_crafted_lantern_mesh("WL_GoldDeep", make_paper_lantern_mat("W_GoldDeep", GOLD_DEEP, 4.4), frame_mat),
        create_crafted_lantern_mesh("WL_GoldWarm", make_paper_lantern_mat("W_GoldWarm", GOLD_WARM, 4.6), frame_mat),
        create_crafted_lantern_mesh("WL_Pink", make_paper_lantern_mat("W_Pink", TEAM_HEX[0], 4.3), frame_mat),
        create_crafted_lantern_mesh("WL_Blue", make_paper_lantern_mat("W_Blue", TEAM_HEX[1], 4.3), frame_mat),
        create_crafted_lantern_mesh("WL_Yellow", make_paper_lantern_mat("W_Yellow", TEAM_HEX[2], 4.5), frame_mat),
        create_crafted_lantern_mesh("WL_Green", make_paper_lantern_mat("W_Green", TEAM_HEX[3], 4.3), frame_mat),
    ]

    rng = random.Random(303)
    win_lanterns = []
    for li in range(44):
        side = -1 if li % 2 == 0 else 1
        x0 = side * rng.uniform(2.5, 11.2) if li < 32 else rng.uniform(-10.0, 10.0)
        y0 = rng.uniform(-2.0, 8.5)
        z0 = rng.uniform(-9.8, -5.5)
        vz = rng.uniform(13.5, 19.5)
        sway = rng.uniform(0.45, 1.6)
        ph = rng.uniform(0, 6.28)
        sc = rng.uniform(0.48, 0.96)
        delay = rng.uniform(0.0, 0.22)
        lmesh = win_variants[0 if li % 3 == 0 else (1 if li % 4 == 0 else 2 + (li % 4))]
        lo = bpy.data.objects.new(f"WinLantern_{li}", lmesh)
        scene.collection.objects.link(lo)
        win_lanterns.append((lo, x0, y0, z0, vz, sway, ph, sc, delay))

    # 4 Disney-Style Firework Chrysanthemum Bursts (Delicate Spark Trails — NO giant hula-hoops!)
    fw_mats = [
        make_emission_mat("FW_Gold", GOLD_WARM, strength=7.5),
        make_emission_mat("FW_Pink", TEAM_HEX[0], strength=7.0),
        make_emission_mat("FW_Cyan", CYAN_GLOW, strength=7.0),
        make_emission_mat("FW_Green", TEAM_HEX[3], strength=7.0),
    ]
    spark_mesh = create_star_spark_mesh("FW_Spark")

    fireworks = []
    bursts = [
        (-7.2, 1.2, 3.0, 8, fw_mats[0]),
        (7.2, 1.5, 3.2, 20, fw_mats[1]),
        (-2.8, 2.8, 4.4, 32, fw_mats[2]),
        (3.4, 2.4, 4.2, 42, fw_mats[3]),
    ]
    for b_idx, (bx, by, bz, start_f, fmat) in enumerate(bursts):
        pts = []
        # 2 concentric shells of sparks (outer bright streaks + inner golden glitter)
        for pi in range(44):
            theta = (2.0 * math.pi * pi / 44.0) + rng.uniform(-0.08, 0.08)
            phi = rng.uniform(-0.65, 0.65)
            spd = rng.uniform(3.4, 5.2) if pi % 2 == 0 else rng.uniform(1.6, 3.0)
            m = spark_mesh.copy()
            m.materials.append(fmat if pi % 2 == 0 else fw_mats[0])
            po = bpy.data.objects.new(f"FW_{b_idx}_{pi}", m)
            scene.collection.objects.link(po)
            pts.append((po, theta, phi, spd, rng.uniform(0.55, 1.15)))
        fireworks.append((bx, by, bz, start_f, pts))

    total_frames = 90
    def apply_frame(f):
        t = (f - 1) / float(total_frames)
        fade = 1.0 if f <= 70 else max(0.0, (90 - f) / 20.0)

        for lo, x0, y0, z0, vz, sway, ph, sc, delay in win_lanterns:
            lt = max(0.0, (t - delay) / max(0.01, 1.0 - delay))
            z = z0 + lt * vz
            x = x0 + math.sin(lt * 5.0 + ph) * sway
            s = max(0.001, sc * min(1.0, lt * 6.0) * fade)
            lo.location = (x, y0, z)
            lo.scale = (s, s, s)
            lo.rotation_euler = (math.sin(lt * 4 + ph) * 0.10, math.cos(lt * 4 + ph) * 0.10, lt * 1.5 + ph)

        for bx, by, bz, start_f, pts in fireworks:
            if f < start_f:
                for po, *_ in pts:
                    po.scale = (0.001, 0.001, 0.001)
            else:
                age = (f - start_f) / 46.0
                if age >= 1.0:
                    for po, *_ in pts:
                        po.scale = (0.001, 0.001, 0.001)
                else:
                    bfade = (1.0 - age) * fade
                    drag = 1.0 - math.exp(-age * 3.2)
                    for po, theta, phi, spd, psz in pts:
                        r = spd * drag
                        po.location = (
                            bx + math.cos(theta) * math.cos(phi) * r,
                            by + math.sin(phi) * r,
                            bz + math.sin(theta) * math.cos(phi) * r - 2.1 * (age * age)
                        )
                        po.rotation_euler = (0, -(theta - math.pi / 2), age * 3.0)
                        s = max(0.001, psz * bfade)
                        po.scale = (s * 0.85, s * 0.85, s * 1.8)

    seq_dir = os.path.join(OUT_ROOT, "SEQ_03_Victory_Lanterns")
    os.makedirs(seq_dir, exist_ok=True)
    frames_to_render = [46] if MODE == "preview" else range(1, total_frames + 1)
    for f in frames_to_render:
        scene.frame_set(f)
        apply_frame(f)
        scene.render.filepath = os.path.join(seq_dir, f"SEQ_03_{f:04d}.png")
        bpy.ops.render.render(write_still=True)
        if f % 30 == 0 or MODE == "preview":
            print(f"  SEQ_03 rendered frame {f}/{total_frames}")


if __name__ == "__main__":
    print(f"Lantern Cinema Studio v2 | mode={MODE} | only={ONLY} | out={OUT_ROOT}")
    if ONLY in ("all", "seq1"):
        build_and_render_seq1()
    if ONLY in ("all", "seq2"):
        build_and_render_seq2()
    if ONLY in ("all", "seq3"):
        build_and_render_seq3()
    print("BLENDER_CINEMA_DONE")
