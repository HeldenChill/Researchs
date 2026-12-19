"""Yew concept render. Run after node build.cjs in Blender 5.2."""
import bpy as b, json,random,math
from mathutils import Vector
from pathlib import Path
folder=Path(__file__).resolve().parent
b.ops.wm.read_factory_settings(use_empty=True)
sc=b.context.scene
sc.render.engine='CYCLES'
sc.cycles.samples=12
sc.cycles.max_bounces=3
sc.cycles.use_denoising=True
sc.view_settings.view_transform='Standard'
sc.render.resolution_percentage=100
sc.render.resolution_x,sc.render.resolution_y=1500,1536
sc.world=b.data.worlds.new('Dusk')
sc.world.color=(.38,.56,.72)
b.context.preferences.filepaths.save_version=0
def paint(h,glow=0):
    key=h+str(glow)
    if key in b.data.materials:return b.data.materials[key]
    m=b.data.materials.new(key)
    col=[(int(h[i:i+2],16)/255)**2.2 for i in (0,2,4)]+[1]
    m.diffuse_color=col
    m.use_nodes=True
    nt=m.node_tree
    nt.nodes.clear()
    sh=nt.nodes.new('ShaderNodeEmission' if glow else 'ShaderNodeBsdfDiffuse')
    sh.inputs[0].default_value=col
    if glow:sh.inputs[1].default_value=glow
    out=nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(sh.outputs[0],out.inputs[0])
    return m
def mesh(name,pts,faces,colors,parent):
    me=b.data.meshes.new(name)
    me.from_pydata(pts,[],faces)
    mats=list(dict.fromkeys(colors))
    for c in mats:me.materials.append(paint(c))
    for p,c in zip(me.polygons,colors):p.material_index=mats.index(c)
    ob=b.data.objects.new(name,me)
    sc.collection.objects.link(ob)
    ob.parent=parent
    return ob
def voxels(blocks,parent):
    cells={(x,-z,y):part for x,y,z,h,part in blocks}
    for part in sorted(set(cells.values())):
        pts,faces,colors=[],[],[]
        for x,y,z,h,t in blocks:
            if t!=part:continue
            pt=[x,-z,y]
            for k in range(3):
                for d in [-1,1]:
                    neighbor=pt.copy()
                    neighbor[k]+=d
                    if tuple(neighbor) in cells:continue
                    base=len(pts)
                    for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]:
                        p=[x,-z,y+.5]
                        p[k]+=d*.5
                        p[(k+1)%3]+=d*u*.5
                        p[(k+2)%3]+=v*.5
                        pts.append(tuple(p))
                    faces.append(tuple(range(base,base+4)))
                    colors.append(h)
        mesh(part,pts,faces,colors,parent)
b.ops.object.empty_add()
tree=b.context.object
tree.name='Yew'
tree.rotation_euler.z=.035
tree.scale=(2.25,)*3
voxels(json.loads((folder/'yew.json').read_text()),tree)
def box(name,pt,sz,col,glow=0):
    b.ops.mesh.primitive_cube_add(size=1,location=pt)
    o=b.context.object
    o.name=name
    o.dimensions=sz
    o.data.materials.append(paint(col,glow))
    return o
# A low moss plinth for the catalog view.
random.seed(86)
pad=box('Square plot',(0,0,-1.17),(28,28,2),'184451')
edge=box('Shoreline',(0,0,-2.19),(27.9,27.9,.22),'55E8D7',1.3)
top=box('Moss',(0,0,-.36),(28.1,28.1,.72),'367D68')
sprigs=[]
for i in range(42):
    x=random.randint(-13,13)
    z=random.randint(-13,13)
    if math.hypot(x,z)<7:continue
    sprigs.append([x,0,z,random.choice(['468F63','3A8662','2B6556','67A862']),'Moss detail'])
    if i%9==0:sprigs.append([x,1,z,'9ABC63','Moss detail'])
b.ops.object.empty_add()
soil=b.context.object
soil.name='Understory'
soil.location.z=-.64
voxels(list({tuple(s[:3]):s for s in sprigs}.values()),soil)
b.ops.object.camera_add()
cam=sc.camera=b.context.object
cam.data.type='ORTHO'
cam.data.clip_end=500
def view(position,target,width):
    cam.location=position
    cam.rotation_euler=(Vector(target)-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.ortho_scale=width
view((48,-103,53),(0,0,18.7),57)
def sun(direction,color,power,angle=.15):
    b.ops.object.light_add(type='SUN',location=(0,0,61))
    l=b.context.object
    l.rotation_euler=Vector(direction).to_track_quat('-Z','Y').to_euler()
    l.data.color=color
    l.data.energy=power
    l.data.angle=angle
sun((.6,.55,-1),(1,.865,.65),3.0)
sun((-.5,-1,-.35),(.4,.87,1),2.05)
def point(pos,color,energy,size):
    b.ops.object.light_add(type='POINT',location=pos)
    light=b.context.object.data
    light.energy=energy
    light.color=color
    light.shadow_soft_size=size
point((-6,-15,8),(1,.56,.28),4200,7)
point((18,-8,23),(.34,.82,1),1800,7)
b.ops.mesh.primitive_plane_add(size=180)
bg=b.context.object
bg.name='Ocean backdrop'
bg.parent=cam
bg.location=(0,0,-184)
bg.visible_shadow=False
bg.visible_diffuse=False
material=paint('042433',1)
nt=material.node_tree
new=nt.nodes.new
tex=new('ShaderNodeTexCoord')
dist=new('ShaderNodeVectorMath')
dist.operation='DISTANCE'
dist.inputs[1].default_value=(.5,.48,0)
nt.links.new(tex.outputs['UV'],dist.inputs[0])
ramp=new('ShaderNodeValToRGB')
a,c=ramp.color_ramp.elements
a.color=(.017,.139,.155,1)
c.position=.214
c.color=(.002,.014,.032,1)
nt.links.new(dist.outputs['Value'],ramp.inputs[0])
nt.links.new(ramp.outputs[0],next(n for n in nt.nodes if n.type=='EMISSION').inputs[0])
bg.data.materials.append(material)
def render(n):
    sc.render.filepath=str(folder/(n+'.png'))
    b.ops.render.render(write_still=True)
for a in b.context.screen.areas:
    if a.type=='VIEW_3D':
        a.spaces.active.region_3d.view_perspective='CAMERA'
        a.spaces.active.overlay.show_overlays=False
        a.spaces.active.shading.color_type='MATERIAL'
b.ops.wm.save_as_mainfile(filepath=str(folder/'Yew.blend'),compress=True)
render('Yew')
