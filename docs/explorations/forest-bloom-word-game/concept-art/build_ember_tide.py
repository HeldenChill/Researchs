"""Rebuild the Forest Bloom 12x12 Ember Tide study in Blender 5.2.
Run in an empty Blender session with --background --factory-startup --python build_ember_tide.py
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
scene.cycles.samples=12
scene.cycles.use_denoising=True
scene.cycles.max_bounces=2
scene.render.resolution_x,scene.render.resolution_y=1920,1280
scene.render.resolution_percentage=100
scene.view_settings.view_transform='Standard'
scene.world=b.data.worlds.new("Skylight")
scene.world.use_nodes=True
scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.18,.40,.63,1)
scene.world.node_tree.nodes.get('Background').inputs[1].default_value=.4
b.ops.object.light_add(type='SUN',location=(-6,-4,9))
sun=b.context.object
sun.rotation_euler=Vector((.7,.38,-1)).to_track_quat('-Z','Y').to_euler()
sun.data.energy=.78
sun.data.color=(.44,.84,1)
sun.data.angle=.21
b.ops.object.camera_add(location=(0,-23,22.3))
cam=scene.camera=b.context.object
cam.rotation_euler=(Vector((0,0,.16))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO'
cam.data.ortho_scale=16.65
b.context.preferences.filepaths.save_version=0
def group(name):
    c=b.data.collections.new(name)
    scene.collection.children.link(c)
    return c
sea=group("Lagoon")
tiles=group("Land cells")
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
    mix.inputs[0].default_value=.045
    if h in ['FF9573','FFC249','FFED86']:
        mix.inputs[0].default_value=.54
    luminance={'78FFE3':1.1,'52DEEF':3.5,'FFF399':4.0,'FF801B':2.1,'FF5217':1.7,'20799B':.95}
    if h in luminance:
        mix.inputs[0].default_value=1
        emit.inputs[1].default_value=luminance[h]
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
lathe('skirt',[(.02,0),(.95,.09),(1,.16),(.08,1.08)],16,.065)
for polygon in meshes['skirt'].polygons:
    polygon.use_smooth=False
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
# Each tuple is the inclusive extent of one row, from near to far.
extents=[(5,7),(3,9),(2,9),(2,10),(1,11),(0,11),(0,10),(1,10),(1,11),(2,9),(2,8),(4,6)]
land={(i,j) for j,(a,bound) in enumerate(extents) for i in range(a,bound+1)}
# Walk exposed cell edges to form one coast. Offset this closed loop for the surf.
edge={}
for i,j in sorted(land):
    x,y=i-6,j-6
    for nb,a,c in [((i,j-1),(x,y),(x+1,y)),((i+1,j),(x+1,y),(x+1,y+1)),
                   ((i,j+1),(x+1,y+1),(x,y+1)),((i-1,j),(x,y+1),(x,y))]:
        if nb not in land:
            edge[a]=c
v=next(iter(edge))
walk=[]
while v not in walk:
    walk.append(v)
    v=edge[v]
assert len(walk)==len(edge)
walk=list(map(Vector,walk))
corners=[]
for k,p in enumerate(walk):
    u=p-walk[k-1]
    v=walk[(k+1)%len(walk)]-p
    if u!=v: corners.append((p,u,v))
def coast(offset,z,color,radius):
    points=[]
    for p,u,v in corners:
        q=p+offset*Vector((u.y+v.y,-u.x-v.x))
        for s in range(10):
            t=s/9
            xy=q+radius*(-u*(1-t)**2+v*t*t)
            points.append((xy.x,xy.y,0))
    key='Coast '+color
    geo(key,points,[tuple(range(len(points)))])
    obj=place(key,key,color,(0,0,z),(1,1,1),sea)
    obj.visible_shadow=False
geo('Ocean',[(-16,-16,0),(16,-16,0),(16,16,0),(-16,16,0)],[(0,1,2,3)])
place('Ocean','Deep water','0B536F',(0,0,-.227),(1,1,1),sea)
water=paint('0B536F').node_tree
wn=water.nodes.new
pos=wn('ShaderNodeNewGeometry')
dist=wn('ShaderNodeVectorMath')
dist.operation='LENGTH'
water.links.new(pos.outputs['Position'],dist.inputs[0])
scale=wn('ShaderNodeMath')
scale.operation='MULTIPLY'
scale.inputs[1].default_value=.09
water.links.new(dist.outputs['Value'],scale.inputs[0])
fade=wn('ShaderNodeValToRGB')
fade.color_ramp.elements[0].position=.23
fade.color_ramp.elements[0].color=(.009,.135,.21,1)
fade.color_ramp.elements[1].color=(.001,.021,.049,1)
water.links.new(scale.outputs[0],fade.inputs[0])
em=wn('ShaderNodeEmission')
water.links.new(fade.outputs[0],em.inputs[0])
water.links.new(em.outputs[0],next(n for n in water.nodes if n.type=='OUTPUT_MATERIAL').inputs[0])
coast(.30,-.225,'20799B',.32)
coast(.116,-.212,'78FFE3',.25)
coast(.012,-.175,'379E97',.145)
coast(-.036,-.120,'246453',.10)
for i in range(210):
    x,y=R.uniform(-8.4,8.4),R.uniform(-8,8)
    if any((x-u+5.5)**2+(y-v+5.5)**2 <1.6 for u,v in land): continue
    r=R.uniform(.006,.018)
    place('oval','Plankton','52DEEF',(x,y,-.196),(r,r,r*1.35),sea)
for i,j in sorted(land):
    patch=sin(i*.64+j*.4)+.55*sin(j*1.1-i*.23)
    col=['47A766','54B46F','64BF72','76C769','81CF6C'][max(0,min(4,int(2.5+patch*1.35+R.uniform(-.42,.42))))]
    if (i-5)**2+(j-5)**2 <= 4:
        col='91B85C'
    place('plot','Plot %02d-%02d'%(i+1,j+1),col,(i-5.5,j-5.5,-.076),(.991,.991,.152),tiles)
# Firelight remains a visual landmark, independent of any gameplay rule.
fire=group("Firelight")
for s in (-1,1):
    log=place('trunk','Split wood','8A4829',(-.5-s*.277,-.777,.074),(.08,.08,.784),fire)
    log.rotation_euler=Vector((s,1,0)).to_track_quat('Z','Y').to_euler()
lathe('flame',[(.45,0),(.9,.12),(1,.34),(.77,.55),(.06,1)],20)
for x,y,z,r,h,c in [(0,.035,.12,.244,.74,'FF801B'),(-.15,-.024,.13,.139,.41,'FF5217'),(.145,-.03,.12,.13,.43,'FF801B'),(0,-.157,.147,.142,.405,'FFF399')]:
    flame=place('flame','Flame',c,(-.5+x,-.5+y,z),(r,r,h),fire)
    flame.visible_shadow=False
def light(pt,power,color,radius):
    l=b.data.lights.new('Bounce','POINT')
    l.energy=power
    l.shadow_soft_size=radius
    l.color=color
    ob=b.data.objects.new('Light',l)
    fire.objects.link(ob)
    ob.location=pt
light((-.5,-.5,1.05),215,(1,.39,.075),.52)
light((-.5,-2.7,2.9),155,(1,.65,.22),1.15)
light((-4,2.9,3.2),39,(.12,.70,1),1.4)
light((4,.7,2.9),42,(.16,.78,1),1.5)
green,blue,yellow,red,pink='155240','31ABA5','FFC249','69AE4C','FF9573'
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
        ball(center+Vector((.02,-.08,.08))*rad*3,(rad*.39,)*3,'FFED86','Pollen')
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
        if accent==yellow:
            for x,y,z in [(-.25,-.28,.53),(.265,-.28,.53),(.0,-.29,.90)]:
                ball((x,y,z),(.099,.099,.133),yellow,'Pear')
                ball((x,y,z+.116),(.052,.052,.097),yellow,'Neck')
        elif accent:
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
        if accent==pink:
            for p in [(-.264,-.27,1.01),(.265,-.27,1.01),(0,-.36,.81),(.04,-.19,1.296)]:
                flower(p,.145)
        elif accent:
            for k in range(7):
                t=2*pi*k/7
                ball((.414*cos(t),.425*sin(t),.478),(.108,.108,.168),accent,'Fruit')
for i,j,s in [(2,2,.67),(3,1,.83),(3,5,.67),(0,6,.65),(1,7,.84),(2,8,.7),(2,9,.88),
              (3,10,.91),(4,8,.78),(4,10,1.03),(5,11,1.14),(6,9,1),(7,10,.88),
              (8,9,.82),(10,8,.74),(11,5,.68),(10,3,.74),(9,2,.88),(8,1,.91),(7,0,.64)]:
    plant(i,j,'Fir',green,None,s)
for args in [
    (4,3,'Fir',green,None,1.13),(5,2,'Fir',green,pink,1.04),(7,3,'Orchard',red,pink,1.14),
    (1,5,'Fountain',red,yellow,1.08),(2,4,'Fir',green,yellow,1.08),(3,6,'Fir',green,None,.73),
    (9,7,'Fountain',blue),(8,6,'Fountain',blue,None,.86),(9,4,'Fountain',blue,pink,1.07),
    (10,6,'Fountain',blue,None,.87),(6,7,'Fir',green,None,.8),(7,6,'Fir',green,None,.66)
]: plant(*args)
for i,j in [(4,1),(6,0),(8,2),(8,4),(6,4),(1,6),(5,8),(3,9),(7,8),(9,8),(2,3),(4,6)]:
    plant(i,j,'Sprout','91D559',None,.71)
assert used <= land and len(used)==44 and len(tiles.objects)==len(land)
print('Land, water, planted',len(land),144-len(land),len(used))
# A light veil of bloom across the surf and the clearing.
comp=scene.compositing_node_group=b.data.node_groups.new('Moonlight','CompositorNodeTree')
comp.interface.new_socket(name="Image",in_out='OUTPUT',socket_type='NodeSocketColor')
rl=comp.nodes.new('CompositorNodeRLayers')
gl=comp.nodes.new('CompositorNodeGlare')
gl.inputs['Type'].default_value='Fog Glow'
gl.inputs['Quality'].default_value='High'
for name,value in [('Threshold',.39),('Size',.76),('Strength',1.32)]:
    if name in gl.inputs: gl.inputs[name].default_value=value
dest=comp.nodes.new('NodeGroupOutput')
comp.links.new(rl.outputs['Image'],gl.inputs['Image'])
comp.links.new(gl.outputs['Image'],dest.inputs['Image'])
rl.location=(-300,0)
dest.location=(300,0)
scene.render.filepath=str(out/'ember-tide-12x12.png')
for a in b.context.screen.areas:
    if a.type=='VIEW_3D':
        a.spaces.active.region_3d.view_perspective='CAMERA'
        a.spaces.active.overlay.show_overlays=False
        a.spaces.active.shading.color_type='MATERIAL'
b.ops.wm.save_as_mainfile(filepath=str(out/'ember-tide-12x12.blend'),compress=True)
b.ops.render.render(write_still=True)
