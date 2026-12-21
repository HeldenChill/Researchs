// Keycap style board: 12 keycap styles on 6x6 grids.
import {THREE,flat,outlineMat,capGeo} from './flat.js';

// ---------- styles (market reference: profile x material x finish) ----------
const STY=[
 {name:'SA · PBT dye-sub',desc:'Tall sculpted rows, spherical dish. A retro, deep thock.',tags:'profile SA · PBT · sculpted',
  stage:'linear-gradient(#3a352b,#201d18)',cap:{h:.4,inset:.13,rad:.12,dish:'sph',depth:.04},sculpt:[.48,.4,.36,.36,.4,.44],
  key:{base:'#efe5cc',dim:'#b9a888',rim:'#fff8e8',rimAmt:.6},tree:{base:'#7ea65a',dim:'#4f6f39',rim:'#d9f0b0',rimAmt:.5},
  plate:{base:'#3b382f',dim:'#24221d'},case:{base:'#d6caae',dim:'#9b8f74'},outline:['#2a241b',.012],
  feel:{travel:.16,k:520,z:.42},sound:{kind:'thock',f:140,noise:1100,dec:.1}},
 {name:'MT3 · deep scoop',desc:'Tall with a very deep dish. A typewriter-era silhouette with strong row sculpt.',tags:'profile MT3 · PBT · deep dish',
  stage:'linear-gradient(#302520,#17110e)',cap:{h:.36,inset:.1,rad:.1,dish:'deep',depth:.05},sculpt:[.44,.36,.32,.32,.36,.4],
  key:{base:'#f1e7d4',dim:'#b8a07e'},tree:{base:'#d0693e',dim:'#8a3a1d'},
  plate:{base:'#2a1c14',dim:'#170f0b'},case:{base:'#5a3a2b',dim:'#33201a'},outline:['#1c120c',.012],
  feel:{travel:.18,k:480,z:.4},sound:{kind:'thock',f:120,noise:900,dec:.12}},
 {name:'Sunset hue shift',desc:'Warm cream in light, violet in shade, orange rim. Flat Kit\'s classic coloured-shadow look.',tags:'cel single · coloured shade · warm rim',
  stage:'linear-gradient(#ffb47a,#7a4aa0)',cap:{h:.4,inset:.12,rad:.1,dish:'sph',depth:.04},sculpt:[.48,.42,.38,.38,.42,.46],
  key:{base:'#fff0d6',dim:'#8a6fb5',edge:.02,rim:'#ff9a4d',rimAmt:.9,rimSize:.3,rimAlign:.8},tree:{base:'#9fd86b',dim:'#4f6aa0',edge:.02,rim:'#ffb65c',rimAmt:.9,rimSize:.3,rimAlign:.8},
  plate:{base:'#4a2d5e',dim:'#2a1a3a'},case:{base:'#ffd2a8',dim:'#9a6aa8'},outline:['#3a1f4a',.012],
  feel:{travel:.16,k:520,z:.42},sound:{kind:'thock',f:150,noise:1200,dec:.1}},
 {name:'Toon steps',desc:'Three hard light bands, posterised like a cartoon cel.',tags:'cel steps 3 · mint · thick ink',
  stage:'linear-gradient(#d6f5ea,#9fd8c8)',cap:{h:.4,inset:.12,rad:.1,dish:'sph',depth:.04},sculpt:[.48,.42,.38,.38,.42,.46],
  key:{base:'#f2fff9',dim:'#6fb8a4',steps:3},tree:{base:'#6fd36b',dim:'#2f7f4a',steps:3},
  plate:{base:'#3d7d6e',dim:'#245448'},case:{base:'#bff0e0',dim:'#6faa9a'},outline:['#123a30',.02],
  feel:{travel:.16,k:560,z:.4},sound:{kind:'pop',f:420,noise:2000,dec:.07}},
 {name:'Low-poly facets',desc:'Faceted caps: every polygon catches light on its own. Crystal and paper-craft feel.',tags:'flat normals · facets · cool',
  stage:'linear-gradient(160deg,#2b3a55,#141c2b)',cap:{h:.42,inset:.13,rad:.1,dish:'sph',depth:.05},sculpt:[.5,.44,.4,.4,.44,.48],facets:true,
  key:{base:'#cfe0ff',dim:'#4c5f8f',edge:.15,spec:'#ffffff',specSize:.2},tree:{base:'#8de08a',dim:'#2f6b48',edge:.15},
  plate:{base:'#1d2740',dim:'#111829'},case:{base:'#8ea4d6',dim:'#3d4c78'},
  feel:{travel:.16,k:600,z:.4},sound:{kind:'clack',f:800,noise:3200,dec:.05}},
 {name:'Moonlit night',desc:'Dark navy caps under a cold moon. Strong cyan rim outlines every silhouette.',tags:'cel single · strong rim · night',
  stage:'radial-gradient(circle at 70% 10%,#2c3f6b,#080c18)',cap:{h:.4,inset:.11,rad:.09,dish:'cyl',depth:.04},sculpt:[.46,.4,.36,.36,.4,.44],
  key:{base:'#3a4a78',dim:'#141a33',rim:'#7fe6ff',rimAmt:1,rimSize:.32,rimAlign:.2,rimSmooth:.05},tree:{base:'#2f6e5a',dim:'#0e2a22',rim:'#a8ffcf',rimAmt:1,rimSize:.32,rimAlign:.2,rimSmooth:.05},
  plate:{base:'#0c1226',dim:'#060914'},case:{base:'#1f2a4d',dim:'#0b1022',rim:'#7fe6ff',rimAmt:.6},outline:['#02040a',.01],
  feel:{travel:.16,k:520,z:.45},sound:{kind:'thock',f:130,noise:1000,dec:.1}},
 {name:'Candy gloss',desc:'Saturated candy colours, a big hard highlight and a white ink line.',tags:'hard specular · white outline · glossy',
  stage:'linear-gradient(160deg,#ffd6ec,#ffe9b8)',cap:{h:.42,inset:.14,rad:.16,dish:'sph',depth:.04},sculpt:[.5,.44,.4,.4,.44,.48],
  key:{base:'#ff6fae',dim:'#c0306f',spec:'#ffffff',specSize:.42,specSmooth:0},tree:{base:'#6be07a',dim:'#2b9a48',spec:'#ffffff',specSize:.42,specSmooth:0},
  plate:{base:'#ffa6cf',dim:'#e070a6'},case:{base:'#ffe07a',dim:'#e0a83a',spec:'#ffffff',specSize:.3},outline:['#ffffff',.022],
  feel:{travel:.16,k:420,z:.32},sound:{kind:'pop',f:520,noise:2400,dec:.07}},
 {name:'Inked comic',desc:'Paper white and solid black shade with a heavy ink line. Reads like a printed panel.',tags:'two tone · heavy outline · high contrast',
  stage:'repeating-radial-gradient(circle at 30% 30%,#f4eee0 0 3px,#e9e1cf 3px 6px)',cap:{h:.4,inset:.12,rad:.1,dish:'sph',depth:.04},sculpt:[.48,.42,.38,.38,.42,.46],
  key:{base:'#fbf7ec',dim:'#2a2a2a',edge:.005,offset:.35},tree:{base:'#7ccf5c',dim:'#1f3a18',edge:.005,offset:.35},
  plate:{base:'#2a2a2a',dim:'#111111'},case:{base:'#fbf7ec',dim:'#2a2a2a',edge:.005,offset:.35},outline:['#0a0a0a',.03],
  feel:{travel:.16,k:600,z:.38},sound:{kind:'clack',f:600,noise:2800,dec:.06}},
 {name:'Desert height gradient',desc:'Sand tops fading to terracotta at the base. The height gradient does the work.',tags:'height gradient · warm · sculpted',
  stage:'linear-gradient(#f7d9a8,#c9774a)',cap:{h:.4,inset:.12,rad:.1,dish:'sph',depth:.04},sculpt:[.48,.42,.38,.38,.42,.46],
  key:{base:'#f6dfb4',dim:'#c58f63',grad:'#b4512f',gradAmt:1,gradTop:.32,gradSize:.32},tree:{base:'#9ac66a',dim:'#5e7f3a',grad:'#3f6a3a',gradAmt:1,gradTop:.32,gradSize:.32},
  plate:{base:'#8a4a2c',dim:'#5a2c18'},case:{base:'#e9b787',dim:'#a8653e',grad:'#8a3f22',gradAmt:1,gradTop:-.05,gradSize:.35},outline:['#4a2412',.01],
  feel:{travel:.17,k:500,z:.44},sound:{kind:'thock',f:135,noise:1000,dec:.11}},
 {name:'Pastel dream (extra layer)',desc:'Three soft tones: a second shade layer adds a deeper band in the darkest corners.',tags:'cel + extra layer · pastel · soft',
  stage:'linear-gradient(160deg,#e6defc,#fde3ef)',cap:{h:.4,inset:.11,rad:.09,dish:'cyl',depth:.04},sculpt:[.46,.4,.36,.36,.4,.44],
  key:{base:'#fdf6ff',dim:'#c9b8f0',dim2:'#8f7ac8',edge:.06,offset2:-.5,rim:'#ffffff',rimAmt:.6},tree:{base:'#c8f2c2',dim:'#86c79a',dim2:'#4f8f7a',edge:.06,offset2:-.5},
  plate:{base:'#bfaee8',dim:'#8f7ac8'},case:{base:'#f5ecff',dim:'#c9b8f0',dim2:'#8f7ac8'},outline:['#6a5a9a',.01],
  feel:{travel:.16,k:480,z:.45},sound:{kind:'pop',f:560,noise:2600,dec:.06}},
 {name:'Jade and gold',desc:'Carved jade caps with a soft sheen and a gold rim light. Calm, precious, ancient.',tags:'stone · soft specular · gold rim',
  stage:'radial-gradient(circle at 50% 30%,#2a3a30,#0c120e)',cap:{h:.4,inset:.12,rad:.1,dish:'sph',depth:.04},sculpt:[.48,.42,.38,.38,.42,.46],
  key:{base:'#9fd8bf',dim:'#2f6f5a',spec:'#e8fff4',specSize:.3,specSmooth:.8,rim:'#ffd36a',rimAmt:.8,rimSize:.28},tree:{base:'#5fbf5a',dim:'#1f5a2a',spec:'#f0ffe0',specSize:.3,specSmooth:.8,rim:'#ffd36a',rimAmt:.8,rimSize:.28},
  plate:{base:'#1a2620',dim:'#0c1410'},case:{base:'#c9a24a',dim:'#6e5420',spec:'#fff1b0',specSize:.25},outline:['#0a140f',.01],
  feel:{travel:.15,k:640,z:.38},sound:{kind:'clack',f:900,noise:3800,dec:.05}},
 {name:'Autumn forest',desc:'Olive caps, trees in fire colours, warm rim and a deeper second shade.',tags:'extra layer · warm rim · seasonal',
  stage:'linear-gradient(#5a4a2a,#241b10)',cap:{h:.4,inset:.11,rad:.09,dish:'cyl',depth:.04},sculpt:[.46,.4,.36,.36,.4,.44],
  key:{base:'#c8c08a',dim:'#7a6f3a',dim2:'#4a3f20',offset2:-.4,rim:'#ffcf7a',rimAmt:.7},tree:{base:'#f08a3a',dim:'#a8401f',dim2:'#6a2010',offset2:-.4,rim:'#ffe08a',rimAmt:.8},
  plate:{base:'#3a2a18',dim:'#20160c'},case:{base:'#8a6a3a',dim:'#4a3820'},outline:['#1a1208',.012],
  feel:{travel:.16,k:500,z:.42},sound:{kind:'thock',f:125,noise:950,dec:.11}},
];

const N=6,PITCH=1;
const TREES=new Set(['1,1','1,2','2,1','2,2','2,3','3,2','4,4','0,5','5,0']);
const KEYS=['QWERTY','ASDFGH','ZXCVBN'];
const richness=(r,c)=>TREES.has(r+','+c)?1:.35+.13*((r*3+c*5)%5); // example soil values

// Soft contact shadow under each cap (flat-shaded scenes still need grounding).
const blobTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
 const r=g.createRadialGradient(32,32,4,32,32,32);r.addColorStop(0,'rgba(0,0,0,.55)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64);
 return new THREE.CanvasTexture(c)})();
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
 const r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);
 return new THREE.CanvasTexture(c)})();

function sproutMesh(m){
 const g=new THREE.Group();
 const stem=new THREE.Mesh(new THREE.CylinderGeometry(.012,.016,.18,6),m.stem);stem.position.y=.09;g.add(stem);
 for(const s of [-1,1]){const leaf=new THREE.Mesh(new THREE.SphereGeometry(.06,10,8),m.leaf);leaf.scale.set(1,.35,.55);leaf.position.set(s*.05,.17,0);leaf.rotation.z=-s*.5;g.add(leaf)}
 return g;
}

function buildBoard(st){
 const scene=new THREE.Scene(),keys=[];
 const mk=o=>flat(o);
 const M={key:mk(st.key),tree:mk(st.tree),plate:mk(st.plate),case:mk(st.case),
  skirt:st.skirt?mk(st.skirt):null,stem:st.stem?mk(st.stem):null,
  sproutStem:mk({base:'#4d8f35',dim:'#2c5a1d'}),leaf:mk({base:'#79d05e',dim:'#3e8a2e',rim:'#e6ffd0',rimAmt:.6})};
 const ol=st.outline?outlineMat(st.outline[0],st.outline[1]):null;
 const W=N*PITCH+.5;
 const caseG=capGeo({w:W,h:.4,inset:0,rad:.25,dish:'flat',depth:0,lip:.04});
 const caseMesh=new THREE.Mesh(caseG,[M.case,M.plate]);caseMesh.position.y=-.4;scene.add(caseMesh);
 if(ol){const o=new THREE.Mesh(caseG,ol);o.position.copy(caseMesh.position);scene.add(o)}
 const geoCache={};
 const geo=h=>geoCache[h]??=(g=>st.facets?(g=g.toNonIndexed(),g.computeVertexNormals(),g):g)(capGeo({...st.cap,h}));
 for(let r=0;r<N;r++)for(let c=0;c<N;c++){
  const tree=TREES.has(r+','+c),h=st.sculpt?st.sculpt[r]:st.cap.h,rich=richness(r,c);
  const x=(c-(N-1)/2)*PITCH,z=(r-(N-1)/2)*PITCH;
  const root=new THREE.Group();root.position.set(x,0,z);scene.add(root);
  const blob=new THREE.Mesh(new THREE.PlaneGeometry(1.05,1.05),new THREE.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false}));
  blob.rotation.x=-Math.PI/2;blob.position.y=.003;root.add(blob);
  if(st.glow){const gl=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowTex,color:st.glow,transparent:true,opacity:.25+.75*rich,blending:THREE.AdditiveBlending,depthWrite:false}));
   gl.rotation.x=-Math.PI/2;gl.position.y=.006;root.add(gl)}
  if(M.stem){const sh=.05+.2*rich,s=new THREE.Mesh(new THREE.BoxGeometry(.14,sh,.14),M.stem);s.position.y=sh/2;root.add(s);
   const cross=new THREE.Mesh(new THREE.BoxGeometry(.22,.04,.05),M.stem);cross.position.y=sh;root.add(cross)}
  const cap=new THREE.Group();root.add(cap);
  const mats=tree?[M.tree,M.tree]:M.skirt?[M.skirt,M.key]:[M.key,M.key];
  const mesh=new THREE.Mesh(geo(h),mats);mesh.renderOrder=mats[0].transparent?2:0;cap.add(mesh);
  if(ol&&!(tree&&st.tree.opacity)){const o=new THREE.Mesh(geo(h),ol);cap.add(o)}
  if(st.sprout&&tree){const s=sproutMesh({stem:M.sproutStem,leaf:M.leaf});s.scale.setScalar(h/.3);cap.add(s)}
  mesh.userData.key={r,c};
  keys.push({r,c,cap,mesh,y:0,v:0,down:false,sq:0});
 }
 return {scene,keys};
}

// ---------- page ----------
const grid=document.getElementById('grid');
grid.innerHTML=STY.map((s,i)=>'<section class="card" tabindex="0" data-i="'+i+'"><h2><span>'+(i+1)+'</span>'+s.name+'</h2><p>'+s.desc+'</p><div class="tags">'+s.tags+'</div><div class="stage" style="background:'+s.stage+'"></div></section>').join('');
const renderer=new THREE.WebGLRenderer({canvas:document.getElementById('gl'),antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setClearColor(0x000000,0);
const views=[...document.querySelectorAll('.card')].map((card,i)=>{
 const b=buildBoard(STY[i]),cam=new THREE.PerspectiveCamera(32,1,.1,100);
 return {card,stage:card.querySelector('.stage'),st:STY[i],...b,cam,yaw:-.55,pitch:.82,dist:15.5};
});
function place(v){const {yaw,pitch,dist}=v;v.cam.position.set(Math.sin(yaw)*Math.cos(pitch)*dist,Math.sin(pitch)*dist,Math.cos(yaw)*Math.cos(pitch)*dist);v.cam.lookAt(0,-.1,0)}
views.forEach(place);

// ---------- sound ----------
let ac=null,NB=null,soundOn=true;
const sndBtn=document.getElementById('snd');
sndBtn.onclick=()=>{soundOn=!soundOn;sndBtn.textContent=soundOn?'Sound on':'Sound off';sndBtn.setAttribute('aria-pressed',soundOn)};
function play(s,up){
 if(!soundOn)return;
 ac=ac||new AudioContext();
 if(!NB){NB=ac.createBuffer(1,ac.sampleRate*.2,ac.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 const t=ac.currentTime,out=ac.createGain();out.gain.value=up?.3:.8;out.connect(ac.destination);
 const n=ac.createBufferSource();n.buffer=NB;
 const fl=ac.createBiquadFilter();fl.type=s.kind==='thock'?'lowpass':'bandpass';fl.frequency.value=s.noise*(up?1.3:1);fl.Q.value=s.kind==='click'?6:1.2;
 const ng=ac.createGain();ng.gain.setValueAtTime(.0001,t);ng.gain.exponentialRampToValueAtTime(s.kind==='click'?.9:.5,t+.003);ng.gain.exponentialRampToValueAtTime(.0001,t+s.dec);
 n.connect(fl).connect(ng).connect(out);n.start(t);n.stop(t+.2);
 const o=ac.createOscillator(),og=ac.createGain();o.type=s.kind==='clack'?'triangle':'sine';
 o.frequency.setValueAtTime(s.f*(up?1.25:1),t);o.frequency.exponentialRampToValueAtTime(s.f*.6,t+s.dec);
 og.gain.setValueAtTime(.0001,t);og.gain.exponentialRampToValueAtTime(s.kind==='click'?.08:.35,t+.004);og.gain.exponentialRampToValueAtTime(.0001,t+s.dec*1.4);
 o.connect(og).connect(out);o.start(t);o.stop(t+.25);
}

// ---------- interaction ----------
let active=views[0];
const setActive=v=>{views.forEach(x=>x.card.classList.toggle('active',x===v));active=v};
setActive(views[0]);
function press(v,k,down){if(!k||k.down===down)return;k.down=down;play(v.st.sound,!down)}
const ray=new THREE.Raycaster();
function pick(v,e){
 const r=v.stage.getBoundingClientRect();
 ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),v.cam);
 const hit=ray.intersectObjects(v.keys.map(k=>k.mesh),false)[0];
 return hit?v.keys.find(k=>k.mesh===hit.object):null;
}
for(const v of views){
 let drag=null;
 v.stage.addEventListener('pointerdown',e=>{
  setActive(v);drag={x:e.clientX,y:e.clientY,yaw:v.yaw,pitch:v.pitch,moved:false,key:pick(v,e)};
  v.stage.setPointerCapture(e.pointerId);if(drag.key)press(v,drag.key,true);
 });
 v.stage.addEventListener('pointermove',e=>{
  if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.moved&&Math.abs(dx)+Math.abs(dy)>6){drag.moved=true;if(drag.key){press(v,drag.key,false);drag.key=null}}
  if(drag.moved){v.yaw=drag.yaw-dx*.008;v.pitch=Math.min(1.45,Math.max(.25,drag.pitch+dy*.006));place(v)}
 });
 const end=()=>{if(drag&&drag.key)press(v,drag.key,false);drag=null};
 v.stage.addEventListener('pointerup',end);v.stage.addEventListener('pointercancel',end);
 v.card.addEventListener('focus',()=>setActive(v));
}
function keyOf(e){
 if(e.ctrlKey||e.metaKey||e.altKey||!e.code.startsWith('Key'))return null;
 const ch=e.code.slice(3),r=KEYS.findIndex(row=>row.includes(ch));
 return r<0?null:active.keys.find(k=>k.r===r&&k.c===KEYS[r].indexOf(ch));
}
addEventListener('keydown',e=>{if(e.repeat)return;const k=keyOf(e);if(k){e.preventDefault();press(active,k,true)}});
addEventListener('keyup',e=>{const k=keyOf(e);if(k)press(active,k,false)});

// ---------- loop: damped springs give the press its bottom-out and rebound ----------
let last=performance.now();
function frame(now){
 const dt=Math.min(.033,(now-last)/1000);last=now;
 const cv=renderer.domElement;
 if(cv.width!==Math.round(innerWidth*renderer.getPixelRatio())||cv.height!==Math.round(innerHeight*renderer.getPixelRatio()))renderer.setSize(innerWidth,innerHeight,false);
 renderer.setScissorTest(false);renderer.clear();renderer.setScissorTest(true);
 for(const v of views){
  const f=v.st.feel,c=2*Math.sqrt(f.k)*f.z;
  for(const k of v.keys){
   const target=k.down?-f.travel:0,kk=k.down?f.k*2.2:f.k; // press is stiff, release springs back with overshoot
   k.v+=(-(k.y-target)*kk-k.v*(k.down?2*Math.sqrt(kk):c))*dt;k.y+=k.v*dt;
   k.cap.position.y=k.y;
   if(f.squash){const q=Math.max(0,-k.y/f.travel)*f.squash;k.cap.scale.set(1+q,1-q*.8,1+q)}
  }
  const r=v.stage.getBoundingClientRect();
  if(r.bottom<0||r.top>innerHeight)continue;
  v.cam.aspect=r.width/r.height;v.cam.updateProjectionMatrix();
  renderer.setViewport(r.left,innerHeight-r.bottom,r.width,r.height);
  renderer.setScissor(r.left,innerHeight-r.bottom,r.width,r.height);
  renderer.render(v.scene,v.cam);
 }
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
