# ==============================================================================
# English Adventure Academy — Unreal Engine 5 "Lantern Studio" Auto-Builder
# Run inside Unreal Engine 5: Tools -> Execute Python Script -> pick this file!
# Builds:
#   1. /Game/LanternStudio/L_LanternBay  (Sunlit-Twilight Lantern Island Bay)
#   2. 4 Team Lantern Pillars (Pink, Blue, Yellow, Green) + 36 Floating Lanterns
#   3. 3 Pre-Keyframed 16:9 CineCamera Level Sequences ready for Movie Render Queue:
#        - SEQ_01_LanternBay_Loop       (10.0s, 300 frames -> ue5_lantern_bay_loop.mp4)
#        - SEQ_02_1v1_Duel_Clash        ( 2.5s,  75 frames -> ue5_vs_clash.mp4)
#        - SEQ_03_Victory_LanternBurst  ( 3.0s,  90 frames -> ue5_victory_lanterns.mp4)
# ==============================================================================
import math
import random
import unreal

PKG_ROOT = "/Game/LanternStudio"
MAT_ROOT = f"{PKG_ROOT}/Materials"
SEQ_ROOT = f"{PKG_ROOT}/Sequences"
LEVEL_PATH = f"{PKG_ROOT}/L_LanternBay"

ASSET_TOOLS = unreal.AssetToolsHelpers.get_asset_tools()
EDITOR_ASSET = unreal.EditorAssetLibrary
ACTOR_SUB = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
LEVEL_SUB = unreal.get_editor_subsystem(unreal.LevelEditorSubsystem)


def ensure_dir(path):
    if not EDITOR_ASSET.does_directory_exist(path):
        EDITOR_ASSET.make_directory(path)


def make_stylized_material(name, base_rgb, emissive_rgb=None, emissive_strength=0.0, roughness=0.45, metallic=0.0):
    asset_path = f"{MAT_ROOT}/{name}"
    if EDITOR_ASSET.does_asset_exist(asset_path):
        return EDITOR_ASSET.load_asset(asset_path)

    factory = unreal.MaterialFactoryNew()
    mat = ASSET_TOOLS.create_asset(name, MAT_ROOT, unreal.Material, factory)
    mel = unreal.MaterialEditingLibrary

    col = mel.create_material_expression(mat, unreal.MaterialExpressionConstant3Vector, -380, -140)
    col.set_editor_property("constant", unreal.LinearColor(base_rgb[0], base_rgb[1], base_rgb[2], 1.0))
    mel.connect_material_property(col, "", unreal.MaterialProperty.MP_BASE_COLOR)

    rough = mel.create_material_expression(mat, unreal.MaterialExpressionConstant, -380, 60)
    rough.set_editor_property("r", float(roughness))
    mel.connect_material_property(rough, "", unreal.MaterialProperty.MP_ROUGHNESS)

    met = mel.create_material_expression(mat, unreal.MaterialExpressionConstant, -380, 150)
    met.set_editor_property("r", float(metallic))
    mel.connect_material_property(met, "", unreal.MaterialProperty.MP_METALLIC)

    if emissive_rgb is not None and emissive_strength > 0.0:
        em_col = mel.create_material_expression(mat, unreal.MaterialExpressionConstant3Vector, -460, 260)
        em_col.set_editor_property(
            "constant",
            unreal.LinearColor(
                emissive_rgb[0] * emissive_strength,
                emissive_rgb[1] * emissive_strength,
                emissive_rgb[2] * emissive_strength,
                1.0,
            ),
        )
        mel.connect_material_property(em_col, "", unreal.MaterialProperty.MP_EMISSIVE_COLOR)

    mel.recompile_material(mat)
    EDITOR_ASSET.save_asset(asset_path)
    return mat


def spawn_mesh(label, mesh_path, loc, scale=(1, 1, 1), rot=(0, 0, 0), mat=None):
    actor = ACTOR_SUB.spawn_actor_from_class(
        unreal.StaticMeshActor,
        unreal.Vector(float(loc[0]), float(loc[1]), float(loc[2])),
        unreal.Rotator(float(rot[0]), float(rot[1]), float(rot[2])),
    )
    actor.set_actor_label(label)
    actor.set_actor_scale3d(unreal.Vector(float(scale[0]), float(scale[1]), float(scale[2])))
    mesh = unreal.load_asset(mesh_path)
    comp = actor.static_mesh_component
    if mesh:
        comp.set_static_mesh(mesh)
    if mat:
        comp.set_material(0, mat)
    return actor


def add_camera_key(transform_sec, frame_num, loc, rot):
    f = unreal.FrameNumber(int(frame_num))
    chs = transform_sec.get_all_channels()
    # Channel order in UE5 MovieScene3DTransformSection: Loc X,Y,Z (0,1,2), Rot X,Y,Z (3,4,5)
    vals = [float(loc[0]), float(loc[1]), float(loc[2]), float(rot[0]), float(rot[1]), float(rot[2])]
    for idx, val in enumerate(vals):
        if idx < len(chs):
            chs[idx].add_key(f, val)


def build_sequence(seq_name, total_frames, keyframes):
    seq_path = f"{SEQ_ROOT}/{seq_name}"
    if EDITOR_ASSET.does_asset_exist(seq_path):
        EDITOR_ASSET.delete_asset(seq_path)

    factory = unreal.LevelSequenceFactoryNew()
    seq = ASSET_TOOLS.create_asset(seq_name, SEQ_ROOT, unreal.LevelSequence, factory)
    seq.set_display_rate(unreal.FrameRate(30, 1))
    seq.set_playback_start(0)
    seq.set_playback_end(int(total_frames))

    # Spawn a dedicated CineCameraActor in the level and bind it cleanly to the sequence
    first_loc, first_rot = keyframes[0][1], keyframes[0][2]
    cam = ACTOR_SUB.spawn_actor_from_class(
        unreal.CineCameraActor,
        unreal.Vector(*first_loc),
        unreal.Rotator(*first_rot),
    )
    cam.set_actor_label(f"Cam_{seq_name}")
    cam_comp = cam.get_cine_camera_component()
    cam_comp.current_focal_length = 28.0
    cam_comp.filmback.sensor_width = 36.0
    cam_comp.filmback.sensor_height = 20.25  # Exact 16:9 widescreen

    binding = seq.add_possessable(cam)
    tr_track = binding.add_track(unreal.MovieScene3DTransformTrack)
    tr_sec = tr_track.add_section()
    tr_sec.set_range(0, int(total_frames))

    for frame_num, loc, rot in keyframes:
        add_camera_key(tr_sec, frame_num, loc, rot)

    # Camera Cut track so Movie Render Queue renders straight from this CineCamera
    cut_track = seq.add_master_track(unreal.MovieSceneCameraCutTrack)
    cut_sec = cut_track.add_section()
    cut_sec.set_range(0, int(total_frames))
    cam_id = unreal.MovieSceneObjectBindingID()
    cam_id.set_editor_property("guid", binding.get_id())
    cut_sec.set_camera_binding_id(cam_id)

    EDITOR_ASSET.save_asset(seq_path)
    return seq


def build_lantern_studio():
    ensure_dir(PKG_ROOT)
    ensure_dir(MAT_ROOT)
    ensure_dir(SEQ_ROOT)

    # 1. Create clean empty level
    LEVEL_SUB.new_level(LEVEL_PATH)

    # 2. Build stylized materials matching EAA STYLE_GUIDE.md (Pink, Blue, Yellow, Green + Sunlit Bay)
    m_water = make_stylized_material("M_TurquoiseBay", (0.05, 0.42, 0.56), (0.02, 0.14, 0.22), 0.35, roughness=0.07, metallic=0.15)
    m_sand  = make_stylized_material("M_GoldenSand",   (0.95, 0.81, 0.54), roughness=0.78)
    m_grass = make_stylized_material("M_MeadowGrass",  (0.32, 0.62, 0.24), roughness=0.82)
    m_stone = make_stylized_material("M_ArenaStone",   (0.88, 0.82, 0.70), roughness=0.55)
    m_gold  = make_stylized_material("M_LanternGold",  (1.00, 0.76, 0.25), (1.00, 0.72, 0.22), 14.0, roughness=0.25)

    team_defs = [
        ("Pink_Emberwing",   (1.00, 0.37, 0.64), (-950, -950)),
        ("Blue_Aquafind",    (0.31, 0.62, 1.00), ( 950, -950)),
        ("Yellow_Sparktail", (1.00, 0.70, 0.13), (-950,  950)),
        ("Green_Florasprout",(0.18, 0.77, 0.54), ( 950,  950)),
    ]
    team_mats = {}
    for tname, rgb, _ in team_defs:
        team_mats[tname] = make_stylized_material(f"M_Team_{tname}", rgb, rgb, 12.0, roughness=0.25)

    # 3. Golden-Hour Sky, Sun, Volumetric Fog & PostProcess (Sky: Children of the Light atmosphere)
    sun = ACTOR_SUB.spawn_actor_from_class(unreal.DirectionalLight, unreal.Vector(0, 0, 1200), unreal.Rotator(-24, -42, 0))
    sun.set_actor_label("Sun_GoldenHour")
    sun_c = sun.light_component
    sun_c.set_intensity(6.5)
    sun_c.set_light_color(unreal.LinearColor(1.0, 0.88, 0.70, 1.0))
    sun_c.set_atmosphere_sun_light(True)

    sky_atm = ACTOR_SUB.spawn_actor_from_class(unreal.SkyAtmosphere, unreal.Vector(0, 0, 0))
    sky_atm.set_actor_label("SkyAtmosphere_Lantern")

    sky_light = ACTOR_SUB.spawn_actor_from_class(unreal.SkyLight, unreal.Vector(0, 0, 800))
    sky_light.set_actor_label("SkyLight_Fill")
    sky_light.light_component.set_editor_property("real_time_capture", True)
    sky_light.light_component.set_intensity(1.15)

    fog = ACTOR_SUB.spawn_actor_from_class(unreal.ExponentialHeightFog, unreal.Vector(0, 0, 120))
    fog.set_actor_label("Fog_WarmTwilight")
    fc = fog.component
    fc.set_fog_density(0.008)
    fc.set_fog_inscattering_color(unreal.LinearColor(0.35, 0.65, 0.80, 1.0))
    fc.set_volumetric_fog(True)

    ppv = ACTOR_SUB.spawn_actor_from_class(unreal.PostProcessVolume, unreal.Vector(0, 0, 0))
    ppv.set_actor_label("PostProcess_LanternBloom")
    ppv.unbound = True
    ppv.settings.override_bloom_intensity = True
    ppv.settings.bloom_intensity = 0.85

    # 4. World Geometry: Turquoise Bay + Golden Island + Meadow Ring + Arena Floor + 4 Team Lantern Pillars
    PLANE = "/Engine/BasicShapes/Plane.Plane"
    CYL   = "/Engine/BasicShapes/Cylinder.Cylinder"
    SPH   = "/Engine/BasicShapes/Sphere.Sphere"

    spawn_mesh("Bay_TurquoiseWater", PLANE, (0, 0, 0),    scale=(450, 450, 1), mat=m_water)
    spawn_mesh("Island_GoldenSand",  CYL,   (0, 0, -20),  scale=(36, 36, 0.9), mat=m_sand)
    spawn_mesh("Island_MeadowGrass", CYL,   (0, 0, 18),   scale=(30, 30, 0.6), mat=m_grass)
    spawn_mesh("Arena_StonePlaza",   CYL,   (0, 0, 45),   scale=(20, 20, 0.4), mat=m_stone)

    for tname, rgb, (px, py) in team_defs:
        spawn_mesh(f"Pillar_{tname}", CYL, (px, py, 240), scale=(1.5, 1.5, 4.2), mat=m_stone)
        spawn_mesh(f"Lantern_{tname}", SPH, (px, py, 500), scale=(2.3, 2.3, 2.8), mat=team_mats[tname])
        pl = ACTOR_SUB.spawn_actor_from_class(unreal.PointLight, unreal.Vector(px, py, 510))
        pl.set_actor_label(f"Light_{tname}")
        pl.light_component.set_intensity(12000.0)
        pl.light_component.set_light_color(unreal.LinearColor(rgb[0], rgb[1], rgb[2], 1.0))
        pl.light_component.set_attenuation_radius(1600.0)

    # 5. 36 Floating Sky Lanterns drifting over the bay & island!
    rng = random.Random(20261210)
    all_mats = [m_gold] + list(team_mats.values())
    for i in range(36):
        ang = (i / 36.0) * math.tau + rng.uniform(-0.12, 0.12)
        rad = rng.uniform(550.0, 2400.0)
        lx = math.cos(ang) * rad
        ly = math.sin(ang) * rad
        lz = rng.uniform(220.0, 1150.0)
        sc = rng.uniform(0.65, 1.35)
        lmat = all_mats[i % len(all_mats)]
        spawn_mesh(f"SkyLantern_{i+1:02d}", SPH, (lx, ly, lz), scale=(sc * 0.9, sc * 0.9, sc * 1.25), mat=lmat)
        if i % 3 == 0:
            pl = ACTOR_SUB.spawn_actor_from_class(unreal.PointLight, unreal.Vector(lx, ly, lz))
            pl.set_actor_label(f"SkyLanternLight_{i+1:02d}")
            pl.light_component.set_intensity(4500.0)
            pl.light_component.set_light_color(unreal.LinearColor(1.0, 0.80, 0.42, 1.0))
            pl.light_component.set_attenuation_radius(950.0)

    # 6. Build the 3 Pre-Keyframed 16:9 Studio Render Sequences!
    # Shot 1: 10s gentle scenic bay drift for Lantern Floor looping backdrop
    build_sequence(
        "SEQ_01_LanternBay_Loop",
        300,
        [
            (0,   (-2600, -1800, 920), (0, -16, 34)),
            (150, (-2400, -1550, 960), (0, -17, 30)),
            (300, (-2600, -1800, 920), (0, -16, 34)),
        ],
    )
    # Shot 2: 2.5s dramatic 1v1 Duel Clash zoom between Pink & Blue Lantern Pillars
    build_sequence(
        "SEQ_02_1v1_Duel_Clash",
        75,
        [
            (0,  (0, -2500, 560), (0, -6, 90)),
            (45, (0, -1400, 500), (0, -4, 90)),
            (75, (0, -1100, 520), (0, -2, 90)),
        ],
    )
    # Shot 3: 3.0s Victory Celebration sweeping upward through floating lanterns
    build_sequence(
        "SEQ_03_Victory_LanternBurst",
        90,
        [
            (0,  (-1400, -1400, 320), (0,  2, 45)),
            (45, ( -900,  -900, 620), (0, 16, 45)),
            (90, ( -600,  -600, 980), (0, 28, 45)),
        ],
    )

    LEVEL_SUB.save_current_level()
    unreal.log("=================================================================")
    unreal.log("EAA LANTERN STUDIO READY! Level saved at: " + LEVEL_PATH)
    unreal.log("Open Movie Render Queue and render SEQ_01, SEQ_02, SEQ_03!")
    unreal.log("=================================================================")


if __name__ == "__main__":
    build_lantern_studio()
