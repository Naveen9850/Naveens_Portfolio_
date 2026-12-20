"""Model the Follow the Query threshold and render its still fallback."""
import math
from pathlib import Path

import bpy
from mathutils import Vector

output = Path.cwd() / 'public/media/follow-the-query'
stills = Path.cwd() / 'reports/follow-the-query-phase-3'
output.mkdir(parents=True, exist_ok=True)
stills.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def material(name, color, metallic, roughness):
    result = bpy.data.materials.new(name)
    result.use_nodes = True
    shader = result.node_tree.nodes['Principled BSDF']
    shader.inputs['Base Color'].default_value = (*color, 1)
    shader.inputs['Metallic'].default_value = metallic
    shader.inputs['Roughness'].default_value = roughness
    return result


metal = material('Blackened pewter', (.064, .054, .083), .52, .42)
inset = material('Violet ceramic', (.178, .128, .238), .18, .43)
edge = material('Satin pewter', (.26, .234, .293), .53, .38)
floor = material('Ink', (.05, .045, .073), .26, .56)
wall = material('Oxide violet', (.096, .07, .142), .13, .62)
trace = material('Pale violet trace', (.58, .35, 1), .04, .42)
shader = trace.node_tree.nodes['Principled BSDF']
shader.inputs['Emission Color'].default_value = (.54, .31, 1, 1)
shader.inputs['Emission Strength'].default_value = 1.2


def profile(name, origin, direction, outline, depth, mat, bevel):
    count = len(outline)
    vertices = [(direction * x, y, z) for y in (0, depth) for x, z in outline]
    faces = [tuple(range(count - 1, -1, -1)), tuple(range(count, count * 2))]
    faces += [(i, (i + 1) % count, (i + 1) % count + count, i + count) for i in range(count)]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(obj)
    obj.location = origin
    mesh.materials.append(mat)
    modifier = obj.modifiers.new('Machined chamfer', 'BEVEL')
    modifier.width, modifier.segments = bevel, 3
    obj.modifiers.new('Surface normals', 'WEIGHTED_NORMAL')
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    return obj


for side in (-1, 1):
    for fin in range(3):
        height = 3.46 + fin * .21 + (.12 if side == 1 else 0)
        x, y = side * (1.19 + .34 * fin), 3.34 + .78 * fin
        outline = [(0, .035), (.39, .035), (.43, .38), (.78, height - .68),
                   (.72, height - .11), (.55, height), (.43, height - .08), (.19, 1.46)]
        origin = (x, y, 0)
        profile(f'Fin {side} {fin}', origin, side, outline, .53, metal, .050)
        sliver = [(.335, .43), (.369, .58), (.66, height - .56),
                  (.676, height - .18), (.639, height - .16), (.61, height - .54)]
        profile(f'Ceramic inlay {side} {fin}', (x, y - .012, 0), side, sliver, .02, inset, .008)
        facet = [(.43, height - .08), (.55, height), (.63, height - .048),
                 (.57, height - .115), (.43, height - .17)]
        profile(f'Edge cap {side} {fin}', (x, y - .008, 0), side, facet, .15, edge, .012)

bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(
    filepath=str(output / 'threshold.glb'), export_format='GLB', use_selection=True,
    export_apply=True, export_meshopt_compression_enable=True,
    export_meshopt_extension='EXT_meshopt_compression',
)


def block(name, coordinates, scale, mat):
    bpy.ops.mesh.primitive_cube_add(size=1, location=coordinates)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = scale
    obj.data.materials.append(mat)


def light(coordinates, target, power, color, size):
    bpy.ops.object.light_add(type='AREA', location=coordinates)
    obj = bpy.context.object
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat('-Z', 'Y').to_euler()
    obj.data.energy, obj.data.color, obj.data.size = power, color, size


block('Floor', (0, 5, -.075), (24, 34, .15), floor)
block('End wall', (0, 15, 3), (24, .16, 7), wall)
block('Ceiling', (0, 5, 5.3), (24, 34, .15), floor)
for side in (-1, 1):
    block('Wall', (side * 5.25, 5, 2.65), (.13, 31, 5.3), wall)
    for index in range(10):
        block('Wall expansion seam', (side * 5.17, -5 + 2 * index, 2.62), (.025, .027, 5.2), floor)
        block('Floor joint', (side * 3.29, -5 + 2 * index, .002), (3.1, .012, .004), wall)
        if index < 4:
            x = (1.13 if side == 1 else 1.36) + .11 * index
            block('Source leaf silhouette', (side * x, 7.7 + .38 * index, .89),
                  (.145, .57, 1.56 + .11 * index), inset)

curve = bpy.data.curves.new('Query trace', 'CURVE')
curve.dimensions, curve.bevel_depth, curve.resolution_u = '3D', .015, 40
path = [(-2.5, -3.9), (-1.72, -.95), (1.22, 1.23), (.72, 3.9), (.20, 6.5), (.13, 9.0)]
spline = curve.splines.new('BEZIER')
spline.bezier_points.add(len(path) - 1)
for point, (x, y) in zip(spline.bezier_points, path):
    point.co = (x, y, .025)
    point.handle_left_type = point.handle_right_type = 'AUTO'
obj = bpy.data.objects.new('Query trace', curve)
scene.collection.objects.link(obj)
curve.materials.append(trace)

light((-3.6, -2.8, 4.9), (0, 3.1, 1.0), 760, (1, .83, .72), 5.4)
light((3.2, 5.6, 4.3), (0, 2, 1.3), 525, (.63, .56, 1), 3.8)
light((-.6, 9.4, 4.8), (0, 6.6, .6), 440, (1, .86, .76), 3.1)

scene.render.engine = 'BLENDER_EEVEE'
scene.eevee.taa_render_samples = 24
scene.world = bpy.data.worlds.new('Studio ambient')
scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs[0].default_value = (.12, .09, .18, 1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value = .48
scene.view_settings.view_transform = 'AgX'
scene.render.image_settings.file_format = 'JPEG'
scene.render.image_settings.quality = 88
bpy.ops.object.camera_add()
camera = bpy.context.object
camera.data.sensor_fit = 'VERTICAL'
camera.data.sensor_height = 24
scene.camera = camera
for name, position, target, fov, size in (
    ('opening', (0, -6.6, 1.97), (0, 1.4, 1.34), 36, (1440, 900)),
    ('opening-mobile', (0, -6.6, 2.1), (0, 1.55, 1.24), 48, (450, 974)),
    ('threshold', (.69, 4.29, 1.72), (.59, 8.45, 1.14), 43, (1440, 900)),
    ('threshold-mobile', (.69, 4.29, 1.84), (.59, 8.45, 1.02), 51, (450, 974)),
):
    camera.location = position
    camera.rotation_euler = (Vector(target) - camera.location).to_track_quat('-Z', 'Y').to_euler()
    camera.data.lens = 12 / math.tan(math.radians(fov) / 2)
    scene.render.resolution_x, scene.render.resolution_y = size
    scene.render.filepath = str(stills / f'{name}-blender.jpg')
    bpy.ops.render.render(write_still=True)
