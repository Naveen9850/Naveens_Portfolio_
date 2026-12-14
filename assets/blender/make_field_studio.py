"""Build the original desk stage and textured displays via Blender MCP."""

from pathlib import Path
import math
import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[2]
MEDIA = ROOT / 'public' / 'media'
DEST = MEDIA / 'studio'
DEST.mkdir(parents=True, exist_ok=True)

def material(name, color, metal=0, rough=.5, emission=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = (*color, 1)
    shader.inputs['Metallic'].default_value = metal
    shader.inputs['Roughness'].default_value = rough
    shader.inputs['Emission Color'].default_value = (*color, 1)
    shader.inputs['Emission Strength'].default_value = emission
    return mat

def block(name, x, y, z, width, depth, height, mat, bevel=.025):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x,y,z))
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = (width, depth, height)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(mat)
    if bevel:
        mod = obj.modifiers.new('Machined radius', 'BEVEL')
        mod.width = bevel
        mod.segments = 3
        obj.modifiers.new('Surface normals', 'WEIGHTED_NORMAL')
    return obj

def screen(name, image, x, y, z, w, h):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([(x-w/2,y,z-h/2),(x+w/2,y,z-h/2),(x+w/2,y,z+h/2),(x-w/2,y,z+h/2)],[],[(0,1,2,3)])
    uv = mesh.uv_layers.new(name='LCD scan area')
    for i, point in enumerate([(0,0),(1,0),(1,1),(0,1)]):
        uv.uv[i].vector = point
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    mat = material(name+' calibrated display', (.1,.1,.1), rough=.68)
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    texture=nodes.new('ShaderNodeTexImage')
    texture.image=bpy.data.images.load(str(MEDIA/image),check_existing=True)
    shader=nodes.get('Principled BSDF')
    links.new(texture.outputs['Color'],shader.inputs['Base Color'])
    links.new(texture.outputs['Color'],shader.inputs['Emission Color'])
    shader.inputs['Emission Strength'].default_value=1.25
    mesh.materials.append(mat)
    return obj

def rod(name, p, q, radius, mat):
    a,b=Vector(p),Vector(q)
    middle=(a+b)/2
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=radius, depth=(b-a).length, location=middle)
    ob=bpy.context.object
    ob.name=name
    ob.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler()
    ob.data.materials.append(mat)
    for face in ob.data.polygons: face.use_smooth=len(face.vertices)==4
    return ob

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene
scene.name='Field Studio: legal engineering workstation'
ink=material('Powder-coated graphite',(.039,.037,.060),.18,.55)
alloy=material('Bead-blasted aluminium',(.27,.28,.35),.76,.3)
key=material('Cool grey PBT',(.125,.12,.164),.06,.46)
accent=material('Violet enamel',(.36,.21,.68),.15,.32,.17)
warm=material('Frosted desk lamp',(.77,.75,1),.05,.38,1.8)
walnut=material('Dark smoked ash',(.062,.052,.068),.10,.47)
wire=material('Black braided sleeve',(.028,.026,.042),.15,.41)

block('Desktop / smoked ash',0,0,.92,4.65,2.32,.17,walnut,.07)
block('Desk edge / aluminium trim',0,-1.17,.89,4.45,.035,.072,alloy,.018)
for x in (-1.95,1.95):
    block('Welded leg',x,.31,.42,.12,1.25,.82,ink,.035)
    block('Foot',x,.31,.07,.18,1.70,.083,ink,.022)
    for y in (-.70,.79): block('End cap',x,y,.066,.177,.10,.076,alloy,.014)
block('Felt desk pad',-.32,-.44,1.017,2.55,1.16,.027,ink,.032)

block('Main LCD back enclosure',-.47,.64,2.18,2.78,.135,1.48,alloy,.065)
block('Main LCD inset bezel',-.47,.561,2.18,2.68,.052,1.39,ink,.038)
screen('Legal Chat / screenshot', 'law-chat.webp',-.47,.529,2.20,2.55,1.255)
rod('Main pivot support',(-.47,.80,1.07),(-.47,.80,2.10),.07,alloy)
block('Main stand foot',-.47,.72,1.045,.89,.55,.085,ink,.027)
for i in range(9): block('Rear cooling channel',-.91+i*.11,.718,2.58,.056,.024,.22,ink,.009)

block('Side monitor',1.22,.68,1.77,.88,.107,1.23,alloy,.033)
block('Side monitor bezel',1.22,.62,1.77,.84,.037,1.16,ink,.018)
screen('Document Analysis / screenshot','law-documents.webp',1.22,.596,1.79,.79,1.065)
block('Side screen base',1.23,.70,1.049,.56,.35,.073,ink,.023)
rod('Side screen hinge',(1.22,.73,1.05),(1.22,.73,1.52),.045,alloy)

block('Keyboard top case',-.55,-.54,1.045,1.53,.47,.053,alloy,.04)
for row in range(4):
    for col in range(13):
        if row == 3 and 4 <= col <= 8: continue
        block(f'Keycap {row}-{col}',-1.18+col*.105,-.69+row*.093,1.079,.081,.070,.031,accent if (row,col)==(3,0) else key,.008)
block('Space key',-.55,-.411,1.079,.50,.07,.029,key,.01)
block('Track pad',.54,-.52,1.038,.38,.37,.026,alloy,.022)

block('Lamp base',1.88,.34,1.044,.44,.40,.068,ink,.028)
rod('Lamp lower stay',(1.9,.36,1.06),(2.02,.51,1.95),.047,alloy)
rod('Lamp articulated arm',(2.02,.51,1.95),(1.88,.29,2.68),.039,alloy)
block('Lamp shade',1.66,.28,2.71,.57,.27,.091,ink,.041)
block('Lamp diffuser',1.66,.28,2.663,.49,.218,.025,warm,.014)
rod('Braided display cable',(-.52,.73,1.10),(-.35,.98,1.46),.014,wire)
block('Notebook',1.03,-.49,1.033,.53,.40,.043,accent,.018)
rod('Mechanical pencil',(.88,-.57,1.067),(1.25,-.67,1.067),.015,ink)
for i in range(5): block('Power meter tick',-1.68+i*.058,.80,1.037,.039,.027,.021,accent,.006)

# Preserve the project texture and editable scene even when the source screenshots move.
bpy.ops.file.pack_all()
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=str(DEST/'field-studio.glb'),export_format='GLB',use_selection=True,export_meshopt_compression_enable=True,export_meshopt_extension='EXT_meshopt_compression')

floor=material('Studio background',(.035,.030,.061),.05,.71)
block('Studio floor',0,0,-.11,200,200,.1,floor,0)
scene.world.color=(.085,.078,.123)
for name,position,color,power,size in [
    ('Ceiling softbox',(-2,-3,5),(.93,.91,1),840,5),
    ('Violet room key',(2,1.8,4.5),(.77,.60,1),800,4),
    ('Window rim',(-4,1,2.7),(.62,.79,1),640,4),
    ('Desk task light',(1.6,.25,2.56),(.82,.78,1),62,.45)]:
    data=bpy.data.lights.new(name,'AREA'); data.energy=power; data.color=color; data.size=size
    light=bpy.data.objects.new(name,data);scene.collection.objects.link(light);light.location=position
    light.rotation_euler=(Vector((0,0,1.15))-light.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(3.3,-6.3,3.25))
scene.camera=bpy.context.object
scene.camera.rotation_euler=(Vector((0,0,1.40))-scene.camera.location).to_track_quat('-Z','Y').to_euler()
scene.camera.data.lens=46
scene.render.engine='CYCLES'
scene.cycles.samples=18
scene.cycles.use_denoising=True
scene.render.threads_mode='FIXED';scene.render.threads=6
scene.render.resolution_x=1400;scene.render.resolution_y=900;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='WEBP'
scene.render.image_settings.quality=86
scene.render.filepath=str(DEST/'field-studio.webp')
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'assets'/'blender'/'field-studio.blend'))
bpy.ops.render.render(write_still=True)
