"""Build FromFromage village, characters, and cheese GLBs in Blender 5.2."""

from __future__ import annotations

import math
import os
from pathlib import Path

import bmesh
import bpy
from mathutils import Euler, Vector

ROOT = Path(__file__).resolve().parents[2]
BLEND_DIR = ROOT / "assets" / "blender"
GLB_DIR = ROOT / "public" / "models"
CHEESE_DIR = GLB_DIR / "cheeses"


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 1.0


def mat(name, color, roughness=0.78, specular=0.35):
    existing = bpy.data.materials.get(name)
    if existing:
        return existing
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    bsdf = material.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = specular
    elif "Specular" in bsdf.inputs:
        bsdf.inputs["Specular"].default_value = specular
    material.diffuse_color = (*color, 1.0)
    return material


def link(obj, collection=None):
    coll = collection or bpy.context.scene.collection
    if obj.name not in coll.objects:
        coll.objects.link(obj)
    return obj


def apply_mesh(obj, shade_smooth=True, bevel=0.0, bevel_segments=2):
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    if bevel > 0:
        mod = obj.modifiers.new("Bevel", "BEVEL")
        mod.width = bevel
        mod.segments = bevel_segments
        mod.limit_method = "ANGLE"
        mod.angle_limit = math.radians(40)
        bpy.ops.object.modifier_apply(modifier=mod.name)
    if shade_smooth:
        bpy.ops.object.shade_smooth()
        mesh = obj.data
        if hasattr(mesh, "use_auto_smooth"):
            mesh.use_auto_smooth = True
            mesh.auto_smooth_angle = math.radians(50)
    obj.select_set(False)
    return obj


def mesh_from_bm(name, bm, material, location=(0, 0, 0), shade_smooth=True):
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = location
    if material:
        obj.data.materials.append(material)
    link(obj)
    return apply_mesh(obj, shade_smooth=shade_smooth)


def cube(name, loc, size, material, bevel=0.012, shade_smooth=False):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = (size[0] / 2, size[1] / 2, size[2] / 2)
    obj.data.materials.append(material)
    return apply_mesh(obj, shade_smooth=shade_smooth, bevel=bevel)


def cyl(name, loc, radius, depth, material, verts=16, rot=(0, 0, 0), bevel=0.0):
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot
    )
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(material)
    return apply_mesh(obj, shade_smooth=True, bevel=bevel)


def cone(name, loc, r1, r2, depth, material, verts=16, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(
        vertices=verts, radius1=r1, radius2=r2, depth=depth, location=loc, rotation=rot
    )
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(material)
    return apply_mesh(obj, shade_smooth=True)


def sphere(name, loc, radius, material, segments=12, rings=8, scale=None):
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=segments, ring_count=rings, radius=radius, location=loc
    )
    obj = bpy.context.active_object
    obj.name = name
    if scale:
        obj.scale = scale
    obj.data.materials.append(material)
    return apply_mesh(obj, shade_smooth=True)


def ico(name, loc, radius, material, subdiv=1, scale=None):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=subdiv, radius=radius, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    if scale:
        obj.scale = scale
    obj.data.materials.append(material)
    return apply_mesh(obj, shade_smooth=True)


def torus(name, loc, major, minor, material, rot=(0, 0, 0), major_seg=18, minor_seg=8):
    bpy.ops.mesh.primitive_torus_add(
        location=loc,
        rotation=rot,
        major_radius=major,
        minor_radius=minor,
        major_segments=major_seg,
        minor_segments=minor_seg,
    )
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(material)
    return apply_mesh(obj, shade_smooth=True)


def empty(name, loc=(0, 0, 0)):
    obj = bpy.data.objects.new(name, None)
    obj.location = loc
    link(obj)
    return obj


def parent(child, parent_obj):
    child.parent = parent_obj


def join_named(name, objects, origin=None):
    objects = [obj for obj in objects if obj is not None]
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.join()
    joined = bpy.context.active_object
    joined.name = name
    if origin is not None:
        bpy.context.scene.cursor.location = origin
        bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
    joined.select_set(False)
    return joined


def pitched_roof(name, loc, width, depth, height, material, overhang=0.12):
    w = width / 2 + overhang
    d = depth / 2 + overhang
    bm = bmesh.new()
    verts = [
        bm.verts.new((-w, -d, 0)),
        bm.verts.new((w, -d, 0)),
        bm.verts.new((w, d, 0)),
        bm.verts.new((-w, d, 0)),
        bm.verts.new((0, -d, height)),
        bm.verts.new((0, d, height)),
    ]
    bm.faces.new((verts[0], verts[1], verts[4]))
    bm.faces.new((verts[3], verts[5], verts[2]))
    bm.faces.new((verts[0], verts[4], verts[5], verts[3]))
    bm.faces.new((verts[1], verts[2], verts[5], verts[4]))
    bm.faces.new((verts[0], verts[3], verts[2], verts[1]))
    bm.normal_update()
    return mesh_from_bm(name, bm, material, location=loc, shade_smooth=False)


def gable_wall(name, loc, width, depth, wall_h, roof_h, material):
    w = width / 2
    d = depth / 2
    bm = bmesh.new()
    # front gable
    v = [
        bm.verts.new((-w, -d, 0)),
        bm.verts.new((w, -d, 0)),
        bm.verts.new((w, -d, wall_h)),
        bm.verts.new((0, -d, wall_h + roof_h)),
        bm.verts.new((-w, -d, wall_h)),
    ]
    bm.faces.new(v)
    # back gable
    v2 = [
        bm.verts.new((w, d, 0)),
        bm.verts.new((-w, d, 0)),
        bm.verts.new((-w, d, wall_h)),
        bm.verts.new((0, d, wall_h + roof_h)),
        bm.verts.new((w, d, wall_h)),
    ]
    bm.faces.new(v2)
    bm.normal_update()
    return mesh_from_bm(name, bm, material, location=loc, shade_smooth=False)


def make_person(name, loc, cloth, pants, hat, skin=(0.93, 0.78, 0.64), hair=(0.28, 0.18, 0.12), apron=None, dress=False):
    root = empty(name, loc)
    cloth_m = mat(f"{name}-cloth", cloth, 0.82)
    pants_m = mat(f"{name}-pants", pants, 0.84)
    hat_m = mat(f"{name}-hat", hat, 0.7)
    skin_m = mat(f"{name}-skin", skin, 0.62)
    hair_m = mat(f"{name}-hair", hair, 0.7)
    shoe_m = mat(f"{name}-shoe", (0.22, 0.14, 0.1), 0.7)
    eye_m = mat("eye-dark", (0.12, 0.09, 0.08), 0.4)

    parts = []
    # shoes and legs
    for side, x in (("L", -0.07), ("R", 0.07)):
        shoe = cube(f"{name}-shoe-{side}", (x, 0.03, 0.035), (0.09, 0.16, 0.07), shoe_m, bevel=0.012, shade_smooth=True)
        if dress:
            leg = cyl(f"{name}-leg-{side}", (x, 0.0, 0.22), 0.045, 0.28, skin_m, verts=10)
        else:
            leg = cyl(f"{name}-leg-{side}", (x, 0.0, 0.24), 0.05, 0.34, pants_m, verts=10)
        parts.extend([shoe, leg])

    if dress:
        skirt = cone(f"{name}-skirt", (0, 0, 0.42), 0.2, 0.12, 0.38, cloth_m, verts=14)
        torso = cube(f"{name}-torso", (0, 0, 0.72), (0.26, 0.16, 0.28), cloth_m, bevel=0.03, shade_smooth=True)
        parts.extend([skirt, torso])
    else:
        hips = cube(f"{name}-hips", (0, 0, 0.44), (0.24, 0.15, 0.12), pants_m, bevel=0.025, shade_smooth=True)
        torso = cube(f"{name}-torso", (0, 0, 0.66), (0.28, 0.16, 0.32), cloth_m, bevel=0.035, shade_smooth=True)
        parts.extend([hips, torso])

    neck = cyl(f"{name}-neck", (0, 0, 0.86), 0.04, 0.07, skin_m, verts=10)
    head = sphere(f"{name}-head", (0, 0.01, 0.98), 0.105, skin_m, segments=14, rings=10, scale=(1.0, 0.92, 1.08))
    hair_cap = sphere(f"{name}-hair", (0, -0.01, 1.03), 0.108, hair_m, segments=12, rings=8, scale=(1.02, 0.95, 0.72))
    parts.extend([neck, head, hair_cap])

    for side, x in (("L", -0.038), ("R", 0.038)):
        eye = sphere(f"{name}-eye-{side}", (x, 0.09, 0.99), 0.016, eye_m, segments=8, rings=6)
        parts.append(eye)
    nose = sphere(f"{name}-nose", (0, 0.1, 0.96), 0.018, skin_m, segments=8, rings=6)
    parts.append(nose)

    # arms slightly forward
    for side, x, sign in (("L", -0.18, -1), ("R", 0.18, 1)):
        upper = cyl(
            f"{name}-arm-{side}",
            (x, 0.02, 0.68),
            0.038,
            0.24,
            cloth_m,
            verts=10,
            rot=(math.radians(12), 0, math.radians(8 * sign)),
        )
        hand = sphere(f"{name}-hand-{side}", (x + 0.02 * sign, 0.05, 0.54), 0.038, skin_m, segments=8, rings=6)
        parts.extend([upper, hand])

    brim = cyl(f"{name}-brim", (0, 0.01, 1.08), 0.15, 0.018, hat_m, verts=16)
    crown = cyl(f"{name}-crown", (0, 0.0, 1.14), 0.09, 0.1, hat_m, verts=14)
    parts.extend([brim, crown])

    if apron:
        apron_m = mat(f"{name}-apron", apron, 0.86)
        apron_mesh = cube(f"{name}-apron", (0, 0.09, 0.58), (0.2, 0.03, 0.34), apron_m, bevel=0.008, shade_smooth=True)
        parts.append(apron_mesh)

    for obj in parts:
        parent(obj, root)
    root.scale = (1.18, 1.18, 1.18)
    return root


def make_tree(name, loc, scale=1.0):
    root = empty(name, loc)
    trunk_m = mat("bark", (0.38, 0.24, 0.14), 0.88)
    leaf_m = mat("leaf", (0.28, 0.48, 0.24), 0.8)
    leaf2_m = mat("leaf-dark", (0.22, 0.4, 0.2), 0.82)
    trunk = cyl(f"{name}-trunk", (0, 0, 0.38), 0.07, 0.76, trunk_m, verts=8)
    crown_a = ico(f"{name}-crown-a", (0, 0, 1.05), 0.42, leaf_m, subdiv=1, scale=(1.05, 1.0, 0.9))
    crown_b = ico(f"{name}-crown-b", (0.16, 0.08, 1.28), 0.3, leaf2_m, subdiv=1)
    crown_c = ico(f"{name}-crown-c", (-0.14, -0.06, 1.22), 0.28, leaf_m, subdiv=1)
    for obj in (trunk, crown_a, crown_b, crown_c):
        obj.scale *= scale
        parent(obj, root)
    return root


def make_house(name, loc, wall, roof, width, depth, wall_h, chimney=False, shutters=True):
    root = empty(name, loc)
    wall_m = mat(f"{name}-wall", wall, 0.86)
    roof_m = mat(f"{name}-roof", roof, 0.7)
    wood_m = mat("wood-dark", (0.32, 0.2, 0.12), 0.78)
    glass_m = mat("glass", (0.55, 0.74, 0.82), 0.18, specular=0.7)
    shutter_m = mat("shutter-green", (0.24, 0.42, 0.26), 0.76)
    stone_m = mat("stone", (0.55, 0.5, 0.44), 0.9)
    flower_m = mat("flower-red", (0.72, 0.22, 0.2), 0.7)
    leaf_m = mat("leaf", (0.28, 0.48, 0.24), 0.8)

    body = cube(f"{name}-body", (0, 0, wall_h / 2), (width, depth, wall_h), wall_m, bevel=0.02)
    foundation = cube(f"{name}-base", (0, 0, 0.06), (width + 0.08, depth + 0.08, 0.12), stone_m, bevel=0.01)
    roof_mesh = pitched_roof(f"{name}-roof", (0, 0, wall_h), width, depth, 0.62, roof_m, overhang=0.14)
    gables = gable_wall(f"{name}-gable", (0, 0, 0), width, depth, wall_h, 0.62, wall_m)
    door = cube(f"{name}-door", (0, -depth / 2 - 0.02, 0.38), (0.34, 0.06, 0.72), wood_m, bevel=0.008)
    knob = sphere(f"{name}-knob", (0.1, -depth / 2 - 0.06, 0.38), 0.025, mat("brass", (0.72, 0.58, 0.28), 0.35), segments=8, rings=6)
    parts = [body, foundation, roof_mesh, gables, door, knob]

    for i, x in enumerate((-width * 0.28, width * 0.28)):
        frame = cube(f"{name}-winframe-{i}", (x, -depth / 2 - 0.015, wall_h * 0.58), (0.32, 0.05, 0.34), wood_m, bevel=0.006)
        glass = cube(f"{name}-glass-{i}", (x, -depth / 2 - 0.03, wall_h * 0.58), (0.24, 0.03, 0.26), glass_m, bevel=0.0)
        parts.extend([frame, glass])
        if shutters:
            for s, sx in (("L", -0.2), ("R", 0.2)):
                shutter = cube(
                    f"{name}-shutter-{i}-{s}",
                    (x + sx, -depth / 2 - 0.04, wall_h * 0.58),
                    (0.08, 0.03, 0.34),
                    shutter_m,
                    bevel=0.004,
                )
                parts.append(shutter)
        box = cube(f"{name}-flowerbox-{i}", (x, -depth / 2 - 0.08, wall_h * 0.4), (0.3, 0.1, 0.08), wood_m, bevel=0.006)
        bloom = cube(f"{name}-bloom-{i}", (x, -depth / 2 - 0.08, wall_h * 0.46), (0.26, 0.08, 0.06), flower_m, bevel=0.01, shade_smooth=True)
        parts.extend([box, bloom])

    # side window
    side = cube(f"{name}-sidewin", (width / 2 + 0.02, 0.1, wall_h * 0.58), (0.05, 0.28, 0.3), glass_m, bevel=0.0)
    parts.append(side)

    if chimney:
        chim = cube(f"{name}-chimney", (width * 0.28, depth * 0.12, wall_h + 0.55), (0.22, 0.22, 0.7), mat("brick", (0.55, 0.32, 0.24), 0.88), bevel=0.01)
        cap = cube(f"{name}-chimcap", (width * 0.28, depth * 0.12, wall_h + 0.92), (0.28, 0.28, 0.06), stone_m, bevel=0.008)
        parts.extend([chim, cap])
        for i, z in enumerate((wall_h + 1.05, wall_h + 1.22, wall_h + 1.38)):
            puff = sphere(
                f"{name}-smoke-{i}",
                (width * 0.28, depth * 0.12, z),
                0.09 + i * 0.025,
                mat("smoke", (0.92, 0.9, 0.86), 0.95),
                segments=10,
                rings=8,
            )
            parts.append(puff)

    step = cube(f"{name}-step", (0, -depth / 2 - 0.16, 0.05), (0.5, 0.22, 0.1), stone_m, bevel=0.01)
    parts.append(step)
    bush = ico(f"{name}-bush", (-width * 0.42, -depth / 2 - 0.28, 0.18), 0.18, leaf_m, subdiv=1)
    parts.append(bush)

    for obj in parts:
        parent(obj, root)
    return root


def build_village():
    reset_scene()
    ground_m = mat("ground", (0.5, 0.62, 0.36), 0.92)
    path_m = mat("path", (0.7, 0.56, 0.34), 0.9)
    wood_m = mat("wood", (0.42, 0.28, 0.16), 0.8)
    wood_dark = mat("wood-dark", (0.32, 0.2, 0.12), 0.78)
    cream = mat("cream", (0.93, 0.86, 0.7), 0.84)
    cloth = mat("tablecloth", (0.95, 0.91, 0.8), 0.88)
    red = mat("awning-red", (0.72, 0.22, 0.18), 0.7)
    stripe = mat("awning-cream", (0.94, 0.9, 0.8), 0.72)
    crate_m = mat("crate", (0.62, 0.46, 0.28), 0.82)
    cheese_m = mat("prop-cheese", (0.86, 0.72, 0.38), 0.7)
    hill_m = mat("hill", (0.44, 0.56, 0.32), 0.94)
    stone_m = mat("stone", (0.55, 0.5, 0.44), 0.9)

    ground = cyl("ground", (0, 0, -0.04), 9.2, 0.08, ground_m, verts=36)
    hill_a = sphere("hill-a", (-5.4, 4.6, -0.55), 3.4, hill_m, segments=14, rings=8, scale=(1.5, 1.1, 0.28))
    hill_b = sphere("hill-b", (5.6, 4.2, -0.62), 3.2, hill_m, segments=14, rings=8, scale=(1.45, 1.05, 0.26))

    # Arrival toward camera: Blender -Y becomes +Z in Three.js with yup export.
    path = cube("arrival-path", (0.0, -3.3, 0.02), (1.35, 3.6, 0.04), path_m, bevel=0.0)
    post_l = cube("gate-post-l", (-0.95, -3.55, 0.72), (0.12, 0.12, 1.44), wood_m, bevel=0.01)
    post_r = cube("gate-post-r", (0.95, -3.55, 0.72), (0.12, 0.12, 1.44), wood_m, bevel=0.01)
    beam = cube("gate-beam", (0.0, -3.55, 1.42), (2.1, 0.12, 0.12), wood_m, bevel=0.01)
    sign = cube("gate-sign", (0.0, -3.48, 1.12), (1.15, 0.05, 0.36), cream, bevel=0.01)
    for i, x in enumerate((-1.7, -1.35, 1.35, 1.7)):
        cube(f"fence-{i}", (x, -3.7, 0.38), (0.08, 0.08, 0.76), wood_dark, bevel=0.008)
        cube(f"rail-{i}", (x, -3.7, 0.52), (0.42, 0.05, 0.05), wood_m, bevel=0.004)
    bench_seat = cube("bench-seat", (-1.55, -2.55, 0.32), (0.7, 0.28, 0.06), wood_m, bevel=0.01)
    bench_leg_a = cube("bench-leg-a", (-1.82, -2.55, 0.16), (0.06, 0.24, 0.32), wood_dark, bevel=0.006)
    bench_leg_b = cube("bench-leg-b", (-1.28, -2.55, 0.16), (0.06, 0.24, 0.32), wood_dark, bevel=0.006)
    make_person(
        "traveler",
        (0.15, -2.55, 0),
        cloth=(0.24, 0.36, 0.52),
        pants=(0.28, 0.24, 0.2),
        hat=(0.38, 0.24, 0.16),
        hair=(0.22, 0.14, 0.1),
    )

    # Market on the right
    market = empty("market", (2.75, -0.85, 0))
    counter = cube("market-counter", (0, 0, 0.42), (1.85, 0.72, 0.84), wood_m, bevel=0.015)
    top = cube("market-top", (0, 0, 0.86), (1.95, 0.8, 0.06), mat("counter-top", (0.72, 0.58, 0.36), 0.7), bevel=0.008)
    pole_l = cyl("market-pole-l", (-0.85, 0.05, 0.95), 0.045, 1.9, wood_dark, verts=8)
    pole_r = cyl("market-pole-r", (0.85, 0.05, 0.95), 0.045, 1.9, wood_dark, verts=8)
    awning_bits = []
    for i in range(7):
        material = red if i % 2 == 0 else stripe
        bit = cube(f"awning-{i}", (-0.9 + i * 0.3, 0.12, 1.78), (0.3, 1.2, 0.05), material, bevel=0.004)
        bit.rotation_euler = (math.radians(-12), 0, 0)
        awning_bits.append(bit)
    crate_a = cube("crate-a", (-0.5, 0.05, 1.02), (0.38, 0.3, 0.26), crate_m, bevel=0.01)
    crate_b = cube("crate-b", (0.48, 0.02, 1.02), (0.38, 0.3, 0.26), crate_m, bevel=0.01)
    for i, x in enumerate((-0.58, -0.42, 0.4, 0.56)):
        sphere(f"market-round-{i}", (x, 0.04, 1.2), 0.08, cheese_m, segments=10, rings=8)
    hanging = cube("market-sign", (0, -0.42, 1.48), (0.7, 0.04, 0.22), cream, bevel=0.008)
    for obj in [counter, top, pole_l, pole_r, crate_a, crate_b, hanging, *awning_bits]:
        parent(obj, market)
    make_person(
        "vendor",
        (2.75, -0.15, 0),
        cloth=(0.55, 0.22, 0.18),
        pants=(0.3, 0.26, 0.22),
        hat=(0.9, 0.84, 0.68),
        hair=(0.35, 0.22, 0.12),
        apron=(0.93, 0.9, 0.82),
    )

    # Gîte on the left
    make_house(
        "gite",
        (-2.95, 1.55, 0),
        wall=(0.91, 0.84, 0.7),
        roof=(0.52, 0.22, 0.16),
        width=2.15,
        depth=1.7,
        wall_h=1.35,
        chimney=True,
    )
    make_person(
        "host",
        (-2.25, 0.55, 0),
        cloth=(0.42, 0.28, 0.48),
        pants=(0.42, 0.28, 0.48),
        hat=(0.9, 0.86, 0.76),
        hair=(0.18, 0.12, 0.1),
        dress=True,
    )

    # Producers barn
    make_house(
        "producers",
        (2.9, 2.05, 0),
        wall=(0.62, 0.5, 0.34),
        roof=(0.28, 0.16, 0.1),
        width=2.35,
        depth=1.8,
        wall_h=1.28,
        chimney=False,
        shutters=False,
    )
    barn_door = cube("barn-door", (2.9, 1.12, 0.55), (0.72, 0.06, 1.05), wood_dark, bevel=0.01)
    rack = cube("cheese-rack", (1.55, 1.25, 0.72), (1.15, 0.38, 0.06), wood_m, bevel=0.008)
    rack_leg_a = cube("rack-leg-a", (1.1, 1.25, 0.36), (0.06, 0.32, 0.72), wood_dark, bevel=0.006)
    rack_leg_b = cube("rack-leg-b", (2.0, 1.25, 0.36), (0.06, 0.32, 0.72), wood_dark, bevel=0.006)
    for i in range(4):
        wheel = cyl(f"rack-wheel-{i}", (1.22 + i * 0.24, 1.25, 0.84), 0.11, 0.07, cheese_m, verts=16, rot=(math.radians(90), 0, 0))
    churn = cyl("churn", (3.85, 1.35, 0.28), 0.16, 0.56, mat("churn", (0.7, 0.7, 0.68), 0.45), verts=14)
    make_person(
        "producer",
        (2.15, 1.15, 0),
        cloth=(0.9, 0.88, 0.8),
        pants=(0.28, 0.34, 0.24),
        hat=(0.24, 0.4, 0.24),
        hair=(0.3, 0.2, 0.12),
        apron=(0.55, 0.42, 0.28),
    )

    # Tasting table
    table_top = cyl("tasting-table", (0.0, -0.45, 0.46), 1.18, 0.08, wood_m, verts=24)
    cloth_top = cyl("tasting-cloth", (0.0, -0.45, 0.51), 1.05, 0.025, cloth, verts=24)
    pedestal = cyl("tasting-leg", (0.0, -0.45, 0.23), 0.12, 0.46, wood_dark, verts=12)
    foot = cyl("tasting-foot", (0.0, -0.45, 0.04), 0.32, 0.06, wood_dark, verts=16)
    for i, ang in enumerate((0.4, 2.2, 4.0)):
        stool_x = math.sin(ang) * 1.45
        stool_y = -0.45 + math.cos(ang) * 1.15
        cyl(f"stool-seat-{i}", (stool_x, stool_y, 0.34), 0.18, 0.05, wood_m, verts=12)
        cyl(f"stool-leg-{i}", (stool_x, stool_y, 0.17), 0.04, 0.34, wood_dark, verts=8)

    make_tree("tree-a", (-5.1, -1.2, 0), 1.15)
    make_tree("tree-b", (-4.5, 3.3, 0), 0.95)
    make_tree("tree-c", (5.15, 0.3, 0), 1.08)
    make_tree("tree-d", (4.55, -2.4, 0), 0.88)
    make_tree("tree-e", (-1.15, 4.15, 0), 1.18)
    make_tree("tree-f", (1.4, 4.0, 0), 0.8)

    # low stone wall bits
    cube("wall-a", (-4.2, 0.4, 0.18), (1.1, 0.18, 0.36), stone_m, bevel=0.02)
    cube("wall-b", (4.4, 1.6, 0.18), (0.9, 0.18, 0.36), stone_m, bevel=0.02)

    return bpy.context.scene


def lathe_profile(name, profile, material, segments=28, location=(0, 0, 0)):
    bm = bmesh.new()
    rings = []
    for radius, z in profile:
        ring = []
        for i in range(segments):
            angle = (i / segments) * math.tau
            ring.append(bm.verts.new((math.cos(angle) * radius, math.sin(angle) * radius, z)))
        rings.append(ring)
    for r in range(len(rings) - 1):
        for i in range(segments):
            v1 = rings[r][i]
            v2 = rings[r][(i + 1) % segments]
            v3 = rings[r + 1][(i + 1) % segments]
            v4 = rings[r + 1][i]
            if (v1.co - v4.co).length < 1e-6:
                bm.faces.new((v1, v2, v3))
            elif (v2.co - v3.co).length < 1e-6:
                bm.faces.new((v1, v2, v4))
            else:
                bm.faces.new((v1, v2, v3, v4))
    # caps if needed
    if profile[0][0] > 0.001:
        bm.faces.new(list(reversed(rings[0])))
    if profile[-1][0] > 0.001:
        bm.faces.new(rings[-1])
    bm.normal_update()
    return mesh_from_bm(name, bm, material, location=location, shade_smooth=True)


def pyramid_mesh(name, loc, base, top, height, material, sides=4):
    bm = bmesh.new()
    bottom = []
    top_vs = []
    for i in range(sides):
        angle = i * math.tau / sides + math.pi / sides
        bottom.append(bm.verts.new((math.cos(angle) * base, math.sin(angle) * base, 0)))
        top_vs.append(bm.verts.new((math.cos(angle) * top, math.sin(angle) * top, height)))
    bm.faces.new(list(reversed(bottom)))
    bm.faces.new(top_vs)
    for i in range(sides):
        bm.faces.new((bottom[i], bottom[(i + 1) % sides], top_vs[(i + 1) % sides], top_vs[i]))
    bm.normal_update()
    obj = mesh_from_bm(name, bm, material, location=loc, shade_smooth=False)
    bevel = obj.modifiers.new("Bevel", "BEVEL")
    bevel.width = 0.012
    bevel.segments = 2
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.modifier_apply(modifier=bevel.name)
    obj.select_set(False)
    return obj


def heart_mesh(name, loc, material, depth=0.16):
    bm = bmesh.new()
    pts = []
    for i in range(28):
        t = i / 28 * math.tau
        x = 0.16 * math.sin(t) ** 3
        y = 0.13 * math.cos(t) - 0.05 * math.cos(2 * t) - 0.02 * math.cos(3 * t) - 0.01 * math.cos(4 * t)
        pts.append((x * 1.7, y * 1.7))
    bottom = [bm.verts.new((x, y, 0)) for x, y in pts]
    top = [bm.verts.new((x, y, depth)) for x, y in pts]
    bm.faces.new(list(reversed(bottom)))
    bm.faces.new(top)
    for i in range(len(pts)):
        bm.faces.new((bottom[i], bottom[(i + 1) % len(pts)], top[(i + 1) % len(pts)], top[i]))
    bm.normal_update()
    return mesh_from_bm(name, bm, material, location=loc, shade_smooth=True)


def add_cut_slice(kind, rind_m, paste_m, loc=(0.42, 0.22, 0)):
    if kind in {"truncated-pyramid", "tall-pyramid"}:
        h = 0.78 if kind == "tall-pyramid" else 0.42
        top = 0.04 if kind == "tall-pyramid" else 0.11
        bottom = 0.22
        bm = bmesh.new()
        coords = [(-bottom, 0, 0), (bottom, 0, 0), (top, 0, h), (-top, 0, h),
                  (-bottom, 0.08, 0), (bottom, 0.08, 0), (top, 0.08, h), (-top, 0.08, h)]
        vs = [bm.verts.new(c) for c in coords]
        faces = [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]
        for f in faces:
            bm.faces.new([vs[i] for i in f])
        bm.normal_update()
        slice_obj = mesh_from_bm(f"{kind}-slice", bm, paste_m, location=loc, shade_smooth=False)
        rind_edge = cube(f"{kind}-slice-rind", (loc[0] + bottom * 0.7, loc[1] + 0.04, loc[2] + h * 0.48), (0.03, 0.09, h * 0.9), rind_m, bevel=0.004)
        rind_edge.rotation_euler = (0, math.radians(-18 if kind == "tall-pyramid" else -24), 0)
        return [slice_obj, rind_edge]
    radius = 0.16 if kind in {"small-cylinder", "palet"} else 0.26
    height = 0.12 if kind in {"small-cylinder", "palet"} else 0.18
    if kind == "tall-cylinder":
        height = 0.36
        radius = 0.18
    bm = bmesh.new()
    segs = 10
    start = math.radians(-20)
    end = math.radians(55)
    rings = []
    for z in (0.0, height):
        ring = [bm.verts.new((0.0, 0.0, z))]
        for i in range(segs + 1):
            angle = start + (end - start) * (i / segs)
            ring.append(bm.verts.new((math.cos(angle) * radius, math.sin(angle) * radius, z)))
        rings.append(ring)
    bm.faces.new(rings[0])
    bm.faces.new(list(reversed(rings[1])))
    for i in range(segs):
        bm.faces.new((rings[0][i + 1], rings[0][i + 2], rings[1][i + 2], rings[1][i + 1]))
    bm.faces.new((rings[0][0], rings[1][0], rings[1][1], rings[0][1]))
    bm.faces.new((rings[0][0], rings[0][-1], rings[1][-1], rings[1][0]))
    bm.normal_update()
    slice_obj = mesh_from_bm(f"{kind}-slice", bm, paste_m, location=loc, shade_smooth=True)
    rind_bm = bmesh.new()
    outer = []
    inner = []
    for z in (0.0, height):
        o_ring = []
        i_ring = []
        for i in range(segs + 1):
            angle = start + (end - start) * (i / segs)
            o_ring.append(rind_bm.verts.new((math.cos(angle) * (radius + 0.012), math.sin(angle) * (radius + 0.012), z)))
            i_ring.append(rind_bm.verts.new((math.cos(angle) * (radius - 0.01), math.sin(angle) * (radius - 0.01), z)))
        outer.append(o_ring)
        inner.append(i_ring)
    for i in range(segs):
        rind_bm.faces.new((outer[0][i], outer[0][i + 1], outer[1][i + 1], outer[1][i]))
        rind_bm.faces.new((inner[0][i + 1], inner[0][i], inner[1][i], inner[1][i + 1]))
        rind_bm.faces.new((outer[1][i], outer[1][i + 1], inner[1][i + 1], inner[1][i]))
        rind_bm.faces.new((outer[0][i + 1], outer[0][i], inner[0][i], inner[0][i + 1]))
    rind_bm.normal_update()
    rind = mesh_from_bm(f"{kind}-slice-rind", rind_bm, rind_m, location=loc, shade_smooth=True)
    return [slice_obj, rind]


def cheese_materials(kind):
    paste = mat("paste", (0.98, 0.96, 0.9), 0.55)
    looks = {
        "truncated-pyramid": ((0.28, 0.27, 0.26), 0.96),
        "tall-pyramid": ((0.9, 0.84, 0.7), 0.86),
        "small-cylinder": ((0.94, 0.9, 0.82), 0.88),
        "heart": ((0.95, 0.92, 0.86), 0.86),
        "square": ((0.93, 0.78, 0.48), 0.72),
        "strapped-cylinder": ((0.78, 0.5, 0.28), 0.68),
        "langres": ((0.78, 0.5, 0.28), 0.66),
        "barrel": ((0.93, 0.88, 0.78), 0.86),
        "truncated-cone": ((0.55, 0.54, 0.52), 0.92),
        "straw-cone": ((0.55, 0.54, 0.52), 0.92),
        "cornet": ((0.95, 0.93, 0.88), 0.7),
        "banon": ((0.42, 0.54, 0.28), 0.84),
        "mont-dor": ((0.9, 0.78, 0.5), 0.7),
        "morbier": ((0.78, 0.64, 0.36), 0.62),
        "concave-wheel": ((0.76, 0.6, 0.32), 0.6),
        "wheel": ((0.76, 0.6, 0.32), 0.6),
        "holed-wheel": ((0.8, 0.66, 0.36), 0.58),
        "palet": ((0.94, 0.9, 0.82), 0.86),
        "tall-cylinder": ((0.93, 0.88, 0.78), 0.8),
        "large-flat-cylinder": ((0.94, 0.9, 0.8), 0.78),
        "cylinder": ((0.9, 0.8, 0.55), 0.74),
        "parcel": ((0.88, 0.8, 0.64), 0.9),
    }
    color, rough = looks.get(kind, ((0.88, 0.78, 0.55), 0.75))
    rind = mat("rind", color, rough)
    return rind, paste


def build_cheese(kind):
    reset_scene()
    rind_m, paste_m = cheese_materials(kind)
    ash_m = mat("ash", (0.27, 0.26, 0.25), 0.96)
    straw_m = mat("straw", (0.82, 0.72, 0.42), 0.7)
    wood_m = mat("wood", (0.55, 0.4, 0.24), 0.75)
    leaf_m = mat("leafwrap", (0.38, 0.5, 0.26), 0.86)
    raffia_m = mat("raffia", (0.74, 0.6, 0.32), 0.7)
    band_m = mat("band", (0.62, 0.46, 0.28), 0.68)
    dark_m = mat("morbier-line", (0.16, 0.13, 0.12), 0.8)
    hole_m = mat("hole", (0.96, 0.9, 0.7), 0.5)
    cloth_m = mat("parcel-cloth", (0.88, 0.8, 0.64), 0.9)
    knot_m = mat("parcel-knot", (0.72, 0.6, 0.42), 0.8)
    tie_m = mat("parcel-tie", (0.48, 0.32, 0.2), 0.7)

    objects = []
    if kind == "parcel":
        body = sphere("parcel", (0, 0, 0.18), 0.26, cloth_m, segments=14, rings=10, scale=(1.15, 1.0, 0.72))
        knot = sphere("parcel-knot", (0.02, 0.02, 0.36), 0.055, knot_m, segments=10, rings=8)
        tie = torus("parcel-tie", (0, 0, 0.26), 0.12, 0.016, tie_m, rot=(math.radians(90), 0, 0))
        objects = [body, knot, tie]
    elif kind == "truncated-pyramid":
        body = pyramid_mesh("valencay", (0, 0, 0), 0.34, 0.14, 0.44, ash_m)
        objects = [body, *add_cut_slice(kind, ash_m, paste_m)]
    elif kind == "tall-pyramid":
        body = pyramid_mesh("pouligny", (0, 0, 0), 0.28, 0.035, 0.82, rind_m)
        objects = [body, *add_cut_slice(kind, rind_m, paste_m, loc=(0.4, 0.24, 0))]
    elif kind == "small-cylinder":
        body = lathe_profile(
            "crottin",
            [(0.0, 0.0), (0.155, 0.0), (0.16, 0.04), (0.15, 0.1), (0.12, 0.125), (0.0, 0.13)],
            rind_m,
            segments=24,
        )
        objects = [body, *add_cut_slice(kind, rind_m, paste_m, loc=(0.32, 0.2, 0))]
    elif kind == "heart":
        body = heart_mesh("neufchatel", (0, 0, 0), rind_m, depth=0.16)
        objects = [body, *add_cut_slice("palet", rind_m, paste_m, loc=(0.34, 0.22, 0))]
    elif kind == "square":
        body = cube("square-cheese", (0, 0, 0.08), (0.5, 0.5, 0.16), rind_m, bevel=0.02, shade_smooth=True)
        objects = [body, *add_cut_slice("cylinder", rind_m, paste_m)]
    elif kind == "strapped-cylinder":
        body = cyl("livarot", (0, 0, 0.1), 0.3, 0.2, rind_m, verts=28)
        objects = [body]
        for i in range(5):
            objects.append(torus(f"strap-{i}", (0, 0, 0.04 + i * 0.03), 0.305, 0.016, band_m, rot=(math.radians(90), 0, 0)))
        objects.extend(add_cut_slice(kind, rind_m, paste_m, loc=(0.42, 0.22, 0)))
    elif kind == "langres":
        body = lathe_profile(
            "langres",
            [(0.0, 0.0), (0.26, 0.0), (0.25, 0.08), (0.23, 0.22), (0.2, 0.28), (0.12, 0.27), (0.1, 0.22), (0.0, 0.22)],
            rind_m,
            segments=26,
        )
        objects = [body, *add_cut_slice(kind, rind_m, paste_m)]
    elif kind == "barrel":
        body = lathe_profile(
            "charolais",
            [(0.0, 0.0), (0.15, 0.0), (0.175, 0.08), (0.18, 0.17), (0.175, 0.26), (0.15, 0.34), (0.0, 0.34)],
            rind_m,
            segments=22,
        )
        objects = [body, *add_cut_slice("tall-cylinder", rind_m, paste_m, loc=(0.34, 0.2, 0))]
    elif kind in {"truncated-cone", "cornet"}:
        top = 0.09 if kind == "cornet" else 0.15
        bottom = 0.22 if kind == "cornet" else 0.24
        h = 0.3 if kind == "cornet" else 0.26
        body = cone(kind, (0, 0, h / 2), bottom, top, h, rind_m, verts=24)
        objects = [body, *add_cut_slice("cylinder", rind_m, paste_m, loc=(0.36, 0.2, 0))]
    elif kind == "straw-cone":
        body = cone("sainte-maure", (0, 0, 0.22), 0.16, 0.1, 0.44, ash_m, verts=22)
        straw = cyl("straw", (0, 0, 0.24), 0.012, 0.58, straw_m, verts=8)
        objects = [body, straw, *add_cut_slice("tall-cylinder", ash_m, paste_m, loc=(0.32, 0.2, 0))]
    elif kind == "banon":
        body = cyl("banon", (0, 0, 0.07), 0.2, 0.12, rind_m, verts=20)
        leaf = cyl("banon-leaf", (0, 0, 0.135), 0.24, 0.02, leaf_m, verts=12)
        raffia = torus("banon-raffia", (0, 0, 0.08), 0.2, 0.012, raffia_m, rot=(math.radians(90), 0, 0))
        objects = [body, leaf, raffia, *add_cut_slice("palet", rind_m, paste_m, loc=(0.34, 0.2, 0))]
    elif kind == "mont-dor":
        box = cyl("mont-dor-box", (0, 0, 0.04), 0.34, 0.08, wood_m, verts=24)
        body = cyl("mont-dor", (0, 0, 0.12), 0.28, 0.12, rind_m, verts=24)
        band = torus("mont-dor-band", (0, 0, 0.12), 0.285, 0.018, band_m, rot=(math.radians(90), 0, 0))
        objects = [box, body, band, *add_cut_slice("cylinder", rind_m, paste_m, loc=(0.42, 0.22, 0))]
    elif kind == "morbier":
        body = cyl("morbier", (0, 0, 0.08), 0.4, 0.16, rind_m, verts=32)
        stripe = cyl("morbier-stripe", (0, 0, 0.08), 0.405, 0.022, dark_m, verts=32)
        objects = [body, stripe, *add_cut_slice("cylinder", rind_m, paste_m, loc=(0.5, 0.24, 0))]
    elif kind == "concave-wheel":
        body = lathe_profile(
            "abondance",
            [(0.0, 0.0), (0.38, 0.02), (0.42, 0.07), (0.36, 0.12), (0.4, 0.18), (0.38, 0.22), (0.0, 0.22)],
            rind_m,
            segments=32,
        )
        objects = [body, *add_cut_slice("cylinder", rind_m, paste_m, loc=(0.5, 0.24, 0))]
    elif kind in {"wheel", "holed-wheel"}:
        radius = 0.46 if kind == "holed-wheel" else 0.42
        body = lathe_profile(
            kind,
            [(0.0, 0.0), (radius, 0.0), (radius + 0.01, 0.04), (radius, 0.12), (radius - 0.01, 0.16), (0.0, 0.16)],
            rind_m,
            segments=32,
        )
        objects = [body]
        if kind == "holed-wheel":
            for i, (x, y) in enumerate(((0.12, 0.08), (-0.1, 0.14), (0.05, -0.16), (-0.18, -0.04), (0.2, -0.08))):
                objects.append(sphere(f"hole-{i}", (x, y, 0.155), 0.032, hole_m, segments=8, rings=6))
        objects.extend(add_cut_slice("cylinder", rind_m, paste_m, loc=(radius + 0.12, 0.24, 0)))
    elif kind == "palet":
        body = lathe_profile(
            "palet",
            [(0.0, 0.0), (0.17, 0.0), (0.18, 0.02), (0.17, 0.055), (0.14, 0.07), (0.0, 0.072)],
            rind_m,
            segments=22,
        )
        objects = [body, *add_cut_slice(kind, rind_m, paste_m, loc=(0.3, 0.18, 0))]
    elif kind == "tall-cylinder":
        body = cyl("tall-cylinder", (0, 0, 0.2), 0.2, 0.4, rind_m, verts=24, bevel=0.01)
        objects = [body, *add_cut_slice(kind, rind_m, paste_m, loc=(0.36, 0.2, 0))]
    elif kind == "large-flat-cylinder":
        body = lathe_profile(
            "brie",
            [(0.0, 0.0), (0.48, 0.0), (0.49, 0.03), (0.48, 0.08), (0.46, 0.1), (0.0, 0.1)],
            rind_m,
            segments=32,
        )
        objects = [body, *add_cut_slice("cylinder", rind_m, paste_m, loc=(0.58, 0.26, 0))]
    else:
        body = lathe_profile(
            "cylinder",
            [(0.0, 0.0), (0.3, 0.0), (0.305, 0.04), (0.3, 0.12), (0.29, 0.16), (0.0, 0.16)],
            rind_m,
            segments=26,
        )
        objects = [body, *add_cut_slice("cylinder", rind_m, paste_m, loc=(0.42, 0.22, 0))]

    root = empty(f"cheese-{kind}")
    for obj in objects:
        parent(obj, root)
    return root


def build_board():
    reset_scene()
    wood = mat("board", (0.7, 0.54, 0.32), 0.72)
    lathe_profile(
        "board",
        [(0.0, 0.0), (0.82, 0.0), (0.85, 0.02), (0.82, 0.05), (0.0, 0.05)],
        wood,
        segments=28,
    )


def export_glb(path: Path):
    path.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=str(path),
        export_format="GLB",
        export_apply=True,
        export_yup=True,
        export_texcoords=False,
        export_normals=True,
        export_materials="EXPORT",
        export_cameras=False,
        export_lights=False,
        export_animations=False,
        export_extras=False,
    )


def save_blend(path: Path):
    path.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(path), compress=True)


def render_preview(path: Path, camera_loc, look_at, lens=35):
    path.parent.mkdir(parents=True, exist_ok=True)
    scene = bpy.context.scene
    engines = {item.identifier for item in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items}
    scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in engines else "BLENDER_EEVEE"
    scene.render.resolution_x = 780
    scene.render.resolution_y = 900
    scene.render.filepath = str(path)
    scene.render.film_transparent = False
    world = bpy.data.worlds.new("preview-world")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (0.72, 0.82, 0.88, 1)
    bg.inputs[1].default_value = 1.0

    cam_data = bpy.data.cameras.new("preview-cam")
    cam_data.lens = lens
    cam = bpy.data.objects.new("preview-cam", cam_data)
    link(cam)
    cam.location = camera_loc
    direction = Vector(look_at) - Vector(camera_loc)
    cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    scene.camera = cam

    sun = bpy.data.lights.new("sun", "SUN")
    sun.energy = 3.2
    sun_obj = bpy.data.objects.new("sun", sun)
    sun_obj.rotation_euler = (math.radians(45), math.radians(15), math.radians(30))
    link(sun_obj)
    fill = bpy.data.lights.new("fill", "AREA")
    fill.energy = 80
    fill_obj = bpy.data.objects.new("fill", fill)
    fill_obj.location = (-3, -4, 5)
    link(fill_obj)
    bpy.ops.render.render(write_still=True)


def main():
    BLEND_DIR.mkdir(parents=True, exist_ok=True)
    GLB_DIR.mkdir(parents=True, exist_ok=True)
    CHEESE_DIR.mkdir(parents=True, exist_ok=True)
    preview_dir = Path("/tmp/fromfromage-previews")
    preview_dir.mkdir(parents=True, exist_ok=True)

    kinds = [
        "parcel",
        "truncated-pyramid",
        "tall-pyramid",
        "small-cylinder",
        "heart",
        "square",
        "strapped-cylinder",
        "langres",
        "barrel",
        "truncated-cone",
        "straw-cone",
        "cornet",
        "banon",
        "mont-dor",
        "morbier",
        "concave-wheel",
        "wheel",
        "holed-wheel",
        "palet",
        "tall-cylinder",
        "large-flat-cylinder",
        "cylinder",
    ]

    build_village()
    save_blend(BLEND_DIR / "village.blend")
    export_glb(GLB_DIR / "village.glb")
    try:
        render_preview(preview_dir / "village.png", (0.2, -8.2, 5.2), (0.0, -0.2, 0.7), lens=32)
    except Exception as exc:
        print("village preview failed", exc)

    cheese_blend_saved = False
    for kind in kinds:
        build_cheese(kind)
        export_glb(CHEESE_DIR / f"{kind}.glb")
        if kind in {"truncated-pyramid", "tall-pyramid", "small-cylinder"}:
            try:
                render_preview(preview_dir / f"{kind}.png", (1.4, -1.8, 1.1), (0.1, 0.05, 0.18), lens=50)
            except Exception as exc:
                print("cheese preview failed", kind, exc)
        if kind == kinds[-1]:
            save_blend(BLEND_DIR / "cheeses.blend")

    build_board()
    export_glb(GLB_DIR / "board.glb")
    print("exported assets to", GLB_DIR)


if __name__ == "__main__":
    main()
