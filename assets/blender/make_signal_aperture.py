"""Construct the Identity Lab's original optical aperture in an isolated Blender scene."""

import math
from pathlib import Path

import bpy
from mathutils import Vector


ROOT = Path(__file__).resolve().parents[2]
MEDIA = ROOT / 'public' / 'media' / 'identity'
MEDIA.mkdir(parents=True, exist_ok=True)


def metal(name, color, metallic, roughness, emission=0):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    material.diffuse_color = (*color, 1)
    node = material.node_tree.nodes.get('Principled BSDF')
    node.inputs['Base Color'].default_value = (*color, 1)
    node.inputs['Metallic'].default_value = metallic
    node.inputs['Roughness'].default_value = roughness
    node.inputs['Emission Color'].default_value = (*color, 1)
    node.inputs['Emission Strength'].default_value = emission
    return material


def machined_segment(name, start, end, radius, width, depth, z, material, edge, flex=0):
    segments = max(6, round((end - start) * 16))
    profile = [(-.5, -.18), (-.43, -.46), (.39, -.46), (.5, -.23), (.5, .17), (.41, .46), (-.41, .46), (-.5, .19)]
    vertices, faces = [], []
    for k in range(segments + 1):
        fraction = k / segments
        angle = start + (end - start) * fraction
        taper = .61 + .39 * math.sin(math.pi * fraction) ** .38
        axial = z + flex * math.sin(2 * angle + .65)
        for radial, vertical in profile:
            rad = radius + radial * width * taper
            vertices.append((rad * math.cos(angle), -(axial + vertical * depth), rad * math.sin(angle)))
    sides = len(profile)
    for k in range(segments):
        for n in range(sides):
            i, j = k * sides + n, k * sides + (n + 1) % sides
            faces.append((i, j, j + sides, i + sides))
    faces.append(tuple(reversed(range(sides))))
    faces.append(tuple(range(segments * sides, (segments + 1) * sides)))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    mesh.materials.append(material)
    mesh.materials.append(edge)
    for f in mesh.polygons:
        f.material_index = int(f.index % sides in (0, 4, 6))
        f.use_smooth = len(f.vertices) == 4
    return obj


def aim(obj):
    obj.rotation_euler = (-obj.location).to_track_quat('-Z', 'Y').to_euler()


bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
scene = bpy.context.scene
scene.name = 'Identity Lab / Signal Aperture'
black = metal('Frosted basalt alloy', (.089, .052, .037), .79, .36)
titanium = metal('Anodized copper facet', (.39, .134, .050), .88, .27)
amber = metal('Ember transmission lines', (.91, .24, .047), .54, .28, 1.75)
ceramic = metal('Warm dielectric markings', (.68, .41, .27), .32, .37, .12)

for i in range(14):
    angle = i * math.tau / 14
    stop = angle + .36 + .04 * math.sin(i * 1.4)
    machined_segment(f'Turbine plate {i:02}', angle, stop, 2.065, .177, .11, -.05, black, titanium, .07)
    machined_segment(f'Optical channel {i:02}', angle + .028, stop - .024, 1.966, .022, .02, .012, amber, amber, .065)
    machined_segment(f'Counter rail {i:02}', angle - .055, stop + .018, 2.253, .052, .069, -.23, black, titanium, -.052)
for i in range(30):
    angle = i * math.tau / 30 + .01
    if i % 6 == 0:
        continue
    machined_segment(f'Etched index {i:02}', angle, angle + (.029 if i % 5 else .061), 2.311, .027, .038, -.185, ceramic, titanium)
for i in range(4):
    a = .27 + i * math.pi / 2
    machined_segment(f'Instrument shoulder {i:02}', a, a + .35, 2.40, .105, .09, -.34, black, titanium, .09)

bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=str(MEDIA / 'signal-aperture.glb'), export_format='GLB', use_selection=True,
                          export_meshopt_compression_enable=True, export_meshopt_extension='EXT_meshopt_compression')

scene.world.color = (.07, .031, .022)
for name, position, color, power in [('key', (0, -5, 5), (1, .58, .35), 620), ('cool rim', (-5, -3, 1), (.55, .63, 1), 530)]:
    lamp_data = bpy.data.lights.new(name, 'AREA')
    lamp_data.energy, lamp_data.size, lamp_data.color = power, 5, color
    lamp = bpy.data.objects.new(name, lamp_data)
    scene.collection.objects.link(lamp)
    lamp.location = position
    aim(lamp)
bpy.ops.object.camera_add(location=Vector((1.2, -10, 1.7)))
scene.camera = bpy.context.object
scene.camera.data.type = 'ORTHO'
scene.camera.data.ortho_scale = 6
aim(scene.camera)
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT / 'assets' / 'blender' / 'signal-aperture.blend'))
print('Exported the original layered optical chamber from Blender.')
