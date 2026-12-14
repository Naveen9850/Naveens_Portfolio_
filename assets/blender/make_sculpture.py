"""Build Signal Core in a dedicated Blender session via Blender MCP."""

import math
from pathlib import Path

import bpy
from mathutils import Vector


ROOT = Path(__file__).resolve().parents[2]
PUBLIC = ROOT / 'public' / 'media'
PUBLIC.mkdir(parents=True, exist_ok=True)
TAU = math.tau


def surface(name, color, metallic, roughness, emission=None):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    material.diffuse_color = (*color, 1)
    shader = material.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = (*color, 1)
    shader.inputs['Metallic'].default_value = metallic
    shader.inputs['Roughness'].default_value = roughness
    if emission:
        shader.inputs['Emission Color'].default_value = (*color, 1)
        shader.inputs['Emission Strength'].default_value = emission
    return material


def path(t):
    radius = 1.57 + 0.43 * math.cos(3 * t + 0.2)
    return Vector((radius * math.cos(2 * t), radius * math.sin(2 * t),
                   0.68 * math.sin(3 * t + 0.2)))


def frame(t):
    point = path(t)
    tangent = (path(t + 0.002) - path(t - 0.002)).normalized()
    flat = tangent.cross(Vector((0, 0, 1))).normalized()
    up = tangent.cross(flat).normalized()
    angle = 0.46 * math.sin(3 * t + 0.6) + 0.34 * math.cos(5 * t)
    return point, flat * math.cos(angle) + up * math.sin(angle), up * math.cos(angle) - flat * math.sin(angle)


def sweep(name, start, end, steps, width, height, offset, materials, roundness=0.35):
    vertices, faces = [], []
    sides = 12
    for index in range(steps + 1):
        span = index / steps
        t = start + (end - start) * span
        center, normal, binormal = frame(t)
        center += normal * offset[0] + binormal * offset[1]
        taper = 0.78 + 0.22 * math.sin(math.pi * span) ** 0.4
        flow = 1 + 0.18 * math.sin(7 * t) + 0.1 * math.cos(5 * t)
        for j in range(sides):
            angle = j * TAU / sides
            x, y = math.cos(angle), math.sin(angle)
            cross = normal * (math.copysign(abs(x) ** roundness, x) * width * taper * flow)
            cross += binormal * (math.copysign(abs(y) ** roundness, y) * height * taper)
            vertices.append(center + cross)
    for index in range(steps):
        for j in range(sides):
            a = index * sides + j
            b = index * sides + (j + 1) % sides
            faces.append((a, b, b + sides, a + sides))
    faces.extend([tuple(reversed(range(sides))), tuple(range(steps * sides, (steps + 1) * sides))])
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    for material in materials:
        mesh.materials.append(material)
    for polygon in mesh.polygons:
        if len(materials) > 1:
            polygon.material_index = int(polygon.index % sides in (0, 5, 6, 11))
        polygon.use_smooth = len(polygon.vertices) == 4
    return obj


def aim(obj, target):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat('-Z', 'Y').to_euler()


def light(name, position, power, color, size, shape='DISK', width=None):
    data = bpy.data.lights.new(name, 'AREA')
    data.energy, data.color, data.shape, data.size = power, color, shape, size
    if width:
        data.size_y = width
    lamp = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(lamp)
    lamp.location = position
    aim(lamp, (0, 0, 0))


bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
scene = bpy.context.scene
scene.name = 'Signal Core | titanium study'
steel = surface('Satin titanium', (0.52, 0.57, 0.65), 0.93, 0.28)
edge = surface('Diamond-cut edges', (0.58, 0.64, 0.76), 1.0, 0.17)
graphite = surface('Graphite titanium', (0.15, 0.18, 0.23), 0.89, 0.33)
signal = surface('Indigo signal inlay', (0.23, 0.26, 0.95), 0.58, 0.28, 0.65)
light_alloy = surface('Bright alloy', (0.45, 0.54, 0.70), 0.90, 0.22)

for station in range(9):
    a = station * TAU / 9 + 0.055
    b = (station + 1) * TAU / 9 - 0.055
    sweep(f'Milled titanium housing {station + 1:02}', a, b, 48, 0.245, 0.068, (0, 0), [steel, edge])
    sweep(f'Inner return {station + 1:02}', a - 0.07, b + 0.07, 46, 0.095, 0.04, (-0.19, -0.135), [graphite, light_alloy])
    sweep(f'Signal channel {station + 1:02}', a + 0.075, b - 0.035, 32, 0.013, 0.012, (0.136, 0.085), [signal], 1)
    sweep(f'Satin rib {station + 1:02}', a + 0.033, b - 0.04, 34, 0.028, 0.027, (-0.29, 0.028), [light_alloy], 0.72)

# The core is cut from an irregular, hollow triangulated shell, under the sweeping milled housings.
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=0.61)
core = bpy.context.object
core.name = 'Faceted inference kernel'
for vertex in core.data.vertices:
    x, y, z = vertex.co
    factor = 0.87 + 0.08 * math.sin(10 * x + 8 * y) + 0.11 * math.cos(11 * z)
    vertex.co *= factor
core.scale = (0.83, 1.07, 1.13)
core.rotation_euler = (0.37, 0.47, 0.16)
core.data.materials.append(light_alloy)
core.data.materials.append(graphite)
core.data.materials.append(signal)
for polygon in core.data.polygons:
    polygon.material_index = 2 if polygon.index % 23 == 0 else int(polygon.index % 5 == 0)

mesh_objects = [obj for obj in scene.objects if obj.type == 'MESH']
bpy.ops.object.select_all(action='DESELECT')
for obj in mesh_objects:
    obj.select_set(True)
bpy.ops.export_scene.gltf(
    filepath=str(PUBLIC / 'signal-core.glb'), export_format='GLB', use_selection=True,
    export_cameras=False, export_lights=False, export_yup=True,
    export_meshopt_compression_enable=True, export_meshopt_extension='EXT_meshopt_compression',
)

scene.world = bpy.data.worlds.new('Midnight studio')
scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs[0].default_value = (0.27, 0.30, 0.38, 1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value = 0.55
light('Large daylight softbox', (1, -2, 6), 1150, (0.81, 0.88, 1.0), 5, 'RECTANGLE', 2.2)
light('Cool strip reflection', (-4, 1, 2), 920, (0.40, 0.51, 1), 6, 'RECTANGLE', 0.9)
light('Warm contour', (3.6, 3, 1.1), 1050, (1, 0.76, 0.53), 4, 'RECTANGLE', 1.15)
light('Low fill', (0, -4, -2.5), 440, (0.59, 0.64, 0.98), 3)
light('Frontal silver specular', (3, -4, 2.3), 610, (0.92, 0.95, 1), 3, 'RECTANGLE', 1.45)

bpy.ops.object.camera_add(location=(4.5, -7.2, 4.4))
camera = bpy.context.object
camera.name = 'Editorial portrait camera'
camera.data.type = 'ORTHO'
camera.data.ortho_scale = 5.25
aim(camera, (0, 0, 0))
scene.camera = camera
scene.render.engine = 'CYCLES'
scene.cycles.samples = 32
scene.cycles.use_denoising = True
scene.render.threads_mode = 'FIXED'
scene.render.threads = 6
scene.render.resolution_x = 1000
scene.render.resolution_y = 950
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
scene.render.image_settings.color_mode = 'RGBA'
scene.render.filepath = str(PUBLIC / 'signal-core.png')
scene.view_settings.view_transform = 'AgX'
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT / 'assets' / 'blender' / 'signal-core.blend'))
print(f'Signal Core exported with {len(mesh_objects)} mesh objects.')
