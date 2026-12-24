// Throwaway study: one board drawn in the spirit of Dorfromantik, Terra Nil and Roots of Yggdrasil. One cell = one grove.
// The big tree always stands on the cell center; crown and trunk share one axis.
import {
  WebGLRenderer,Scene,PerspectiveCamera,DirectionalLight,HemisphereLight,Mesh,InstancedMesh,MeshLambertMaterial,MeshBasicMaterial,
  CanvasTexture,SRGBColorSpace,Color,Vector2,Vector3,Matrix4,Quaternion,Raycaster,Plane,PlaneGeometry,BufferGeometry,Float32BufferAttribute,
  LatheGeometry,CylinderGeometry,CircleGeometry,ExtrudeGeometry,BoxGeometry,IcosahedronGeometry,ConeGeometry,PCFShadowMap,Group,
  Shape,ShapeGeometry,MeshToonMaterial,ShaderMaterial,DataTexture,RedFormat,NearestFilter,BackSide,DoubleSide,CatmullRomCurve3,TubeGeometry
} from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {machines,machine,motion,DECK} from './machines.js';
import {simpleTree,crownColor,stump} from './simple-trees.js';
import {tags,tagColor,doing,touching,reachOf} from './true-rules.js';
import {plant,year as liveYear} from './scoring.js';
import {timeline,frame as numbers} from './score-play.js';
import {defs} from './score-fx.js';

const $=id=>document.getElementById(id),N=6,TAU=Math.PI*2;
const random=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const tint=(a,b,t)=>new Color(a).lerp(new Color(b),t);
const clamp=v=>Math.max(0,Math.min(1,v));

// ---------- trees ----------
// Colors: summer, autumn, winter, dusk.
const species=[
  ['Oak',['#5b7f35','#b5652a','#47614f','#2f7168'],'#6b4a35'],
  ['Birch',['#a3b545','#e0ac35','#71897a','#6d97a0'],'#e9e2d0'],
  ['Aspen',['#d9a836','#e8bd3e','#8f9a7c','#c98a5e'],'#e4dcc6'],
  ['Linden',['#7f9f3d','#d08f30','#587566','#418a7c'],'#6b4a35'],
  ['Rowan',['#6a8a3e','#c4502c','#4c6a58','#8a4f6e'],'#75543c'],
  ['Willow',['#8fae78','#c2ab55','#7d9b95','#6f9fae'],'#6b5540'],
  ['Fig',['#3d6b4a','#8a5a35','#3b5a55','#4a4b80'],'#8a705a'],
  ['Yew',['#2f5140','#37523c','#33504c','#234f5c'],'#5b3a2e'],
  ['Alder',['#4b7560','#8f7a3a','#456560','#3b6f85'],'#584638'],
  ['Elder',['#77933f','#b08a3c','#5a7566','#54807a'],'#7a6048'],
  ['Hawthorn',['#dba3a5','#a8433a','#a08d92','#b57fae'],'#66493a']
];
const dorf={
  summer:{i:0,sky:'#f0c4bd',soil:['#d3b88a','#a07a50','#5c4535'],grass:['#b7a553','#7f9040','#5f7c38'],floor:'#35402a',side:'#6e4a35',sun:'#fff0d6',flower:'#f6e9c8'},
  autumn:{i:1,sky:'#f6cf98',soil:['#e0b56d','#a8743f','#5c3d2d'],grass:['#c09a48','#a08238','#7d6a30'],floor:'#46301f',side:'#6a4230',sun:'#ffe6bd',flower:'#d8653a'},
  winter:{i:2,sky:'#b2e0d3',soil:['#e3dfd0','#a9a497','#5f6460'],grass:['#c8cbbb','#8ea39a','#6b8a80'],floor:'#36443f',side:'#5b5550',sun:'#f3f7ff',flower:'#ffffff'},
  dusk:{i:3,sky:'#b9a3dc',soil:['#d98b5f','#8f5560','#46344f'],grass:['#b0705c','#5f7a72','#417068'],floor:'#26293f',side:'#4a3148',sun:'#ffc9a8',flower:'#f2c9ec'}
};
const terra={
  summer:{i:0,sky:'#1c2533',soil:['#584d47','#7d4b28','#5f9434'],grass:['#6d6455','#7fa83a','#86bd3f'],floor:'#1d3a22',side:'#3a2822',sun:'#fff3dc',flower:'#f4e27a',water:'#2f7fae'},
  autumn:{i:1,sky:'#2a2430',soil:['#5b4c44','#84502a','#99882f'],grass:['#75654f','#b5983a','#c7a53c'],floor:'#4a2f1a',side:'#3c2820',sun:'#ffe2b4',flower:'#e2623a',water:'#35758f'},
  winter:{i:2,sky:'#1a2740',soil:['#6d737c','#8f8b86','#dfe8ee'],grass:['#87929a','#9db09c','#b9cfc4'],floor:'#4a605f',side:'#39343a',sun:'#eef5ff',flower:'#e58fb0',water:'#2b5f94'},
  dusk:{i:3,sky:'#1d1833',soil:['#4d3f52','#77435a','#3f7468'],grass:['#6a5570','#6d9a7c','#62a88c'],floor:'#182b3c',side:'#2d2033',sun:'#ffc39c',flower:'#ff9fd0',water:'#4a5fa8'}
};
const ygg={
  summer:{i:0,sky:'linear-gradient(#3fcfc0,#a9e2cf 60%,#dfe9cf)',soil:['#d18f55','#aaa04c','#6b8042'],grass:['#b98a45','#7f8a3a','#4f6b35'],floor:'#4d5a2c',side:'#b5673a',sun:'#fff2d2',flower:'#7df0d2',cloud:'#f4f3d3'},
  autumn:{i:1,sky:'linear-gradient(#e08a55,#f2bd80 60%,#f7deb0)',soil:['#d98d4a','#b98a3e','#80602f'],grass:['#c08a3f','#94702c','#6b4f26'],floor:'#5a3b20',side:'#a4553a',sun:'#ffe3b5',flower:'#ffd35e',cloud:'#fbe9c4'},
  winter:{i:2,sky:'linear-gradient(#8fa7b4,#c3d0d2 60%,#e6e8e0)',soil:['#ddd5c2','#b9bfb4','#7f958f'],grass:['#b5b7a6','#8a9c92','#5f7d78'],floor:'#506663',side:'#8d8582',sun:'#f4f7ff',flower:'#8ff2e4',cloud:'#f7f8f4'},
  dusk:{i:3,sky:'linear-gradient(#35225e,#7a3f86 60%,#d4706f)',soil:['#a8607a','#6d4a8c','#43397c'],grass:['#8e5580','#54418a','#3b5a86'],floor:'#2a2257',side:'#5b3f78',sun:'#ffc9b0',flower:'#74f5e6',cloud:'#c98fb0'}
};
// What separates the looks. "young" = small trees around the big one.
const styles={
  dorf:{seasons:dorf,young:7,size:[.4,.17],reach:[.335,.055],grass:[8,20],span:6.5,depth:.4,view:[.5,.82],fov:24,look:-.22,
    leaf:c=>c,say:'Dorfromantik: smooth crowns, painted fields, soft colors.'},
  terra:{seasons:terra,young:13,size:[.36,.26],reach:[.24,.22],grass:[26,60],span:7.7,depth:.5,view:[Math.PI/4,.68],fov:9,look:-.1,
    leaf:c=>{const o={};new Color(c).getHSL(o);return new Color().setHSL(o.h,Math.min(1,o.s*1.25+.05),o.l*.95)},say:'Terra Nil: thick leafy forest, stepped edges, dead dirt turns green.'},
  ygg:{seasons:ygg,young:3,size:[.5,.14],reach:[.33,.05],grass:[4,9],span:6.9,depth:2.5,view:[.42,.62],fov:30,look:-.62,
    leaf:c=>new Color(c).lerp(new Color('#a9b56a'),season.i?.08:.22),say:'Yggdrasil: ink lines, lumpy crowns, a floating rock island.'}
};
// Machines stand on the Yggdrasil island: same ink, dirt and camera, but a machine instead of a grove.
styles.mech={...styles.ygg,span:6.1,say:'Tap a machine to run it. Pick one below, then tap a free cell to build it.',
  mech:{name:i=>machines[i][0],color:i=>machines[i][1],build:i=>machine(i,metal),deep:'#46343c',mix:.62,pipe:'#dd9b3a',one:'machine',runs:'runs',built:'built'}};
// Simple trees: the same board, but each piece is a tree made of a few clean solids.
styles.simple={...styles.mech,life:true,say:'Press Next year to watch them live. Tap a tree to wake it, or a free cell to plant.',
  mech:{name:i=>species[i][0],color:i=>turnLeaf(i),build:(i,paintOf=i,old)=>simpleTree(i,metal,turnLeaf(paintOf,old),old,strict()&&tags[paintOf].length>1&&turnLeaf(9,old)),deep:'#4b3a2e',mix:.6,pipe:'#8a5f3f',one:'tree',runs:'wakes',built:'planted'}};
// Yew and Alder stay green in autumn, so that dark conifers still stand out.
const turnLeaf=(i,old)=>{const c=tint((strict()?tagColor:crownColor)(i),['#fff','#d8772e','#93a9a8','#5a4a9a'][season.i],[0,(strict()?tags[i].includes('conifer'):i===7||i===8)?.08:.42,.35,.25][season.i]);return css(old?c.lerp(new Color('#a89c8a'),.55):c)};
let look='dorf',style=styles.dorf,season=dorf.summer;
// Board fixes from docs/explorations/forest-bloom-word-game/board-harmony.html, each on its own switch.
const fix={dirt:true,grid:true,size:true,rules:true};
// True to rules, in Simple trees only: a picture may show only what a rule says. No shared beds, no size for company, reach on tap.
const strict=()=>!!style.life&&fix.rules,foot=()=>style.mech&&!strict()?DECK:0;
// Joined dirt: the three levels sit close in brightness and differ by hue, so trees stay the strongest contrast.
function soils(){
  if(!fix.dirt)return season.soil;
  const mid=(look==='terra'?.42:.6)-(season.i===3?.1:0)+(season.i===2?.1:0),o={};
  return season.soil.map((c,l)=>{tint(tint(c,season.grass[l],[.05,.7,.95][l]),['','#5f8f35','#3f968c'][season.i]||c,l===2&&(season.i===1||season.i===2)?.5:0).getHSL(o,SRGBColorSpace);return css(new Color().setHSL(o.h,o.s*.8,o.l+(mid+[.13,0,-.14][l]-o.l)*.85,SRGBColorSpace))});
}

function paint(geo,color,shape){
  const g=geo.index?geo.toNonIndexed():geo,a=g.attributes.position,n=g.attributes.normal,out=new Float32Array(a.count*3);
  let lo=1e9,hi=-1e9;
  for(let i=0;i<a.count;i++){lo=Math.min(lo,a.getY(i));hi=Math.max(hi,a.getY(i))}
  const base=new Color(color),deep=tint(color,season.i===3?'#171a3a':'#16241f',.68),light=tint(color,season.i===3?'#ffd9d0':'#fff1b0',.34),snow=new Color('#f7faf8'),c=new Color();
  for(let i=0;i<a.count;i++){
    const h=(a.getY(i)-lo)/(hi-lo||1);
    c.copy(base);
    if(shape==='crown'){
      c.copy(deep).lerp(base,clamp(h*1.75+(look==='ygg'?.45:0))).lerp(light,clamp((h-.55)*1.5));
      if(season.i===2)c.lerp(snow,.92*clamp((n.getY(i)-.12)*2.2)*clamp((h-.25)*3));
    }
    // A light cover on flat tops only, so that colors still tell machines apart.
    if((shape==='metal'||shape==='deck')&&season.i===2)c.lerp(snow,(shape==='deck'?.3:.8)*clamp((n.getY(i)-.8)*8));
    out.set([c.r,c.g,c.b],i*3);
  }
  g.setAttribute('color',new Float32BufferAttribute(out,3));
  if(!g.attributes.uv)g.setAttribute('uv',new Float32BufferAttribute(new Float32Array(a.count*2),2));
  g.clearGroups();g.userData={kind:shape||'wood',color};return g;
}
// Crown outline as [radius, height] pairs, turned around the trunk axis. Light bumps keep it leafy.
function crown(points,color,bump=.05,seg=15){
  const g=new LatheGeometry(points.map(([r,y])=>new Vector2(r,y)),seg),a=g.attributes.position;
  for(let i=0;i<a.count;i++){
    const x=a.getX(i),y=a.getY(i),z=a.getZ(i),t=Math.atan2(z,x),k=1+bump*.8*(Math.sin(t*3+y*31)+.7*Math.sin(t*5-y*43));
    a.setX(i,x*k);a.setZ(i,z*k);
  }
  g.computeVertexNormals();
  // Lathe seam: both ends of a ring share one normal.
  const n=g.attributes.normal,m=points.length;
  for(let j=0;j<m;j++){const e=seg*m+j,x=n.getX(j)+n.getX(e),y=n.getY(j)+n.getY(e),z=n.getZ(j)+n.getZ(e),l=Math.hypot(x,y,z)||1;for(const q of[j,e])n.setXYZ(q,x/l,y/l,z/l)}
  return paint(g,color,'crown');
}
const egg=(r,bottom,top,belly=.4,steps=9)=>Array.from({length:steps+1},(_,i)=>{
  const h=i/steps,w=h<belly?Math.sqrt(Math.max(0,1-((belly-h)/belly)**2)):Math.sqrt(Math.max(0,1-((h-belly)/(1-belly))**2));
  return [Math.max(.001,r*w**.9),bottom+(top-bottom)*h];
});
const pine=(r,bottom,top)=>[[.001,bottom+.03],[r*.8,bottom],[r,bottom+.04],[r*.55,bottom+(top-bottom)*.55],[r*.18,top-.05],[.001,top]];
const blob=(r,x,y,z,color,flat=.85)=>{const g=new IcosahedronGeometry(r,look==='terra'?1:2);g.scale(1,flat,1);g.translate(x,y,z);return paint(g,color,'crown')};
const stem=(h,r,color)=>paint(new CylinderGeometry(r*.75,r*1.35,h,8).translate(0,h/2,0),color);
const dots=(count,r,cy,squash,size,color,seed)=>{
  const q=random(seed),out=[];
  for(let i=0;i<count;i++){
    const t=i*2.39996,u=.12+.82*(i+.5)/count,s=Math.sqrt(1-u*u);
    out.push(paint(new IcosahedronGeometry(size*(.8+q()*.4),0).translate(Math.cos(t)*s*r,cy+u*r*squash,Math.sin(t)*s*r),color,'dot'));
  }
  return out;
};
const ring=(n,r,f,turn=0)=>Array.from({length:n},(_,i)=>f(Math.cos(i/n*TAU+turn)*r,Math.sin(i/n*TAU+turn)*r,i));
const berry=()=>season.i===3?'#ff9a7a':'#c8372b';
const makers=[
  (c,w)=>[stem(.34,.052,w),...ring(5,.155,(x,z,i)=>blob(.165,x,.44+(i%2)*.035,z,c),.3),blob(.225,0,.58,0,c,.9)],
  (c,w)=>[stem(.36,.026,w),crown(egg(.15,.22,.92,.4),c)],
  (c,w)=>[stem(.5,.024,w),crown(egg(.175,.4,.82,.48),c,.04)],
  (c,w)=>[stem(.3,.042,w),crown([[.001,.2],[.17,.2],[.255,.28],[.265,.38],[.225,.52],[.145,.68],[.06,.82],[.001,.88]],c,.045)],
  (c,w)=>[stem(.34,.032,w),crown(egg(.215,.26,.72,.45),c),...dots(15,.212,.44,1.05,.03,berry(),4)],
  (c,w)=>[stem(.36,.05,w),crown(egg(.24,.34,.72,.45),c,.04),...ring(11,.205,(x,z,i)=>{const g=crown(egg(.075,.07+i%3*.045,.6,.45,6),c,.02,7);return g.translate(x,0,z)})],
  (c,w)=>[stem(.26,.055,w),...ring(3,.15,(x,z)=>blob(.185,x,.37,z,c,.7)),blob(.2,0,.45,0,c,.75),...dots(9,.27,.33,.75,.03,season.i===3?'#e08bc0':'#7a4a7c',8)],
  (c,w)=>[stem(.16,.06,w),crown(pine(.25,.1,.46),c,.05),crown(pine(.2,.3,.68),c,.05),crown(pine(.145,.5,.92),c,.05)],
  (c,w)=>[stem(.26,.036,w),crown([[.001,.16],[.15,.16],[.19,.24],[.18,.4],[.135,.62],[.075,.82],[.001,.95]],c,.045)],
  (c,w)=>[stem(.2,.035,w),...ring(4,.115,(x,z)=>blob(.16,x,.28,z,c,.9),.6),blob(.17,0,.4,0,c,.85),...dots(12,.245,.27,1.1,.042,season.i===1?'#4d2f4a':'#f7ecca',2)],
  (c,w)=>[stem(.28,.04,w),crown(egg(.225,.2,.74,.42),c,.05),...dots(16,.222,.4,1.22,.026,season.i===1?'#7c1f22':'#fff4ee',6)]
];
// Even random points on a surface, as [position, normal].
function scatter(g,count,seed){
  const p=g.attributes.position,n=g.attributes.normal,q=random(seed),sums=[],a=new Vector3(),b=new Vector3(),c=new Vector3();let sum=0;
  for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1).sub(a);c.fromBufferAttribute(p,i+2).sub(a);sums.push(sum+=b.cross(c).length())}
  return Array.from({length:count},()=>{
    const x=q()*sum;let lo=0,hi=sums.length-1;while(lo<hi){const m=lo+hi>>1;if(sums[m]<x)lo=m+1;else hi=m}
    let u=q(),v=q();if(u+v>1){u=1-u;v=1-v}
    const mix3=t=>a.fromBufferAttribute(t,lo*3).multiplyScalar(1-u-v).addScaledVector(b.fromBufferAttribute(t,lo*3+1),u).addScaledVector(c.fromBufferAttribute(t,lo*3+2),v).clone();
    return[mix3(p),mix3(n).normalize()];
  });
}
// Terra Nil: a dark core under a few hundred real leaves.
function leafy(g,color,seed){
  const n=340,q=random(seed),pos=[],nor=[],col=[],c=new Color(),t=new Vector3(),u=new Vector3(),w=new Vector3();
  g.computeBoundingBox();const lo=g.boundingBox.min.y,tall=g.boundingBox.max.y-lo;
  const deep=tint(color,'#0b2018',.5),light=tint(color,season.i===3?'#ffc9d8':'#f3ff9a',.38),snow=new Color('#f7fbff');
  for(const [p,m] of scatter(g,n,seed)){
    const h=(p.y-lo)/tall,size=.034+q()*.024;
    w.copy(m).add(t.set(q()-.5,q()-.2,q()-.5).multiplyScalar(1.1)).normalize();
    t.set(q()-.5,q()-.5,q()-.5).cross(w).normalize();u.crossVectors(w,t);
    p.addScaledVector(m,q()*.022);
    const at=(a,b)=>[p.x+t.x*a*size+u.x*b*size,p.y+t.y*a*size+u.y*b*size,p.z+t.z*a*size+u.z*b*size];
    const A=at(-1,0),B=at(0,-.55),D=at(1,0),E=at(0,.55);
    pos.push(...A,...B,...D,...A,...D,...E);
    c.copy(deep).lerp(new Color(color),clamp(h*1.5+q()*.3)).lerp(light,clamp(h-.45+q()*.7-.2));
    if(season.i===2)c.lerp(snow,clamp(m.y*1.5+q()*.5-.3)*.9);
    for(let k=0;k<6;k++){nor.push(m.x,m.y,m.z);col.push(c.r,c.g,c.b)}
  }
  const out=new BufferGeometry();
  for(const [k,v,z] of [['position',pos,3],['normal',nor,3],['color',col,3],['uv',Array(n*12).fill(.5),2]])out.setAttribute(k,new Float32BufferAttribute(v,z));
  return out;
}
// Yggdrasil: overlapping lumps, so the ink line runs between them too.
function lumpy(g,color,seed){
  const R=.088,kept=[];
  for(const [p] of scatter(g,420,seed))if(kept.length<26&&kept.every(k=>k.distanceTo(p)>R*1.18))kept.push(p);
  const q=random(seed);
  return mergeGeometries(kept.map(p=>{const b=new IcosahedronGeometry(R*(.95+q()*.35),1);
    // Smooth normals on a low ball.
    const a=b.attributes.position,n=b.attributes.normal;for(let i=0;i<a.count;i++){V0.fromBufferAttribute(a,i).normalize();n.setXYZ(i,V0.x,V0.y,V0.z)}
    b.scale(1,.86,1).translate(p.x*.93,p.y,p.z*.93);return paint(b,color,'crown')}));
}
const V0=new Vector3();
// Pull a crown in along its normals, so leaves or lumps cover it.
function shrink(g,by){const a=g.attributes.position,n=g.attributes.normal;for(let i=0;i<a.count;i++)a.setXYZ(i,a.getX(i)-n.getX(i)*by,a.getY(i)-n.getY(i)*by,a.getZ(i)-n.getZ(i)*by);return g}
// Returns [tree, outline]. The outline leaves out berries and flowers.
function treeGeometry(i){
  const [,colors,wood]=species[i],color=style.leaf(colors[season.i]),hex='#'+new Color(color).getHexString();
  const parts=makers[i](hex,look==='ygg'?css(tint(wood,'#4a3130',.35)):wood),of=k=>parts.filter(g=>g.userData.kind===k);
  let crowns=of('crown'),woodwork=of('wood'),bits=of('dot');
  if(look==='terra'){
    const all=mergeGeometries(crowns),leaves=leafy(all,hex,i*77+5);
    const core=all.attributes.color;for(let k=0;k<core.count;k++)core.setXYZ(k,core.getX(k)*.42,core.getY(k)*.46,core.getZ(k)*.42);
    crowns=[shrink(all,.03),leaves];bits.forEach(g=>g.scale(1.07,1.02,1.07));
  }
  if(look==='ygg'){
    const body=mergeGeometries(crowns);
    if(i!==7)crowns=[lumpy(body,hex,i*31+3),shrink(body,.04)];
    const up=i===7?.05:i===5?.1:.13;crowns.forEach(g=>g.translate(0,up,0));
    bits.forEach(g=>g.scale(1.2,1.05,1.2).translate(0,up,0));
    // Spread roots and two pairs of branches, balanced around the center line.
    woodwork.forEach(g=>g.scale(.82,1.5,.82));
    const bark=css(tint(wood,'#4a3130',.35)),limb=(turn,tilt,len,y,w)=>paint(new CylinderGeometry(w*.45,w,len,5).translate(0,len/2,0).rotateZ(tilt).rotateY(turn).translate(0,y,0),bark);
    for(let k=0;k<4;k++)woodwork.push(limb(k*TAU/4+.5,1.38,.13,.02,.022));
    for(let k=0;k<4;k++)woodwork.push(limb(k*TAU/4+1,.72,.2,.17+k%2*.05,.02));
  }
  return[mergeGeometries([...crowns,...woodwork,...bits]),look==='ygg'?mergeGeometries([...crowns,...woodwork]):null];
}
const css=c=>'#'+c.getHexString();
// Same shape with one shared normal per corner, so its ink outline stays closed.
function closed(g){
  const a=g.attributes.position,n=g.attributes.normal,sum={},key=i=>[a.getX(i),a.getY(i),a.getZ(i)].map(v=>v.toFixed(3)).join();
  for(let i=0;i<a.count;i++)(sum[key(i)]??=new Vector3()).add(V0.fromBufferAttribute(n,i));
  for(let i=0;i<a.count;i++){V0.copy(sum[key(i)]).normalize();n.setXYZ(i,V0.x,V0.y,V0.z)}
  return g;
}
const metal=(g,color)=>paint(g,color,'metal');

// ---------- ground, painted once per change ----------
const PX=300,EDGE=.6,SIZE=(N+EDGE*2)*PX;
const ground=[0,1,1,2,2,2, 0,0,1,1,2,2, 0,1,1,1,1,2, 1,1,2,1,0,1, 1,2,2,1,0,0, 2,2,1,1,0,0];
const at=(x,z)=>x<0||z<0||x>=N||z>=N?-1:z*N+x;
const sheet=Object.assign(document.createElement('canvas'),{width:SIZE,height:SIZE}),pen=sheet.getContext('2d');
const base=Object.assign(document.createElement('canvas'),{width:SIZE,height:SIZE}),under=base.getContext('2d');
// Corners and edge points are shared, so neighbors meet without gaps.
const wobble=(a,b,k)=>random(a*7919+b*104729+k*31)()*2-1;
const corner=(x,z)=>x<=0||z<=0||x>=N||z>=N?[x<=0?-EDGE:x>=N?N+EDGE:x+wobble(x,z,1)*.07,z<=0?-EDGE:z>=N?N+EDGE:z+wobble(x,z,2)*.07]:[x+wobble(x,z,1)*.085,z+wobble(x,z,2)*.085];
function outline(x,z){
  const side=(ax,az,bx,bz)=>{
    const a=corner(ax,az),b=corner(bx,bz),out=[a],flat=ax===bx,line=flat?ax:az,rim=line===0||line===N;
    for(const t of [.33,.67]){
      const forward=flat?bz>az:bx>ax,u=forward?t:1-t,w=rim?0:wobble(Math.min(ax,bx)*13+(flat?5:0),Math.min(az,bz),u<.5?3:4)*.06;
      out.push([a[0]+(b[0]-a[0])*t+(flat?w:0),a[1]+(b[1]-a[1])*t+(flat?0:w)]);
    }
    return out;
  };
  return [...side(x,z,x+1,z),...side(x+1,z,x+1,z+1),...side(x+1,z+1,x,z+1),...side(x,z+1,x,z)];
}
const trace=(c,pts)=>{c.beginPath();pts.forEach(([x,z],i)=>c[i?'lineTo':'moveTo']((x+EDGE)*PX,(z+EDGE)*PX));c.closePath()};
function paintSoil(){({dorf:fix.dirt?joined:fields,terra:steps,ygg:fix.dirt?joined:washes})[look]()}
// How much of each dirt level reaches a point: every cell is blurred a little, so equal neighbors melt together.
const side1=v=>1/(1+Math.exp(-v*11)),reach=v=>Array.from({length:N},(_,c)=>(c?side1(v-c):1)-(c<N-1?side1(v-c-1):0));
function share(x,z){
  const a=reach(x+.06*Math.sin(z*2.3+1.1)+.035*Math.sin(z*5.3+x*1.7)),b=reach(z+.06*Math.sin(x*2.1+.4)+.035*Math.sin(x*4.9-z*1.9)),f=[0,0,0];
  for(let i=0;i<36;i++)f[ground[i]]+=a[i%N]*b[Math.floor(i/N)];
  return f;
}
const levelOf=(x,z)=>{const f=share(x,z);return f.indexOf(Math.max(...f))};
// Masks for dry and rich dirt, each with a slightly wider one for its shore. Made again only when Alder has changed the dirt.
let masks;
function regions(){
  if(masks)return masks;
  const R=720,sheets=[0,1,2,3].map(()=>new ImageData(R,R));
  for(let j=0;j<R;j++)for(let i=0;i<R;i++){
    const f=share(i/R*(N+EDGE*2)-EDGE,j/R*(N+EDGE*2)-EDGE),k=(j*R+i)*4+3;
    [0,2].forEach((l,n)=>{const d=f[l]-Math.max(...f.filter((_,m)=>m!==l));sheets[n*2].data[k]=255*clamp(d*12+.5);sheets[n*2+1].data[k]=255*clamp((d+.26)*8+.5)});
  }
  return masks=sheets.map(s=>{const c=Object.assign(document.createElement('canvas'),{width:R,height:R});c.getContext('2d').putImageData(s,0,0);return c});
}
function joined(){
  const soil=soils(),layer=document.createElement('canvas');layer.width=layer.height=SIZE;const w=layer.getContext('2d'),[dry,dryShore,rich,richShore]=regions();
  under.globalAlpha=1;under.clearRect(0,0,SIZE,SIZE);
  const cut=(mask,alpha)=>{w.globalAlpha=1;w.globalCompositeOperation='destination-in';w.drawImage(mask,0,0,SIZE,SIZE);w.globalCompositeOperation='source-over';under.globalAlpha=alpha;under.drawImage(layer,0,0);under.globalAlpha=1};
  for(const [level,mask,shore] of [[1],[0,dry,dryShore],[2,rich,richShore]]){
    const c=soil[level],q=random(level*37+5);
    if(shore){w.fillStyle=css(tint(c,look==='ygg'?'#4a3130':'#fff3d6',look==='ygg'?.35:.4));w.fillRect(0,0,SIZE,SIZE);cut(shore,.5)}
    w.globalAlpha=1;w.fillStyle=c;w.fillRect(0,0,SIZE,SIZE);
    // A few patches wider than a cell, then strokes that all flow one way, across cell borders.
    for(let k=0;k<26;k++){w.globalAlpha=.1+q()*.12;w.fillStyle=css(tint(c,q()<.5?season.grass[level]:'#fff0cc',.4));w.beginPath();w.ellipse(q()*SIZE,q()*SIZE,(.5+q()*.9)*PX,(.25+q()*.4)*PX,.5+q()*.4,0,TAU);w.fill()}
    w.lineCap='round';
    for(let k=0;k<1500;k++){
      const x=q()*SIZE,y=q()*SIZE,a=.55+.45*Math.sin(x/SIZE*4+y/SIZE*3),l=(.08+q()*.24)*PX;
      w.globalAlpha=.05+q()*.1;w.lineWidth=2+q()*8;w.strokeStyle=css(tint(c,q()<.55?'#fff1cc':'#3a2a20',.5));w.beginPath();w.moveTo(x,y);w.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);w.stroke();
    }
    if(look==='ygg'){
      w.strokeStyle='#2b1d26';
      for(let k=0;k<[26,60,110][level];k++){const x=q()*SIZE,y=q()*SIZE,n=2+Math.floor(q()*3);w.globalAlpha=.22+q()*.2;for(let j=0;j<n;j++){w.lineWidth=1.6+q()*1.4;w.beginPath();w.moveTo(x+j*8,y+q()*5);w.lineTo(x+j*8+6,y-8-q()*9);w.stroke()}}
    }
    if(mask)cut(mask,1);else{under.globalAlpha=1;under.drawImage(layer,0,0)}
    w.clearRect(0,0,SIZE,SIZE);
  }
}
// Terra Nil: small square tiles; borders between dirt levels are stepped, never straight.
function steps(){
  const soil=soils(),calmer=fix.dirt?.45:1;
  const K=8,T=PX/K,q=random(21),M=EDGE*K,levelAt=(a,b)=>{
    if(fix.dirt)return levelOf((a+.5)/K,(b+.5)/K);
    const f=v=>Math.max(0,Math.min(N-1,Math.floor(v/K))),push=(v,w)=>Math.round((random(Math.floor(v/2)*37+Math.floor(w/K+.5)*911+7)()-.5)*2.6);
    return ground[at(f(a+push(b,a)),f(b+push(a,b)))];
  };
  under.globalAlpha=1;under.lineCap='butt';
  const map=(a,b)=>[(a+M)*T,(b+M)*T];
  for(let b=-5;b<N*K+5;b++)for(let a=-5;a<N*K+5;a++){
    const level=levelAt(a,b),[x,y]=map(a,b);
    under.fillStyle=css(tint(soil[level],q()<.5?'#1d120e':season.grass[level],q()*(level===2?.3:.16)*calmer));under.fillRect(x,y,T+1,T+1);
    // Shaded step where a greener tile meets a poorer one.
    if(levelAt(a,b-1)>level){under.fillStyle=`rgba(20,10,8,${.42*calmer})`;under.fillRect(x,y,T+1,9)}
    if(levelAt(a-1,b)>level){under.fillStyle=`rgba(20,10,8,${.3*calmer})`;under.fillRect(x,y,7,T+1)}
    for(let k=0;k<(level===2?26:level?13:9)*calmer;k++){
      const px=x+q()*T,py=y+q()*T;
      under.globalAlpha=(.25+q()*.4)*calmer;
      if(level===2||(level&&q()<.35)){under.strokeStyle=css(tint(season.grass[level],q()<.5?season.floor:'#e6f58a',.1+q()*.35));under.lineWidth=2;under.beginPath();under.moveTo(px,py);under.lineTo(px+q()*5-2.5,py-5-q()*8);under.stroke()}
      else{under.fillStyle=css(tint(soil[level],q()<.6?'#1c1210':'#c9a98a',.35));under.fillRect(px,py,2+q()*7,2+q()*4)}
    }
    under.globalAlpha=1;
  }
  // Dead ground is cracked.
  for(let i=0;i<36;i++)if(!ground[i]&&!fix.dirt)for(let k=0;k<7;k++){
    let px=(i%N+q()+EDGE)*PX,py=(Math.floor(i/N)+q()+EDGE)*PX,a=q()*TAU;under.strokeStyle='rgba(18,10,10,.6)';under.lineWidth=3;under.beginPath();under.moveTo(px,py);
    for(let j=0;j<4;j++){a+=(q()-.5)*1.8;px+=Math.cos(a)*24;py+=Math.sin(a)*24;under.lineTo(px,py)}under.stroke();
  }
}
// Yggdrasil: soft washes of color, then pen strokes.
function washes(){
  const q=random(8),soft=document.createElement('canvas');soft.width=soft.height=SIZE;const w=soft.getContext('2d');
  for(let z=0;z<N;z++)for(let x=0;x<N;x++){trace(w,outline(x,z));w.fillStyle=season.soil[ground[at(x,z)]];w.fill();w.lineWidth=3;w.strokeStyle=w.fillStyle;w.stroke()}
  under.globalAlpha=1;under.fillStyle=season.soil[1];under.fillRect(0,0,SIZE,SIZE);
  under.filter='blur(16px)';under.drawImage(soft,0,0);under.filter='none';
  for(let k=0;k<260;k++){
    const x=q()*SIZE,y=q()*SIZE,l=ground[at(Math.max(0,Math.min(5,Math.floor(x/PX-EDGE))),Math.max(0,Math.min(5,Math.floor(y/PX-EDGE))))];
    under.globalAlpha=.1+q()*.16;under.fillStyle=q()<.5?season.grass[l]:css(tint(season.soil[l],'#fff0c0',.4));
    under.beginPath();under.ellipse(x,y,20+q()*70,12+q()*34,q()*3,0,TAU);under.fill();
  }
  under.strokeStyle='#2b1d26';under.lineCap='round';
  for(let i=0;i<36;i++){
    const level=ground[i],X=(i%N+EDGE)*PX,Y=(Math.floor(i/N)+EDGE)*PX;
    // Groups of short slanted strokes; more of them on better dirt.
    for(let k=0;k<[3,5,8][level];k++){
      const x=X+q()*PX,y=Y+q()*PX,n=3+Math.floor(q()*4);under.globalAlpha=.5+q()*.3;
      for(let j=0;j<n;j++){under.lineWidth=1.6+q()*1.8;under.beginPath();under.moveTo(x+j*8,y+q()*5);under.lineTo(x+j*8+7,y-9-q()*11);under.stroke()}
    }
    if(!level)for(let k=0;k<4;k++){
      let px=X+q()*PX,py=Y+q()*PX,a=q()*TAU;under.globalAlpha=.7;under.beginPath();under.moveTo(px,py);under.lineWidth=2.6;
      for(let j=0;j<3;j++){a+=(q()-.5)*1.6;px+=Math.cos(a)*26;py+=Math.sin(a)*26;under.lineTo(px,py)}under.stroke();
    }
  }
  under.globalAlpha=1;
}
function fields(){
  under.clearRect(0,0,SIZE,SIZE);under.lineCap='round';
  for(let z=0;z<N;z++)for(let x=0;x<N;x++){
    const level=ground[at(x,z)],color=season.soil[level],q=random(x*97+z*571+11);
    under.save();trace(under,outline(x,z));under.fillStyle=color;under.fill();under.lineWidth=2;under.strokeStyle=color;under.stroke();under.clip();
    // Flat angular patches, then dry brush strokes in one direction per cell.
    for(let k=0;k<5;k++){
      const cx=x+q(),cz=z+q(),r=.2+q()*.3,sides=4+Math.floor(q()*2),turn=q()*TAU;
      trace(under,Array.from({length:sides},(_,i)=>[cx+Math.cos(i/sides*TAU+turn)*r*(.7+q()*.5),cz+Math.sin(i/sides*TAU+turn)*r*(.7+q()*.5)]));
      under.globalAlpha=.3+q()*.25;
      under.fillStyle=css(k<2+level?tint(color,season.grass[level],.75):tint(color,q()<.5?'#fff3d0':'#3a2720',.2));under.fill();
    }
    const dir=q()*Math.PI,dx=Math.cos(dir),dz=Math.sin(dir);
    for(let k=0;k<70;k++){
      const px=x+q()*1.2-.1,pz=z+q()*1.2-.1,l=.06+q()*.2;
      under.globalAlpha=.1+q()*.16;under.lineWidth=2+q()*7;under.strokeStyle=q()<.5?css(tint(color,'#fff1cc',.55)):css(tint(color,'#2f1f1c',.5));
      under.beginPath();under.moveTo((px+EDGE)*PX,(pz+EDGE)*PX);under.lineTo((px+dx*l+EDGE)*PX,(pz+dz*l+EDGE)*PX);under.stroke();
    }
    // Dry dirt is cracked.
    if(!level){
      under.globalAlpha=.5;under.strokeStyle=css(tint(color,'#5a3a28',.65));
      for(let k=0;k<5;k++){
        let px=x+.12+q()*.76,pz=z+.12+q()*.76,a=q()*TAU;under.lineWidth=3;under.beginPath();under.moveTo((px+EDGE)*PX,(pz+EDGE)*PX);
        for(let s=0;s<3;s++){a+=(q()-.5)*1.7;px+=Math.cos(a)*.08;pz+=Math.sin(a)*.08;under.lineTo((px+EDGE)*PX,(pz+EDGE)*PX)}
        under.stroke();
      }
    }
    under.restore();
    trace(under,outline(x,z));under.globalAlpha=.3;under.lineWidth=4;under.strokeStyle=css(tint(color,'#2b1c1a',.7));under.stroke();under.globalAlpha=1;
  }
}
const cells=Array(N*N).fill(null); // species index per cell
// Life of each tree, shown in Simple trees only: m = the parent that gave the color, age in years. A dead tree leaves {dead:true}.
// Ages and births are sample rules for judging the art, not game rules.
const life=Array(N*N).fill(null),GROW=[.5,.78,1,1],stageNames=['sprout','young','grown','old'];
const stageOf=l=>l.age<1?0:l.age<2?1:l.age<6?2:3;
// Living trees join by color, so a child stays in the grove of the parent that gave its color. Everything else joins by kind.
// True to rules: no rule joins equal trees, so nothing joins.
const same=(i,j)=>!strict()&&j>=0&&cells[j]!==null&&(style.life?life[i].m===life[j].m:cells[i]===cells[j]);
// In the rules a dead tree keeps its cell until something clears it.
const blocked=i=>strict()&&!!life[i]?.dead;
let dense=true;
const bed=Object.assign(document.createElement('canvas'),{width:SIZE,height:SIZE});
function paintFloor(){
  pen.clearRect(0,0,SIZE,SIZE);pen.drawImage(base,0,0);
  const floor={dorf:.33,terra:.46,ygg:.3}[look],fade=look==='ygg'?.55:1;
  const spot=(x,z,r,seed)=>{
    const q=random(seed);
    for(const [k,a] of [[1.18,.3],[1,.62]]){
      trace(pen,Array.from({length:11},(_,i)=>{const t=i/11*TAU,s=r*k*(.86+q()*.24);return[x+Math.cos(t)*s,z+Math.sin(t)*s]}));
      pen.globalAlpha=a*fade;pen.fillStyle=season.floor;pen.fill();
    }
    pen.globalAlpha=1;
  };
  if(fix.dirt){
    // Solid shapes first, then the whole sheet once: overlaps never darken, so a joined grove has one bed.
    const w=bed.getContext('2d'),dot=(x,z,r)=>{w.beginPath();w.arc((x+EDGE)*PX,(z+EDGE)*PX,r*PX,0,TAU);w.fill()};
    w.clearRect(0,0,SIZE,SIZE);w.fillStyle=css(tint(season.floor,soils()[1],.3));
    cells.forEach((s,i)=>{
      if(s===null)return;
      const x=i%N,z=Math.floor(i/N),mate=(a,b)=>same(i,at(x+a,z+b));
      dot(x+.5,z+.5,strict()?.27:dense?.41:.22);if(!dense)return;
      for(const [a,b] of [[1,0],[0,1]])if(mate(a,b))for(const u of [.33,.5,.67])dot(x+.5+a*u,z+.5+b*u,.37);
      if(mate(1,0)&&mate(0,1)&&mate(1,1))dot(x+1,z+1,.3);
    });
    pen.filter='blur(9px)';pen.globalAlpha=look==='ygg'?.42:.55;pen.drawImage(bed,0,0);pen.filter='none';pen.globalAlpha=1;
  }else cells.forEach((s,i)=>{
    if(s===null)return;
    const x=i%N,z=Math.floor(i/N);
    spot(x+.5,z+.5,dense?floor:.2,i+5);
    if(dense)for(const [dx,dz] of [[1,0],[0,1]]){const j=at(x+dx,z+dz);if(j>=0&&cells[j]===s)spot(x+.5+dx*.5,z+.5+dz*.5,.23,i*9+dx)}
  });
  groundMap.needsUpdate=true;
}

// ---------- scene ----------
const scene=new Scene(),land=new Group();scene.add(land);
const hemi=new HemisphereLight('#ffffff','#8d7f86',1.9),sun=new DirectionalLight('#ffffff',2.5);
sun.position.set(-5,8,-2.4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=3;sun.shadow.normalBias=.02;
Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:20});scene.add(hemi,sun);
const groundMap=new CanvasTexture(sheet);groundMap.colorSpace=SRGBColorSpace;groundMap.anisotropy=8;
const topPaint=new MeshLambertMaterial({map:groundMap}),HALF=N/2+EDGE;
const earth=Object.assign(document.createElement('canvas'),{width:2048,height:256}),clay=earth.getContext('2d');
const earthMap=new CanvasTexture(earth);earthMap.colorSpace=SRGBColorSpace;earthMap.anisotropy=8;
const steps3=new DataTexture(new Uint8Array([120,205,255]),3,1,RedFormat);steps3.minFilter=steps3.magFilter=NearestFilter;steps3.needsUpdate=true;
const inkMaterial=new ShaderMaterial({side:BackSide,uniforms:{w:{value:.011},c:{value:new Color('#22161f').convertLinearToSRGB()}},
  vertexShader:'uniform float w;void main(){mat4 m=modelMatrix;\n#ifdef USE_INSTANCING\nm=m*instanceMatrix;\n#endif\nvec4 p=m*vec4(position,1.);p.xyz+=normalize(mat3(m)*normal)*w;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}'});
const heavyInk=inkMaterial.clone();heavyInk.uniforms.w.value=.026;
// The edge of the land, as points around the board.
function rim(){
  const q=random(17),h=N/2;
  if(look==='dorf'){const e=h+.18;return[[-e,-e],[e,-e],[e,e],[-e,e]]}
  if(look==='terra'){
    const out=[];
    for(let k=0;k<4;k++){
      const c=[1,0,-1,0][k],s=[0,1,0,-1][k],put=(a,b)=>out.push([a*c-b*s,a*s+b*c]);
      for(let j=0;j<12;j++){const o=h+[.125,.25,.375,.5][Math.floor(q()*4)];put(-h+j*.5,-o);put(-h+j*.5+.5,-o)}
      put(h,-h);
    }
    return out;
  }
  return Array.from({length:44},(_,i)=>{
    const t=i/44*TAU,d=1/Math.max(Math.abs(Math.cos(t)),Math.abs(Math.sin(t))),r=d*(h+.1)+.12+q()*.17+.16*Math.sin(t*3+1);
    return[Math.cos(t)*r,Math.sin(t)*r].map(v=>Math.max(-HALF+.02,Math.min(HALF-.02,v)));
  });
}
function wall(points,rings){
  const pos=[],uv=[],idx=[],n=points.length;let run=[0];
  for(let i=0;i<n;i++){const a=points[i],b=points[(i+1)%n];run.push(run[i]+Math.hypot(b[0]-a[0],b[1]-a[1]))}
  const q=random(5),bulge=points.map(()=>q());
  rings.forEach(([f,y],k)=>{for(let i=0;i<=n;i++){const [x,z]=points[i%n],g=k&&look==='ygg'?f*(.9+bulge[i%n]*.2):f;pos.push(x*g,k&&look==='ygg'?y*(.88+bulge[(i*3)%n]*.24):y,z*g);uv.push(run[i]/run[n],1+y/style.depth)}});
  for(let k=0;k<rings.length-1;k++)for(let i=0;i<n;i++){const a=k*(n+1)+i,b=a+n+1;idx.push(a,a+1,b,a+1,b+1,b)}
  const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(pos,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  return g;
}
let body=new Group();land.add(body);
const add=(g,m,y=0)=>{const o=new Mesh(g,m);o.position.y=y;body.add(o);return o};
function buildLand(){
  body.traverse(o=>{o.geometry?.dispose();if(o.userData.own)o.material.dispose()});land.remove(body);body=new Group();land.add(body);
  const points=rim(),shape=new Shape(points.map(([x,z])=>new Vector2(x,-z)));
  const top=new ShapeGeometry(shape).rotateX(-Math.PI/2),p=top.attributes.position,uv=top.attributes.uv;
  for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+HALF)/(HALF*2),1-(p.getZ(i)+HALF)/(HALF*2));
  add(top,topPaint).receiveShadow=true;
  const q=random(31);
  if(look==='ygg'){
    const rock=new MeshToonMaterial({map:earthMap,gradientMap:steps3,side:DoubleSide}),rings=[[1,0],[1.015,-.16],[.95,-.7],[.76,-1.35],[.47,-1.95],[.12,-2.45]];
    const g=wall(points,rings),flat=g.toNonIndexed();flat.computeVertexNormals();
    add(flat,rock).userData.own=true;add(g,heavyInk);
    // Boulders sit on the rim, outside every cell.
    const stones=[];
    for(const [X,Z,R] of [[-3.26,-3.2,.34],[-2.7,-3.36,.2],[3.28,-3.2,.3],[3.4,-2.7,.18],[-3.38,.4,.2],[3.38,.95,.2],[.3,-3.38,.2],[-3.28,3.26,.22],[3.3,3.28,.2]])
      for(const [dx,dz,k] of [[0,0,1],[.75,.35,.62],[-.55,.6,.5]]){
        const x=X+dx*R*Math.sign(-X||1),z=Z+dz*R*Math.sign(Z||1)*.4,r=R*k,b=new IcosahedronGeometry(r,1),a=b.attributes.position,seen={};
        for(let i=0;i<a.count;i++){
          V0.fromBufferAttribute(a,i);const key=V0.toArray().map(v=>v.toFixed(3)).join(),m=seen[key]??=.82+q()*.3;
          // Flat-sided and flat-topped, not egg-like.
          a.setXYZ(i,V0.x*m,Math.min(r*.62,V0.y*m*1.15),V0.z*m);
        }
        b.rotateY(q()*6).translate(x,r*.4,z);b.computeVertexNormals();
        const c=paint(b,css(tint(season.side,'#d8a06a',.1+q()*.3))),col=c.attributes.color,moss=new Color(season.i===2?'#f4f6f2':season.grass[1]);
        for(let i=0;i<col.count;i++)if(c.attributes.normal.getY(i)>.8)col.setXYZ(i,moss.r,moss.g,moss.b);
        stones.push(c);
      }
    const pile=mergeGeometries(stones),m=add(pile,toonLeaf);m.castShadow=m.receiveShadow=true;{
      // Outline from smooth directions so corners stay closed.
      add(closed(pile.clone()),heavyInk);
    }
    // Flat clouds drift below and behind.
    const puffs=[];
    for(const [x,y,z,k] of [[-5.4,-1.5,.4,.9],[5.2,-1.5,-1.6,1],[-2.6,-1.1,-6.2,1.2],[4.4,-.6,-7,.8]])
      for(const [a,b,e] of [[0,0,.75],[.8,-.06,.5],[-.8,-.08,.46],[.36,.2,.5]])puffs.push(paint(new IcosahedronGeometry(e*k,3).scale(1.25,.42,.8).translate(x+a*k,y+b*k,z),season.cloud));
    const sky=mergeGeometries(puffs);add(sky,new MeshBasicMaterial({vertexColors:true})).userData.own=true;add(sky,heavyInk);
  }else{
    const paintSide=new MeshLambertMaterial({map:earthMap,side:DoubleSide}),flat=wall(points,[[1,0],[1,-style.depth]]).toNonIndexed();flat.computeVertexNormals();
    add(flat,paintSide).userData.own=true;
  }
  if(look==='terra'){
    // Water around the land, with foam along the shore.
    const W=7.7,c=Object.assign(document.createElement('canvas'),{width:1024,height:1024}),g=c.getContext('2d'),k=1024/W;
    g.fillStyle=season.water;g.fillRect(0,0,1024,1024);
    for(let i=0;i<900;i++){g.globalAlpha=.1+q()*.22;g.fillStyle=css(tint(season.water,q()<.55?'#0d2a4d':'#a9e6ee',.55));g.beginPath();g.ellipse(q()*1024,q()*1024,8+q()*26,2+q()*4,0,0,TAU);g.fill()}
    g.beginPath();points.forEach(([x,z],i)=>g[i?'lineTo':'moveTo']((x+W/2)*k,(z+W/2)*k));g.closePath();g.lineJoin='round';
    for(const [w,a] of [[74,.16],[44,.26],[18,.8]]){g.globalAlpha=a;g.lineWidth=w;g.strokeStyle='#d9f6f4';g.stroke()}
    const map=new CanvasTexture(c);map.colorSpace=SRGBColorSpace;map.anisotropy=8;
    const sea=add(new PlaneGeometry(W,W).rotateX(-Math.PI/2),new MeshLambertMaterial({map}),-.24);sea.receiveShadow=true;sea.userData.own=true;
    const e=W/2;const side=wall([[-e,-e],[e,-e],[e,e],[-e,e]],[[1,-.24],[1,-.62]]).toNonIndexed();side.computeVertexNormals();
    add(side,new MeshLambertMaterial({color:css(tint(season.water,'#0a1a35',.45)),side:DoubleSide})).userData.own=true;
  }
}
function paintEarth(){
  const q=random(3),W=2048,H=256;clay.globalAlpha=1;clay.fillStyle=season.side;clay.fillRect(0,0,W,H);
  if(look==='terra'){
    // Corrugated cliffs.
    for(let x=0;x<W;x+=7){clay.globalAlpha=.3+q()*.4;clay.fillStyle=css(tint(season.side,x/7%2?'#120a0a':'#9a6a4a',.45));clay.fillRect(x,q()*30,4,H)}
    clay.globalAlpha=1;clay.fillStyle=css(tint(season.grass[1],season.floor,.35));for(let x=0;x<W;x+=6)clay.fillRect(x,0,6,16+q()*34);
  }else if(look==='ygg'){
    for(let k=0;k<200;k++){clay.globalAlpha=.12+q()*.2;clay.fillStyle=css(tint(season.side,q()<.5?'#ffcf90':'#3a1f35',.5));clay.beginPath();clay.ellipse(q()*W,q()*H,10+q()*40,20+q()*60,0,0,TAU);clay.fill()}
    clay.strokeStyle='#22161f';clay.lineCap='round';
    for(let k=0;k<120;k++){let x=q()*W,y=q()*H*.8;clay.globalAlpha=.75;clay.lineWidth=2+q()*2.5;clay.beginPath();clay.moveTo(x,y);for(let j=0;j<3;j++)clay.lineTo(x+=(q()-.5)*14,y+=10+q()*22);clay.stroke()}
    clay.globalAlpha=1;clay.fillStyle=season.grass[1];clay.beginPath();clay.moveTo(0,0);for(let x=0;x<=W;x+=16)clay.lineTo(x,4+q()*8);clay.lineTo(W,0);clay.fill();
  }else{
    for(let k=0;k<420;k++){clay.globalAlpha=.2+q()*.25;clay.fillStyle=css(tint(season.side,q()<.45?season.soil[0]:'#231614',.6));clay.fillRect(q()*W-40,q()*H,24+q()*70,5+q()*15)}
    clay.globalAlpha=1;clay.fillStyle=css(tint(season.side,season.grass[1],.6));for(let x=0;x<W;x+=8)clay.fillRect(x,0,8,14+q()*24);
  }
  earthMap.needsUpdate=true;
}
const glow=document.createElement('canvas');glow.width=glow.height=256;
{const g=glow.getContext('2d');g.filter='blur(16px)';g.fillStyle='#000';g.fillRect(44,44,168,168)}
const drop=new Mesh(new PlaneGeometry(9.6,9.6).rotateX(-Math.PI/2),new MeshBasicMaterial({map:new CanvasTexture(glow),color:'#5b2f45',transparent:true,opacity:.24,depthWrite:false}));
drop.position.set(.25,-.62,.35);land.add(drop);

// Brush texture for crowns: streaks from root to tip.
const brush=document.createElement('canvas');brush.width=128;brush.height=128;
{const g=brush.getContext('2d'),q=random(12);g.fillStyle='#f2f2f2';g.fillRect(0,0,128,128);g.lineCap='round';
 for(let k=0;k<150;k++){const x=q()*128,y=q()*128;g.strokeStyle=q()<.5?'rgba(255,255,255,.7)':'rgba(140,140,150,.34)';g.lineWidth=1.5+q()*4;g.beginPath();g.moveTo(x,y);g.lineTo(x+q()*8-4,y+10+q()*26);g.stroke()}}
const brushMap=new CanvasTexture(brush);brushMap.colorSpace=SRGBColorSpace;
const leaf=new MeshLambertMaterial({vertexColors:true,map:brushMap}),MAX=36*26;
const leafSmooth=leaf,leafCards=new MeshLambertMaterial({vertexColors:true}),toonLeaf=new MeshToonMaterial({vertexColors:true,gradientMap:steps3});
const leafOf={dorf:leafSmooth,terra:leafCards,ygg:toonLeaf};
const woods=species.map((_,i)=>{const m=new InstancedMesh(new BufferGeometry(),leaf,MAX);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.count=0;land.add(m);return m});
const inks=woods.map(w=>{const m=new InstancedMesh(new BufferGeometry(),inkMaterial,1);m.instanceMatrix=w.instanceMatrix;m.frustumCulled=false;m.count=0;m.visible=false;land.add(m);return m});
// Machines only: the moving part of each kind, its ink, and the decks under them.
// One mesh per moving part in use: a child has its own mix of shape and color, and old trees are faded and thin.
const parts=new Map(),inked=list=>mergeGeometries(list.map(g=>closed(g.clone())));
function pairOf(list,most){
  const mesh=new InstancedMesh(mergeGeometries(list),toonLeaf,most),ink=new InstancedMesh(inked(list),inkMaterial,1);
  ink.instanceMatrix=mesh.instanceMatrix;mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=ink.frustumCulled=false;mesh.count=ink.count=0;
  land.add(mesh,ink);return {mesh,ink,n:0};
}
const drop1=e=>{land.remove(e.mesh,e.ink);e.mesh.geometry.dispose();e.ink.geometry.dispose();e.mesh.dispose()};
function partOf(s,m=s,old=false){
  const key=s+','+m+','+old;
  if(!parts.has(key))parts.set(key,pairOf((m===s&&!old?kit[s]:style.mech.build(s,m,old)).move,36));
  return parts.get(key);
}
let stumps=null;
const deck=new Mesh(new BufferGeometry(),toonLeaf),deckInk=new Mesh(deck.geometry,inkMaterial);deckInk.position.y=-.005;deck.castShadow=deck.receiveShadow=true;land.add(deck,deckInk);
let kit=[],whole=[];
function buildMachines(){
  whole.forEach(g=>g.dispose());whole=[];kit=[];
  deck.visible=deckInk.visible=!!style.mech;
  parts.forEach(drop1);parts.clear();if(stumps)drop1(stumps);stumps=style.life?pairOf(stump(metal),36):null;
  if(style.mech)species.forEach((_,i)=>{
    const k=kit[i]=style.mech.build(i);
    for(const o of [woods[i],inks[i]])o.geometry.dispose();
    woods[i].geometry=mergeGeometries(k.still);inks[i].geometry=inked(k.still);inks[i].visible=true;
    whole[i]=wholeOf(k);
  });
}
const wholeOf=k=>mergeGeometries([...k.still,...k.move.map(g=>g.clone().translate(...k.pivot))]);
const picture=i=>whole[i]||woods[i].geometry;
const titleOf=i=>style.mech?style.mech.name(i):species[i][0];
const nameAt=i=>titleOf(cells[i])+(style.life&&life[i].m!==cells[i]?' × '+titleOf(life[i].m):'');
// Equal neighbors share one deck and a pipe, so they read as one bigger machine.
function buildDeck(){
  const list=[],R=.37,r=.13,plate=new Shape();
  plate.moveTo(-R+r,-R);plate.lineTo(R-r,-R);plate.absarc(R-r,-R+r,r,-TAU/4,0);plate.lineTo(R,R-r);plate.absarc(R-r,R-r,r,0,TAU/4);
  plate.lineTo(-R+r,R);plate.absarc(-R+r,R-r,r,TAU/4,TAU/2);plate.lineTo(-R,-R+r);plate.absarc(-R+r,-R+r,r,TAU/2,TAU*.75);
  cells.forEach((s,i)=>{
    if(s===null)return;
    const [x,z]=spot(i),cx=i%N,cz=Math.floor(i/N),mate=(a,b)=>same(i,at(cx+a,cz+b)),hue=style.life?life[i].m:s;
    const color=css(tint(style.mech.color(hue),style.mech.deep,style.mech.mix)),floor=foot(),slab=(w,d,px,pz)=>list.push(paint(new BoxGeometry(w,DECK,d).translate(px,DECK/2,pz),color,'deck'));
    if(floor)list.push(paint(new ExtrudeGeometry(plate,{depth:DECK,bevelEnabled:false,curveSegments:5}).rotateX(-Math.PI/2).translate(x,0,z),color,'deck'));
    for(const [a,b] of [[1,0],[0,1]])if(mate(a,b)){
      slab(a||R*2,b||R*2,x+a*.5,z+b*.5);
      list.push(paint(new CylinderGeometry(.05,.05,1,10).rotateZ(a*Math.PI/2).rotateX(b*Math.PI/2).translate(x+a*.5,DECK+.045,z+b*.5),style.mech.pipe,'deck'));
    }
    if(mate(1,0)&&mate(0,1)&&mate(1,1))slab(.4,.4,x+.5,z+.5);
    // An old tree loses leaves onto the floor around it.
    if(style.life&&stageOf(life[i])===3)for(let k=0,q=random(i+3);k<8;k++){
      const a=(k+q()*.6)/8*TAU,d=.25+q()*.08;list.push(paint(new CylinderGeometry(.036,.036,.014,7).translate(x+Math.cos(a)*d,floor+.007,z+Math.sin(a)*d),turnLeaf(hue),'deck'));
    }
  });
  deck.geometry.dispose();deck.geometry=deckInk.geometry=list.length?mergeGeometries(list):new BufferGeometry();
}
// Grass blades say how good the dirt is: none, some, many with flowers.
const blade=()=>mergeGeometries([[-.022,.32],[.004,-.1],[.026,-.42]].map(([x,r],i)=>new ConeGeometry(.0095,.07+i%2*.025,3).translate(0,.035,0).rotateZ(r).translate(x,0,0)));
const grass=[1,2].map(()=>{const m=new InstancedMesh(blade(),new MeshLambertMaterial(),36*62);m.receiveShadow=true;m.frustumCulled=false;land.add(m);return m});
const petals=new InstancedMesh(new IcosahedronGeometry(.017,0),new MeshLambertMaterial(),36*8);petals.frustumCulled=false;land.add(petals);

// White frame = you can plant here.
const frame=new BufferGeometry();{
  const v=[],a=.43,b=.4;const quad=(p,q,r,s)=>v.push(...p,...r,...q,...p,...s,...r);
  const P=(x,z)=>[x,0,z];
  quad(P(-a,-a),P(a,-a),P(b,-b),P(-b,-b));quad(P(a,-a),P(a,a),P(b,b),P(b,-b));quad(P(a,a),P(-a,a),P(-b,b),P(b,b));quad(P(-a,a),P(-a,-a),P(-b,-b),P(-b,b));
  frame.setAttribute('position',new Float32BufferAttribute(v,3));
}
const white=o=>new MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:o,depthWrite:false,side:2});
const free=new InstancedMesh(frame,white(.36),36);free.frustumCulled=false;land.add(free);
const freeDot=new InstancedMesh(new CircleGeometry(.05,20).rotateX(-Math.PI/2),white(.7),36);freeDot.frustumCulled=false;land.add(freeDot);
const cursor=new Mesh(new PlaneGeometry(.92,.92).rotateX(-Math.PI/2),white(.6));cursor.position.y=.012;cursor.visible=false;land.add(cursor);
const ghost=new Mesh(new BufferGeometry(),new MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.62}));ghost.visible=false;land.add(ghost);

// True to rules: white = the picked tree, gold = cells it changes, thin frame = cells it reaches without effect, roots = what Aspen joins.
const gold=new InstancedMesh(new PlaneGeometry(.94,.94).rotateX(-Math.PI/2),new MeshBasicMaterial({color:'#ffd23f',transparent:true,opacity:.85,depthWrite:false}),36);
const thin=new InstancedMesh(frame,white(.85),36);for(const m of [gold,thin]){m.frustumCulled=false;m.count=0;land.add(m)}
const roots=new Mesh(new BufferGeometry(),toonLeaf),rootInk=new Mesh(roots.geometry,inkMaterial);roots.castShadow=roots.receiveShadow=true;land.add(roots,rootInk);
const here=new Mesh(cursor.geometry,white(.75));here.position.y=.012;land.add(here);
let picked=-1,pointed=-1;
const board=()=>cells.map((s,i)=>s===null?life[i]?.dead?life[i]:null:{s,m:life[i].m,age:life[i].age,wait:life[i].wait});
function mark(){
  const on=strict(),b=on?board():[],from=[pointed,picked].find(i=>on&&i>=0&&cells[i]===2);
  const {covered=[],hit=[]}=on&&picked>=0&&cells[picked]!==null?reachOf(b,picked):{},put=(mesh,list,y)=>{
    list.forEach((i,k)=>{const [x,z]=spot(i);mesh.setMatrixAt(k,new Matrix4().makeTranslation(x,y,z))});mesh.count=list.length;mesh.instanceMatrix.needsUpdate=true;
  };
  put(gold,hit,.01);put(thin,picked>=0&&cells[picked]!==2?covered:[],.014);
  here.visible=on&&picked>=0;if(here.visible){const [x,z]=spot(picked);here.position.x=x;here.position.z=z}
  const lines=from===undefined?null:reachOf(b,from);
  roots.geometry.dispose();
  roots.geometry=rootInk.geometry=lines?.edges.length?mergeGeometries(lines.edges.map(([a,c])=>{
    const [x,z]=spot(a),[u,w]=spot(c),q=random(a*37+c),side=(q()-.5)*.36,thick=Math.max(.022,.062-.009*lines.depth.get(c));
    const path=new CatmullRomCurve3([new Vector3(x,.02,z),new Vector3(x+(u-x)*.35-(w-z)*side,.035,z+(w-z)*.35+(u-x)*side),new Vector3(x+(u-x)*.7+(w-z)*side*.6,.03,z+(w-z)*.7-(u-x)*side*.6),new Vector3(u,.02,w)]);
    return paint(new TubeGeometry(path,14,thick,7),'#c98a4b','deck');
  })):new BufferGeometry();
  roots.visible=rootInk.visible=!!lines?.edges.length;
  stage.dataset.hit=hit.join();stage.dataset.roots=lines?lines.edges.length:0;
}

// ---------- groves ----------
const spot=i=>[i%N-N/2+.5,Math.floor(i/N)-N/2+.5];
const born=Array(36).fill(-1e9),hop=Array(36).fill(-1e9),ran=Array(36).fill(-1e9),was=Array(36).fill(1);let aged=-1e9;
let plants=[];
function layout(){
  plants=[];
  cells.forEach((s,i)=>{
    if(s===null)return;
    const [x,z]=spot(i),q=random(i*131+s*17+1),cx=i%N,cz=Math.floor(i/N);
    const add=(px,pz,size,delay)=>plants.push({s,i,x:px,z:pz,size,delay,turn:style.mech?0:q()*TAU,shade:style.mech?1:.86+q()*.24});
    const mates=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>same(i,at(cx+a,cz+b))).length,grow=fix.size?[.8,1,1.16,1.26,1.32][mates]:1;
    if(style.mech)return add(x,z,(fix.size?[1.04,1.12,1.16,1.19,1.22][mates]:1.12)*(style.life?GROW[stageOf(life[i])]:1),0);
    add(x,z,(dense?1:1.22)*grow,0);
    if(!dense)return;
    const n=fix.size&&!mates?Math.max(3,Math.ceil(style.young*.6)):style.young,turn=q()*TAU,[r0,r1]=style.reach,[s0,s1]=style.size;
    for(let k=0;k<n;k++){const a=turn+k/n*TAU+(q()-.5)*.35,r=r0+(look==='terra'&&k%2?r1:q()*r1);add(x+Math.cos(a)*r,z+Math.sin(a)*r,s0+q()*s1,90+k*(245/n))}
    // Four equal cells in a square: fill the hole in the middle.
    if(fix.size&&[[1,0],[0,1],[1,1]].every(([a,b])=>{const j=at(cx+a,cz+b);return j>=0&&cells[j]===s}))for(const [a,b] of look==='terra'?[[0,0],[.16,.1],[-.14,.13],[.05,-.17]]:[[0,0]])add(x+.5+a,z+.5+b,s0+s1*1.6,300);
    // Same tree next door: young trees fill the border, so the groves join.
    for(const [dx,dz] of [[1,0],[0,1]]){
      const j=at(cx+dx,cz+dz);
      if(j>=0&&cells[j]===s)for(const u of look==='terra'?[-.36,-.18,0,.18,.36]:look==='ygg'?[0]:[-.2,0,.2])add(x+dx*.5+dz*u+(q()-.5)*.07,z+dz*.5+dx*u+(q()-.5)*.07,s0+.02+q()*s1,300);
    }
  });
  if(style.mech)buildDeck();
  if(stumps){
    let k=0;life.forEach((l,i)=>{if(l?.dead){const [x,z]=spot(i);stumps.mesh.setColorAt(k,C.set(strict()&&l.blight?'#9a4fd6':'#ffffff'));stumps.mesh.setMatrixAt(k++,new Matrix4().makeTranslation(x,0,z))}});
    stumps.mesh.count=stumps.ink.count=k;stumps.mesh.instanceMatrix.needsUpdate=true;if(k)stumps.mesh.instanceColor.needsUpdate=true;
  }
  let n=0;const m=new Matrix4();
  cells.forEach((s,i)=>{if(s===null&&!blocked(i)){const [x,z]=spot(i);m.makeTranslation(x,.008,z);free.setMatrixAt(n,m);freeDot.setMatrixAt(n++,m)}});
  for(const o of [free,freeDot]){o.count=n;o.instanceMatrix.needsUpdate=true}
  free.visible=!fix.grid;freeDot.visible=fix.grid;
  $('left').textContent=n;
}
const L=new Matrix4(),M=new Matrix4(),Q=new Quaternion(),UP=new Vector3(0,1,0),V=new Vector3(),S=new Vector3(),C=new Color();
const FRONT=new Vector3(0,0,1),RUN=1500;
const spring=t=>t<=0?0:t>=1?1:1-Math.exp(-6*t)*Math.cos(t*11)*(1-t);
const calm=matchMedia('(prefers-reduced-motion: reduce)');
function place(now){
  const count=species.map(()=>0);let moving=false;for(const e of parts.values())e.n=0;
  for(const p of plants){
    let t=(now-born[p.i]-p.delay)/620,k=calm.matches?1:spring(t);if(t<1)moving=true;
    if(style.life&&now-aged<700&&!calm.matches){const to=GROW[stageOf(life[p.i])];moving=true;k*=(was[p.i]+(to-was[p.i])*spring((now-aged)/700))/to}
    const h=(now-hop[p.i]-p.delay*.5)/520;let y=1;
    if(h<1&&!calm.matches){moving=true;if(h>0)y=1-.2*Math.sin(h*9)*(1-h)**2}
    const n=count[p.s]++,mesh=woods[p.s];
    M.compose(V.set(p.x,foot(),p.z),Q.setFromAxisAngle(UP,p.turn),S.set(p.size*k*(2-y),p.size*k*y,p.size*k*(2-y)));
    mesh.setMatrixAt(n,M);mesh.setColorAt(n,C.setScalar(p.shade));
    if(style.mech){
      const u=(now-ran[p.i])/RUN,{pivot,how}=kit[p.s];if(u<1)moving=true;
      const l=style.life&&life[p.i],old=!!l&&stageOf(l)===3,e=partOf(p.s,l?l.m:p.s,old);
      const [axis,angle,up,big]=motion(how,calm.matches?0:clamp(u));
      L.compose(V.set(pivot[0],pivot[1]+up,pivot[2]),Q.setFromAxisAngle(axis==='y'?UP:FRONT,angle),S.setScalar(big));
      e.mesh.setMatrixAt(e.n,M.multiply(L));e.mesh.setColorAt(e.n++,C.setScalar(u>0&&u<1?1+.5*(1-u):1));
    }
  }
  woods.forEach((m,i)=>{m.count=inks[i].count=count[i];m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true});
  for(const {mesh,ink,n} of parts.values()){mesh.count=ink.count=n;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true}
  return moving;
}
function meadow(){
  const n=[0,0],soil=soils();let f=0;
  for(let i=0;i<36;i++){
    const level=ground[i],q=random(i*733+9),[x,z]=spot(i);
    if(!level||foot()&&cells[i]!==null)continue; // decks cover the grass
    for(let k=0;k<style.grass[level-1];k++){
      const px=x+(q()-.5)*.92,pz=z+(q()-.5)*.92,s=.75+q()*.6;
      if(fix.dirt&&levelOf(px+N/2,pz+N/2)!==level)continue;
      M.compose(V.set(px,0,pz),Q.setFromAxisAngle(UP,q()*TAU),S.setScalar(s));
      const mesh=grass[level-1],j=n[level-1]++;mesh.setMatrixAt(j,M);mesh.setColorAt(j,C.set(season.grass[level]).lerp(new Color('#fff3b0'),q()*.35).lerp(new Color(soil[level]),fix.dirt?.35:0));
      if(level===2&&k<(look==='terra'?8:4)){M.makeTranslation(px+.02,.075*s,pz);petals.setMatrixAt(f++,M)}
    }
  }
  grass.forEach((m,i)=>{m.count=n[i];m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true});
  petals.count=f;petals.instanceMatrix.needsUpdate=true;petals.material.color.set(season.flower);
}

// ---------- camera and drawing ----------
const stage=$('stage'),header=document.querySelector('header'),footer=document.querySelector('footer'),camera=new PerspectiveCamera(24,1,.5,400);
let home=[...style.view,1],[yaw,pitch,zoom]=home,renderer,queued=false,dirty=true;
function aim(){
  const w=stage.clientWidth,full=stage.clientHeight,above=header.offsetHeight,below=footer.offsetHeight,h=full-above-below;camera.aspect=w/h;
  const half=Math.tan(camera.fov*Math.PI/360),wide=(look==='ygg'&&pitch>1.5?7.9:style.mech&&camera.aspect<1.25?7.1:style.span)*(Math.abs(Math.cos(yaw))+Math.abs(Math.sin(yaw)))/2;
  const need=Math.max(wide/(half*camera.aspect)+wide*.3*Math.cos(pitch),(wide*Math.sin(pitch)+(style.depth*.5+.3)*Math.cos(pitch))/half+wide*.1*Math.cos(pitch))*1.02/zoom;
  camera.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(need);
  camera.near=Math.max(.5,need-14);camera.far=need+30;camera.up.set(0,1,0);if(pitch>1.5)camera.up.set(-Math.sin(yaw),0,-Math.cos(yaw));
  camera.lookAt(0,style.look*Math.cos(pitch)*1.4,0);
  // The land sits in the free area; the canvas itself fills the window.
  camera.setViewOffset(w,h,0,-above,w,full);camera.updateProjectionMatrix();camera.updateMatrixWorld();
}
function draw(now){
  queued=false;
  for(const list of [born,hop])for(let i=0;i<36;i++)if(list[i]===true)list[i]=now;
  const moving=dirty||live?place(now):false;live=moving;dirty=false;
  aim();
  const w=stage.clientWidth,h=stage.clientHeight,r=Math.min(2,devicePixelRatio);
  if(stage.width!==Math.floor(w*r)||stage.height!==Math.floor(h*r)){renderer.setPixelRatio(r);renderer.setSize(w,h,false)}
  renderer.shadowMap.needsUpdate=true;
  renderer.render(scene,camera);
  if(show)drawShow(now);
  if(moving||show)request();
}
let live=true;
function request(){if(renderer&&!queued){queued=true;requestAnimationFrame(draw)}}

// ---------- page ----------
const levels=['dry','good','rich'],say=t=>{$('say').textContent=t};
let chosen=0;const past=[];
const dirt=i=>levels[ground[i]]+' dirt'+(strict()?', ×'+(1+fed[i]/4):'');
$('trees').innerHTML=species.map(([n],i)=>'<button data-tree="'+i+'" aria-pressed="false"><img alt="" width="72" height="72"><span>'+n+'</span></button>').join('');
const buttons=[...$('trees').children];
function choose(i){
  chosen=i;buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
  ghost.geometry=picture(i);lifeStrip();request();
}
buttons.forEach((b,i)=>{b.onclick=()=>choose(i)});
function refresh(){picked=-1;mark();layout();if(style.mech)meadow();paintFloor();dirty=true;$('undo').disabled=!past.length;request()}
function touch(i){
  finish();
  if(blocked(i))return say(life[i].blight?'A blighted stump blocks this cell. Next year it kills touching trees that share a tag, then it is gone.':'A dead tree blocks this cell until next year. Rowan clears it sooner, for points.');
  if(cells[i]===null){
    remember(titleOf(chosen)+' removed.');
    const run=strict()?plant(board(),fed,i,chosen,past.length):null;
    cells[i]=chosen;life[i]={m:chosen,age:0};was[i]=GROW[0];born[i]=true;
    if(run)return planted(i,run);
    const x=i%N,z=Math.floor(i/N),friends=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>at(x+a,z+b)).filter(j=>same(i,j));
    friends.forEach(j=>{hop[j]=true});
    say(titleOf(chosen)+' '+(style.mech?.built||'planted')+' on '+levels[ground[i]]+' dirt'+(friends.length?'. It joins the '+(style.mech?.one||'grove')+' next door.':'.'));
    refresh();hover(-1);
  }else if(strict())reveal(i);
  else if(style.mech)start1(i);
  else{hop[i]=true;dirty=true;say(species[cells[i]][0]+' on '+levels[ground[i]]+' dirt.');request()}
}
// True to rules: a tap shows what this one tree changes, and only those trees answer.
function reveal(i){
  const {hit,depth}=reachOf(board(),i),now=performance.now(),rooted=cells[i]===2;
  picked=i;ran[i]=hop[i]=now;hit.forEach(j=>{if(cells[j]!==null)ran[j]=hop[j]=now+(rooted?depth.get(j)*160:220)});
  mark();dirty=true;say(nameAt(i)+' '+doing[cells[i]]+'. Now: '+(hit.length||'none')+'. It stands on '+dirt(i)+'.');request();
}
// ---------- scoring, True to rules only ----------
// The simulator plays an action at once. The page then shows it step by step, and each step's board becomes real when its points land.
let score=0,show=null;
const fed=[...ground]; // dirt as the simulator counts it: each 1 adds 0.25 to the multiplier. ground = the same, 0 to 2, for the picture
const pops=$('pops'),amount=v=>Math.round(v).toLocaleString('en-US');
function setScore(v){score=v;$('total').textContent=amount(v)}
function setDirt(next){
  const old=ground.join();next.forEach((v,i)=>{fed[i]=v;ground[i]=Math.min(2,v)});
  if(ground.join()!==old){masks=null;paintSoil()}
}
function commit({board:next,soil,gained}){
  next.forEach((c,i)=>{
    was[i]=life[i]&&!life[i].dead?GROW[stageOf(life[i])]:1;
    cells[i]=c&&!c.dead?c.s:null;life[i]=c&&(c.dead?c:{m:c.m,age:c.age,wait:c.wait});
  });
  setDirt(soil);setScore(score+gained);refresh();
}
function play(steps,done){show={steps:[...steps],done,at:performance.now(),lead:380};wake();if(calm.matches||!renderer)finish()}
// Starts the first step that is left: its trees move when their wave comes.
function wake(){
  const {fires}=show.steps[0];show.times=timeline(fires,show.lead);
  for(const f of fires)ran[f.i]=hop[f.i]=show.at+show.times.out[f.wave];
  dirty=true;request();
}
function next(){
  aged=performance.now();commit(show.steps.shift());
  if(show.steps.length){show.at=aged;show.lead=500;return wake()}
  const {done}=show;show=null;pops.innerHTML='';done();
}
const finish=()=>{while(show)next()};
function drawShow(now){
  const t=now-show.at;if(t>=show.times.end)return next();
  const w=stage.clientWidth,h=stage.clientHeight,to=$('total').getBoundingClientRect();
  const point=i=>{const [x,z]=spot(i);V.set(x,.62,z).project(camera);return[(V.x+1)/2*w,(1-V.y)/2*h]};
  const [a]=point(14),[b]=point(15),wide=Math.hypot(b-a,point(15)[1]-point(14)[1]);
  pops.innerHTML='<defs>'+defs+'</defs>'+numbers(show.steps[0].fires,show.times,t,point,[to.left+to.width/2,to.top+to.height/2],Math.max(.5,Math.min(1.15,wide/92)));
}
const count=(n,one)=>n+' '+one+(n===1?'':'s');
function planted(i,{steps,gained,born:pairs}){
  const name=titleOf(chosen),{fires}=steps[0],aspen=fires.find(f=>!f.wave)?.i;
  refresh();hover(-1);
  if(aspen!==undefined){picked=aspen;mark()}
  say(name+' planted.'+(fires.length?' Aspen wakes.':''));
  play(steps,()=>{
    if(aspen!==undefined&&cells[aspen]===2){picked=aspen;mark()}
    say(name+' planted'+(fires.length?'. Aspen wakes '+count(fires.length-1,'tree')+(gained?': +'+amount(gained)+'.':', but none of them scores.')+(pairs.length?' '+count(pairs.length,'pair')+' bred.':''):' on '+dirt(i)+'. No Aspen next to it, so nothing wakes and it scores nothing yet.'));
  });
}
function scoredYear(){
  const run=liveYear(board(),fed,past.length),before=cells.filter(s=>s!==null).length;
  picked=-1;mark();say('One year later.');
  play(run.steps,()=>{
    const gone=before-cells.filter(s=>s!==null).length,used=new Set(run.born.flat()),now=performance.now();let bred=run.born.length;
    // Any two touching trees that are old enough breed, each tree once. The child is a card for the player, not a tree on the board.
    const ready=i=>cells[i]!==null&&stageOf(life[i])>1&&!used.has(i);
    cells.forEach((_,i)=>{const j=ready(i)?touching(i).find(ready):undefined;if(j!==undefined){bred++;for(const k of [i,j]){used.add(k);ran[k]=hop[k]=now}}});
    dirty=true;request();
    say('One year later. '+(run.gained?'+'+amount(run.gained)+'. ':'No points. ')+(gone?count(gone,'tree')+' died. ':'')+(bred?count(bred,'pair')+' bred. Children go to your store, not onto the board.':'No pair bred.'));
  });
}
// A tap runs the whole joined machine, then every machine that touches it, wave by wave.
function start1(first){
  const near=i=>[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>at(i%N+a,Math.floor(i/N)+b)).filter(j=>j>=0&&cells[j]!==null);
  const seen=new Set(),group=i=>{const g=[i];seen.add(i);for(const a of g)for(const b of near(a))if(!seen.has(b)&&same(a,b)){seen.add(b);g.push(b)}return g};
  let wave=[group(first)],waves=0,count=0;
  for(;wave.length;waves++){
    const next=[];
    for(const g of wave){count+=style.life?g.length:1;for(const i of g)ran[i]=hop[i]=performance.now()+waves*220}
    for(const g of wave)for(const i of g)for(const j of near(i))if(!seen.has(j))next.push(group(j));
    wave=next;
  }
  dirty=true;say(nameAt(first)+' '+style.mech.runs+'. '+(count>1?count-1+' more '+style.mech.one+(count>2?'s wake':' wakes')+' in '+(waves-1)+(waves>2?' waves.':' wave.'):'Nothing touches it.'));request();
}
const remember=note=>past.push({note,cells:[...cells],life:life.map(l=>l&&{...l}),fed:[...fed],score});
$('undo').onclick=()=>{finish();const p=past.pop();if(!p)return;say(p.note);setDirt(p.fed);setScore(p.score);Object.assign(cells,p.cells);Object.assign(life,p.life);aged=-1e9;ran.fill(-1e9);hop.fill(-1e9);refresh()};
// One year: everyone ages, the oldest die, and each color with two grown neighbors has one child,
// or more if fewer than three are born in all.
// It stands beside the parent that gave its color. Beside the other parent it could never touch that color on a square grid,
// and with free choice a single color takes over the board.
function year(){
  finish();remember('Went back one year.');
  if(strict())return scoredYear();
  const now=performance.now(),near=i=>[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>at(i%N+a,Math.floor(i/N)+b)).filter(j=>j>=0);
  const names=[],homes=[],had=new Set();let gone=0;aged=now;
  life.forEach((l,i)=>{
    if(!l)return;
    if(l.dead){life[i]=null;return}
    was[i]=GROW[stageOf(l)];
    if(++l.age>7){cells[i]=null;life[i]={dead:true};gone++}
  });
  const grown=i=>cells[i]!==null&&stageOf(life[i])===2;
  for(let i=0;i<36;i++)if(grown(i))for(const j of near(i))if(grown(j))for(const h of near(j))if(cells[h]===null&&!life[h])homes.push([h,i,j]);
  for(let k=homes.length-1;k>0;k--){const q=Math.floor(Math.random()*(k+1));[homes[k],homes[q]]=[homes[q],homes[k]]}
  // First round: one child per color. Second round: more, until three are born.
  for(const more of [false,true])for(const [h,i,j] of homes){
    const m=life[j].m;if(cells[h]!==null||(more?names.length>2:had.has(m)))continue;
    had.add(m);cells[h]=cells[i];life[h]={m,age:0};was[h]=GROW[0];born[h]=now+450;ran[i]=ran[j]=hop[i]=hop[j]=now;names.push(nameAt(h));
  }
  refresh();say('One year later.'+(gone?' '+gone+(gone>1?' trees died.':' tree died.'):'')+(names.length?' Born: '+names.slice(0,3).join(', ')+(names.length>3?' and '+(names.length-3)+' more':'')+'.':''));
}
$('year').onclick=year;
function hover(i,strong){
  cursor.visible=i>=0&&(strong||cells[i]===null&&!blocked(i));ghost.visible=i>=0&&cells[i]===null&&!blocked(i);
  if(i!==pointed){pointed=i;mark()}
  if(i>=0){const [x,z]=spot(i);cursor.position.set(x,.012,z);ghost.position.set(x,foot(),z)}
  request();
}
function setSeason(name){
  finish();
  seasonName=name;season=style.seasons[name];
  document.querySelectorAll('[data-season]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.season===name)));
  document.body.dataset.style=look;document.body.dataset.time=name;document.body.dataset.strict=strict();document.body.style.background=season.sky;
  sun.color.set(season.sun);hemi.groundColor.set(season.i===3?'#5a4a80':'#8d7f86');hemi.intensity=(season.i===3?1.65:1.9)*(look==='ygg'?.85:1);
  sun.position.set(-5,8,style.mech?3.4:-2.4); // machines face the camera, so light their fronts
  drop.visible=look==='dorf';if(drop.visible)drop.material.color.set(tint(season.sky,'#3a1c38',.75));
  woods.forEach((m,i)=>{
    const [tree,line]=treeGeometry(i);m.geometry.dispose();m.geometry=tree;m.material=leafOf[look];
    inks[i].visible=!!line;if(line){inks[i].geometry.dispose();inks[i].geometry=line}
  });
  buildMachines();ghost.geometry=picture(chosen);
  paintSoil();paintEarth();buildLand();meadow();refresh();portraits();lifeStrip();
}
let seasonName='summer';
function setStyle(name){
  finish();
  style=styles[name];look=style.mech?'ygg':name;document.body.dataset.machines=!!style.mech;document.body.dataset.life=!!style.life;home=[...style.view,1];camera.fov=style.fov;
  document.querySelectorAll('[data-style-name]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.styleName===name)));
  if(pitch<1.5)[yaw,pitch,zoom]=home;
  setSeason(seasonName);say(strict()?document.querySelector('[data-fix=rules]').title:style.say);
}
document.querySelectorAll('[data-style-name]').forEach(b=>{b.onclick=()=>setStyle(b.dataset.styleName)});
// Small pictures for the picker, drawn with the same trees and light.
function studio(use){
  const s=new Scene(),cam=new PerspectiveCamera(18,1,.1,20);cam.position.set(0,1.5,3.1);cam.lookAt(0,.45,0);
  s.add(new HemisphereLight('#ffffff','#8d7f86',2),Object.assign(new DirectionalLight(season.sun,2.4)));s.children[1].position.set(-4,7,3);
  if(look==='ygg'){cam.position.set(0,1.75,3.75);cam.lookAt(0,.53,0)}
  const m=new Mesh(undefined,leafOf[look]),line=new Mesh(undefined,inkMaterial);s.add(m,line);line.visible=look==='ygg';
  renderer.setPixelRatio(1);renderer.setSize(144,144,false);
  use((tree,ink,size=1)=>{m.geometry=tree;line.geometry=ink;m.scale.setScalar(size);line.scale.setScalar(size);renderer.render(s,cam);return stage.toDataURL()});
  stage.width=0; // forces the main view to restore its size
}
const portraits=()=>studio(shot=>buttons.forEach((b,i)=>{b.querySelector('img').src=shot(picture(i),style.mech?closed(whole[i].clone()):inks[i].geometry);b.lastElementChild.textContent=titleOf(i)}));
// The whole life of the chosen tree, beside the board.
function lifeStrip(){
  if(!style.life||!renderer)return;
  const build=style.mech.build;let mate=(chosen+3)%11;while(strict()&&tags[mate][0]===tags[chosen][0])mate=(mate+1)%11;
  studio(shot=>{$('life').innerHTML=[['Sprout',whole[chosen],GROW[0]],['Young',whole[chosen],GROW[1]],['Grown',whole[chosen],1],['Old',wholeOf(build(chosen,chosen,true)),1],['Stump',mergeGeometries(stump(metal)),1],['Child with '+titleOf(mate),wholeOf(build(chosen,mate)),1]]
    .map(([name,g,size])=>'<figure><img alt="" src="'+shot(g,closed(g.clone()),size)+'"><figcaption>'+name+'</figcaption></figure>').join('')});
  request();
}
document.querySelectorAll('[data-season]').forEach(b=>{b.onclick=()=>setSeason(b.dataset.season)});
document.querySelectorAll('[data-fix]').forEach(b=>{b.onclick=()=>{
  finish();const k=b.dataset.fix;fix[k]=!fix[k];b.setAttribute('aria-pressed',String(fix[k]));
  if(k==='dirt'){paintSoil();meadow()}
  if(k==='rules')setSeason(seasonName);
  refresh();say(k==='rules'&&!fix[k]?style.say:b.title+(fix[k]?'':' Off now.'));
}});
$('squint').onclick=()=>$('squint').setAttribute('aria-pressed',String(stage.classList.toggle('squint')));
document.querySelectorAll('[data-dense]').forEach(b=>{b.onclick=()=>{
  dense=b.dataset.dense==='1';document.querySelectorAll('[data-dense]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));refresh();
}});
function turn(y,p,z=zoom){
  yaw=y;pitch=Math.max(.35,Math.min(1.5707,p));zoom=Math.max(.7,Math.min(4,z));
  $('above').setAttribute('aria-pressed',String(pitch>1.5));request();
}
$('above').onclick=()=>pitch>1.5?turn(...home):turn(0,1.5707,1);

const ray=new Raycaster(),flat=new Plane(UP,0),hit=new Vector3();
function cellAt(e){
  const r=stage.getBoundingClientRect();aim();
  ray.setFromCamera(new Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera);
  // Crowns lean over the cell behind, so test the big trees first.
  let best=-1,near=1e9;
  for(const p of plants)if(p.delay===0){
    V.set(p.x,.42*p.size,p.z);const d=ray.ray.distanceToPoint(V),far=V.distanceTo(camera.position);
    if(d<.21*p.size&&far<near){near=far;best=p.i}
  }
  if(best>=0)return best;
  return ray.ray.intersectPlane(flat,hit)?at(Math.floor(hit.x+N/2),Math.floor(hit.z+N/2)):-1;
}
const down=new Map();let start=null,focus=14;
stage.addEventListener('pointerdown',e=>{
  if(e.button)return;down.set(e.pointerId,e);stage.setPointerCapture(e.pointerId);
  start={x:e.clientX,y:e.clientY,yaw,pitch,zoom,gap:gap(),moved:down.size>1};
});
const gap=()=>{const [a,b]=[...down.values()];return b?Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY):0};
stage.addEventListener('pointermove',e=>{
  if(!down.has(e.pointerId)){hover(cellAt(e));return}
  down.set(e.pointerId,e);
  if(down.size>1){if(start.gap)turn(yaw,pitch,start.zoom*gap()/start.gap);return}
  const x=e.clientX-start.x,y=e.clientY-start.y;
  if(!start.moved&&Math.hypot(x,y)<7)return;
  start.moved=true;hover(-1);turn(start.yaw-x*.007,start.pitch+y*.005);
});
const lift=e=>{
  if(!down.delete(e.pointerId))return;
  if(e.type==='pointerup'&&start&&!start.moved){const i=cellAt(e);if(i>=0){focus=i;touch(i)}}
  if(down.size){const p=[...down.values()][0];start={x:p.clientX,y:p.clientY,yaw,pitch,zoom,gap:0,moved:true}}
};
for(const t of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(t,lift);
stage.addEventListener('pointerleave',()=>hover(-1));
stage.addEventListener('wheel',e=>{e.preventDefault();turn(yaw,pitch,zoom*Math.exp(-e.deltaY*.0012))},{passive:false});
stage.addEventListener('blur',()=>hover(-1));
stage.addEventListener('keydown',e=>{
  const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(m){e.preventDefault();const j=at(focus%N+m[0],Math.floor(focus/N)+m[1]);if(j>=0)focus=j;hover(focus,true);
    say((cells[focus]===null?style.life&&life[focus]?'Stump, ':'Empty, ':nameAt(focus)+', '+(style.life?stageNames[stageOf(life[focus])]+', ':''))+dirt(focus)+'.')}
  else if(e.key==='Enter'||e.key===' '){e.preventDefault();touch(focus)}
});

'aa.ehh aad.hh .dd..i bb.g.. bfjgg. .c.kk.'.split(' ').join('').split('').forEach((c,i)=>{cells[i]=c==='.'?null:c.charCodeAt(0)-97});
// Start with every stage on the board: ages 0 to 7, x is a stump. Two trees are children.
'34.345 203x35 .34..1 66.3.. 73241. .4.33.'.split(' ').join('').split('').forEach((c,i)=>{life[i]=c==='.'?null:c==='x'?{dead:true}:{m:cells[i],age:+c}});
life[25].m=2;life[26].m=6;
try{
  renderer=new WebGLRenderer({canvas:stage,antialias:true,alpha:true,preserveDrawingBuffer:true});
  renderer.setClearColor(0,0);renderer.shadowMap.enabled=true;renderer.shadowMap.type=PCFShadowMap;renderer.shadowMap.autoUpdate=false;
  setStyle('simple');choose(3);
}catch(error){console.error(error);$('error').hidden=false}
const sizes=new ResizeObserver(request);for(const e of [stage,header,footer])sizes.observe(e);
