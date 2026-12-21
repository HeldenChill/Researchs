// Keycap grid: SA style. Every cell is a socket with a switch (soil); keycaps sit only on tree cells.
import {THREE,flat,outlineMat,capGeo} from './flat.js';

const N=6,P=1; // grid size and cell pitch
// Example values, not simulation output.
const TREES={'1,1':['Oak','#6f9a4c','#46652f'],'1,2':['Willow','#8fbf72','#5b8248'],'2,1':['Aspen','#c9c25a','#8a8236'],
 '2,2':['Fig','#c97a4a','#86482a'],'2,3':['Yew','#4f7a52','#2e4a31'],'3,2':['Elder','#9a86c2','#62528a'],
 '4,4':['Linden','#7fb35a','#507a36'],'0,5':['Pine','#3f7a6a','#244a40'],'5,0':['Birch','#efe8d2','#b5ab8e']};
const rich=(r,c)=>TREES[r+','+c]?.92:+(.2+.16*((r*3+c*5)%5)).toFixed(2);
const LED='#ffb347'; // warm backlight
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
 const r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.6,'rgba(255,255,255,.35)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);
 return new THREE.CanvasTexture(c)})();

const canvas=document.getElementById('stage');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setClearColor(0,0);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,1,60);
let yaw=-.5,pitch=.86,dist=17;
const place=()=>{cam.position.set(Math.sin(yaw)*Math.cos(pitch)*dist,Math.sin(pitch)*dist,Math.cos(yaw)*Math.cos(pitch)*dist);cam.lookAt(0,0,0)};place();

const ink=outlineMat('#2a241b',.012);
const M={
 slab:flat({base:'#d6caae',dim:'#9b8f74'}),
 rail:flat({base:'#e9dfc6',dim:'#a99b7c',rim:'#fff8e8',rimAmt:.4}),
 housing:flat({base:'#3b3a36',dim:'#1f1e1b',spec:'#8a8a84',specSize:.15}),
 housingTop:flat({base:'#cfcabd',dim:'#8a8476',opacity:.55}),
 stem:flat({base:'#f3efe6',dim:'#a9a395'}),
 floor:flat({base:'#2e2c28',dim:'#1c1b18'}), // neutral dark socket floor so the backlight reads // plain switch stem, same in every cell
 hover:new THREE.MeshBasicMaterial({color:'#ffd35a'}),
};
const add=(g,m,x=0,y=0,z=0,parent=scene)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o};

// Board: slab, then soil floor per cell, then raised rails on every cell edge.
const W=N*P;
const slabG=capGeo({w:W+.7,h:.45,inset:0,rad:.25,dish:'flat',depth:0,lip:.04});
add(slabG,[M.slab,M.slab],0,-.5);add(slabG,ink,0,-.5);
const RAIL_H=.14,RAIL_W=.09;
for(let i=0;i<=N;i++){
 const t=(i-N/2)*P;
 add(new THREE.BoxGeometry(W+RAIL_W,RAIL_H,RAIL_W),M.rail,0,RAIL_H/2-.05,t);
 add(new THREE.BoxGeometry(RAIL_W*.98,RAIL_H+.012,W+RAIL_W*.98),M.rail,t,(RAIL_H+.012)/2-.05,0); // a hair taller: no shared top where rails cross
}
const cells=[];
const capG=capGeo({w:.78,h:.4,inset:.12,rad:.11,dish:'sph',depth:.04});
const stemG=[new THREE.BoxGeometry(.2,1,.06),new THREE.BoxGeometry(.06,1,.2)];
for(let r=0;r<N;r++)for(let c=0;c<N;c++){
 const x=(c-(N-1)/2)*P,z=(r-(N-1)/2)*P,q=rich(r,c),tree=TREES[r+','+c];
 const root=new THREE.Group();root.position.set(x,0,z);scene.add(root);
 const floor=add(new THREE.BoxGeometry(P-RAIL_W*1.2,.1,P-RAIL_W*1.2),flat({base:'#2e2c28',dim:'#1c1b18',emit:'#'+new THREE.Color(LED).multiplyScalar(.08+.55*q).getHexString()}),0,-.07,0,root);
 // Backlight: soft glow in the socket plus an LED on the switch. Brightness = soil richness.
 const glow=add(new THREE.PlaneGeometry(P*.86,P*.86),new THREE.MeshBasicMaterial({map:glowTex,color:LED,transparent:true,opacity:Math.min(1,.1+1.4*q),blending:THREE.AdditiveBlending,depthWrite:false}),0,-.015,0,root);
 glow.rotation.x=-Math.PI/2;
 add(new THREE.BoxGeometry(.08,.03,.05),new THREE.MeshBasicMaterial({color:new THREE.Color(LED).multiplyScalar(.35+.65*q)}),0,.075,-.17,root); // top at -.02, clear of slab top -.05
 // Switch housing: dark bottom, smoky top, like a mechanical switch.
 add(new THREE.BoxGeometry(.46,.12,.46),M.housing,0,.01,0,root);
 add(new THREE.BoxGeometry(.4,.08,.4),M.housingTop,0,.11,0,root);
 // Stem: a plain plus-shaped post.
 const stemH=.2,stem=new THREE.Group();root.add(stem);
 for(const g of stemG){const s=add(g,M.stem,0,0,0,stem);s.scale.y=stemH;s.position.y=.08+stemH/2}
 let cap=null;
 if(tree){
  const m=flat({base:tree[1],dim:tree[2],rim:'#fff8e8',rimAmt:.5});
  cap=new THREE.Group();cap.position.y=.08+stemH-.06;root.add(cap);
  add(capG,[m,m],0,0,0,cap);add(capG,ink,0,0,0,cap);
 }
 // Hover frame sits on the rails of this cell.
 const hv=new THREE.Group();hv.visible=false;root.add(hv);
 for(const [w,d,ox,oz] of [[P,.05,0,-P/2],[P,.05,0,P/2],[.05,P,-P/2,0],[.05,P,P/2,0]])add(new THREE.BoxGeometry(w+.04,.03,d+.04),M.hover,ox,RAIL_H-.03,oz,hv);
 cells.push({r,c,q,tree,root,stem,cap,floor,hv,y:0,v:0,down:false,pick:[floor,...stem.children,...(cap?cap.children:[])]});
}

// ---------- info ----------
const info=document.getElementById('info'),legend=info.querySelector('.legend:last-child').outerHTML;
function show(k){
 const pct=Math.round(k.q*100);
 info.innerHTML='<h2>'+(k.tree?k.tree[0]+' tree':'Empty cell')+'</h2><dl><dt>Cell</dt><dd>row '+(k.r+1)+', col '+(k.c+1)+'</dd>'+
  '<dt>Keycap</dt><dd>'+(k.tree?'yes, '+k.tree[0]:'none, bare switch')+'</dd>'+
  '<dt>Soil</dt><dd>'+pct+'% Potential<div class="bar"><i style="width:'+pct+'%"></i></div></dd></dl>'+legend;
}

// ---------- sound (SA thock) ----------
let ac=null,NB=null;
function thock(up,soft){
 ac=ac||new AudioContext();
 if(!NB){NB=ac.createBuffer(1,ac.sampleRate*.2,ac.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 const t=ac.currentTime,out=ac.createGain();out.gain.value=(up?.3:.8)*(soft?.5:1);out.connect(ac.destination);
 const n=ac.createBufferSource();n.buffer=NB;const fl=ac.createBiquadFilter();fl.type='lowpass';fl.frequency.value=soft?2200:1100;
 const ng=ac.createGain();ng.gain.setValueAtTime(.0001,t);ng.gain.exponentialRampToValueAtTime(.5,t+.003);ng.gain.exponentialRampToValueAtTime(.0001,t+.1);
 n.connect(fl).connect(ng).connect(out);n.start(t);n.stop(t+.2);
 const o=ac.createOscillator(),og=ac.createGain();const f=soft?320:140;
 o.frequency.setValueAtTime(f*(up?1.25:1),t);o.frequency.exponentialRampToValueAtTime(f*.6,t+.1);
 og.gain.setValueAtTime(.0001,t);og.gain.exponentialRampToValueAtTime(.35,t+.004);og.gain.exponentialRampToValueAtTime(.0001,t+.14);
 o.connect(og).connect(out);o.start(t);o.stop(t+.25);
}

// ---------- input ----------
const ray=new THREE.Raycaster();
const all=cells.flatMap(k=>k.pick.map(m=>(m.userData.cell=k,m)));
function pick(e){
 const b=canvas.getBoundingClientRect();
 ray.setFromCamera(new THREE.Vector2((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1),cam);
 const h=ray.intersectObjects(all,false)[0];return h?h.object.userData.cell:null;
}
let hover=null,drag=null;
const setHover=k=>{if(hover)hover.hv.visible=false;hover=k;if(k){k.hv.visible=true;show(k)}};
const press=(k,d)=>{if(!k||k.down===d)return;k.down=d;thock(!d,!k.tree)};
canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,yaw,pitch,moved:false,k:pick(e)};canvas.setPointerCapture(e.pointerId);if(drag.k){setHover(drag.k);press(drag.k,true)}});
canvas.addEventListener('pointermove',e=>{
 if(!drag){setHover(pick(e));return}
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!drag.moved&&Math.abs(dx)+Math.abs(dy)>6){drag.moved=true;if(drag.k){press(drag.k,false);drag.k=null}}
 if(drag.moved){yaw=drag.yaw-dx*.008;pitch=Math.min(1.45,Math.max(.3,drag.pitch+dy*.006));place()}
});
const end=()=>{if(drag&&drag.k)press(drag.k,false);drag=null};
canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
canvas.addEventListener('pointerleave',()=>{if(!drag)setHover(null)});

// ---------- loop: spring press (SA feel) ----------
let last=performance.now();
function frame(now){
 const dt=Math.min(.033,(now-last)/1000);last=now;
 const w=canvas.clientWidth,h=canvas.clientHeight;
 if(canvas.width!==Math.round(w*renderer.getPixelRatio())||canvas.height!==Math.round(h*renderer.getPixelRatio())){renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
 for(const k of cells){
  const travel=k.tree?.16:.06,target=k.down?-travel:0,kk=k.down?1150:520,damp=k.down?2*Math.sqrt(kk):2*Math.sqrt(kk)*.42;
  k.v+=(-(k.y-target)*kk-k.v*damp)*dt;k.y+=k.v*dt;
  k.stem.position.y=k.y;if(k.cap)k.cap.position.y=.08+.2-.06+k.y;
 }
 renderer.render(scene,cam);requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
