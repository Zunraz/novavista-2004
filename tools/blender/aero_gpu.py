"""Rebuild the Bruma FX source scene and the two embedded game assets.

Run from the repository root with blender -b -t 4 --python tools/blender/aero_gpu.py.
"""
import base64
from pathlib import Path
from tempfile import TemporaryDirectory
from math import cos, sin, tau

import bpy
from mathutils import Vector


ROOT = Path(__file__).resolve().parents[2]
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def material(name, color, metallic=0.0, roughness=0.4):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = mat.diffuse_color
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Roughness"].default_value = roughness
    return mat


board = material("Solder mask", (0.009, 0.21, 0.16), 0.2)
ink = material("Bruma violet", (0.23, 0.045, 0.38), 0.35)
plastic = material("Fan and VRM", (0.023, 0.042, 0.058), 0.15)
copper = material("Anodized copper", (0.64, 0.23, 0.076), 0.65)
gold = material("Edge connector", (0.65, 0.41, 0.095), 0.65)
steel = material("Brushed aluminium", (0.39, 0.47, 0.51), 0.72)
mint = material("Mint silkscreen", (0.44, 0.88, 0.69))


def finish(name, mat):
    obj = bpy.context.object
    obj.name = name
    obj.data.materials.append(mat)
    return obj


def box(name, xyz, size, mat, radius=0.035):
    bpy.ops.mesh.primitive_cube_add(size=1, location=xyz)
    obj = finish(name, mat)
    obj.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if radius:
        bevel = obj.modifiers.new("Machined edges", "BEVEL")
        bevel.width = radius
        bevel.segments = 2
        normals = obj.modifiers.new("Weighted normals", "WEIGHTED_NORMAL")
        normals.keep_sharp = True
    return obj


def disc(name, xyz, radius, depth, mat, vertices=24):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=xyz)
    return finish(name, mat)


box("Printed circuit board", (0, 0, 0), (5.7, 2.5, 0.11), board)
box("PCI bracket", (-2.91, 0, 0.11), (0.13, 3.2, 0.77), steel)
box("Bracket tab", (-2.72, 1.53, 0.48), (0.48, 0.15, 0.07), steel)
box("PCIe tongue", (0.52, -1.32, 0), (2.12, 0.23, 0.105), board)
for i in range(25):
    if i != 5:
        box("Gold finger", (-0.47 + i * 0.08, -1.34, 0), (0.052, 0.16, 0.117), gold, 0)
for y in (-0.62, 0.41):
    box("Display socket", (-2.66, y, 0.21), (0.42, 0.72, 0.35), steel)
    box("Socket inset", (-2.978, y, 0.21), (0.012, 0.53, 0.20), plastic)
box("Heatsink base", (-0.19, 0, 0.16), (4.38, 1.9, 0.22), copper)
for i in range(18):
    box("Heatsink fin", (0.34 + i * 0.092, 0, 0.32), (0.037, 1.73, 0.23), copper, 0)
box("Fan shroud", (-1.09, 0, 0.30), (2.50, 1.98, 0.36), ink, 0.12)
disc("Fan well", (-1.09, 0, 0.487), 0.88, 0.025, plastic, 36)
for i in range(9):
    angle = i * tau / 9
    blade = box("Swept fan blade", (-1.09 + 0.52 * cos(angle), 0.52 * sin(angle), 0.52),
                (0.60, 0.16, 0.039), steel, 0.017)
    blade.rotation_euler.z = angle + 0.47
disc("Fan hub", (-1.09, 0, 0.54), 0.29, 0.10, ink)
disc("Fan hub label", (-1.09, 0, 0.595), 0.19, 0.016, mint)
for x in (-2.20, 0.03):
    for y in (-0.79, 0.79):
        disc("Shroud fastener", (x, y, 0.486), 0.09, 0.025, steel, 12)
for i in range(4):
    disc("Filter capacitor", (2.42, -0.78 + i * 0.43, 0.17), 0.12, 0.23, plastic, 12)
    disc("Capacitor cap", (2.42, -0.78 + i * 0.43, 0.291), 0.102, 0.018, steel, 12)
box("Bruma badge", (1.11, 0.12, 0.47), (1.45, 0.55, 0.09), ink)
bpy.ops.object.text_add(location=(1.11, 0.12, 0.517))
mark = finish("Bruma FX badge lettering", mint)
mark.data.body = "BRUMA FX"
mark.data.align_x = "CENTER"
mark.data.align_y = "CENTER"
mark.data.size = 0.21
mark.data.resolution_u = 3
bpy.ops.object.convert(target="MESH")
parts = list(scene.objects)


def aim(obj, point):
    obj.rotation_euler = (Vector(point) - obj.location).to_track_quat("-Z", "Y").to_euler()


def light(name, xyz, energy, size, color):
    data = bpy.data.lights.new(name, "AREA")
    data.energy, data.shape, data.size, data.color = energy, "DISK", size, color
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.location = xyz
    aim(obj, (0, 0, 0))


light("Key", (-3, -4, 7), 640, 5, (0.81, 0.92, 1))
light("Copper fill", (5, -2, 4), 390, 4, (1, 0.77, 0.54))
light("Violet edge", (0, 5, 4), 570, 3, (0.66, 0.49, 1))
bpy.ops.object.camera_add(location=(-3.9, -5.9, 8.3))
scene.camera = bpy.context.object
scene.camera.data.type = "ORTHO"
scene.camera.data.ortho_scale = 6.85
aim(scene.camera, (0, 0, 0.08))

scene.render.engine = "CYCLES"
scene.cycles.samples = 24
scene.cycles.use_denoising = True
scene.render.resolution_x = 560
scene.render.resolution_y = 375
scene.render.film_transparent = True
scene.render.image_settings.file_format = "WEBP"
scene.render.image_settings.color_mode = "RGBA"
scene.render.image_settings.quality = 86
scene.view_settings.view_transform = "AgX"
source = ROOT / "art" / "montapc" / "bruma-fx.blend"
source.parent.mkdir(parents=True, exist_ok=True)
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(source), compress=True)

with TemporaryDirectory() as temp:
    render, model = Path(temp) / "card.webp", Path(temp) / "card.glb"
    scene.render.filepath = str(render)
    bpy.ops.render.render(write_still=True)
    bpy.ops.object.select_all(action="DESELECT")
    for obj in parts:
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        for modifier in list(obj.modifiers):
            bpy.ops.object.modifier_apply(modifier=modifier.name)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.export_scene.gltf(filepath=str(model), use_selection=True, export_texcoords=False)
    image64 = base64.b64encode(render.read_bytes()).decode("ascii")
    model64 = base64.b64encode(model.read_bytes()).decode("ascii")
    (ROOT / "js" / "core" / "aero-assets.js").write_text(
        "/* Generated by tools/blender/aero_gpu.py. */\n"
        "window.NovaOS.AeroAssets = {\n"
        f"  image: 'data:image/webp;base64,{image64}',\n"
        f"  glb: '{model64}'\n"
        "};\n",
        encoding="utf-8",
    )
