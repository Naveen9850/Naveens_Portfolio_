"""Build the Contact miniature, its deform rig and the scrubbed film in Blender 5.3."""
from math import cos, pi, sin
from pathlib import Path
from random import Random

import bpy
from mathutils import Euler, Vector


ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'public/media/contact'
OUT.mkdir(parents=True, exist_ok=True)
scene = bpy.context.scene
collection = bpy.data.collections.new('Contact film')
scene.collection.children.link(collection)
previous = bpy.data.collections.get('Contact film')
if previous != collection:
    for obj in list(previous.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    bpy.data.collections.remove(previous)
    collection.name = 'Contact film'


def material(name, value, roughness=.5, metalness=0):
    channels = [int(value[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    rgb = tuple(c / 12.92 if c < .04045 else ((c + .055) / 1.055) ** 2.4 for c in channels)
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*rgb, 1)
    mat.use_nodes = True
    shader = next(n for n in mat.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    shader.inputs['Base Color'].default_value = (*rgb, 1)
    shader.inputs['Roughness'].default_value = roughness
    shader.inputs['Metallic'].default_value = metalness
    return mat


skin = material('Warm copper skin', 'bd7958', .52)
ear = material('Cheek and ear warmth', 'a85e4b')
hair = material('Deep brown curls', '20191e', .38)
hair_light = material('Warm curl highlights', '392c31', .48)
beard = material('Soft espresso stubble', '513330')
shirt = material('Black cotton', '211e27')
jacket = material('Ink jacket', '292836', .45)
lapel = material('Satin jacket seams', '444052', .4)
trousers = material('Black trousers', '23232d')
white = material('Warm white sneakers', 'f3ebdf')
sole = material('Rubber outsoles', '9f91a5')
steel = material('Watch steel', 'bbb1c4', .24, .75)
watch = material('Watch dial', '302947', .25, .3)
iris = material('Brown iris', '51312a', .31)
black = material('Pupil and eyelid', '211721', .44)
lips = material('Muted rose lips', 'ad675b', .5)
ivory = material('Porcelain typography', 'ecdffa', .33, .14)
rose = material('Rose porcelain typography', 'e9b4dd', .31, .16)
platform = material('Plum enamel', '382454', .38, .3)
trim = material('Brushed lavender', 'a678d3', .27, .55)
violet = material('Violet envelope', '9467bb', .36, .28)

armature = bpy.data.armatures.new('Naveen • deform skeleton')
rig = bpy.data.objects.new('Naveen • character rig', armature)
collection.objects.link(rig)
bpy.ops.object.select_all(action='DESELECT')
rig.select_set(True)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode='EDIT')


def bone(name, origin, parent=None, length=.13):
    item = armature.edit_bones.new(name)
    item.head = origin
    item.tail = Vector(origin) + Vector((0, 0, length))
    if parent:
        item.parent = armature.edit_bones[parent]


bone('Root', (0, 0, 0))
bone('Hips', (0, 0, .70), 'Root')
bone('Chest', (0, 0, .90), 'Hips', .25)
bone('Head', (0, 0, 1.28), 'Chest', .26)
bone('Jaw', (0, -.175, 1.45), 'Head')
for side, s in (('L', -1), ('R', 1)):
    bone(f'Eyelid.{side}', (s * .120, -.302, 1.595), 'Head')
    bone(f'Arm.{side}', (s * .25, 0, 1.16), 'Chest', .23)
    bone(f'Forearm.{side}', (s * .34, 0, .947), f'Arm.{side}', .20)
    bone(f'Hand.{side}', (s * .37, -.010, .755), f'Forearm.{side}')
    for i in range(4):
        bone(f'Finger{i}.{side}', (s * (.322 + .030 * i), -.037, .655), f'Hand.{side}', .075)
    bone(f'Thumb.{side}', (s * .314, -.063, .713), f'Hand.{side}', .09)
    bone(f'Thigh.{side}', (s * .123, 0, .72), 'Hips', .29)
    bone(f'Shin.{side}', (s * .129, -.018, .435), f'Thigh.{side}', .30)
    bone(f'Foot.{side}', (s * .132, .003, .134), f'Shin.{side}', .12)
bpy.ops.object.mode_set(mode='OBJECT')

parts = []


def finish(obj, name, mat, joint=None, smooth=True):
    obj.name = name
    for source in list(obj.users_collection):
        source.objects.unlink(obj)
    collection.objects.link(obj)
    obj.data.materials.append(mat)
    if smooth:
        for face in obj.data.polygons:
            face.use_smooth = True
    if joint:
        group = obj.vertex_groups.new(name=joint)
        group.add(list(range(len(obj.data.vertices))), 1, 'REPLACE')
        parts.append(obj)
    return obj


def egg(name, center, radii, mat, joint=None, tilt=(0, 0, 0), segments=20):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=12, location=center)
    obj = bpy.context.object
    obj.scale = radii
    obj.rotation_euler = tilt
    return finish(obj, name, mat, joint)


def block(name, center, size, radius, mat, joint=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=center)
    obj = bpy.context.object
    obj.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bevel = obj.modifiers.new('Soft corners', 'BEVEL')
    bevel.width = radius
    bevel.segments = 3
    bpy.ops.object.modifier_apply(modifier=bevel.name)
    normals = obj.modifiers.new('Weighted normals', 'WEIGHTED_NORMAL')
    bpy.ops.object.modifier_apply(modifier=normals.name)
    return finish(obj, name, mat, joint, False)


def segment(name, a, b, size, mat, joint=None):
    start, end = Vector(a), Vector(b)
    direction = end - start
    return egg(name, (start + end) * .5, (*size, direction.length * .60), mat, joint,
               direction.to_track_quat('Z', 'Y').to_euler(), 16)


egg('Waist', (0, .003, .743), (.234, .15, .163), trousers, 'Hips')
egg('Fitted jacket', (0, .006, 1.018), (.284, .18, .302), jacket, 'Chest')
egg('Black crew-neck', (0, -.132, 1.064), (.142, .059, .200), shirt, 'Chest')
egg('Neck', (0, 0, 1.264), (.096, .095, .123), skin, 'Head')
for s in (-1, 1):
    segment('Open jacket seam', (s * .044, -.168, .844), (s * .107, -.160, 1.205),
            (.014, .014), steel, 'Chest')
    segment('Folded collar', (s * .065, -.118, 1.24), (s * .157, -.170, 1.142),
            (.051, .032), lapel, 'Chest')
segment('Chest pocket', (.133, -.170, 1.020), (.224, -.140, 1.028), (.015, .012), lapel, 'Chest')

# The face follows the portrait's wide cheekbones, strong brows and swept curls.
egg('Face', (0, -.015, 1.576), (.285, .265, .324), skin, 'Head', segments=32)
egg('Jawline', (0, -.049, 1.420), (.231, .204, .179), skin, 'Jaw', segments=28)
egg('Lower chin', (0, -.143, 1.310), (.110, .092, .050), beard, 'Jaw')
egg('Nose bridge', (0, -.250, 1.542), (.047, .076, .092), skin, 'Head')
egg('Nose tip', (0, -.310, 1.498), (.066, .055, .046), skin, 'Head')
egg('Lower lip', (0, -.251, 1.403), (.100, .029, .022), lips, 'Jaw')
egg('Smile opening', (0, -.265, 1.423), (.089, .021, .017), beard, 'Head')
egg('Smile highlight', (0, -.279, 1.426), (.059, .008, .008), white, 'Head')
for side, s in (('L', -1), ('R', 1)):
    egg('Ear', (s * .273, .004, 1.525), (.066, .058, .103), skin, 'Head')
    egg('Ear inner', (s * .292, -.043, 1.528), (.034, .019, .056), ear, 'Head')
    egg('Eye white', (s * .113, -.247, 1.590), (.073, .035, .035), white, 'Head')
    egg('Iris', (s * .111, -.276, 1.589), (.033, .011, .030), iris, 'Head')
    egg('Pupil', (s * .110, -.287, 1.589), (.015, .006, .017), black, 'Head')
    egg('Catchlight', (s * .110 - .007, -.291, 1.599), (.009, .003, .008), white, 'Head')
    egg('Eyelid', (s * .113, -.280, 1.630), (.073, .021, .034), skin, f'Eyelid.{side}')
    segment('Strong eyebrow', (s * .047, -.256, 1.667), (s * .189, -.221, 1.670),
            (.021, .015), hair, 'Head')
    segment('Moustache', (s * .005, -.271, 1.453), (s * .111, -.225, 1.430),
            (.017, .013), beard, 'Head')
    segment('Beard at jawline', (s * .239, -.081, 1.465), (s * .142, -.187, 1.330),
            (.025, .020), beard, 'Jaw')

egg('Tapered hair', (0, .026, 1.766), (.290, .246, .170), hair, 'Head', segments=26)
for s in (-1, 1):
    egg('Temple fade', (s * .244, .008, 1.711), (.065, .174, .125), hair, 'Head')
rng = Random(18)
for row in range(3):
    for i in range(7):
        x = -.237 + .078 * i + rng.uniform(-.022, .022)
        y = -.164 + row * .104 + rng.uniform(-.042, .029)
        z = 1.803 + .12 * (1 - abs(x) / .29) + rng.uniform(-.037, .043)
        egg('Swept curl', (x, y, z), (.083, .103, rng.uniform(.060, .095)),
            hair_light if i % 3 == 0 else hair, 'Head', (rng.uniform(-.25, .36), -.34, .50), 16)

for side, s in (('L', -1), ('R', 1)):
    segment('Jacket sleeve', (s * .248, 0, 1.17), (s * .34, 0, .935), (.106, .113), jacket, f'Arm.{side}')
    segment('Lower sleeve', (s * .337, 0, .960), (s * .373, 0, .769), (.080, .091), jacket, f'Forearm.{side}')
    egg('Jacket cuff', (s * .37, -.007, .771), (.076, .075, .036), lapel, f'Forearm.{side}')
    egg('Palm', (s * .369, -.042, .714), (.063, .041, .079), skin, f'Hand.{side}')
    for i in range(4):
        x = s * (.322 + .030 * i)
        segment('Articulated finger', (x, -.042, .670), (x, -.051, .604 - .011 * sin(i)),
                (.017, .019), skin, f'Finger{i}.{side}')
    segment('Articulated thumb', (s * .314, -.063, .713), (s * .286, -.091, .659),
            (.023, .022), skin, f'Thumb.{side}')
    segment('Upper trouser', (s * .123, 0, .747), (s * .129, -.018, .417),
            (.125, .134), trousers, f'Thigh.{side}')
    segment('Lower trouser', (s * .129, -.018, .459), (s * .132, .003, .136),
            (.101, .108), trousers, f'Shin.{side}')
    block('Sneaker rubber sole', (s * .132, -.068, .035), (.22, .345, .070), .030, sole, f'Foot.{side}')
    egg('White sneaker', (s * .132, -.087, .085), (.113, .183, .072), white, f'Foot.{side}')
    for i in range(3):
        segment('Sneaker stitch', (s * .132 - .051, -.067 - .027 * i, .143),
                (s * .132 + .051, -.067 - .027 * i, .143), (.007, .007), sole, f'Foot.{side}')
egg('Leather watchband', (-.369, -.003, .775), (.081, .080, .034), black, 'Forearm.L')
egg('Polished watch case', (-.367, -.079, .775), (.059, .024, .057), steel, 'Forearm.L')
egg('Watch face', (-.367, -.099, .775), (.046, .009, .045), watch, 'Forearm.L')
segment('Watch hand', (-.367, -.109, .773), (-.348, -.109, .801), (.003, .003), white, 'Forearm.L')

bpy.ops.object.select_all(action='DESELECT')
for obj in parts:
    obj.select_set(True)
bpy.context.view_layer.objects.active = parts[0]
bpy.ops.object.join()
skin_mesh = bpy.context.object
skin_mesh.name = 'Naveen • skinned miniature'
skin_mesh.parent = rig
deform = skin_mesh.modifiers.new('Character skin', 'ARMATURE')
deform.object = rig


def type_mesh(text, width, height, position, mat, italic=False):
    data = bpy.data.curves.new(text, 'FONT')
    data.body = text
    windows = 'seguibli.ttf' if italic else 'seguibl.ttf'
    linux = 'DejaVuSans-BoldOblique.ttf' if italic else 'DejaVuSans-Bold.ttf'
    candidates = [Path('C:/Windows/Fonts') / windows, Path('/usr/share/fonts/truetype/dejavu') / linux]
    font = next((file for file in candidates if file.exists()), None)
    if font:
        data.font = bpy.data.fonts.load(str(font), check_existing=True)
    data.extrude = .115
    data.bevel_depth = .026
    data.bevel_resolution = 3
    data.resolution_u = 8
    obj = bpy.data.objects.new(text, data)
    collection.objects.link(obj)
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.convert(target='MESH')
    obj = bpy.context.object
    lo = Vector(tuple(min(v.co[i] for v in obj.data.vertices) for i in range(3)))
    hi = Vector(tuple(max(v.co[i] for v in obj.data.vertices) for i in range(3)))
    for v in obj.data.vertices:
        original = v.co.copy()
        v.co = ((original.x - lo.x) / (hi.x - lo.x) * width, -original.z,
                (original.y - lo.y) / (hi.y - lo.y) * height)
    obj.location = position
    return finish(obj, text, mat, smooth=False)


type_mesh('Let’s', 2.98, .88, (-4.14, -.07, .41), rose, italic=True)
type_mesh('connect.', 4.30, .79, (-.96, -.02, .36), ivory)
# The recessed cap closes gaps between letters so feet always meet a solid surface.
block('Letter cap', (-2.65, .065, 1.272), (3.08, .33, .046), .022, trim)
block('First foundation', (-2.65, .035, .385), (3.07, .43, .102), .045, platform)
block('Second foundation', (1.19, .035, .330), (4.39, .43, .102), .045, platform)
block('Email landing pad', (2.74, -.60, .233), (2.38, .94, .39), .088, platform)
block('Landing pad inlay', (2.74, -.60, .430), (2.31, .88, .050), .024, trim)
block('Envelope', (2.90, -1.04, .235), (.57, .09, .29), .038, violet)
for a, b in (((2.65, -1.09, .337), (2.90, -1.09, .204)), ((2.90, -1.09, .204), (3.15, -1.09, .337))):
    segment('Envelope seam', a, b, (.016, .016), ivory)


def pose(frame, origin, yaw=0, lean=0, limbs=None, asleep=False, mouth=0, breath=0):
    rotations = dict(limbs or {})
    rotations['Root'] = (0, lean, yaw)
    for joint in rig.pose.bones:
        basis = joint.bone.matrix_local.to_quaternion()
        joint.rotation_mode = 'QUATERNION'
        q = Euler(rotations.get(joint.name, (0, 0, 0)), 'XYZ').to_quaternion()
        joint.rotation_quaternion = basis.inverted() @ q @ basis
        delta = Vector(origin) if joint.name == 'Root' else Vector((0, 0, 0))
        if joint.name.startswith('Eyelid'):
            delta.z = -.033 if asleep else .030
            delta.y = -.008 if asleep else .015
        if joint.name == 'Jaw':
            delta.z = -mouth
        if joint.name == 'Chest':
            delta.y = -breath * .45
            delta.z = breath
        joint.location = basis.inverted() @ delta
        joint.keyframe_insert(data_path='rotation_quaternion', frame=frame, group=joint.name)
        joint.keyframe_insert(data_path='location', frame=frame, group=joint.name)


def film(name, frames):
    rig.animation_data_create()
    rig.animation_data.action = None
    for keys in frames:
        pose(**keys)
    action = rig.animation_data.action
    action.name = name
    slot = rig.animation_data.action_slot
    rig.animation_data.action = None
    track = rig.animation_data.nla_tracks.new()
    track.name = name
    strip = track.strips.new(name, 1, action)
    strip.action_slot = slot
    track.mute = True
    return track


sleep = {'Arm.L': (.28, .12, 0), 'Forearm.L': (1.95, 0, 0), 'Arm.R': (.1, -.24, 0),
         'Thigh.L': (-.16, 0, 0), 'Shin.L': (.32, 0, 0), 'Head': (.04, .03, -.10)}
sit = {'Thigh.L': (-1.20, 0, 0), 'Thigh.R': (-1.20, 0, 0), 'Shin.L': (1.15, 0, 0),
       'Shin.R': (1.15, 0, 0), 'Arm.L': (.23, .12, 0), 'Arm.R': (.23, -.12, 0)}
yawn = {**sit, 'Head': (.25, 0, -.12), 'Forearm.R': (-1.98, 0, 0), 'Arm.R': (-.39, -.14, .38)}
stretch = {'Arm.L': (0, 2.47, -.32), 'Arm.R': (0, -2.47, .32), 'Head': (.14, 0, 0),
           'Forearm.L': (.15, 0, 0), 'Forearm.R': (.15, 0, 0)}
crouch = {'Chest': (.18, 0, 0), 'Thigh.L': (-.73, 0, 0), 'Thigh.R': (-.73, 0, 0), 'Shin.L': (1.31, 0, 0),
          'Shin.R': (1.31, 0, 0), 'Foot.L': (-.57, 0, 0), 'Foot.R': (-.57, 0, 0),
          'Arm.L': (-.62, -.1, 0), 'Arm.R': (-.62, .1, 0)}
air = {'Chest': (-.14, 0, 0), 'Thigh.L': (-.84, 0, 0), 'Thigh.R': (-.34, 0, 0), 'Shin.L': (1.04, 0, 0),
       'Shin.R': (.73, 0, 0), 'Arm.L': (-.55, .64, 0), 'Arm.R': (-.55, -.64, 0)}
balance = {'Arm.L': (-.10, .79, 0), 'Arm.R': (-.10, -.79, 0), 'Head': (-.13, 0, 0)}
point = {'Arm.R': (-.35, -.94, 0), 'Forearm.R': (-.08, -.06, 0), 'Hand.R': (-.13, -.12, .07),
         'Head': (.33, -.08, .39), 'Chest': (.09, .12, .11), 'Thumb.R': (.46, .31, 0),
         **{f'Finger{i}.R': (1.35, 0, 0) for i in range(1, 4)}}


def key(frame, origin, **kwargs):
    return dict(frame=frame, origin=origin, **kwargs)


def walk(lift, reach):
    return {'Thigh.L': (lift, 0, 0), 'Thigh.R': (-lift, 0, 0), 'Shin.L': (max(0, -lift) * 1.5, 0, 0),
            'Shin.R': (max(0, lift) * 1.5, 0, 0), 'Arm.L': (-reach, 0, 0), 'Arm.R': (reach, 0, 0)}


platform_top = 1.295
land_top = .455
end = (2.23, -.55, land_top)
main = film('ContactFilm', [
    key(1, (-2.04, .08, 1.56), lean=-pi / 2, limbs=sleep, asleep=True),
    key(13, (-2.04, .08, 1.56), lean=-pi / 2, limbs=sleep, asleep=True, breath=.023),
    key(26, (-2.04, .08, 1.56), lean=-pi / 2, limbs=sleep, asleep=True),
    key(38, (-2.58, .04, 1.61), lean=-1.0, limbs={**sleep, 'Head': (.18, 0, 0)}, asleep=True),
    key(54, (-2.52, .065, .88), limbs=sit), key(65, (-2.52, .065, .88), limbs=yawn, mouth=.039),
    key(76, (-2.50, .065, 1.10), limbs=crouch), key(91, (-2.48, .065, platform_top), limbs=stretch),
    key(106, (-2.27, .065, platform_top), yaw=1.40, limbs=walk(.35, .24)),
    key(115, (-2.05, .065, platform_top + .033), yaw=1.40, limbs=walk(-.42, -.26)),
    key(125, (-1.82, .065, platform_top), yaw=1.40, limbs=walk(.35, .24)),
    key(134, (-1.61, .065, platform_top + .033), yaw=1.40, limbs=walk(-.42, -.26)),
    key(144, (-1.43, .065, platform_top - .155), yaw=1.20, limbs=crouch),
    key(151, (-.94, .01, platform_top + .08), yaw=1.05, limbs=balance),
    key(162, (.18, -.16, 1.91), yaw=.79, limbs=air),
    key(175, (1.63, -.40, 1.63), yaw=.44, limbs=air),
    key(189, end, yaw=.27, limbs=balance),
    key(195, (end[0], end[1], land_top - .158), yaw=.20, limbs=crouch),
    key(209, end, yaw=.03, limbs=balance), key(225, end, limbs=point),
    key(240, end, limbs={**point, 'Head': (.39, -.08, .41)}, breath=.014),
    key(250, end, limbs=point),
])

# Playful gestures start and finish from the same pose, so seeking is reversible.
for name, gesture in {
    'Wave': {**point, 'Arm.R': (0, -1.86, 0), 'Forearm.R': (-.3, -.40, 0),
             **{f'Finger{i}.R': (0, 0, 0) for i in range(4)}},
    'Point': {**point, 'Arm.R': (-.38, -1.13, 0), 'Head': (.43, -.08, .39)},
    'Call': {**point, 'Arm.R': (-.19, -.62, .31), 'Forearm.R': (-1.93, 0, 0), 'Finger3.R': (0, 0, 0)},
    'Celebrate': stretch,
}.items():
    lifted = (end[0], end[1], land_top + .38) if name == 'Celebrate' else end
    film(name, [key(1, end, limbs=point), key(11, lifted, limbs=gesture),
                key(18, lifted, limbs={**gesture, 'Head': (.07, .14, -.10)}), key(35, end, limbs=point)])

scene.render.fps = 30
scene.frame_set(1)
for obj in bpy.context.selected_objects:
    obj.select_set(False)
for obj in collection.objects:
    obj.select_set(True)
bpy.context.view_layer.objects.active = rig
for track in rig.animation_data.nla_tracks:
    track.mute = False
bpy.ops.export_scene.gltf(filepath=str(OUT / 'miniature.glb'), use_selection=True, export_format='GLB',
                         export_animations=True, export_animation_mode='NLA_TRACKS', export_yup=True,
                         export_meshopt_compression_enable=True)
for track in rig.animation_data.nla_tracks:
    track.mute = track != main
scene.frame_set(1)
print(f'Contact film exported {len(armature.bones)} bones, {len(rig.animation_data.nla_tracks)} tracks')
bpy.ops.wm.save_as_mainfile(filepath=str(Path(__file__).with_name('contact-miniature.blend')), compress=True, copy=True)
