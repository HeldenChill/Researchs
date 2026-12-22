// Throwaway study: each tree is one shape and one color, on dirt with three levels.
// Crowns are designed from above, where the player looks. No icons, faces or leaves.
import {
  WebGLRenderer,Scene,Group,Mesh,OrthographicCamera,ColorManagement,MeshBasicMaterial,Raycaster,Vector2,Vector3,
  Color,BufferGeometry,Float32BufferAttribute,CylinderGeometry,CircleGeometry
} from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {capGeo} from './flat.js';
import {part,ball,rock,toon,eye,inkLine} from './toy3d.js';

ColorManagement.enabled=false; // authored hex values go to the screen unchanged
const $=id=>document.getElementById(id),ink='#2c2438';
const mix=(a,b,t)=>'#'+new Color(a).lerp(new Color(b),t).getHexString();

// ---------- shape language ----------
const soft=[[.7,0],[.92,.1],[1,.34],[.97,.6],[.85,.83],[.62,.96],[.3,1],[0,1]];
const tier=[[.72,0],[.98,.08],[1,.2],[.86,.42],[.5,.8],[.2,.98],[0,1.02]];
const plate=[[.6,0],[.94,.18],[1,.5],[.94,.82],[.8,1],[.4,1.05],[0,1.06]];
// A top-view outline blown up into a smooth solid.
function puff(color,outline,height,p,profile=soft){
  const N=60,pos=[],idx=[];
  for(const [s,y] of profile.slice(0,-1))for(let i=0;i<N;i++){
    const [x,z]=outline(i/N*Math.PI*2);
    pos.push(x*s,y*height,z*s);
  }
  const rings=profile.length-1,center=rings*N;
  pos.push(0,profile.at(-1)[1]*height,0);
  for(let r=0;r<rings-1;r++)for(let i=0;i<N;i++){
    const a=r*N+i,b=r*N+(i+1)%N;
    idx.push(a,a+N,b,b,a+N,b+N);
  }
  for(let i=0;i<N;i++)idx.push(center-N+i,center,center-N+(i+1)%N);
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  return part(g,color,p);
}
const polar=r=>t=>[Math.cos(t)*r(t),Math.sin(t)*r(t)];
const round=r=>polar(()=>r);
// Trunks stay in view: thick, flared at the root, with the crown lifted and set slightly back.
const LIFT=.15,BACK=-.075,SHRINK=.88;
const wood=g=>{g.userData.wood=true;return g};
const trunk=(height,r=.07,color='#8d5b41')=>wood(part(new CylinderGeometry(r*.95,r*1.75,height+LIFT+.1,14),color,[0,(height+LIFT)/2,.015],[-.1,0,0]));
const mark=(x,y,w)=>wood(rock(ink,[x,y,.105-y*.06],[w,.026,.04],.8));
function grow(parts,hugging){
  for(const g of parts){
    if(!g.userData.wood){g.scale(SHRINK,SHRINK,SHRINK);g.translate(0,hugging?.02:LIFT,hugging?0:BACK)}
    g.userData={};
  }
  return mergeGeometries(parts);
}
const ringOf=(n,r,turn=0)=>Array.from({length:n},(_,i)=>[Math.cos(i/n*Math.PI*2+turn)*r,Math.sin(i/n*Math.PI*2+turn)*r]);

// [name, color, how the shape reads, builder]
const trees=[
  ['Oak','#58b947','Fat cloud',c=>[trunk(.17,.105),
    puff(c,polar(t=>.3+.095*Math.abs(Math.cos(2.5*t+Math.PI/4))),.4,[0,.14,0])]],
  ['Birch','#c6e23f','Slim leaf',c=>[trunk(.27,.062,'#fffdf2'),mark(.02,.1,.085),mark(-.02,.2,.075),
    puff(c,t=>{const x=.235*Math.cos(t)*Math.abs(Math.cos(t))**.45,z=.37*Math.sin(t);return[x*.86-z*.5,x*.5+z*.86]},.36,[0,.23,0])]],
  ['Aspen','#ffcc29','Three coins',c=>[trunk(.3,.05,'#fffdf2'),
    ...[[0,-.17,.36],[-.17,.1,.27],[.17,.1,.31]].map(([x,z,y])=>puff(c,round(.168),.19,[x,y,z],plate))]],
  ['Linden','#ff94c2','Heart',c=>[trunk(.2,.075),
    puff(c,t=>[.0232*16*Math.sin(t)**3,-.0232*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))-.02],.33,[0,.17,0])]],
  ['Rowan','#ff6a3a','Berry bunch',c=>[trunk(.16,.07),
    ...ringOf(6,.225).map(([x,z])=>ball(c,[x,.29,z],[.135,.135,.135])),ball(c,[0,.39,0],[.165,.165,.165])]],
  ['Willow','#35c4b5','Hanging curtain',c=>[trunk(.12,.07),
    ...ringOf(12,.3).map(([x,z],i)=>rock(i%2?c:mix(c,'#ffffff',.2),[x,.27+(i%2)*.035,z],[.165,.5,.165],.85)),
    puff(c,round(.345),.24,[0,.42,0])]],
  ['Fig','#8a55d6','Three deep lobes',c=>[trunk(.17,.085),
    puff(c,polar(t=>.27+.105*Math.cos(3*t+Math.PI/2)),.4,[0,.14,0])]],
  ['Yew','#17785a','Stacked cone',c=>[trunk(.1,.09),
    puff(c,round(.35),.25,[0,.09,0],tier),puff(mix(c,'#ffffff',.13),round(.26),.24,[0,.27,0],tier),puff(mix(c,'#ffffff',.27),round(.165),.26,[0,.45,0],tier)]],
  ['Alder','#3d7de0','Rounded block',c=>[trunk(.16,.085),rock(c,[0,.37,0],[.58,.46,.58],.36)]],
  ['Elder','#fff0c4','Flat flower',c=>[trunk(.32,.055),
    puff(c,polar(t=>.315+.06*Math.cos(5*t+Math.PI/2)),.13,[0,.32,0],plate),puff('#7fc24b',round(.1),.07,[0,.43,0],plate)]],
  ['Hawthorn','#cf2f70','Six thorns',c=>[trunk(.18,.075),
    puff(c,polar(t=>.215+.185*(1-Math.abs(Math.sin(3*t+Math.PI/2)))**1.25),.35,[0,.16,0])]]
];
const dirts=[['Dry','#e2bd8c',.07],['Good','#ad7148',.13],['Rich','#5c3a35',.2]];

const crowns={};
const crown=(shape,color=shape)=>crowns[shape+'-'+color]??=grow(trees[shape][3](trees[color][1]),trees[shape][0]==='Willow');
function dirtTile([,color,h],level){
  const slab=(w,height,c,p,inset=.05)=>part(capGeo({w,h:height,inset,rad:.2,dish:'flat',depth:0,lip:.03}),c,p);
  const bits=[slab(.93,h,color,[0,0,0])];
  // A texture cue beside color: dry dirt cracks, rich dirt has crumbs.
  if(!level)for(const [x,z,a,l] of [[-.33,.3,.6,.13],[-.27,.345,-.5,.09],[.34,-.27,.9,.13],[.31,.33,-.8,.1]])
    bits.push(rock(mix(color,ink,.42),[x,h,z],[l,.012,.02],.9,[0,a,0]));
  if(level===2)for(const [x,z,r] of [[-.34,.29,.034],[-.27,.36,.024],[.35,.33,.03],[.36,-.25,.028],[-.36,-.31,.026]])
    bits.push(ball('#9a675a',[x,h+.004,z],[r,r*.7,r],undefined,10));
  return mergeGeometries(bits);
}

// ---------- materials ----------
const matte=toon(null),shiny=toon(null,1),line=inkLine(ink,.014);
const shade=new MeshBasicMaterial({color:'#1c1026',transparent:true,opacity:.24,depthWrite:false});
const shadowDisc=new CircleGeometry(.345,28).rotateX(-Math.PI/2);
function litSoil(){
  const m=toon(null);
  m.uniforms.lit={value:0};
  m.fragmentShader='uniform float lit;'+m.fragmentShader.replace('vec4(o,1.)','vec4(mix(o,vec3(1.,.83,.2),lit),1.)');
  return m;
}
const soils=dirts.map(dirtTile);
function solid(g,material){
  const group=new Group();
  group.add(new Mesh(g,line),new Mesh(g,material));
  return group;
}
function cell(level,geometry,material=matte){
  const group=new Group(),h=dirts[level][2];
  group.add(new Mesh(soils[level],material));
  if(geometry){
    const shadow=new Mesh(shadowDisc,shade);shadow.position.y=h+.008;
    const tree=solid(geometry,shiny);tree.position.y=h-.02;
    group.add(shadow,tree);group.userData.tree=tree;
  }
  return group;
}
function single(level,geometry){const s=new Scene();s.add(cell(level,geometry));return s}

// ---------- page ----------
const parents=[0,5];
let slot=0;
const views=[];
$('roster').insertAdjacentHTML('afterbegin',trees.map(([name,,reads],i)=>
  '<button data-tree="'+i+'" title="'+reads+'"><i></i>'+name+'</button>').join(''));
for(const b of $('roster').querySelectorAll('[data-tree]')){
  const i=Number(b.dataset.tree);
  views.push({box:b.firstChild,scene:single(1,crown(i))});
  b.onclick=()=>{parents[slot]=i;slot=1-slot;breed()};
}
$('levels').innerHTML=dirts.map(([name])=>'<figure><i></i><figcaption>'+name+'</figcaption></figure>').join('');
$('levels').querySelectorAll('i').forEach((box,i)=>views.push({box,scene:single(i),flat:true}));
const family=[$('shapeFrom'),$('colorFrom'),$('child')].map(el=>{
  const v={box:el.querySelector('i'),scene:null};views.push(v);return v;
});
$('shapeFrom').onclick=()=>{slot=0;breed()};
$('colorFrom').onclick=()=>{slot=1;breed()};
$('surprise').onclick=()=>{
  const a=Math.floor(Math.random()*11);
  parents.splice(0,2,a,(a+1+Math.floor(Math.random()*10))%11);
  slot=0;breed();
};

// Board: rich dirt gathers in one corner so a region can be judged too.
const ground=['012222','011222','001121','100111','210011','221001'].join('');
const planted=['a.bHcd','efg.ha','.iHjk.','bha.fH','dk.ce.','gHij.b'].join('');
const boardScene=new Scene(),cells=[],hybrids=[];
const slabPart=(w,h,rad,color,y)=>part(capGeo({w,h,inset:.03,rad,dish:'flat',depth:0,lip:.05}),color,[0,y,0]);
boardScene.add(new Mesh(mergeGeometries([slabPart(6.6,.34,.5,'#79c14e',-.42),slabPart(6.44,.06,.46,'#a5dc68',-.075)]),matte));
for(let i=0;i<36;i++){
  const id=planted[i],level=Number(ground[i]),material=litSoil();
  const g=cell(level,id==='.'?null:crown(id==='H'?0:id.charCodeAt(0)-97),material);
  g.position.set(i%6-2.5,0,Math.floor(i/6)-2.5);
  boardScene.add(g);
  const item={group:g,material,start:-1e9};
  g.traverse(o=>{o.userData.cell=item});
  cells.push(item);if(id==='H')hybrids.push(g.userData.tree);
}
views.push({box:$('board'),scene:boardScene,board:true});

function breed(){
  const [a,b]=parents;
  family[0].scene=single(1,crown(a));family[1].scene=single(1,crown(b));family[2].scene=single(1,crown(a,b));
  $('shapeFrom').lastElementChild.textContent=trees[a][0];
  $('colorFrom').lastElementChild.textContent=trees[b][0];
  $('child').lastElementChild.textContent=a===b?trees[a][0]:trees[a][0]+' × '+trees[b][0];
  $('shapeFrom').setAttribute('aria-pressed',String(!slot));
  $('colorFrom').setAttribute('aria-pressed',String(!!slot));
  for(const tree of hybrids)for(const mesh of tree.children)mesh.geometry=crown(a,b);
  request();
}

// ---------- drawing, only when something changes ----------
const surface=$('surface'),home=[-.17,.94],camera=new OrthographicCamera(-1,1,1,-1,.1,60),center=new Vector3();
let renderer,yaw=home[0],pitch=home[1],queued=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function aim(v,w,h){
  const aspect=w/h;let tall;
  if(v.board){
    const wide=6.6*(Math.abs(Math.cos(yaw))+Math.abs(Math.sin(yaw)));
    tall=Math.max(wide*Math.sin(pitch)+1.1*Math.cos(pitch)+.15,(wide+.15)/aspect);center.set(0,.1,0);
  }else{tall=Math.max(v.flat?1.05:1.42,1.3/aspect);center.set(0,v.flat?.05:.27,0)}
  Object.assign(camera,{top:tall/2,bottom:-tall/2,left:-tall*aspect/2,right:tall*aspect/2});
  camera.up.set(-Math.sin(yaw),0,-Math.cos(yaw));
  if(pitch<1.4)camera.up.set(0,1,0);
  camera.position.copy(center).addScaledVector(eye,25);
  camera.lookAt(center);camera.updateProjectionMatrix();camera.updateMatrixWorld();
}
function draw(now){
  queued=false;
  let moving=false;
  for(const c of cells){
    if(c.start===true)c.start=now;
    const t=(now-c.start)/620,on=t>=0&&t<1;
    c.material.uniforms.lit.value=on?.92*Math.min(1,t*8)*(1-Math.max(0,(t-.45)/.55)):0;
    const tree=c.group.userData.tree;
    if(tree){
      const k=on&&!reduced.matches?-.24*Math.cos(t*13)*(1-t)**2*Math.min(1,t*12):0;
      tree.scale.set(1-k*.55,1+k,1-k*.55);
    }
    moving||=on;
  }
  const w=innerWidth,h=innerHeight;
  renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setSize(w,h,false);
  eye.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
  for(const v of views){
    const r=v.box.getBoundingClientRect();
    if(r.bottom<0||r.top>h||!v.scene)continue;
    aim(v,r.width,r.height);
    renderer.setViewport(r.left,h-r.bottom,r.width,r.height);
    renderer.setScissor(r.left,h-r.bottom,r.width,r.height);
    renderer.render(v.scene,camera);
  }
  if(moving)request();
}
function request(){if(renderer&&!queued){queued=true;requestAnimationFrame(draw)}}
function turn(y,p){
  yaw=y;pitch=Math.max(.35,Math.min(1.5707,p));
  $('above').setAttribute('aria-pressed',String(pitch>1.5));
  request();
}
$('above').onclick=()=>pitch>1.5?turn(...home):turn(0,1.5707);
$('reset').onclick=()=>turn(...home);
const board=$('board'),ray=new Raycaster();
function tap(x,y){
  const r=board.getBoundingClientRect();
  aim(views.at(-1),r.width,r.height);
  ray.setFromCamera(new Vector2((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2),camera);
  const hit=ray.intersectObject(boardScene,true).find(h=>h.object.userData.cell);
  if(hit){hit.object.userData.cell.start=true;request()}
}
let drag=null;
board.addEventListener('pointerdown',e=>{
  if(drag||e.button)return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch};board.setPointerCapture(e.pointerId);
});
board.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId)return;
  const x=e.clientX-drag.x,y=e.clientY-drag.y;
  if(!drag.moved&&Math.hypot(x,y)<6)return;
  drag.moved=true;turn(drag.yaw-x*.008,drag.pitch+y*.006);
});
board.addEventListener('pointerup',e=>{if(drag&&!drag.moved)tap(e.clientX,e.clientY);drag=null});
for(const type of ['pointercancel','lostpointercapture'])board.addEventListener(type,()=>{drag=null});
board.addEventListener('keydown',e=>{
  const move={ArrowLeft:[.15,0],ArrowRight:[-.15,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];
  if(move){e.preventDefault();turn(yaw+move[0],pitch+move[1])}
});
try{
  renderer=new WebGLRenderer({canvas:surface,antialias:true,alpha:true});
  renderer.setClearColor(0,0);renderer.setScissorTest(true);
}catch(error){console.warn(error);$('error').hidden=false}
addEventListener('resize',request);addEventListener('scroll',request,{passive:true});
new ResizeObserver(request).observe(document.body);
breed();
