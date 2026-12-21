// Keycap style board: 12 keycap styles on 6x6 grids, flat cel-shaded with three.js.
// The shader follows the stylized-surface model (one cel band, height gradient, rim, flat specular,
// inverted-hull outline). Written here from that description, not copied from any asset.
import * as THREE from 'three';
export {THREE};

// ---------- flat cel shader ----------
export const LIGHT=new THREE.Vector3(.45,1,.35).normalize();
const vert=`
varying vec3 vN; varying vec3 vP;
void main(){
 vec4 wp=modelMatrix*vec4(position,1.);
 vP=wp.xyz; vN=normalize(mat3(modelMatrix)*normal);
 gl_Position=projectionMatrix*viewMatrix*wp;
}`;
const frag=`
uniform vec3 uBase,uDim,uSpec,uRim,uGrad,uStripe,uEmit,uLight;
uniform float uEdge,uOffset,uSpecSize,uSpecSmooth,uSpecOn,uRimSize,uRimAlign,uRimSmooth,uRimAmt,
 uGradTop,uGradSize,uGradAmt,uStripeAmt,uStripeFreq,uOpacity,uSteps,uExtraAmt,uOffset2;
uniform vec3 uDim2;
varying vec3 vN; varying vec3 vP;
void main(){
 vec3 N=normalize(vN),V=normalize(cameraPosition-vP),L=normalize(uLight);
 float ndl=dot(N,L);
 vec3 base=uBase;
 if(uStripeAmt>0.){ // wood grain: wavy bands, two flat tones
  float g=sin(vP.x*uStripeFreq+sin(vP.z*7.+vP.x*2.)*1.7);
  base=mix(base,uStripe,step(.35,g)*uStripeAmt);
 }
 float t=smoothstep(uOffset-uEdge,uOffset+uEdge,ndl);
 if(uSteps>0.)t=floor(clamp(ndl*.5+.5,0.,.999)*uSteps)/(uSteps-1.); // banded cel steps
 vec3 c=mix(uDim*(base/max(uBase,vec3(.001))),base,clamp(t,0.,1.));
 c=mix(uDim2,c,mix(1.,smoothstep(uOffset2-uEdge,uOffset2+uEdge,ndl),uExtraAmt)); // extra cel layer
 c=mix(c,uGrad,clamp((uGradTop-vP.y)/uGradSize,0.,1.)*uGradAmt);
 float rim=1.-max(dot(V,N),0.),spread=1.-uRimSize-ndl*uRimAlign;
 c=mix(c,uRim,smoothstep(spread-uRimSmooth*.5,spread+uRimSmooth*.5,rim)*uRimAmt);
 float nh=dot(N,normalize(L+V))*.5+.5;
 float sp=pow(nh,100.*(1.-uSpecSize)*(1.-uSpecSize));
 c=mix(c,uSpec,smoothstep(.5-uSpecSmooth*.1,.5+uSpecSmooth*.1,sp)*uSpecOn);
 gl_FragColor=vec4(c+uEmit,uOpacity);
}`;
export const col=h=>new THREE.Color(h);
export function flat(o){
 const u={
  uBase:{value:col(o.base)},uDim:{value:col(o.dim)},uLight:{value:LIGHT},
  uEdge:{value:o.edge??.04},uOffset:{value:o.offset??.1},
  uSpec:{value:col(o.spec??'#ffffff')},uSpecOn:{value:o.spec?1:0},uSpecSize:{value:o.specSize??.25},uSpecSmooth:{value:o.specSmooth??.2},
  uRim:{value:col(o.rim??'#ffffff')},uRimAmt:{value:o.rimAmt??(o.rim?1:0)},uRimSize:{value:o.rimSize??.35},uRimAlign:{value:o.rimAlign??.6},uRimSmooth:{value:o.rimSmooth??.1},
  uGrad:{value:col(o.grad??'#000000')},uGradAmt:{value:o.gradAmt??(o.grad?1:0)},uGradTop:{value:o.gradTop??.35},uGradSize:{value:o.gradSize??.4},
  uStripe:{value:col(o.stripe??'#000000')},uStripeAmt:{value:o.stripe?1:0},uStripeFreq:{value:o.stripeFreq??22},
  uEmit:{value:col(o.emit??'#000000')},uOpacity:{value:o.opacity??1},
  uSteps:{value:o.steps??0},uDim2:{value:col(o.dim2??'#000000')},uExtraAmt:{value:o.dim2?1:0},uOffset2:{value:o.offset2??-.45},
 };
 const m=new THREE.ShaderMaterial({uniforms:u,vertexShader:vert,fragmentShader:frag,transparent:(o.opacity??1)<1,depthWrite:(o.opacity??1)>=1,side:o.double?THREE.DoubleSide:THREE.FrontSide});
 return m;
}
// Ink outline: back faces pushed out along normals.
export function outlineMat(color,width){
 return new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{uC:{value:col(color)},uW:{value:width}},
  vertexShader:'uniform float uW;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*uW,1.);}',
  fragmentShader:'uniform vec3 uC;void main(){gl_FragColor=vec4(uC,1.);}'});
}

// ---------- keycap geometry ----------
// A stack of rounded-rectangle rings: skirt from the base up, a rounded lip, then the dished top down to the centre.
// Group 0 = skirt, group 1 = top, so pudding caps can use two materials.
export function roundRect(hw,hd,r,n=6){
 r=Math.min(r,hw,hd);const pts=[];
 const cs=[[hw-r,hd-r,0],[-(hw-r),hd-r,1],[-(hw-r),-(hd-r),2],[hw-r,-(hd-r),3]];
 for(const [cx,cz,q] of cs)for(let i=0;i<=n;i++){const a=(q+i/n)*Math.PI/2;pts.push([cx+Math.cos(a)*r,cz+Math.sin(a)*r])}
 return pts;
}
export function capGeo({w=.86,h=.24,inset=.1,rad=.08,dish='sph',depth=.03,lip=.025}){
 const hw=w/2,pos=[],rings=[];
 const ring=(half,r,y,dz)=>{const s=pos.length/3;for(const [x,z] of roundRect(half,half,r))pos.push(x,y+(dz?dz(x,z):0),z);rings.push(s)};
 const S=6;
 for(let i=0;i<=S;i++){const t=i/S,e=Math.sin(t*Math.PI/2);ring(hw-inset*e,rad*(1-.3*t),h*t-(i===S?lip*.4:0))}
 const th=hw-inset,tr=rad*.7;
 ring(th-lip,tr*.9,h+lip*.15); // rounded lip
 const dz=(x,z)=>{const q=Math.min(1,(x*x+z*z)/(th*th)),qx=Math.min(1,(x*x)/(th*th));
  return dish==='sph'?-depth*(1-q):dish==='deep'?-depth*1.8*(1-q):dish==='cyl'?-depth*(1-qx):dish==='dome'?depth*1.6*(1-q):0};
 const K=6;
 for(let i=1;i<K;i++){const s=1-i/K;ring((th-lip)*s,tr*.9*s,h,dz)}
 const center=pos.length/3;pos.push(0,h+dz(0,0),0);
 const M=rings.length?(rings[1]-rings[0]):0,idx=[];
 const quad=(a,b)=>{for(let j=0;j<M;j++){const j2=(j+1)%M;idx.push(a+j,b+j,a+j2,a+j2,b+j,b+j2)}};
 for(let k=0;k<S;k++)quad(rings[k],rings[k+1]);
 const sideCount=idx.length;
 for(let k=S;k<rings.length-1;k++)quad(rings[k],rings[k+1]);
 const last=rings[rings.length-1];for(let j=0;j<M;j++)idx.push(last+j,center,last+(j+1)%M);
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);
 g.addGroup(0,sideCount,0);g.addGroup(sideCount,idx.length-sideCount,1);
 g.computeVertexNormals();
 // Winding check: flip if normals point inward (top centre normal should face up).
 const ny=g.attributes.normal.getY(center);
 if(ny<0){for(let i=0;i<idx.length;i+=3){const t=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=t}g.setIndex(idx);g.computeVertexNormals()}
 return g;
}

