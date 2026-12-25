// The fourteen trees of pixel-trees.js as 3D shapes, in the same art pixels and colors.
// x = right at the first view, y = up, z = toward the viewer. A shape is built once per look, then reused.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {coat,STUMP} from './pixel-trees.js';

// How a surface takes light: a clump like the flat ellipse, bark in three by side, small things flat with a lit top,
// a conifer layer in upright bands, a berry only on the near side,
// the tape of a graft always on top of its own tree.
const LEAF=0,BARK=1,FLAT=2,SKIRT=3,BERRY=5,TAPE=6,UPRIGHT=new THREE.Vector3(0,1,0);
const rgb=h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16)/255);
// center and radius = the shape the light follows, as the first view sees it.
function part(geo,ramp,mode,center=[0,0,0],radius=[1,1]){
  const g=geo.index?geo.toNonIndexed():geo,n=g.attributes.position.count;g.deleteAttribute('uv');
  const every=(name,v)=>{const a=new Float32Array(n*v.length);for(let i=0;i<n;i++)a.set(v,i*v.length);g.setAttribute(name,new THREE.BufferAttribute(a,v.length))};
  ramp.forEach((c,k)=>every('c'+k,rgb(c)));every('center',center);every('radius',radius);every('mode',[mode]);every('base',[-99]);return g;
}
// Moves a shape up. base = the height on screen under which it is not drawn.
const raise=(g,dy,base)=>{g.translate(0,dy,0);g.attributes.base.array.fill(base);const c=g.attributes.center;for(let i=0;i<c.count;i++)c.setY(i,c.getY(i)+dy);return g};
// A clump that looks, from the first view, like the ellipse rx by ry of the flat art. rz = its depth.
const shell=(x,y,z,rx,ry,rz)=>{rz=Math.min(rz,1.6*ry);return {x,y:y+z/2,z,rx,ry:Math.sqrt(ry*ry-rz*rz/4),rz}};
// The point on the near side of a clump that the first view shows at x,y.
function front(s,x,y){
  const Y=y-s.y,A=1/(4*s.ry*s.ry)+1/(s.rz*s.rz),B=Y/(s.ry*s.ry)-2*s.z/(s.rz*s.rz),C=Y*Y/(s.ry*s.ry)+s.z*s.z/(s.rz*s.rz)+((x-s.x)/s.rx)**2-1,D=B*B-4*A*C;
  const z=D<0?s.z:(-B+Math.sqrt(D))/(2*A);return {x,y:y+z/2,z};
}
// The same point on all four sides of a clump.
const round=(s,p)=>{const a=p.x-s.x,b=p.z-s.z;return [[a,b],[b,-a],[-a,-b],[-b,a]].map(([u,v])=>({x:s.x+u,y:p.y,z:s.z+v}))};

function brush(list){
  const add=(g,ramp,mode,center,radius)=>list.push(part(g,ramp,mode,center,radius));
  const clump=(x,y,z,rx,ry,rz,c)=>{const s=shell(x,y,z,rx,ry,rz);add(new THREE.SphereGeometry(1,16,12).scale(s.rx,s.ry,s.rz).translate(s.x,s.y,s.z),c,LEAF,[s.x,s.y,s.z],[rx,ry]);return s};
  const stick=(a,b,r0,r1,bark)=>{
    const from=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(from),len=d.length();
    add(new THREE.CylinderGeometry(r1,r0,len,8).translate(0,len/2,0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UPRIGHT,d.normalize())).translate(from.x,from.y,from.z),[bark[0],bark[1],bark[2],bark[2]],BARK);
  };
  const trunk=(h,w,bark)=>stick([0,0,0],[0,h,0],w/2+.1,w/2,bark);
  // One layer of a conifer, ragged at the hem. The shader lifts the near side of the hem, so that it shows as
  // the straight line of the art from every side.
  const skirt=(top,h,half,c)=>{
    // Half a pixel wider than the art's triangle: it fills the same pixels.
    const cone=new THREE.ConeGeometry(half+.5,h,14,2,true).translate(0,top-h/2,0),p=cone.attributes.position,notch=h>5?Math.min(1.6,h*.18):0;
    for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-(top-h))<.01&&Math.round(Math.atan2(p.getX(i),p.getZ(i))*14/(2*Math.PI))%2)p.setY(i,top-h+notch);
    add(cone,c,SKIRT,[0,top,0],[half,h]);
  };
  const dot=(x,y,z,s,c,lit=c)=>add(new THREE.BoxGeometry(s,s,s).translate(x,y,z),[c,c,lit,lit],FLAT);
  const disc=(x,y,z,r,h,c)=>add(new THREE.CylinderGeometry(r,r,h,12).translate(x,y,z),[c,c,c,c],FLAT);
  const berry=(x,y,z,s,c,lit)=>add(new THREE.BoxGeometry(s,s,s).translate(x,y,z),[c,c,lit,lit],BERRY,[x,y,z]);
  const tape=(y,r,c)=>add(new THREE.CylinderGeometry(r,r,1,12,1,true).translate(0,y,0),[c,c,c,c],TAPE,[0,y,0]);
  return {clump,stick,trunk,skirt,dot,disc,berry,tape};
}
const thick=(k,w)=>k>.7?w:2;
// Sizes follow draw[] in pixel-trees.js. trunk = false gives only the crown, for a graft.
const MODELS=[
  (b,k,c,trunk)=>{if(trunk)b.trunk(7*k,thick(k,4),c.bark);
    b.clump(-6*k,10*k,2*k,7*k,5.5*k,6*k,c.leaf);b.clump(6*k,10*k,-2*k,7*k,5.5*k,6*k,c.leaf);b.clump(0,10*k,-5*k,6*k,5*k,5*k,c.leaf);b.clump(1.5*k,9.5*k,4*k,5*k,4.5*k,4*k,c.leaf);b.clump(0,14*k,0,9*k,6.5*k,8*k,c.leaf)},
  (b,k,c,trunk)=>{if(trunk){b.trunk(10*k,2,c.bark);b.dot(0,3*k,1,1.4,'#33211d');b.dot(.5,6*k,1,1.4,'#33211d');b.dot(-.5,5*k,-1,1.4,'#33211d')}
    b.clump(0,15*k,0,4*k,9*k,4*k,c.leaf)},
  (b,k,c,trunk)=>{if(trunk)b.trunk(14*k,2,c.bark);b.clump(0,18*k,0,6.4*k,6*k,6.4*k,c.leaf)},
  (b,k,c,trunk)=>{const top=c.bloom;if(trunk)b.trunk(6*k,thick(k,3),c.bark);
    b.clump(0,9*k,0,8*k,5.5*k,8*k,c.leaf);b.clump(0,14*k,0,6.8*k,5.5*k,6.8*k,top);b.clump(0,19*k,0,4.2*k,5*k,4.2*k,top);b.clump(0,23*k,0,1.6*k,3*k,1.6*k,top)},
  (b,k,c,trunk)=>{if(trunk)b.trunk(8*k,thick(k,3),c.bark);const crown=b.clump(0,14*k,0,8*k,7.5*k,8*k,c.leaf),red=c.bloom;
    for(const [x,y] of [[-5,10],[0,8],[5,11],[-2,14],[3,15],[-5,16]])for(const p of round(crown,front(crown,x*k,y*k)))b.berry(p.x,p.y,p.z,k>.6?2:1.3,red[1],red[2])},
  (b,k,c,trunk)=>{if(trunk)b.trunk(9*k,thick(k,4),c.bark);
    b.clump(-5*k,12*k,2*k,8*k,5*k,7*k,c.leaf);b.clump(6*k,12*k,-2*k,8*k,5*k,7*k,c.leaf);b.clump(0,11.5*k,-6*k,7*k,5*k,5*k,c.leaf);const crown=b.clump(0,16*k,0,11*k,6*k,10*k,c.leaf);
    for(const [x,y] of [[-9,12],[-3,10],[4,11],[10,13],[-5,17],[2,18],[7,17]])for(const p of round(crown,front(crown,x*k*.86,Math.max(12,y)*k)))b.berry(p.x,p.y,p.z,k>.6?2:1.3,c.bloom[0],c.bloom[1])},
  (b,k,c,trunk)=>{if(trunk){b.trunk(13*k,thick(k,3),c.bark);
      if(k>.7)for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1]]){b.stick([6*x,0,6*z],[1.2*x,9,1.2*z],.8,.6,c.bark);b.stick([10*x,0,10*z],[7*x,9,7*z],.6,.5,c.bark)}}
    b.clump(0,12*k,0,15*k,4.2*k,11*k,c.leaf);b.clump(-k,19*k,0,10*k,4*k,7*k,c.leaf);b.clump(0,24.5*k,0,5*k,2.8*k,4*k,c.leaf)},
  (b,k,c,trunk)=>{if(trunk)b.trunk(4*k,2,c.bark);b.skirt(12*k,9*k,8*k,c.leaf);b.skirt(20*k,9*k,6*k,c.leaf);b.skirt(27*k,8.5*k,4*k,c.leaf)},
  (b,k,c,trunk)=>{if(trunk)for(const [x,z] of [[-1,.4],[1,-.4],[0,1],[0,-1]])b.stick([x,0,z],[x*4.6*k,9.5*k,z*4.6*k],.7,.6,c.bark);b.clump(0,14*k,0,8*k,7*k,8*k,c.leaf)},
  (b,k,c)=>{const green=c.bush,flower=c.bloom,bush=b.clump(0,5*k,0,9*k,5.5*k,8*k,green);
    for(const [x,y] of [[-5,7],[4,8],[0,4],[7,4],[-1,11]])for(const p of round(bush,front(bush,x*k,y*k)))b.clump(p.x,p.y-p.z/2,p.z,3*k,2*k,3*k,flower)},
  (b,k,c,trunk)=>{if(trunk){b.trunk(8*k,thick(k,3),c.bark);if(k>.7){b.stick([0,5,0],[-4,8,2],.6,.5,c.bark);b.stick([0,4,0],[4,7,-2],.6,.5,c.bark)}}
    b.clump(4*k,11*k,3*k,8*k,4*k,6*k,c.leaf);b.clump(-5*k,12*k,-k,7.5*k,4*k,6*k,c.leaf);b.clump(0,15*k,-3*k,8*k,4*k,6*k,c.leaf);b.clump(2*k,12*k,-6*k,6*k,3.5*k,5*k,c.leaf)},
  (b,k,c,trunk)=>{if(trunk)b.trunk(7*k,thick(k,3),c.bark);
    for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1]]){b.clump(8*k*x,9*k,8*k*z,(x?4.4:3.4)*k,2.8*k,(z?4.4:3.4)*k,c.leaf);b.clump(9.5*k*x,16*k,9.5*k*z,(x?4.6:3.4)*k,3*k,(z?4.6:3.4)*k,c.leaf)}
    b.clump(0,23*k,0,3*k,5*k,3*k,c.leaf);b.clump(0,14*k,0,8*k,7*k,8*k,c.leaf)},
  (b,k,c,trunk)=>{if(trunk){b.trunk(26*k,k>.7?6:k>.5?4:2,c.bark);if(k>.7)for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1]])b.stick([5*x,0,5*z],[2.6*x,3,2.6*z],1,.6,c.bark)}
    b.skirt(23*k,7*k,7*k,c.leaf);b.skirt(30*k,8*k,5.6*k,c.leaf);b.skirt(36*k,7*k,3.6*k,c.leaf)},
  (b,k,c,trunk)=>{if(trunk)b.trunk(3*k,2,c.bark);b.clump(0,9*k,0,4.4*k,7*k,4.4*k,c.leaf);b.clump(0,17*k,0,3.6*k,8*k,3.6*k,c.leaf);b.clump(0,25*k,0,1.8*k,6*k,1.8*k,c.leaf)}
];
// An old dry tree: bare twigs with a few leaves left.
function bare(b,k,c){
  b.trunk(9*k,thick(k,3),c.bark);
  for(const [x0,y0,x1,y1,z] of [[0,9,0,15,0],[-1,6,-7,12,1],[1,8,7,14,-1],[-4,10,-4,14,1],[4,12,4,15,-1],[0,7,1,12,6],[0,9,-1,14,-6]])
    b.stick([x0*k,y0*k,0],[x1*k,y1*k,z*k],.6,.45,[c.bark[1],c.bark[1],c.bark[1]]);
  if(k>.6)for(const [x,y,z] of [[-7,13,1],[-4,15,-2],[5,15,0],[1,16,2]])b.dot(x*k,y*k,z*k,1.3,c.leaf[1],c.leaf[2]);
}
function stump(b,c){
  b.stick([0,0,0],[0,5,0],4.5,4,c);b.disc(0,5,0,3.6,.5,c[3]);b.disc(0,5.3,0,1.6,.3,c[1]);
  for(const [x,z] of [[4.6,0],[-4.6,0],[0,4.6],[0,-4.6]])b.dot(x,.7,z,1.6,c[x<0?2:1]);
}
const cache=new Map();
export function model(what){
  const key=JSON.stringify(what);let made=cache.get(key);if(made)return made;
  const list=[],b=brush(list),{s,k,old,low}=what;
  if(what.stump){stump(b,STUMP);for(let n=0;n<9;n++){const l=what.leaves[n%2],a=n*2.4+k,r=7+n%3*2.5;b.dot(Math.cos(a)*r,.5,Math.sin(a)*r,1.2,l[2],l[3])}}
  else if(low!==undefined){ // the crown of s on the trunk and low branches of another kind, held by gold tape
    MODELS[low](b,k*.74,coat(low,old),true);
    const crown=[],up=Math.round(7*k),line=Math.round(5*k)+up,r=Math.max(1,Math.round(2.4*k))+.5;MODELS[s](brush(crown),k*.82,coat(s,old),false);
    list.push(...crown.map(g=>raise(g,up,line)));
    b.tape(line-.5,r,'#ffd23e');b.tape(line-1.5,r,'#b87412');
  }else if(what.dry)bare(b,k,coat(s,old));
  else MODELS[s](b,k,coat(s,old),true);
  const geometry=mergeGeometries(list);geometry.computeBoundingBox();
  made={geometry,height:geometry.boundingBox.max.y};cache.set(key,made);return made;
}
