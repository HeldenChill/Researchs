// The 3D board of the pixel demo. breach.js keeps the game and draws its 2D effects. This says where each cell
// stands on screen, and draws the land and the trees with three.js on the stage's own pixel grid.
// At the first view (yaw 45, pitch 30) the land matches the flat art but for a few hundred pixels on the slab rim.
import * as THREE from 'three';
import {N,CLIFF,LAND,earth,DEEP} from './land.js';
import {cellTile,cellWall,drawn} from './ground-art.js';
import {canvas,mix,random} from './pixel-trees.js';
import {between,easeInQuad,easeOutCubic,easeInOutCubic} from './pixel-fx.js';
import {model} from './trees3d.js';

THREE.ColorManagement.enabled=false; // colors pass through as drawn

const DEG=Math.PI/180,YAW=45,PITCH=30,S=32*Math.SQRT2,PX=1/S,UP=PX/Math.cos(PITCH*DEG); // S = screen pixels per cell side; PX, UP = one art pixel across and upright
const H=Math.SQRT1_2,CLIFFH=CLIFF*UP,DARKEN=.69,$=id=>document.getElementById(id),calm=matchMedia('(prefers-reduced-motion: reduce)');

// ---------- camera ----------
let yaw=YAW,pitch=PITCH,glide=null,request=()=>{},size={w:2,h:2,ox:0,oy:0},zoom=1;
const camera=new THREE.OrthographicCamera(),middle=new THREE.Vector3(N/2,0,N/2),R=new THREE.Vector3(),D=new THREE.Vector3(),v=new THREE.Vector3(); // R, D = screen right and screen down, on the ground
function aim(){
  const y=yaw*DEG,p=pitch*DEG,{w,h,ox,oy}=size,cx=ox+32,cy=oy+96;
  // Looking from higher up the board grows taller, so it steps back a little.
  zoom=pitch>PITCH?Math.min(1,cy/(192*Math.sin(p)+45*Math.cos(p)),(h-cy)/(192*Math.sin(p)+30)):1;
  const k=S*zoom;Object.assign(camera,{left:-cx/k,right:(w-cx)/k,top:cy/k,bottom:-(h-cy)/k,near:.1,far:100});
  camera.position.set(Math.cos(p)*Math.sin(y),Math.sin(p),Math.cos(p)*Math.cos(y)).multiplyScalar(40).add(middle);
  camera.lookAt(middle);camera.updateMatrixWorld();camera.updateProjectionMatrix();
  R.set(Math.cos(y),0,-Math.sin(y));D.set(Math.sin(y),0,Math.cos(y));
}
const project=(x,z)=>{v.set(x,0,z).project(camera);return [(v.x+1)/2*size.w,(1-v.y)/2*size.h]};
const still=()=>yaw===YAW&&pitch===PITCH;
function go(y,p){
  if(calm.matches){yaw=y;pitch=p;glide=null}else glide={from:[yaw,pitch],to:[y,p],at:performance.now()};
  request();
}
function step(){
  if(!glide)return;const u=Math.min(1,(performance.now()-glide.at)/380),e=easeInOutCubic(u),{from,to}=glide;
  yaw=from[0]+(to[0]-from[0])*e;pitch=from[1]+(to[1]-from[1])*e;if(u>=1)glide=null;else request();
}
// Art pixels of the first view, from the middle of a cell, to ground units.
const ground=(dx,dy)=>[(dx+2*dy)*PX*H,(2*dy-dx)*PX*H];
// Screen pixels of the current view to ground units.
const fromScreen=(sx,sy)=>{const a=sx/(S*zoom),b=sy/(S*zoom*Math.sin(pitch*DEG));return [R.x*a+D.x*b,R.z*a+D.z*b]};

// ---------- textures of the land ----------
const texture=c=>Object.assign(new THREE.CanvasTexture(c),{magFilter:THREE.NearestFilter,minFilter:THREE.NearestFilter,generateMipmaps:false,flipY:false,colorSpace:THREE.NoColorSpace});
const made=new Map(),keep=(key,paint)=>{if(!made.has(key))made.set(key,texture(paint()));return made.get(key)};
// The 2D tile, with its edge colors spread over the empty corners. turn = quarter turns of the board: a ground is painted as seen from there, so its sign stands upright, then laid back.
const face=(i,lv,key,turn)=>keep('top'+[i,lv,key,turn],()=>{
  const c=canvas(64,32),g=c.getContext('2d');cellTile(g,i,key,lv,0,0,turn);const d=g.getImageData(0,0,64,32),p=d.data;
  for(let r=0;r<32;r++){const from=Math.min(r,30);let a=0,b=63;while(!p[(from*64+a)*4+3])a++;while(!p[(from*64+b)*4+3])b--;
    for(let x=0;x<64;x++){const k=(from*64+Math.max(a,Math.min(b,x)))*4;p.copyWithin((r*64+x)*4,k,k+4)}}
  if(turn){ // twice the rows, so no column of the picture is lost
    const seen=new Uint32Array(p.buffer),laid=canvas(64,64),pen=laid.getContext('2d'),out=pen.createImageData(64,64),to=new Uint32Array(out.data.buffer);
    for(let y=0;y<64;y++)for(let x=0;x<64;x++){let a=x-31.5,b=y-31.5;for(let k=0;k<turn;k++)[a,b]=[-b,a];to[y*64+x]=seen[Math.floor((b+31.5)/2)*64+a+31.5]}
    pen.putImageData(out,0,0);return laid;
  }
  g.putImageData(d,0,0);return c;
});
// Sides are 64 wide: the left half lit, the right half in shade, as the art paints its two front sides.
// The slab's outer side, with the same seams and grass edge as the 2D board. axis = which way the side runs.
const outer=(i,lv,axis,key)=>keep('out'+[i,lv,axis,key],()=>{
  const cx=i%N,cy=Math.floor(i/N),rnd=random(i*31+3),hang=Array.from({length:64},()=>2+Math.floor(rnd()*3)),skip=axis==='x'&&cy===N-1?32:0,c=canvas(64,CLIFF),g=c.getContext('2d');
  for(let x=0;x<32;x++){const run=axis==='z'?cx*32+x:cy*32+32+x;for(let y=1;y<=CLIFF;y++)for(const right of [false,true]){g.fillStyle=earth(lv,run,right,y,hang[skip+x],drawn(key));g.fillRect(x+(right?32:0),y-1,1,1)}}
  return c;
});
// A side between two tiles, seen only while one of them is pressed or jumps.
const inner=lv=>keep('in'+lv,()=>{const c=canvas(64,CLIFF),g=c.getContext('2d');g.fillStyle='#090b0e';g.fillRect(0,0,64,CLIFF);g.fillStyle=mix(LAND[lv][3],'#0c0f16',.35);g.fillRect(0,0,64,6);return c});
const column=(lv,key)=>keep('wall'+[key?'':lv,key],()=>cellWall(key,lv));

// ---------- materials ----------
const VERT='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const BAYER='float bayer(vec2 p){const float m[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);ivec2 q=ivec2(mod(p,4.));return (m[q.y*4+q.x]+.5)/16.;}';
const NIGHT='const vec3 NIGHT=vec3(.043,.051,.067);';
const TOP=BAYER+NIGHT+`uniform sampler2D map;uniform vec4 frame,fill;uniform float dim,alpha;varying vec2 vUv;
void main(){float d=min(min(vUv.x,1.-vUv.x),min(vUv.y,1.-vUv.y));
 if(alpha<1.&&!(d>=1./32.&&d<1./16.&&frame.a>0.)&&bayer(gl_FragCoord.xy)>=alpha)discard; // the frame of a glass tile stays solid
 vec3 c=texture2D(map,vec2(32.+(vUv.x-vUv.y)*32.,(vUv.x+vUv.y)*16.)/vec2(64.,32.)).rgb;
 if(d>=1./32.){c=mix(c,fill.rgb,fill.a);if(d<1./16.)c=mix(c,frame.rgb,frame.a);}
 gl_FragColor=vec4(mix(c,NIGHT,dim),1.);}`;
const SIDE=BAYER+NIGHT+`uniform sampler2D map;uniform float high,rows,shift,dim,alpha;varying vec2 vUv;
void main(){if(alpha<1.&&bayer(gl_FragCoord.xy)>=alpha)discard;
 vec3 c=texture2D(map,vec2(shift+vUv.x*.5,(min(floor(vUv.y*high+.5),high-1.)+.5)/rows)).rgb; /* +.5: rows step like the art's 2 to 1 slant */
 gl_FragColor=vec4(mix(c,NIGHT,dim),1.);}`;
// vRel = art pixels from the middle of the shape on screen. unit = one art pixel in the camera's space.
const TREEVERT=`attribute vec3 c0,c1,c2,c3,center;attribute vec2 radius;attribute float mode,base;uniform vec3 wobble;uniform vec2 unit;uniform float level;
varying vec3 v0,v1,v2,v3,vN,vP;varying vec2 vRel,vRad,vAround;varying float vDown,vMode,vAbove;
void main(){vP=position;vec3 p=position;p.x+=sin(p.y*.45+wobble.y)*wobble.x*p.y/wobble.z;
 if(abs(mode-3.)<.5||mode>5.5)p.y+=(modelViewMatrix*vec4(position.x-center.x,0.,position.z-center.z,0.)).z/unit.x*level;
 vAbove=p.y-(modelViewMatrix*vec4(position.x,0.,position.z,0.)).z/unit.x*level-base; // height on screen over its base
 vec4 at=modelViewMatrix*vec4(p,1.),mid=modelViewMatrix*vec4(center,1.);if(mode>5.5)at.z+=14.*unit.x; /* the tape comes nearer, so its own crown cannot hide it */
 vRel=(at.xy-mid.xy)/unit;vRad=radius;vDown=center.y-position.y;
 vAround=(modelViewMatrix*vec4(center.x,0.,center.z,0.)).xz/unit.x;
 vN=normalMatrix*normal;v0=c0;v1=c1;v2=c2;v3=c3;vMode=mode;gl_Position=projectionMatrix*at;}`;
// The light comes from the upper left of the screen, the same rule as the flat clumps.
const TREEFRAG=NIGHT+`uniform float id,dim,sick;uniform vec2 clip;uniform vec4 tint;varying vec3 v0,v1,v2,v3,vN,vP;varying vec2 vRel,vRad,vAround;varying float vDown,vMode,vAbove;
float hash(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
void main(){if(vP.y<clip.x||vP.y>clip.y||vAbove<0.)discard;
 vec3 n=normalize(vN),c;
 if(vMode<.5){vec2 q=vRel/vRad;float l=-.5*q.x+.8*q.y+(hash(floor(vP))-.5)*.34;c=l>.56?v3:l>.08?v2:l>-.5?v1:v0;}
 else if(vMode<1.5)c=n.x<-.35?v2:n.x>.45?v0:v1;
 else if(vMode<2.5)c=n.y>.75?v2:v1;
 else if(vMode<3.5){float r=max(.5,vRad.x*vDown/vRad.y);c=vDown>vRad.y-2.2?v0:vRel.x<-r*.35?v3:vRel.x<r*.3?v2:v1;}
 else if(vMode<5.5){if(vAround.y<.8*abs(vAround.x))discard;c=n.y>.75?v2:v1;} // only those that face us, or they would stick out
 else c=v1;
 if(vP.y<sick)c=mix(c,vec3(.541,.227,.58),.72);
 gl_FragColor=vec4(mix(mix(c,tint.rgb,tint.a),NIGHT,dim),id);}`;
// A dark line around every tree, also over the one behind it. id in alpha: 0 nothing, 1 to 250 a tree,
// 251 a tree that only hides what is behind it, 255 land.
const POST=`uniform sampler2D map,depth;uniform vec2 texel;varying vec2 vUv;
float idOf(vec4 c){return floor(c.a*255.+.5);}
void main(){vec4 c=texture2D(map,vUv);float me=idOf(c),z=texture2D(depth,vUv).x;bool rim=false;
 vec2 o[4]=vec2[4](vec2(1.,0.),vec2(-1.,0.),vec2(0.,1.),vec2(0.,-1.));
 for(int k=0;k<4;k++){vec2 at=vUv+o[k]*texel;float n=idOf(texture2D(map,at));
  if(n>0.&&n<251.&&n!=me&&(me==0.||texture2D(depth,at).x<z-1e-5))rim=true;}
 gl_FragColor=rim?vec4(.047,.071,.086,1.):me>0.&&me!=251.?vec4(c.rgb,1.):vec4(0.);}`;
const shader=(vertexShader,fragmentShader,uniforms,more)=>new THREE.ShaderMaterial({vertexShader,fragmentShader,uniforms,side:THREE.DoubleSide,...more});

// ---------- the land ----------
const quad=(points,uv)=>{const g=new THREE.BufferGeometry(),order=[0,1,2,0,2,3];
  g.setAttribute('position',new THREE.Float32BufferAttribute(order.flatMap(k=>points[k]),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(order.flatMap(k=>uv[k]),2));return g};
// A tile of the art is one pixel wider on each side than the exact diamond, so the top grows by that much,
// but not past the rim of the slab.
const O=1/64,FRONT=2e-4,topShape=(x,y)=>{const a=x?-O:0,b=x<N-1?1+O:1,c=y?-O:0,d=y<N-1?1+O:1;return quad([[a,0,c],[a,0,d],[b,0,d],[b,0,c]],[[a,c],[a,d],[b,d],[b,c]])},DOWN=[[0,0],[1,0],[1,1],[0,1]];
// The four sides: +z, +x, -z, -x. u runs to the right on screen while the side faces us, v runs down.
const SIDES=[
  {n:[0,1],axis:'z',geo:quad([[0,0,1],[1,0,1],[1,-1,1],[0,-1,1]],DOWN),edge:(x,y)=>y===N-1},
  {n:[1,0],axis:'x',geo:quad([[1,0,1],[1,0,0],[1,-1,0],[1,-1,1]],DOWN),edge:x=>x===N-1},
  {n:[0,-1],axis:'z',geo:quad([[1,0,0],[0,0,0],[0,-1,0],[1,-1,0]],DOWN),edge:(x,y)=>y===0},
  {n:[-1,0],axis:'x',geo:quad([[0,0,0],[0,0,1],[0,-1,1],[0,-1,0]],DOWN),edge:x=>x===0}
];
const shifts=SIDES.map(()=>({value:0})),land=new THREE.Scene(),trees=new THREE.Scene();
const cells=Array.from({length:N*N},(_,i)=>{
  const x=i%N,y=Math.floor(i/N),u=()=>({value:null}),shared={frame:{value:new THREE.Vector4()},fill:{value:new THREE.Vector4()},dim:{value:0}},solid={value:1},glass={value:1};
  const build=(scene,alpha,rows)=>{
    const top=new THREE.Mesh(topShape(x,y),shader(VERT,TOP,{map:u(),...shared,alpha}));top.position.set(x,(x+y)*FRONT,y);scene.add(top); // where two overlap, the front one wins
    const sides=SIDES.map((s,k)=>{const m=new THREE.Mesh(s.geo,shader(VERT,SIDE,{map:u(),high:{value:CLIFF},rows:{value:rows},shift:shifts[k],dim:shared.dim,alpha}));m.position.set(x,0,y);scene.add(m);return m});
    return {top,sides};
  };
  return {x,y,...shared,glass,level:-1,press:0,lift:0,ground:build(land,solid,CLIFF),raised:build(trees,glass,DEEP)};
});
function soil(c,i,lv,key){
  const turn=key?(Math.round((yaw-YAW)/90)%4+4)%4:0;if(c.level===lv&&c.key===key&&c.turn===turn)return;c.level=lv;c.key=key;c.turn=turn;
  c.ground.top.material.uniforms.map.value=c.raised.top.material.uniforms.map.value=face(i,lv,key,turn);
  SIDES.forEach((s,k)=>{c.ground.sides[k].material.uniforms.map.value=s.edge(c.x,c.y)?outer(i,lv,s.axis,key):inner(lv);c.raised.sides[k].material.uniforms.map.value=column(lv,key)});
}
const under=new THREE.Mesh(new THREE.PlaneGeometry(N+2/64,N+2/64).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x0b0c10}));
under.position.set(N/2,-34*UP,N/2);land.add(under); // the shadow of the slab

// ---------- pools: as many trees and shadows as a frame needs ----------
const pool=(scene,make)=>{const all=[];let n=0;return {
  next(){let m=all[n];if(!m){m=make();all.push(m);scene.add(m)}n++;m.visible=true;return m},
  end(){for(let k=n;k<all.length;k++)all[k].visible=false;const used=n;n=0;return used},
  all}};
const SQUARE=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
const shade=more=>()=>{const m=new THREE.Mesh(SQUARE,new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.3,depthWrite:false,...more}));m.rotation.y=YAW*DEG;return m};
// On a raised tile a shadow must not change the id that is kept in alpha.
const low=pool(land,shade()),high=pool(trees,shade({blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor}));
const LEVEL={value:0}; // how much a near hem is lifted to look level, for the camera of this frame
const forest=pool(trees,()=>{const m=new THREE.Mesh(undefined,shader(TREEVERT,TREEFRAG,{id:{value:0},dim:{value:0},sick:{value:-1e9},clip:{value:new THREE.Vector2()},tint:{value:new THREE.Vector4()},wobble:{value:new THREE.Vector3(0,0,1)},unit:{value:new THREE.Vector2()},level:LEVEL},{side:THREE.FrontSide}));m.rotation.y=YAW*DEG;return m});
let count=0;

// ---------- renderer ----------
let gl=null,renderer=null; // made by start(), when 3D is first chosen. false = this browser cannot
const back=document.createElement('canvas'),backPen=back.getContext('2d'),depthOnly=new THREE.MeshBasicMaterial({colorWrite:false,side:THREE.DoubleSide});
const post=shader('varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',POST,{map:{value:null},depth:{value:null},texel:{value:new THREE.Vector2()}},{depthTest:false,depthWrite:false}),
  screen=new THREE.Scene(),flatCamera=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
screen.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),post));
let target=null;

// Trees are drawn apart, behind the depth of the land, then outlined.
function layer(){
  renderer.setRenderTarget(target);renderer.clear();
  const shown=[under,...low.all].filter(m=>m.visible);for(const m of shown)m.visible=false;
  land.overrideMaterial=depthOnly;renderer.render(land,camera);land.overrideMaterial=null;for(const m of shown)m.visible=true;
  renderer.render(trees,camera);
  renderer.setRenderTarget(null);renderer.clear();renderer.render(screen,flatCamera);
}
const rgba=h=>[1,3,5,7].map(k=>k<h.length?parseInt(h.slice(k,k+2),16)/255:1);
function draw(g,sprites){
  cells.forEach(c=>{
    const t=-c.press*UP,front=(c.x+c.y)*FRONT,{top,sides}=c.ground;top.position.y=t+front;
    for(const s of sides){s.position.y=t;s.scale.y=CLIFFH+t;s.material.uniforms.high.value=CLIFF-c.press}
    const up=c.lift>0;c.raised.top.visible=up;for(const s of c.raised.sides)s.visible=up;
    if(up){const y=c.lift*UP;c.raised.top.position.y=y+front;for(const s of c.raised.sides){s.position.y=y;s.scale.y=y;s.material.uniforms.high.value=c.lift}}
  });
  SIDES.forEach((s,k)=>{shifts[k].value=s.n[0]*R.x+s.n[1]*R.z>0?.5:0});
  LEVEL.value=Math.tan(pitch*DEG)*Math.cos(PITCH*DEG)/Math.cos(pitch*DEG);
  low.end();high.end();const used=forest.all.slice(0,forest.end());count=0;
  renderer.setRenderTarget(null);renderer.clear();renderer.render(land,camera);
  backPen.clearRect(0,0,back.width,back.height);backPen.drawImage(gl,0,0);
  // Flat sprites are already on the stage, so raised tiles go behind them.
  g.globalCompositeOperation=sprites?'destination-over':'source-over';
  for(const m of used)m.visible=m.userData.alpha>=1;
  layer();g.drawImage(gl,0,0);
  // See-through trees get a pass of their own, so that their dark line is faint too.
  const faint=new Set(used.map(m=>m.userData.alpha).filter(a=>a<1));
  if(faint.size)for(const m of high.all)m.visible=false;
  for(const a of faint){
    for(const m of used){const mine=m.userData.alpha===a;m.visible=mine||m.userData.alpha>=1;m.material.uniforms.id.value=mine?m.userData.id:251/255}
    layer();g.globalAlpha=a;g.drawImage(gl,0,0);g.globalAlpha=1;
  }
  g.globalCompositeOperation='destination-over';g.drawImage(back,0,0);
  g.globalCompositeOperation='source-over';
}

// ---------- what breach.js asks ----------
export const view3d={
  sprites:false, // the flat trees on the 3D board
  start(){
    if(renderer===null)try{
      gl=document.createElement('canvas');renderer=new THREE.WebGLRenderer({canvas:gl,alpha:true,antialias:false,premultipliedAlpha:true});
      renderer.autoClear=false;renderer.outputColorSpace=THREE.LinearSRGBColorSpace;renderer.setClearColor(0x000000,0);
      gl.addEventListener('webglcontextrestored',()=>{renderer.setClearColor(0x000000,0);request()}); // three.js has restored itself by now, but clears to solid black
    }catch{renderer=false}
    return renderer!==false;
  },
  enter(){on=true;$('spin-home').hidden=false;stage.style.touchAction='none'},
  leave(){
    on=false;pull=null;turned=false;if(glide){[yaw,pitch]=glide.to;glide=null}
    $('spin-home').hidden=true;stage.style.touchAction='';
  },
  fit(w,h,ox,oy,again){
    size={w,h,ox,oy};request=again;renderer.setSize(w,h,false);back.width=w;back.height=h;
    target?.dispose();target=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthTexture:new THREE.DepthTexture(w,h)});
    post.uniforms.map.value=target.texture;post.uniforms.depth.value=target.depthTexture;post.uniforms.texel.value.set(1/w,1/h);aim();
  },
  left(i){return Math.round(project(i%N+.5,Math.floor(i/N)+.5)[0]-size.ox-32)},
  top(i){return Math.round(project(i%N+.5,Math.floor(i/N)+.5)[1]-size.oy-16)},
  // Where an offset inside a cell, given in art pixels of the first view, falls on screen now.
  turn(dx,dy){const [x,z]=ground(dx,dy);return [Math.round((x*R.x+z*R.z)*S*zoom),Math.round((x*D.x+z*D.z)*S*zoom*Math.sin(pitch*DEG))]},
  begin(levels,lit,grounds){
    step();aim();
    cells.forEach((c,i)=>{soil(c,i,levels[i],grounds[i]);c.frame.value.set(0,0,0,0);c.fill.value.set(0,0,0,0);c.press=c.lift=0;c.glass.value=1;c.dim.value=lit&&!lit.has(i)?DARKEN:0});
  },
  press(i,d){cells[i].press=d},
  mark(i,color,fill){
    const c=cells[i];if(color)c.frame.value.set(...rgba(color));
    if(fill){const [r,g,b,a]=rgba(fill),o=c.fill.value,all=a+o.w*(1-a)||1,mixed=(n,m)=>(n*a+m*o.w*(1-a))/all;o.set(mixed(r,o.x),mixed(g,o.y),mixed(b,o.z),all)}
  },
  columns(){return !this.sprites||!still()},
  column(i,h,alpha){cells[i].lift=h;cells[i].glass.value=alpha},
  // The two dark patches under a tree, as on the flat board. up = height of its tile.
  shadow(i,{x,y,bx=0,by=0,up=0},w){
    const from=up>0&&cells[i].lift>0?high:low,[ex,ez]=fromScreen(bx,by);
    for(const [wide,deep] of [[2*w,3],[2*w-4,5]]){
      const m=from.next(),[gx,gz]=ground(x+2,y+.5);m.position.set(cells[i].x+.5+gx+ex,up*UP+.002,cells[i].y+.5+gz+ez);m.scale.set(wide*PX,1,2*deep*PX);
    }
  },
  tree(i,what,{x,y,bx=0,by=0,up=0,sway=0,sx=1,sy=1,alpha=1,tint,clipLow=-1e9,clipHigh=1e9,sick=-1e9,wobble}){
    const m=forest.next(),u=m.material.uniforms,[gx,gz]=ground(x,y),[ex,ez]=fromScreen(bx+sway,by);
    m.geometry=model(what).geometry;m.position.set(cells[i].x+.5+gx+ex,up*UP,cells[i].y+.5+gz+ez);m.scale.set(PX*sx,UP*sy,PX*sx);u.unit.value.set(PX*sx,PX*sy);
    u.id.value=m.userData.id=(count++%250+1)/255;m.userData.alpha=alpha;u.dim.value=cells[i].dim.value;u.sick.value=sick;u.clip.value.set(clipLow,clipHigh);
    if(tint)u.tint.value.set(...tint);else u.tint.value.set(0,0,0,0);if(wobble)u.wobble.value.set(...wobble);else u.wobble.value.set(0,0,1);
  },
  // The three deaths of life.js, on the 3D tree. u runs from 0 to 1.
  dying(i,what,how,u,seed,p){
    const {height}=model(what);
    if(how==='age'){const e=easeInQuad(between(u,.18,.92));if(e<1)this.tree(i,what,{...p,sway:u<.3?Math.round(Math.sin(u*60)):0,tint:[.56,.525,.455,u<.1?.3:.65],clipHigh:height*(1-e)})}
    else if(how==='kill'){
      const q=easeInOutCubic(between(u,.38,.7)),off=between(u,.7,1);
      if(off<=0)this.tree(i,what,{...p,sway:u>.38?Math.round(Math.sin(u*150)*1.4):0,sx:1-.42*q,sy:1+.14*q});
      else if(off<.75){ // it breaks in two: the top flies off, the foot shrinks
        this.tree(i,what,{...p,sway:(seed%2?20:-20)*easeOutCubic(off),up:p.up+15*Math.sin(Math.PI*Math.min(1,off*1.3))-22*off*off,clipLow:height/2});
        this.tree(i,what,{...p,clipHigh:(height/2+4)*(1-off/.75)-4});
      }
    }else{const k=easeInQuad(between(u,.35,1));this.tree(i,what,{...p,sx:1+.4*k,sy:1-.86*k,sick:height*easeOutCubic(between(u,.02,.45)),wobble:[2.4*between(u,.25,.6),u*16+seed,height]})}
  },
  sinking(i,what,u,p){const d=Math.round(12*easeInQuad(between(u,.25,1)));if(d<12)this.tree(i,what,{...p,up:(p.up||0)-d,sway:u<.5?Math.round(Math.sin(u*55)):0})},
  render(g){draw(g,this.sprites)},
  cellAt(x,y){
    const ray=new THREE.Vector3(x/size.w*2-1,1-y/size.h*2,-1).unproject(camera),dir=camera.getWorldDirection(new THREE.Vector3());
    ray.addScaledVector(dir,-ray.y/dir.y);const a=Math.floor(ray.x),b=Math.floor(ray.z);return a>=0&&b>=0&&a<N&&b<N?b*N+a:-1;
  }
};

// ---------- turning the board ----------
const stage=$('stage'),aimed=()=>glide?glide.to:[yaw,pitch],spin=d=>{const [y,p]=aimed();go(y+d,p)},reset=()=>{
  const y=aimed()[0];go(YAW+Math.round((y-YAW)/360)*360,PITCH); // the short way home
};
let on=false,pull=null,turned=false; // on = the 3D board is the one shown
stage.addEventListener('pointerdown',e=>{turned=false;if(on&&!e.button)pull={x:e.clientX,y:e.clientY,yaw,pitch,on:false}});
addEventListener('pointermove',e=>{
  if(!pull)return;const dx=e.clientX-pull.x,dy=e.clientY-pull.y;if(!pull.on&&Math.hypot(dx,dy)<8)return;
  pull.on=true;e.stopImmediatePropagation();glide=null;yaw=pull.yaw-dx*.45;pitch=Math.max(14,Math.min(55,pull.pitch+dy*.35));request();
},true);
for(const type of ['pointerup','pointercancel'])addEventListener(type,()=>{turned=!!pull?.on;pull=null},true);
addEventListener('click',e=>{if(turned&&e.target===stage){e.stopImmediatePropagation();turned=false}},true); // a turn is not a planting
document.addEventListener('keydown',e=>{
  if(!on||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target.tagName==='SELECT'&&e.target.id!=='view')return;
  const k=e.key.toLowerCase();if(k==='z')spin(-90);else if(k==='x')spin(90);else if(k==='r')reset();
});
$('spin-home').onclick=reset;
