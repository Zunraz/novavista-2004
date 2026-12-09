"""Rebuild catalogue renders, baked previews and Blender scenes for MontaPC."""
import base64
import json
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from math import cos, sin, tau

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
        "plum": (.17, .082, .32), "ceramic": (.55, .44, .29),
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


def cylinder(name, xyz, radius, depth, material, vertices=20):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=xyz)
    obj = bpy.context.object
    obj.name = name
    obj.data.materials.append(material)
    return obj


def memory(m, era):
    board = m["green"] if era == 0 else m["chip"]
    block("Memory module PCB", (0, 0, 0), (5.7, 1.37, .12), board, .035)
    for i in range(39):
        if i not in ((13, 14, 25, 26) if era == 0 else (18, 19)):
            block("Edge contact", (-2.67 + i * .14, -.62, 0), (.073, .16, .136), m["gold"])
    if era == 0:
        for i in range(8):
            x = -2.35 + i * .67
            block("TSOP memory package", (x, .11, .13), (.50, .79, .16), m["chip"], .035)
            for pin in range(4):
                for side in (-1, 1):
                    block("TSOP lead", (x -.18 + pin * .12, .11 + side * .41, .085), (.035, .12, .035), m["silver"])
        block("Capacity sticker", (.12, .12, .215), (1.6, .35, .016), m["white"])
        label("PC133  256", (.12, .12, .226), .19, m["green"])
    else:
        color = m["blue"] if era == 2 else m["copper"]
        block("Heat spreader", (0, .15, .035), (5.36, 1.03, .36), color, .082)
        if era == 3:
            block("Diffused light bar", (0, .64, .22), (5.31, .19, .20), m["cyan"], .043)
        for x in (-2.2, -1.88, 1.88, 2.2):
            block("Machined ridge", (x, .15, .228), (.09, .85, .046), m["metal"], .02)
        label("UMBRAL DDR4" if era == 2 else "DELTA DDR5", (0, .12, .226), .26, m["white"])


def processor(m, era):
    block("Processor substrate", (0, 0, 0), (3.15, 3.15, .16), m["ceramic"] if era == 0 else m["green"], .10)
    for i in range(8):
        for j in range(8):
            if i in (0, 1, 6, 7) or j in (0, 1, 6, 7):
                z = -.21 if era == 0 else -.088
                block("Underside connector", (-1.37 + i * .39, -1.37 + j * .39, z),
                      (.082, .082, .28 if era == 0 else .03), m["gold"])
    if era == 0:
        block("Exposed silicon die", (0, 0, .15), (1.11, 1.21, .19), m["plum"], .045)
        for x in (-.96, .96):
            for y in (-1.01, -.72, .72, 1.01):
                block("Ceramic decoupling capacitor", (x, y, .13), (.26, .12, .09), m["copper"], .025)
        label("NEXO", (0, -1.15, .088), .28, m["chip"])
    elif era == 2:
        block("Nickel heat spreader", (0, 0, .16), (2.76, 2.66, .21), m["silver"], .08)
        label("PULSAR", (0, .18, .27), .41, m["chip"])
        label("QUAD CORE", (0, -.38, .27), .19, m["chip"])
    else:
        block("Central heat spreader", (0, 0, .16), (2.39, 2.69, .25), m["silver"], .11)
        for x in (-1.25, 1.25):
            for y in (-.94, .94):
                block("Spreader lobe", (x, y, .16), (.47, .54, .24), m["metal"], .06)
        label("CÚMULO", (0, .22, .29), .36, m["chip"])
        label("CHIPLET", (0, -.34, .29), .19, m["blue"])


def drive(m, era):
    if era == 3:
        block("M.2 NVMe module", (0, 0, 0), (5.12, 1.32, .12), m["chip"], .035)
        block("Controller", (-1.44, 0, .16), (.62, .68, .22), m["copper"], .035)
        for x in (-.53, .43, 1.39):
            block("NAND package", (x, 0, .14), (.75, .83, .19), m["blue"], .05)
        for i in range(15):
            if i not in (4, 5):
                block("M.2 edge contact", (-2.47, -.49 + i * .07, 0), (.22, .045, .134), m["gold"])
        cylinder("Mounting insert", (2.30, 0, .078), .17, .055, m["gold"], 16)
        cylinder("Mounting insert recess", (2.30, 0, .109), .092, .019, m["chip"], 16)
        label("ION", (.40, .03, .24), .25, m["white"])
        return
    size = (4.72, 3.20, .58) if era == 0 else (4.48, 3.00, .40)
    block("Cast hard drive housing", (0, 0, 0), size, m["chip"], .12)
    lid = size[2] / 2
    block("Stamped drive cover", (0, 0, lid), (size[0] - .15, size[1] - .15, .10), m["metal"], .09)
    cylinder("Spindle emboss", (-.66, .06, lid + .05), 1.13, .08, m["silver"])
    for x in (-1.94, 1.94):
        for y in (-1.18, 1.18):
            cylinder("Cover screw", (x, y, lid + .065), .095, .045, m["silver"], 12)
    block("Drive label", (.08, .03, lid + .102), (2.93, 1.38, .027), m["white"], .035)
    label("TAMBOR" if era == 0 else "MISTRAL", (.08, .23, lid + .12), .36, m["chip"])
    label("IDE   /   80 GB" if era == 0 else "SATA   /   320 GB", (.08, -.26, lid + .12), .18, m["blue"])
    for i in range(18 if era == 0 else 10):
        block("Rear connector", (-1.30 + i * .13, -size[1] / 2 - .09, .02), (.053, .22, .09), m["gold"])


def graphics(m, era):
    block("Graphics PCB", (0, 0, 0), (5.72, 2.5, .12), m["red"] if era == 0 else m["chip"], .045)
    block("I/O bracket", (-2.91, 0, .19), (.15, 2.9, .64), m["metal"], .041)
    block("Video socket", (-2.65, 0, .18), (.48, .85, .33), m["blue"] if era == 0 else m["silver"], .06)
    for i in range(23):
        if i not in (6, 7):
            block("Expansion contact", (-.88 + i * .098, -1.29, .004), (.052, .20, .137), m["gold"])
    if era == 0:
        block("Passive AGP heatsink", (-.64, .04, .20), (2.22, 1.65, .25), m["copper"], .055)
        for i in range(10):
            block("Heatsink fin", (-1.56 + i * .20, .04, .45), (.077, 1.56, .28), m["copper"], .016)
        for x in (1.1, 2.02):
            block("Video memory", (x, .08, .14), (.60, .98, .17), m["chip"], .035)
        label("CANAL AGP", (1.54, -.73, .064), .24, m["white"])
        return
    slim = era == 2
    housing = m["metal"] if slim else m["plum"]
    block("Fan shroud", (.1, 0, .29), (5.15, 2.16, .45 if slim else .66), housing, .13)
    z = .53 if slim else .64
    for x in ([-1.33, .85] if slim else [-1.57, .08, 1.73]):
        fan = .83 if slim else .70
        cylinder("Fan inlet", (x, 0, z), fan, .055, m["chip"], 28)
        for i in range(7):
            angle = i * tau / 7
            blade = block("Fan blade", (x + .55 * fan * cos(angle), .55 * fan * sin(angle), z + .036),
                          (.69 * fan, .21 * fan, .043), m["silver"], .014)
            blade.rotation_euler.z = angle + .45
        cylinder("Fan hub", (x, 0, z + .059), .19, .082, m["blue"] if slim else m["plum"], 20)
    block("Edge badge", (.12, -.98, z + .01), (2.92, .23, .046), m["blue"] if slim else m["cyan"], .035)
    label("VÓRTICE" if slim else "NIMBO", (.12, -.98, z + .036), .16, m["white"] if slim else m["chip"])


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


designs = {
    "classic-ram": lambda m: memory(m, 0), "classic-cpu": lambda m: processor(m, 0),
    "classic-drive": lambda m: drive(m, 0), "classic-gpu": lambda m: graphics(m, 0),
    "aero-ram": ram, "aero-coprocessor": coprocessor, "aero-drive": lambda m: drive(m, 1),
    "metro-drive": ssd, "metro-ram": lambda m: memory(m, 2), "metro-cpu": lambda m: processor(m, 2),
    "metro-gpu": lambda m: graphics(m, 2), "nova-link": ethernet, "nova-ram": lambda m: memory(m, 3),
    "nova-cpu": lambda m: processor(m, 3), "nova-drive": lambda m: drive(m, 3), "nova-gpu": lambda m: graphics(m, 3),
}
output = ROOT / "js" / "core" / "montapc-assets.js"
prefix = "/* Generated by tools/blender/montapc.py. */\nwindow.NovaOS.MontaAssets = "
targets = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
assets = json.loads(output.read_text(encoding="utf-8").removeprefix(prefix).strip().removesuffix(";")) if targets else {}
with TemporaryDirectory() as working_dir:
    for key in targets or designs:
        assets[key] = generate(key, designs[key], Path(working_dir))
output.write_text(prefix + json.dumps(assets, indent=2) + ";\n", encoding="utf-8")
