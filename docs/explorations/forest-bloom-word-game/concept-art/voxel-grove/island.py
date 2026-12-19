"""Reuse the Ember Tide environment and swap in the voxel catalog."""
from pathlib import Path
import json
folder=Path(__file__).resolve().parent
source=(folder.parent/'build_ember_tide.py').read_text()
exec(source.split('green,blue,yellow,red,pink=')[0])
out=folder
models=json.loads((folder/'studio.json').read_text())
cube('unit',.025)
occupied=set()
def voxel(i,j,index,count=20):
    assert (i,j) in land and (i,j) not in occupied
    occupied.add((i,j))
    model=models[index]
    node=b.data.objects.new(model['name'],None)
    orchard.objects.link(node)
    node.location=(i-5.5,j-5.5,0)
    node.rotation_euler.z=-.41
    node.empty_display_size=.07
    for k,(x,y,z,h) in enumerate(model['blocks'][:count]):
        place('unit','Branch' if k<12 else 'Crown',h,(x*.12,-z*.12,(y+.5)*.12),(.12,)*3,orchard,node)
        shade=next(n for n in paint(h).node_tree.nodes if n.type=='MIX_SHADER')
        shade.inputs[0].default_value=.28
for args in [(2,2,1),(3,1,0),(1,4,8),(0,6,7),(1,7,7),(2,8,2),(2,9,0),
              (3,10,7),(4,8,0),(4,10,2),(5,11,7),(6,9,6),(7,10,1),
              (8,9,3),(10,8,10),(11,5,7),(10,3,0),(9,2,9),(8,1,7),(7,0,7,12),
              (4,3,7),(5,2,13),(7,3,4),(1,5,6),(2,4,12),(3,6,2),
              (9,7,5),(8,6,9),(9,4,11),(10,6,5),(6,7,0),(7,6,3)]:
    voxel(*args)
for n,(i,j) in enumerate([(4,1),(6,0),(8,2),(8,4),(6,4),(1,6),(5,8),(3,9),(7,8),(9,8),(2,3),(4,6)]):
    voxel(i,j,n%11,[4,8,2][n%3])
assert len(occupied)==44 and (5,5) not in occupied
exec(source[source.index('comp=scene.compositing'):].replace('ember-tide-12x12','island'))
