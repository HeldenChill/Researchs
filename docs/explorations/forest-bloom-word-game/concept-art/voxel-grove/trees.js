// One unit is 12% of a Forest Bloom cell. +Y is up, +Z faces the player.
// Each tuple is x, y, z, palette index. Palette: wood, shade, leaf, light, signature.
// A scaffold ends at a central socket. The first crown voxel is directly above it.
const grove = (() => {
const species = [];
function define(name, form, tip, role, colors, base, crown) {
  species.push({name,form,tip,role,colors:colors.split(' '),base,crown});
}
define('Oak','Wide boughs','Domed canopy','Scores nearby broadleaves','914F33 187349 38A355 87D74C C7ED67',
 [[0,0,0,0],[0,1,0,0],[-1,1,0,0],[1,1,0,0],[0,2,0,1],[-1,2,0,2],[1,2,0,2],[0,2,1,1],[0,2,-1,1],[-2,2,0,3],[2,2,0,2],[-1,2,1,2]],
 [[0,0,0,2],[-1,0,0,3],[1,0,0,2],[0,0,1,3],[0,0,-1,2],[0,1,0,4],[-1,1,0,3],[1,1,0,3]]);
define('Birch','Striped white stem','Leaning spray','Boosts nearby trees','F5EAD2 59444B BAA537 F9D343 FFF28A',
 [[0,0,0,0],[0,1,0,1],[0,2,0,0],[0,3,0,0],[-1,2,0,0],[-1,3,0,2],[-1,3,1,3],[1,3,0,0],[1,3,-1,2],[0,4,0,1],[1,4,0,3],[0,4,1,2]],
 [[0,0,0,3],[-1,0,0,3],[0,0,-1,2],[0,1,0,4],[-1,1,0,3],[-1,1,1,4],[-1,2,0,3],[-2,2,0,4]]);
define('Aspen','Surface roots','Slim upright column','Wakes the root network','B49468 327850 81B934 B3DF49 E0F999',
 [[0,0,0,0],[0,1,0,0],[-1,0,0,1],[1,0,0,1],[0,0,1,1],[0,2,0,0],[0,3,0,2],[0,3,1,2],[1,3,0,2],[-1,3,0,3],[0,3,-1,2],[0,2,-1,1]],
 [[0,0,0,3],[0,0,1,2],[0,0,-1,2],[-1,0,0,3],[0,1,0,3],[1,1,0,4],[0,1,1,3],[0,2,0,4]]);
define('Linden','Paired bud branches','Heart of twin blooms','Breeds with a neighbor','945944 387D59 65AD52 FFA46F FFE5A1',
 [[0,0,0,0],[0,1,0,0],[0,2,0,0],[-1,2,0,1],[1,2,0,1],[0,2,-1,1],[0,3,0,2],[-1,3,0,2],[1,3,0,2],[-1,3,1,3],[1,3,1,3],[0,3,-1,2]],
 [[0,0,0,2],[-1,0,0,3],[1,0,0,3],[-2,0,0,4],[2,0,0,4],[-1,1,0,4],[1,1,0,4],[0,0,1,3]]);
define('Rowan','Low fork with berries','Scarlet fruit clusters','Clears snags after a death','764044 1E6354 449565 FF543B FF9242',
 [[0,0,0,0],[0,1,0,0],[-1,1,0,0],[0,2,0,0],[-1,2,0,2],[-2,2,0,2],[-2,1,0,3],[-1,2,1,3],[1,2,0,1],[0,3,0,2],[1,3,0,2],[1,3,1,3]],
 [[0,0,0,1],[1,0,0,2],[2,0,0,3],[1,0,1,3],[1,1,0,4],[0,0,1,3],[-1,0,0,2],[-1,1,0,3]]);
define('Willow','Trailing curtains','Weeping fans','Shortens nearby timers','715040 126A68 23A78D 52D6AB AAEDB2',
 [[0,0,0,0],[0,1,0,0],[0,2,0,0],[0,3,0,1],[-1,3,0,2],[-2,3,0,2],[1,3,0,2],[2,3,0,2],[-2,2,0,3],[2,2,0,3],[-2,1,0,4],[2,1,0,4]],
 [[0,0,0,2],[-1,0,0,3],[1,0,0,3],[0,0,1,2],[0,0,-1,3],[-1,0,1,4],[1,0,1,4],[0,1,0,3]]);
define('Strangler Fig','Hollow rooted arch','Violet overhang','Removes a nearby broadleaf and scores its age','934D37 492E48 6C4688 AD76DA FDABEC',
 [[0,0,0,0],[0,1,0,0],[0,2,0,1],[0,3,0,1],[-1,3,0,2],[-2,3,0,2],[-2,2,0,1],[-2,1,0,0],[-2,0,0,0],[1,3,0,2],[1,2,0,0],[1,2,1,4]],
 [[0,0,0,2],[-1,0,0,3],[-2,0,0,3],[-2,0,1,4],[0,0,-1,2],[1,0,0,3],[1,1,0,3],[0,1,0,4]]);
define('Yew','Evergreen skirt','Stepped spire','Scores each season from age four','784037 09504D 137C69 30AE87 81E1A5',
 [[0,0,0,0],[0,1,0,0],[0,2,0,1],[-1,2,0,1],[1,2,0,1],[0,2,1,1],[0,2,-1,1],[-2,2,0,2],[2,2,0,2],[-1,2,1,2],[1,2,-1,2],[1,2,1,2]],
 [[0,0,0,2],[0,1,0,3],[-1,1,0,2],[1,1,0,2],[0,1,1,2],[0,1,-1,2],[0,2,0,3],[0,3,0,4]]);
define('Alder','Copper root flares','Ascending terraces','Cultivates soil','9B5838 994B2D D78131 EAB741 FFE885',
 [[0,0,0,0],[0,1,0,0],[-1,0,0,1],[1,0,0,1],[0,0,1,3],[0,2,0,0],[-1,2,0,2],[-2,2,0,3],[-1,2,1,3],[0,3,0,2],[1,3,0,2],[2,3,0,3]],
 [[0,0,0,2],[1,0,0,3],[2,0,0,4],[1,0,-1,3],[0,1,0,3],[-1,1,0,3],[-1,1,1,4],[-1,2,0,4]]);
define('Elder','Double candelabra','Cream flower heads','Wakes neighbors when a snag clears','694267 493969 8F61AE EAC1FD FFF1D3',
 [[0,0,0,0],[0,1,0,0],[-1,1,0,0],[1,1,0,0],[-2,1,0,1],[2,1,0,1],[-2,2,0,2],[2,2,0,2],[-2,2,1,4],[2,2,1,4],[0,2,0,1],[0,2,-1,2]],
 [[0,0,0,2],[-1,0,0,3],[1,0,0,3],[-2,0,0,4],[2,0,0,4],[0,1,0,4],[0,1,1,4],[0,1,-1,4]]);
define('Hawthorn','Spiked lateral arms','Three thorn tips','Scores when activated','89413A 852E49 C73B54 FF685F FFC6A2',
 [[0,0,0,0],[0,1,0,0],[0,2,0,1],[-1,2,0,1],[1,2,0,1],[-2,2,0,2],[2,2,0,2],[-2,3,0,3],[2,3,0,3],[0,3,0,2],[0,2,1,2],[0,2,-1,2]],
 [[0,0,0,2],[-1,0,0,3],[1,0,0,3],[-1,1,0,4],[1,1,0,4],[0,0,1,3],[0,1,0,3],[0,2,0,4]]);
function build(a,b=a,count=20) {
  const trunk=species[a], top=species[b];
  const y0=1+Math.max(...trunk.base.map(v=>v[1]));
  return [...trunk.base.map(([x,y,z,c])=>[x,y,z,trunk.colors[c]]),
          ...top.crown.map(([x,y,z,c])=>[x,y+y0,z,top.colors[c]])].slice(0,count);
}
return {species,build,stages:[1,2,4,8,12,20]};
})();
if(typeof module!=='undefined') module.exports=grove;
