"""Build the retrieval instrument in a disposable Blender scene."""
from pathlib import Path
import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'public' / 'media' / 'overhaul'
OUT.mkdir(parents=True, exist_ok=True)


def material(name, color, metallic, roughness, emission=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.diffuse_color = (*color, 1)
    node = mat.node_tree.nodes.get('Principled BSDF')
    node.inputs['Base Color'].default_value = (*color, 1)
    node.inputs['Metallic'].default_value = metallic
    node.inputs['Roughness'].default_value = roughness
    node.inputs['Emission Color'].default_value = (*color, 1)
    node.inputs['Emission Strength'].default_value = emission
    return mat


def machined(name, x, y, z, w, d, h, mat, chamfer=.15, bevel=.035):
    r = min(chamfer, w / 3, d / 3)
    polygon = [(-w/2+r,-d/2), (w/2-r,-d/2), (w/2,-d/2+r), (w/2,d/2-r),
               (w/2-r,d/2), (-w/2+r,d/2), (-w/2,d/2-r), (-w/2,-d/2+r)]
    vertices = [(px, py, pz) for pz in (-h/2, h/2) for px, py in polygon]
    faces = [tuple(reversed(range(8))), tuple(range(8, 16))]
    faces += [(i,(i+1)%8,(i+1)%8+8,i+8) for i in range(8)]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = (x,y,z)
    obj.data.materials.append(mat)
    edge = obj.modifiers.new('Machined edges','BEVEL')
    edge.width = min(bevel, h / 4)
    edge.segments = 3
    obj.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
    return obj


def tube(name, coords, mat, radius=.013):
    curve = bpy.data.curves.new(name, 'CURVE')
    curve.dimensions = '3D'
    curve.bevel_depth = radius
    curve.bevel_resolution = 2
    line = curve.splines.new('POLY')
    line.points.add(len(coords)-1)
    for point, (x,y,z) in zip(line.points, coords):
        point.co = x,y,z,1
    obj = bpy.data.objects.new(name,curve)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)


def area(name, location, color, power, size):
    light = bpy.data.lights.new(name,'AREA')
    light.energy = power
    light.color = color
    light.shape = 'DISK'
    light.size = size
    obj = bpy.data.objects.new(name,light)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = (Vector((0,0,.5)) - obj.location).to_track_quat('-Z','Y').to_euler()


bpy.ops.wm.read_factory_settings(use_empty=True)
titanium=material('Bead blasted titanium',(.41,.44,.59),.77,.29)
slate=material('Ceramic substrate',(.056,.040,.101),.28,.38)
obsidian=material('Blackened frame',(.023,.017,.036),.67,.3)
trace=material('Live citation trace',(.20,.70,.84),.15,.31,.8)
alloy=material('Rose alloy pads',(.46,.25,.43),.72,.27)

machined('Chassis',0,0,.04,5.8,3.25,.24,obsidian,.35)
machined('Baseplate',0,0,.22,5.58,3.02,.17,titanium,.31)
machined('Trace substrate',0,0,.35,5.27,2.74,.14,slate,.27)
for y in (-1.17,1.17):
    machined('Machined rail',0,y,.48,4.98,.13,.19,titanium)
for i in range(30):
    x=-2.31+i*.16
    machined('Vent',x,-1.43,.22,.06,.065,.065,obsidian,.01,.007)

for index,(x,y) in enumerate(((-1.89,0),(-.62,0),(.61,.60),(.61,-.60),(1.86,0))):
    machined(f'Socket {index+1}',x,y,.46,1.12,.81,.17,obsidian)
    bind = machined(f'Layer {index+1}',x,y,.64,1.01,.72,.20,titanium,.19)
    lid = machined(f'Ceramic cap {index+1}',x,y,.78,.82,.53,.14,slate,.13)
    lid.parent = bind
    lid.location = (0,0,.14)
    for fin in range(5):
        grating=machined('Etched fin',x-.26+fin*.13,y,.879,.037,.33,.045,alloy,.01,.007)
        grating.parent=bind
        grating.location=(-.26+fin*.13,0,.239)
    for row in (-1,1):
        for pad in range(5):
            machined('Edge contact',x-.36+pad*.18,y+row*.421,.488,.08,.1,.045,alloy,.012,.006)

for i in range(3):
    q=(i-1)*.05
    tube('Input bus',[(-2.62,q,.45),(-.14,q,.45),(.22,.60+q,.45),(1.14,.60+q,.45),(1.66,q,.45),(2.61,q,.45)],trace)
    tube('Agent return',[(-.21,q,.45),(.24,-.60+q,.45),(1.14,-.60+q,.45),(1.66,q,.45)],trace)
for x in (-2.48,2.48):
    for y in (-1.20,1.20):
        bpy.ops.mesh.primitive_cylinder_add(vertices=16,radius=.075,depth=.028,location=(x,y,.48))
        bpy.context.object.data.materials.append(obsidian)

bpy.ops.export_scene.gltf(filepath=str(OUT/'retrieval.glb'),export_format='GLB')
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=20
scene.cycles.use_denoising=True
scene.world=bpy.data.worlds.new('Dark studio')
scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.048,.039,.086,1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value=.42
bpy.ops.object.camera_add(location=(4.8,-6.6,5.5))
camera=bpy.context.object
camera.rotation_euler=(Vector((0,0,.45))-camera.location).to_track_quat('-Z','Y').to_euler()
camera.data.lens=48
scene.camera=camera
area('Overhead softbox',(-3,-2,6),(.93,.90,1),1100,5)
area('Back rim',(2,4,3),(.77,.65,1),1400,4)
scene.render.film_transparent=True
scene.render.resolution_x=1260
scene.render.resolution_y=890
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='WEBP'
scene.render.image_settings.color_mode='RGBA'
scene.render.image_settings.quality=86
scene.render.filepath=str(OUT/'retrieval.webp')
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'assets'/'blender'/'retrieval-rig.blend'))
bpy.ops.render.render(write_still=True)
