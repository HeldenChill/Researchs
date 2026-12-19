"""Render the single Yew on the Ember Tide board, one plot wide."""
from pathlib import Path
import json
folder=Path(__file__).resolve().parent
source=(folder.parent.parent/'build_ember_tide.py').read_text()
exec(source.split('green,blue,yellow,red,pink=')[0])
out=folder
sc=scene
paint_yew=(folder/'render.py').read_text()
exec(paint_yew[paint_yew.index('def mesh('):paint_yew.index('def box(')])
tree.location=(-1.5,-1.5,0)
tree.scale=(.025,)*3
for child in tree.children:
    for material in child.data.materials:
        mix=next(node for node in material.node_tree.nodes if node.type=='MIX_SHADER')
        mix.inputs[0].default_value=.26
sc.render.resolution_x,sc.render.resolution_y=1120,840
cam.data.ortho_scale=7.2
cam.location.x-=1.0
cam.location.y-=1.20
exec(source[source.index('comp=scene.compositing'):source.index('scene.render.filepath')])
sc.render.filepath=str(folder/'board.png')
b.ops.render.render(write_still=True)
