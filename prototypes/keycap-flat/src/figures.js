// Throwaway comparison: wrap, figure, or both on real 3D caps. Still shapes only.
// Every look is code: vertex-colored primitives for figures, canvas drawings for wraps.
import {
  WebGLRenderer,Scene,Mesh,OrthographicCamera,ColorManagement,CanvasTexture,Vector3,Float32BufferAttribute,
  SphereGeometry,CircleGeometry,ConeGeometry,TorusGeometry,CylinderGeometry,ExtrudeGeometry,BoxGeometry,Shape
} from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {capGeo} from './flat.js';
import {ink} from './shapes.js';
import {part,ball,pair,rock,toon,eye,inkLine} from './toy3d.js';

const H=.36; // cap height, on a board with pitch 1
const capColor={F:'#c497ef',Y:'#5fa58a',A:'#58dfc1'};
const homeYaw=-.17,homePitch=.94;

// ---------- parts ----------
function leaf(color,p,r,size){
  const s=new Shape();
  s.moveTo(0,0);s.bezierCurveTo(.62,-.02,.66,.62,0,1);s.bezierCurveTo(-.66,.62,-.62,-.02,0,0);
  const g=new ExtrudeGeometry(s,{depth:.1,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2,curveSegments:8});
  g.translate(0,0,-.05);
  return part(g,color,p,r,[size,size,size]);
}
const eyes=(x,y,z,size)=>pair(k=>[
  ball('#fffdf4',[k*x,y,z],[size,size,size*.8],undefined,12),
  ball(ink,[k*x*.93,y+size*.12,z+size*.5],[size*.55,size*.62,size*.45],undefined,10)
]).flat();
function assemble(parts,tilt=0,scale=1){
  const g=mergeGeometries(parts);
  g.rotateX(-tilt);g.scale(scale,scale,scale);
  g.computeBoundingBox();
  g.translate(0,H-.025-Math.max(0,g.boundingBox.min.y),0);
  return g;
}

// Fig: the whole body is a mouth, and inside is cut fig.
function figBeast(){
  const skin='#7b46c2',R=.29,lid=[];
  const flesh='#ff5c8d',seed='#ffe48d',tooth='#fffdf3';
  const low=[
    part(new SphereGeometry(R,24,8,0,Math.PI*2,Math.PI/2,Math.PI/2),skin,[0,.23,0],[0,0,0],[1,.8,1]),
    part(new CircleGeometry(R,24),'#f6dcff',[0,.23,0],[-Math.PI/2,0,0]),
    part(new CircleGeometry(R*.84,24),flesh,[0,.234,0],[-Math.PI/2,0,0]),
    ball('#d63a72',[0,.235,-.02],[.11,.025,.13]),
    ...pair(k=>ball(skin,[k*.17,.045,.13],[.09,.055,.1],undefined,12))
  ];
  for(const [i,a] of [-.95,-.58,.58,.95].entries())
    low.push(part(new ConeGeometry(.043,i%3?.13:.1,8),tooth,[Math.sin(a)*R*.88,.275,Math.cos(a)*R*.88]));
  for(const [x,z] of [[-.13,.06],[.13,.06],[-.07,.16],[.07,.16],[0,.2],[-.17,-.04],[.17,-.04]])
    low.push(ball(seed,[x,.238,z],[.014,.012,.021],undefined,8));
  // Lid is built closed around the hinge at z=0, then tipped open.
  lid.push(
    part(new SphereGeometry(R,24,10,0,Math.PI*2,0,Math.PI/2),skin,[0,0,R],[0,0,0],[1,.86,1]),
    part(new CircleGeometry(R,24),'#f6dcff',[0,0,R],[Math.PI/2,0,0]),
    part(new CircleGeometry(R*.84,24),'#d63a72',[0,-.004,R],[Math.PI/2,0,0]),
    ...eyes(.115,.2,R+.13,.082),
    part(new CylinderGeometry(.025,.045,.12,10),'#4f9b4b',[0,.28,R-.05],[-.25,0,0]),
    leaf('#79ce5c',[.01,.29,R-.05],[-1.0,0,-1.15],.2)
  );
  for(const a of [-.75,-.25,.25,.75])
    lid.push(part(new ConeGeometry(.04,.11,8),tooth,[Math.sin(a)*R*.88,-.045,R+Math.cos(a)*R*.88],[Math.PI,0,0]));
  const top=mergeGeometries(lid);top.rotateX(-.72);top.translate(0,.235,-R);
  return assemble([...low,top],0,.98);
}
// Yew: a heavy, sleeping stone with an evergreen growing on its head.
function yewGuardian(){
  const stone='#a9b8b8',dark='#7f9294',moss='#2c8259',berry='#ff4d58';
  return assemble([
    rock(stone,[0,.27,0],[.54,.54,.42],.55),
    rock(stone,[0,.455,.17],[.47,.07,.13],.6),
    rock('#c4d0cf',[0,.32,.23],[.105,.19,.13],.65),
    ...pair(k=>part(new TorusGeometry(.066,.017,6,12,Math.PI),ink,[k*.145,.375,.215],[0,0,Math.PI])),
    part(new TorusGeometry(.05,.015,6,10,Math.PI),ink,[0,.16,.208],[0,0,Math.PI]),
    ...pair(k=>rock(dark,[k*.285,.13,.09],[.14,.2,.21],.6)),
    rock(moss,[0,.545,-.05],[.5,.13,.36],.7),
    ball(moss,[-.19,.5,.1],[.085,.06,.06],undefined,12),
    part(new ConeGeometry(.16,.18,12),'#3fa06c',[-.05,.66,-.07]),
    part(new ConeGeometry(.115,.17,12),'#58bd80',[-.05,.77,-.07]),
    ...[[.14,.6,.06],[.205,.585,.0],[.175,.645,-.0]].map(p=>ball(berry,p,[.044,.044,.044],undefined,12))
  ],.42,.92);
}
// Aspen: white bark for a body, trembling gold leaves for feathers.
function aspenBird(){
  const bark='#fffcee',gold='#ffd23f',pale='#ffe98a';
  return assemble([
    ball(bark,[0,.27,0],[.235,.255,.225],undefined,24),
    ...eyes(.105,.345,.165,.078),
    part(new ConeGeometry(.052,.13,10),'#ff8a3d',[0,.275,.265],[Math.PI/2,0,0]),
    ...pair(k=>ball('#ffab9d',[k*.155,.26,.165],[.036,.024,.02],undefined,10)),
    ...pair(k=>leaf(gold,[k*.19,.21,-.01],[-.45,k*.25,-k*1.02],.31)),
    ...pair(k=>leaf(pale,[k*.1,.2,-.17],[-1.05,0,-k*.42],.25)),
    leaf(gold,[0,.21,-.19],[-.95,0,0],.29),
    leaf(gold,[0,.5,-.01],[-.25,0,0],.2),
    ...pair(k=>leaf(pale,[k*.02,.495,-.01],[-.3,0,-k*.85],.165)),
    ...pair(k=>ball('#ff8a3d',[k*.09,.02,.09],[.06,.025,.085],undefined,10))
  ],.44,1);
}

// ---------- wraps: drawn unfolded, top in the middle and sides running outward ----------
const SIZE=512,EXT=.78; // canvas half width in cap units
const px=v=>(v/EXT*.5+.5)*SIZE;
function canvas(draw){
  const c=document.createElement('canvas');c.width=c.height=SIZE;
  draw(c.getContext('2d'));return c;
}
function rng(seed){return()=>(seed=(seed*16807)%2147483647)/2147483647}
function rr(g,half,r,color){
  const a=px(-half),w=px(half)-a;
  g.fillStyle=color;g.beginPath();g.roundRect(a,a,w,w,r/EXT*.5*SIZE);g.fill();
}
function drawLeaf(g,x,y,size,angle,color,vein){
  g.save();g.translate(x,y);g.rotate(angle);g.scale(size,size);
  g.beginPath();g.moveTo(0,.45);g.bezierCurveTo(.72,.45,.62,-.3,0,-.62);g.bezierCurveTo(-.62,-.3,-.72,.45,0,.45);
  g.fillStyle=color;g.fill();
  g.strokeStyle=vein;g.lineWidth=.07;g.lineCap='round';
  g.beginPath();g.moveTo(0,.8);g.lineTo(0,-.3);g.moveTo(0,.15);g.lineTo(.24,-.04);g.moveTo(0,.15);g.lineTo(-.24,-.04);g.stroke();
  g.restore();
}
const paint={
  F:canvas(g=>{ // a halved fig: skin on the sides, seeds on top
    g.fillStyle='#6b3aae';g.fillRect(0,0,SIZE,SIZE);
    g.strokeStyle='#8f5cd2';g.lineWidth=9;g.lineCap='round';
    for(let i=0;i<28;i++){
      const a=i/28*Math.PI*2;
      g.beginPath();g.moveTo(256+Math.cos(a)*165,256+Math.sin(a)*165);g.lineTo(256+Math.cos(a)*(i%2?330:235),256+Math.sin(a)*(i%2?330:235));g.stroke();
    }
    rr(g,.355,.17,'#fbe6ff');rr(g,.305,.14,'#ff6f9b');rr(g,.17,.1,'#d93c74');
    for(const [n,r] of [[9,42],[15,68],[19,87]])for(let i=0;i<n;i++){
      const a=(i+(n%2)*.5)/n*Math.PI*2;
      g.save();g.translate(256+Math.cos(a)*r,256+Math.sin(a)*r);g.rotate(a);
      g.fillStyle='#ffe796';g.beginPath();g.ellipse(0,0,8,4.5,0,0,7);g.fill();g.restore();
    }
  }),
  Y:canvas(g=>{ // needle sprays and red berries
    g.fillStyle='#14523f';g.fillRect(0,0,SIZE,SIZE);
    g.lineCap='round';
    const spray=(x,y,a,len,color)=>{
      g.save();g.translate(x,y);g.rotate(a);g.strokeStyle=color;
      g.lineWidth=7;g.beginPath();g.moveTo(0,0);g.lineTo(0,-len);g.stroke();
      g.lineWidth=8;
      for(let d=12;d<len;d+=15){
        const w=34*(1-d/len*.55);
        for(const k of [-1,1]){g.beginPath();g.moveTo(0,-d);g.lineTo(k*w,-d-w*.55);g.stroke()}
      }
      g.restore();
    };
    for(let i=0;i<8;i++)spray(256+Math.cos(i*.785+.4)*125,256+Math.sin(i*.785+.4)*125,i*.785+.4+Math.PI/2,170,i%2?'#2f8a62':'#23714f');
    for(let i=0;i<5;i++)spray(256,262,i*1.257,112,'#54b27c');
    for(const [x,y,s] of [[256,258,23],[205,222,17],[304,300,17],[90,150,17],[420,120,17],[130,408,18],[390,400,19],[256,452,17]]){
      g.fillStyle='#ff4d58';g.beginPath();g.arc(x,y,s,0,7);g.fill();
      g.fillStyle='#8a1833';g.beginPath();g.arc(x,y,s*.36,0,7);g.fill();
    }
  }),
  A:canvas(g=>{ // leaves turning in wind
    g.fillStyle='#43cfb3';g.fillRect(0,0,SIZE,SIZE);
    g.strokeStyle='#8cf0da';g.lineWidth=7;g.lineCap='round';
    for(const y of [60,150,330,440]){g.beginPath();g.moveTo(-10,y);g.bezierCurveTo(150,y-55,310,y+60,530,y-20);g.stroke()}
    const next=rng(77),tones=['#ffd23f','#fffbe6','#ffe98a','#1f9d88'];
    let n=0;
    for(let y=35;y<530;y+=74)for(let x=(n%2)*38+22;x<530;x+=84){
      if(Math.hypot(x-256,y-256)>85)drawLeaf(g,x+next()*18-9,y+next()*18-9,40+next()*10,next()*6.28,tones[(n*3+Math.floor(x/84))%4],'#1a7f70');
      if(x+84>=530)n++;
    }
    drawLeaf(g,256,250,104,.5,'#ffd23f','#b87b12');
  })
};
// Wrap-only hybrid: both pictures, cut on the diagonal.
const split=(a,b)=>canvas(g=>{
  g.drawImage(paint[a],0,0);
  g.save();g.beginPath();g.moveTo(SIZE,0);g.lineTo(SIZE,SIZE);g.lineTo(0,SIZE);g.closePath();g.clip();
  g.drawImage(paint[b],0,0);g.restore();
  g.strokeStyle='#fffdf6';g.lineWidth=11;g.beginPath();g.moveTo(SIZE,0);g.lineTo(0,SIZE);g.stroke();
});

export function figureDemo(){
  const $=id=>document.getElementById(id);
  const root=$('figureView'),surface=$('figureCanvas'),boardBox=$('figureBoard');
  let renderer,ready=false,active=false,queued=false,mode='both',yaw=homeYaw,pitch=homePitch;
  const views=[];

  function start(){
    ColorManagement.enabled=false; // authored hex values go to the screen unchanged
    renderer=new WebGLRenderer({canvas:surface,antialias:true,alpha:true});
    renderer.setClearColor(0,0);renderer.setScissorTest(true);
    const plain=toon(null),shiny=toon(null,1),wraps={};
    const wrap=(a,b=a)=>wraps[a+b]??=(()=>{
      const t=new CanvasTexture(a===b?paint[a]:split(a,b));
      t.anisotropy=renderer.capabilities.getMaxAnisotropy();
      return toon(t);
    })();
    const outline=inkLine(ink);
    // Unfold the cap: top keeps x and z, sides continue outward by their drop.
    const shape=capGeo({w:.9,h:H,inset:.105,rad:.24,dish:'sph',depth:.018,lip:.035});
    const at=shape.attributes.position,uv=[],ringSize=28,half=.9/2-.105;
    for(let i=0;i<at.count;i++){
      const from=Math.floor(i/ringSize)*ringSize;
      let edge=0;
      for(let j=from;j<Math.min(from+ringSize,at.count);j++)edge=Math.max(edge,Math.abs(at.getX(j)));
      const k=i<ringSize*7&&edge?(half+(H-at.getY(i)))/edge:1;
      uv.push(at.getX(i)*k/EXT*.5+.5,.5-at.getZ(i)*k/EXT*.5);
    }
    shape.setAttribute('uv',new Float32BufferAttribute(uv,2));
    const caps={};
    for(const [id,color] of Object.entries(capColor))caps[id]=part(shape.clone(),color);
    const figures={F:figBeast(),Y:yewGuardian(),A:aspenBird()};
    const flatCap=(w,h,rad,color,p,lip=.02)=>part(capGeo({w,h,inset:.02,rad,dish:'flat',depth:0,lip}),color,p);
    const add=(scene,g,material,p,line=true)=>{
      for(const m of line?[outline,material]:[material]){
        const mesh=new Mesh(g,m);mesh.position.set(...p);scene.add(mesh);
      }
    };
    // a gives the figure, b gives the wrap or the cap color.
    const foot=flatCap(.932,.02,.245,ink,[0,.012,0],.002);
    function key(scene,a,b,kind,p=[0,0,0]){
      add(scene,foot,plain,p,false);
      add(scene,caps[b],kind==='figure'?plain:kind==='wrap'?wrap(a,b):wrap(b),p);
      if(kind!=='wrap')add(scene,figures[a],shiny,p);
    }
    for(const box of root.querySelectorAll('[data-look]')){
      const [kind,pairId]=box.dataset.look.split('-'),scene=new Scene();
      key(scene,pairId[0],pairId[1],kind);
      views.push({box,scene,center:new Vector3(0,.36,0),span:1.4});
    }
    // Crowded board: 28 keys, every figure on every wrap.
    const layout=['FF AA YY .. AF AA','YY FA FF AA YY FF','.. AA YA FF AY ..','FF YY AA .. FA YY','AF FF .. YF AA FF','AA .. YY FA .. YA'];
    const cells=layout.flatMap((row,r)=>row.split(' ').map((id,c)=>({id,p:[c-2.5,0,r-2.5]})));
    const base=[flatCap(6.62,.36,.5,'#a492e2',[0,-.4,0],.03),flatCap(6.5,.05,.46,'#f1edff',[0,-.055,0])];
    for(const {id,p:[x,,z]} of cells){
      base.push(flatCap(.95,.02,.2,'#ddd6f3',[x,-.012,z],.004));
      if(id==='..')base.push(flatCap(.5,.1,.11,'#fbf8ff',[x,0,z]),
        ...[[.3,.1],[.1,.3]].map(([w,d])=>part(new BoxGeometry(w,.05,d),'#a79ec0',[x,.12,z])));
      else base.push(flatCap(.97,.012,.24,'#b3a8d6',[x,.002,z+.045],.002));
    }
    const ground=mergeGeometries(base),boards={};
    for(const kind of ['wrap','figure','both']){
      const scene=boards[kind]=new Scene();
      add(scene,ground,plain,[0,0,0],false);
      for(const {id,p} of cells)if(id!=='..')key(scene,id[0],id[1],kind,p);
    }
    views.push({box:boardBox,get scene(){return boards[mode]},center:new Vector3(0,.12,0),board:true});
    ready=true;
  }

  const camera=new OrthographicCamera(-1,1,1,-1,.1,60);
  function draw(){
    queued=false;
    if(!active||!ready)return;
    const frame=root.getBoundingClientRect(),ratio=Math.min(2,devicePixelRatio);
    renderer.setPixelRatio(ratio);
    renderer.setSize(frame.width,frame.height,false);
    eye.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
    for(const v of views){
      const r=v.box.getBoundingClientRect(),aspect=r.width/r.height;
      const wide=6.62*(Math.abs(Math.cos(yaw))+Math.abs(Math.sin(yaw)));
      const tall=v.board?Math.max(wide*Math.sin(pitch)+1.3*Math.cos(pitch)+.2,(wide+.2)/aspect):Math.max(v.span,1.42/aspect);
      camera.top=tall/2;camera.bottom=-tall/2;camera.left=-tall*aspect/2;camera.right=tall*aspect/2;
      camera.position.copy(v.center).addScaledVector(eye,25);
      camera.lookAt(v.center);camera.updateProjectionMatrix();
      const box=[r.left-frame.left,frame.bottom-r.bottom,r.width,r.height];
      renderer.setViewport(...box);renderer.setScissor(...box);
      renderer.render(v.scene,camera);
    }
  }
  const request=()=>{if(!queued){queued=true;requestAnimationFrame(draw)}};
  function choose(next){
    mode=next;
    for(const b of root.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
    boardBox.setAttribute('aria-label','Crowded board, '+{wrap:'wraps only',figure:'figures only',both:'figures and wraps'}[mode]+'. Arrow keys rotate.');
    request();
  }
  for(const b of root.querySelectorAll('[data-mode]'))b.onclick=()=>choose(b.dataset.mode);
  function turn(y,p){yaw=y;pitch=Math.max(.35,Math.min(1.5,p));request()}
  $('figureHome').onclick=()=>turn(homeYaw,homePitch);
  let drag=null;
  for(const box of root.querySelectorAll('.spin')){
    box.addEventListener('pointerdown',e=>{
      if(drag||e.button)return;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch};box.setPointerCapture(e.pointerId);
    });
    box.addEventListener('pointermove',e=>{
      if(drag?.id===e.pointerId)turn(drag.yaw-(e.clientX-drag.x)*.008,drag.pitch+(e.clientY-drag.y)*.006);
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])box.addEventListener(type,()=>{drag=null});
  }
  boardBox.addEventListener('keydown',e=>{
    const move={ArrowLeft:[.15,0],ArrowRight:[-.15,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];
    if(move){e.preventDefault();turn(yaw+move[0],pitch+move[1])}
  });
  new ResizeObserver(request).observe(root);
  window.addEventListener('resize',request);
  return {show(on){
    active=on;
    if(!on)return;
    if(!ready){
      try{start()}catch(error){
        console.warn(error);$('figureError').hidden=false;return;
      }
    }
    choose(mode);
  }};
}
