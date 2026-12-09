"""Rebuild catalogue renders, baked previews and Blender scenes for MontaPC."""
import base64
import json
from pathlib import Path
from tempfile import TemporaryDirectory

import bpy
from mathutils import Vector


ROOT = Path(__file__).resolve().parents[2]


def materials():
    palette = {
        "green": (.022, .23, .12), "blue": (.025, .14, .32),
        "chip": (.028, .038, .046), "gold": (.74, .48, .105),
        "metal": (.43, .52, .55), "silver": (.66, .72, .76),
        "cyan": (.018, .52, .65), "copper": (.58, .20, .09),
        "white": (.83, .91, .86), "red": (.68, .07, .04),
    }
    result = {}
    for name, color in palette.items():
        mat = bpy.data.materials.new(name)
        mat.diffuse_color = (*color, 1)
        if mat.node_tree is None:
            mat.use_nodes = True
        shader = mat.node_tree.nodes.get("Principled BSDF")
        shader.inputs["Base Color"].default_value = mat.diffuse_color
        shader.inputs["Metallic"].default_value = .46 if name in {"gold", "metal", "silver", "copper"} else .06
        result[name] = mat
    return result


def block(name, xyz, dimensions, material, bevel=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=xyz)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = dimensions
    obj.data.materials.append(material)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        edge = obj.modifiers.new("Edge radius", "BEVEL")
        edge.width, edge.segments = bevel, 2
        obj.modifiers.new("Weighted normals", "WEIGHTED_NORMAL")
    return obj


def label(text, xyz, size, material):
    bpy.ops.object.text_add(location=xyz)
    obj = bpy.context.object
    obj.data.body = text
    obj.data.size = size
    obj.data.align_x = "CENTER"
    obj.data.align_y = "CENTER"
    obj.data.resolution_u = 3
    obj.data.materials.append(material)
    bpy.ops.object.convert(target="MESH")


def ram(m):
    block("DDR3 DIMM", (0, 0, 0), (5.7, 1.44, .12), m["green"], .03)
    for i in range(45):
        if i not in (19, 20):
            block("DIMM contact", (-2.68 + i * .12, -.64, 0), (.072, .17, .135), m["gold"])
    for x in (-2.15, -.73, .73, 2.15):
        for side in (-1, 1):
            block("DDR3 package", (x, .12, .12 * side), (.95, .72, .15), m["chip"], .035)
    block("White inventory sticker", (0, .12, .205), (2.12, .47, .02), m["white"], .02)
    label("BRISA  2 GB", (0, .12, .218), .26, m["green"])


def coprocessor(m):
    block("Ceramic PGA package", (0, 0, 0), (3.4, 3.4, .26), m["blue"], .09)
    block("Heat spreader", (0, 0, .21), (2.8, 2.8, .18), m["metal"], .10)
    block("Pin one marker", (-1.38, 1.39, .145), (.25, .25, .027), m["gold"], .018)
    for i in range(8):
        for j in range(8):
            if i in (0, 1, 6, 7) or j in (0, 1, 6, 7):
                block("Gold plated pin", (-1.46 + i * .415, -1.46 + j * .415, -.27), (.08, .08, .31), m["gold"], .018)
    label("VECTOR", (0, .18, .304), .51, m["chip"])
    label("PGA  /  2012", (0, -.40, .304), .19, m["chip"])


def ssd(m):
    block("2.5 inch SATA enclosure", (0, 0, 0), (4.72, 3.22, .39), m["chip"], .15)
    block("Stamped aluminium lid", (0, 0, .22), (4.52, 3.02, .10), m["metal"], .09)
    block("Metro navy label", (-.14, -.04, .28), (3.3, 2.5, .024), m["blue"], .045)
    block("Label stripe", (-1.58, -.04, .298), (.17, 2.47, .027), m["cyan"])
    for x in (-2.07, 2.07):
        for y in (-1.31, 1.31):
            block("Recessed fastener", (x, y, .28), (.14, .14, .026), m["silver"], .025)
    block("SATA socket", (1.39, -1.64, -.04), (1.68, .24, .20), m["chip"], .025)
    for i in range(12):
        block("SATA contact", (.73 + i * .116, -1.774, -.031), (.069, .037, .106), m["gold"])
    label("PRISMA", (-.12, .40, .30), .54, m["white"])
    label("SATA SSD   /   6 GB", (-.10, -.37, .30), .22, m["cyan"])


def ethernet(m):
    block("Low profile PCI Express PCB", (0, 0, 0), (4.8, 2.24, .12), m["chip"], .09)
    block("Mounting bracket", (-2.46, 0, .23), (.17, 2.88, .78), m["metal"], .035)
    block("Shielded RJ45 jack", (-2.04, .02, .28), (.80, 1.02, .65), m["silver"], .04)
    block("RJ45 recessed port", (-2.56, .02, .27), (.036, .74, .45), m["chip"], .023)
    for i in range(8):
        block("RJ45 contact", (-2.585, -.24 + .074 * i, .43), (.023, .034, .075), m["gold"])
    block("Link LED", (-2.58, -.47, .39), (.03, .112, .10), m["cyan"], .012)
    block("Activity LED", (-2.58, .51, .39), (.03, .112, .10), m["copper"], .012)
    block("PCIe x1 edge", (-.62, -1.21, 0), (1.37, .26, .12), m["chip"])
    for i in range(13):
        if i != 4:
            block("Edge finger", (-1.21 + .10 * i, -1.24, 0), (.064, .20, .135), m["gold"])
    block("Controller heat sink", (.11, .13, .16), (1.66, 1.43, .22), m["metal"], .045)
    for i in range(9):
        block("Heat sink fin", (-.61 + i * .18, .13, .34), (.075, 1.27, .16), m["metal"])
    block("Controller badge", (.12, .12, .44), (1.45, .49, .08), m["blue"], .04)
    label("PULSO", (.12, .12, .483), .29, m["cyan"])
    for i in range(4):
        block("Surface mounted filter", (1.39, -.54 + i * .36, .12), (.40, .15, .12), m["copper"], .022)


def look_at(obj, point):
    obj.rotation_euler = (Vector(point) - obj.location).to_track_quat("-Z", "Y").to_euler()


def generate(identifier, design, temporary):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    design(materials())
    mesh = list(scene.objects)
    for name, xyz, energy, size, color in [
        ("Key", (-3, -4, 8), 720, 5, (.83, .93, 1)),
        ("Fill", (4, -2, 4), 390, 4, (1, .84, .63)),
        ("Rim", (0, 5, 5), 560, 3, (.70, .83, 1)),
    ]:
        data = bpy.data.lights.new(name, "AREA")
        data.energy, data.size, data.color = energy, size, color
        obj = bpy.data.objects.new(name, data)
        scene.collection.objects.link(obj)
        obj.location = xyz
        look_at(obj, (0, 0, 0))
    bpy.ops.object.camera_add(location=(-3.0, -5.8, 8.3))
    scene.camera = bpy.context.object
    scene.camera.data.type = "ORTHO"
    scene.camera.data.ortho_scale = 6.42 if identifier != "aero-coprocessor" else 5.2
    look_at(scene.camera, (0, 0, 0))
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 18
    scene.cycles.use_denoising = True
    scene.render.resolution_x, scene.render.resolution_y = 560, 375
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.quality = 85
    source = ROOT / "art" / "montapc" / (identifier + ".blend")
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(source), compress=True)
    photo, model = temporary / "capture.webp", temporary / "mesh.glb"
    scene.render.filepath = str(photo)
    bpy.ops.render.render(write_still=True)
    bpy.ops.object.select_all(action="DESELECT")
    for obj in mesh:
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        for modifier in list(obj.modifiers):
            bpy.ops.object.modifier_apply(modifier=modifier.name)
    bpy.context.view_layer.objects.active = mesh[0]
    bpy.ops.object.join()
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.export_scene.gltf(filepath=str(model), use_selection=True, export_texcoords=False)
    return {
        "image": "data:image/webp;base64," + base64.b64encode(photo.read_bytes()).decode("ascii"),
        "glb": base64.b64encode(model.read_bytes()).decode("ascii"),
    }


with TemporaryDirectory() as working_dir:
    assets = {}
    for key, design in [("aero-ram", ram), ("metro-drive", ssd), ("nova-link", ethernet), ("aero-coprocessor", coprocessor)]:
        assets[key] = generate(key, design, Path(working_dir))
    (ROOT / "js" / "core" / "montapc-assets.js").write_text(
        "/* Generated by tools/blender/montapc.py. */\nwindow.NovaOS.MontaAssets = "
        + json.dumps(assets, indent=2) + ";\n", encoding="utf-8"
    )
