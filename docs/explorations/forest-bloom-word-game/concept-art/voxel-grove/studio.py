"""Render catalog and cross examples with Blender 5.2 in background mode."""
import bpy as b, math,json
from mathutils import Vector
from pathlib import Path
folder=Path(__file__).resolve().parent
models=json.loads((folder/'studio.json').read_text())
b.ops.wm.read_factory_settings(use_empty=True)
scene=b.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=12
scene.cycles.max_bounces=2
scene.cycles.use_denoising=True
scene.view_settings.view_transform='Standard'
scene.render.resolution_percentage=100
scene.render.resolution_x,scene.render.resolution_y=2048,1728
scene.world=b.data.worlds.new('Blue sky')
scene.world.color=(.44,.62,.75)
b.context.preferences.filepaths.save_version=0
b.ops.object.camera_add(location=(0,-40,23))
cam=scene.camera=b.context.object
cam.rotation_euler=(-cam.location).to_track_quat('-Z','Y').to_euler()
rot=cam.rotation_euler.to_quaternion()
cam.data.type='ORTHO'
cam.data.ortho_scale=40
cam.data.clip_end=150
for direction,energy,color in [((.42,.38,-1),2.65,(1,.94,.81)),((-.7,-.65,-.4),1.32,(.52,.88,1))]:
    b.ops.object.light_add(type='SUN',location=(0,0,22))
    l=b.context.object
    l.rotation_euler=Vector(direction).to_track_quat('-Z','Y').to_euler()
    l.data.energy=energy
    l.data.color=color
    l.data.angle=.26
def pos(x,y,d=0):return rot@Vector((x,y,d))
def mat(h,flat=False):
    key=h+str(flat)
    if key in b.data.materials:return b.data.materials[key]
    m=b.data.materials.new(key)
    c=[(int(h[i:i+2],16)/255)**2.2 for i in (0,2,4)]+[1]
    m.diffuse_color=c
    m.use_nodes=True
    nt=m.node_tree
    nt.nodes.clear()
    out=nt.nodes.new('ShaderNodeOutputMaterial')
    sh=nt.nodes.new('ShaderNodeEmission' if flat else 'ShaderNodeBsdfDiffuse')
    sh.inputs[0].default_value=c
    nt.links.new(sh.outputs[0],out.inputs[0])
    return m
def board(x,y,w,h,color,d=-17):
    b.ops.mesh.primitive_plane_add(size=1,location=pos(x,y,d))
    o=b.context.object
    o.scale=(w,h,1)
    o.rotation_euler=cam.rotation_euler
    o.data.materials.append(mat(color,True))
    o.visible_shadow=False
    o.visible_diffuse=False
def label(x,y,word,size,color='F1F6E8',align='CENTER',bold=False):
    cu=b.data.curves.new('Type','FONT')
    cu.body=word
    cu.align_x=align
    cu.align_y='CENTER'
    cu.size=size
    cu.font=b.data.fonts.load('C:/Windows/Fonts/'+('segoeuib.ttf' if bold else 'segoeui.ttf'),check_existing=True)
    o=b.data.objects.new(word,cu)
    scene.collection.objects.link(o)
    o.location=pos(x,y,15)
    o.rotation_euler=cam.rotation_euler
    o.visible_shadow=False
    o.visible_diffuse=False
    cu.materials.append(mat(color,True))
b.ops.mesh.primitive_cube_add(size=1)
o=b.context.object
mod=o.modifiers.new('Edge highlight','BEVEL')
mod.width=.028
mod.segments=2
b.ops.object.modifier_apply(modifier=mod.name)
unit=o.data
unit.materials.append(None)
b.data.objects.remove(o,do_unlink=True)
def box(col,parent,p,s,key):
    o=b.data.objects.new(key,unit)
    scene.collection.objects.link(o)
    o.parent=parent
    o.location=p
    o.scale=s
    o.material_slots[0].link='OBJECT'
    o.material_slots[0].material=mat(col)
    return o
def model(x,y,m,scale=.865):
    p=b.data.objects.new(m['name'],None)
    scene.collection.objects.link(p)
    p.location=pos(x,y)
    p.scale=(scale,)*3
    p.rotation_euler.z=-.49
    for i,(vx,vy,vz,c) in enumerate(m['blocks']):
        box(c,p,(vx,-vz,vy+.5),(1,1,1),('Bough ' if i<12 else 'Crown ')+str(i))
    box('234B54',p,(0,0,-.205),(4.36,4.36,.3),'Tile')
    box('488779',p,(0,0,-.045),(4.36,4.36,.09),'Grass')
    box('50CCAE',p,(0,0,-.38),(4.15,4.15,.09),'Rim')
    return p
def header(title,caption):
    board(0,0,44,39,'0B2E3C',-20)
    label(-18.7,15.36,title,1.44,'F2F7E9','LEFT',True)
    label(18.7,15.28,caption,.65,'8BE2C5','RIGHT')
    board(0,14.14,37.5,.022,'42737D')
def save(name):
    scene.render.filepath=str(folder/(name+'.png'))
    b.ops.render.render(write_still=True)
header('Forest Bloom    /    Voxel grove','11 trees   +   1 hybrid')
for i,m in enumerate(models[:11]+[next(k for k in models if k['name']=='Yew x Rowan')]):
    x,y=(i%4-1.5)*9.65,6.87-(i//4)*10
    if i==11: board(x,y+1.94,9.22,9.86,'184551')
    model(x,y,m)
    label(x,y-2.22,m['name'].replace(' x ',' × '),.87,'FDC791' if i==11 else 'F0F9EC',bold=True)
for area in b.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.region_3d.view_perspective='CAMERA'
        area.spaces.active.overlay.show_overlays=False
        area.spaces.active.shading.color_type='MATERIAL'
b.ops.wm.save_as_mainfile(filepath=str(folder/'grove.blend'),compress=True)
save('roster')
for obj in list(scene.objects):
    if obj.type not in ['CAMERA','LIGHT']: b.data.objects.remove(obj,do_unlink=True)
header('Forest Bloom    /    Inheritance','12 lower cubes   +   8 crown cubes')
lookup={m['name']:m for m in models}
for i,(a,c) in enumerate([('Yew','Rowan'),('Willow','Elder'),('Strangler Fig','Aspen')]):
    y=6.87-i*10
    board(12.3,y+1.94,11.64,9.86,'184551')
    for x,t in [(-12.3,a),(0,c),(12.3,a+' x '+c)]:
        model(x,y,lookup[t])
        label(x,y-2.22,t.replace(' x ',' × '),.87,'FDC791' if x>0 else 'F0F9EC',bold=True)
    label(-6.15,y+1.98,'+',1.55,'86D6BE')
    label(6.15,y+1.98,'=',1.55,'86D6BE')
save('inheritance')
