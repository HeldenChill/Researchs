"""Rebuild the Forest Bloom 12x12 material and spacing study in Blender 5.2.
Run in an empty Blender session with --background --factory-startup --python build_island.py
Writes the .blend and PNG beside this file.
"""
import bpy as b, random as R, math
from math import sin, cos, pi
from mathutils import Vector
from pathlib import Path
out = Path(__file__).resolve().parent
R.seed(19)
b.ops.wm.read_factory_settings(use_empty=True)
scene = b.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=6
scene.cycles.use_denoising=True
scene.cycles.max_bounces=2
scene.render.resolution_x,scene.render.resolution_y=1920,1440
scene.render.resolution_percentage=100
scene.view_settings.view_transform='Standard'
scene.world=b.data.worlds.new("Skylight")
scene.world.use_nodes=True
scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.66,.77,1,1)
scene.world.node_tree.nodes.get('Background').inputs[1].default_value=.68
b.ops.object.light_add(type='SUN',location=(-6,-4,9))
sun=b.context.object
sun.rotation_euler=Vector((.7,.38,-1)).to_track_quat('-Z','Y').to_euler()
sun.data.energy=2.15
sun.data.angle=.085
b.ops.object.camera_add(location=(5.4,-23,22.3))
cam=scene.camera=b.context.object
cam.rotation_euler=(Vector((0,0,.16))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO'
cam.data.ortho_scale=16.8
b.context.preferences.filepaths.save_version=0
def group(name):
    c=b.data.collections.new(name)
    scene.collection.children.link(c)
    return c
sea=group("Lagoon")
tiles=group("144 planting cells")
orchard=group("Trees and seedlings")
mats={}
def paint(h):
    if h in mats: return mats[h]
    m=mats[h]=b.data.materials.new(h)
    m.use_nodes=True
    col=[(int(h[i:i+2],16)/255)**2.2 for i in (0,2,4)]+[1]
    m.diffuse_color=col
    nt=m.node_tree
    nt.nodes.clear()
    new=nt.nodes.new
    link=nt.links.new
    def node(t,x,y=0):
        n=new(t)
        n.location=(x,y)
        return n
    dest=node('ShaderNodeOutputMaterial',750)
    diffuse=node('ShaderNodeBsdfDiffuse',300)
    emit=node('ShaderNodeEmission',300,-190)
    mix=node('ShaderNodeMixShader',530)
    # Quantize each mesh's normal to one light band and one cool shade.
    norm=node('ShaderNodeNewGeometry',-860)
    dot=node('ShaderNodeVectorMath',-640)
    dot.operation='DOT_PRODUCT'
    dot.inputs[1].default_value=(-.55,-.35,.76)
    link(norm.outputs['Normal'],dot.inputs[0])
    ramp=node('ShaderNodeValToRGB',-425)
    a,z=ramp.color_ramp.elements
    a.position=.12
    z.position=.28
    a.color=(.58,.62,.78,1)
    z.color=(1,1,1,1)
    link(dot.outputs['Value'],ramp.inputs[0])
    tint=node('ShaderNodeMixRGB',-80)
    tint.blend_type='MULTIPLY'
    tint.inputs[0].default_value=1
    tint.inputs[1].default_value=col
    link(ramp.outputs[0],tint.inputs[2])
    link(tint.outputs[0],diffuse.inputs[0])
    link(tint.outputs[0],emit.inputs[0])
    mix.inputs[0].default_value=.42
    link(diffuse.outputs[0],mix.inputs[1])
    link(emit.outputs[0],mix.inputs[2])
    link(mix.outputs[0],dest.inputs[0])
    return m
meshes={}
def geo(key,verts,faces,smooth=False):
    me=b.data.meshes.new(key)
    me.from_pydata(verts,[],faces)
    me.materials.append(None)
    if smooth:
        for p in me.polygons: p.use_smooth=True
    me.update()
    meshes[key]=me
    return me
def place(key,name,col,pt,size,collection,parent=None):
    o=b.data.objects.new(name,meshes[key])
    collection.objects.link(o)
    o.parent=parent
    o.location=pt
    o.scale=size
    slot=o.material_slots[0]
    slot.link='OBJECT'
    slot.material=paint(col)
    return o
def lathe(key,profile,n=32,flute=0):
    pts=[]
    for radius,z in profile:
        for i in range(n):
            a=i*2*pi/n
            r=radius*(1+flute*cos(8*a))
            pts.append((r*cos(a),r*sin(a),z))
    faces=[tuple(reversed(range(n)))]
    for j in range(len(profile)-1):
        for i in range(n):
            a=j*n+i
            c=j*n+(i+1)%n
            faces.append((a,c,c+n,a+n))
    faces.append(tuple(range(len(pts)-n,len(pts))))
    geo(key,pts,faces,True)
lathe('oval',[(cos(i*pi/16),sin(i*pi/16)) for i in range(-7,8)],24)
lathe('skirt',[(.02,0),(.78,.035),(.95,.09),(1,.16),(.95,.25),(.58,.64),(.23,.97),(.08,1.03)],48,.065)
lathe('trunk',[(1.4,0),(.94,.15),(.78,.8),(.65,1)],12)
def cube(key,r):
    b.ops.mesh.primitive_cube_add(size=1)
    o=b.context.object
    mod=o.modifiers.new('Edge','BEVEL')
    mod.width=r
    mod.segments=4
    b.ops.object.modifier_apply(modifier=mod.name)
    o.data.materials.append(None)
    meshes[key]=o.data
    b.data.objects.remove(o,do_unlink=True)
cube('plot',.082)
cube('earth',.028)
# Irregular concentric contour meshes for shallow water and a thin tide line.
for k,(edge,amp,col) in enumerate([(21,0,'288FC9'),(7.5,.145,'30AFD4'),(6.93,.095,'47C8D5'),(6.5,.06,'7BDFDF'),(6.26,.032,'E1FFFF'),(6.18,.03,'83DEDA')]):
    pts=[]
    for i in range(512):
        t=i*2*pi/512
        r=(edge+amp*(sin(19*t)+.72*sin(37*t)+.4*cos(63*t)))/(abs(cos(t))**32+abs(sin(t))**32)**(1/32)
        pts.append((r*cos(t),r*sin(t),0))
    key='Shallow %d'%k
    geo(key,pts,[tuple(range(len(pts)))])
    place(key,key,col,(0,0,-.38+.006*k),(1,1,1),sea)
for i in range(420):
    x,y=R.uniform(-10,10),R.uniform(-11,11)
    if max(abs(x),abs(y))<6.38: continue
    w=R.uniform(.028,.24)
    p=place('oval','Ripple',R.choice(['53C6E3','B7F4FF','70D6EB']),(x,y,-.338),(w,.022,.006),sea)
    p.rotation_euler.z=.23
    if i%8==0:
        p=place('oval','Glint','E4FFFF',(x,y,-.332),(.022,w*.78,.007),sea)
        p.rotation_euler.z=.23
place('earth','Soil bank','AA683D',(0,0,-.32),(11.96,11.96,.42),sea)
for i in range(12):
    for j in range(12):
        patch=sin(i*.64+j*.4)+.55*sin(j*1.1-i*.23)
        col=['FFAB70','FFD08B','EDD28F','E7DE8D','BDDF7E','A7D975'][min(5,max(0,int((patch+1.62)*1.92+R.uniform(-.24,.24))))]
        if (i,j)==(6,1): col='5DC3B6'
        place('plot','Plot %02d-%02d'%(i+1,j+1),col,(i-5.5,j-5.5,-.135),(.978,.978,.27),tiles)
green,blue,yellow,red,pink='85FF45','2FB3FF','FFEF45','FF5C53','FF55EB'
used=set()
def plant(i,j,kind,color,accent=None,size=1):
    assert (i,j) not in used
    used.add((i,j))
    root=b.data.objects.new('%s %d,%d'%(kind,i+1,j+1),None)
    orchard.objects.link(root)
    root.location=(i-5.5,j-5.5,0)
    root.empty_display_size=.1
    root.scale=(size,)*3
    root['canopy']=color
    root['blossom']=accent or 'None'
    def part(key,name,tint,p,s):
        return place(key,name,tint,p,s,orchard,root)
    def ball(p,s,tint=color,name='Leaf'):
        return part('oval',name,tint,p,s)
    def flower(p,rad):
        center=Vector(p)
        side=Vector((.975,.222,0))
        up=Vector((-.16,.695,.7))
        for f in range(5):
            t=f*2*pi/5
            ball(center+(side*sin(t)+up*cos(t))*rad*.56,(rad*.49,)*3,accent,'Petal')
        ball(center+Vector((.02,-.08,.08))*rad*3,(rad*.39,)*3,'FFFACC','Pollen')
    if kind=='Sprout':
        part('trunk','Stem','9E583B',(0,0,0),(.041,.041,.22))
        for d in [-1,1]:
            p=ball((d*.11,0,.245),(.165,.072,.069))
            p.rotation_euler.y=-d*.52
        return
    part('trunk','Trunk','A35C3C',(0,0,0),(.108,.108,.85))
    if kind=='Fir':
        for k,(r,z,h) in enumerate([(.487,.37,.53),(.389,.68,.49),(.29,.975,.46)]):
            part('skirt','Tier %d'%(k+1),color,(0,0,z),(r,r,h))
        if accent:
            for x,y,z in [(-.225,-.27,.61),(.29,-.214,.63),(.075,-.257,.98),(.025,-.155,1.3)]:
                flower((x,y,z),.128)
    elif kind=='Orchard':
        for k in range(5):
            t=2*pi*k/5+.3
            ball((.25*cos(t),.25*sin(t),.815+.05*sin(t*3)),(.266,.267,.295))
        ball((0,0,1.015),(.341,.34,.316))
        if accent:
            for p in [(-.235,-.3,.995),(.29,-.286,.976),(.052,-.194,1.25)]:
                flower(p,.15)
    elif kind=='Fountain':
        for k in range(7):
            t=2*pi*k/7
            leaf=ball((.257*cos(t),.257*sin(t),.88),(.155,.16,.41))
            leaf.rotation_euler=(0,-.49,t)
        ball((0,0,1.19),(.315,.315,.25))
        if accent:
            for k in range(7):
                t=2*pi*k/7
                ball((.414*cos(t),.414*sin(t),.566),(.088,.088,.14),accent,'Fruit')
for args in [
    (3,2,'Fir',green),(5,2,'Fir',green,yellow,.91),(7,2,'Orchard',red,yellow),
    (9,1,'Sprout',green),(1,1,'Sprout',yellow),(10,3,'Fir',pink,blue,.85),
    (1,4,'Fountain',blue,yellow),(2,5,'Fountain',blue,None,.72),(0,5,'Sprout',blue),
    (1,7,'Fir',yellow,None,.84),(2,7,'Fir',yellow),(3,8,'Sprout',green),
    (5,5,'Orchard',pink,blue,.92),(6,6,'Orchard',pink),(7,5,'Sprout',pink),
    (9,6,'Fountain',green,red),(10,6,'Fountain',green,None,.74),
    (10,8,'Sprout',red),(8,9,'Orchard',yellow,red),(9,10,'Orchard',red,None,.73),
    (7,10,'Sprout',yellow),(4,10,'Fir',blue,yellow),(5,10,'Fir',blue,None,.72),
    (1,10,'Orchard',green),(3,4,'Sprout',pink),(10,10,'Sprout',red)
]: plant(*args)
assert len(tiles.objects)==144 and len(used)==26
scene.render.filepath=str(out/'F-crosspollination.png')
for a in b.context.screen.areas:
    if a.type=='VIEW_3D':
        a.spaces.active.region_3d.view_perspective='CAMERA'
        a.spaces.active.overlay.show_overlays=False
        a.spaces.active.shading.color_type='MATERIAL'
b.ops.wm.save_as_mainfile(filepath=str(out/'F-crosspollination.blend'),compress=True)
b.ops.render.render(write_still=True)
