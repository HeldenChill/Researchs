// Shared pieces for the toy-like 3D studies: baked parts, a three-tone material and an ink line.
import {
  ShaderMaterial,BackSide,Vector3,Color,Matrix4,Euler,Quaternion,Float32BufferAttribute,SphereGeometry
} from 'three';

export function part(geo,color,p=[0,0,0],r=[0,0,0],s=[1,1,1]){
  const g=geo.index?geo.toNonIndexed():geo;
  g.applyMatrix4(new Matrix4().compose(new Vector3(...p),new Quaternion().setFromEuler(new Euler(...r)),new Vector3(...s)));
  const n=g.attributes.position.count,c=new Color(color),colors=new Float32Array(n*3);
  for(let i=0;i<n;i++)colors.set([c.r,c.g,c.b],i*3);
  g.setAttribute('color',new Float32BufferAttribute(colors,3));
  if(!g.attributes.uv)g.setAttribute('uv',new Float32BufferAttribute(new Float32Array(n*2),2));
  g.clearGroups();
  return g;
}
export const ball=(color,p,s,r,fine=16)=>part(new SphereGeometry(1,fine,Math.ceil(fine*.7)),color,p,r,s);
export const pair=make=>[make(-1),make(1)];
// A sphere pushed toward a box. Lower e is blockier.
export function rock(color,p,size,e=.5,r){
  const g=new SphereGeometry(1,24,16),a=g.attributes.position;
  for(let i=0;i<a.count;i++){
    const q=[a.getX(i),a.getY(i),a.getZ(i)].map((v,j)=>Math.sign(v)*Math.abs(v)**e*size[j]/2);
    a.setXYZ(i,...q);
  }
  g.computeVertexNormals();
  return part(g,color,p,r);
}
const vertex='attribute vec3 color;varying vec3 vN,vP,vC;varying vec2 vU;void main(){vC=color;vU=uv;'+
  'vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}';
const fragment='uniform sampler2D map;uniform float useMap,gloss;uniform vec3 eye;varying vec3 vN,vP,vC;varying vec2 vU;void main(){'+
  'vec3 N=normalize(vN),L=normalize(vec3(-.55,1.,.5));vec3 c=useMap>.5?texture2D(map,vU).rgb:vC;'+
  'float d=dot(N,L);vec3 deep=c*vec3(.66,.6,.78);'+
  'vec3 o=mix(deep,mix(deep,c,.62),smoothstep(-.02,.03,d));o=mix(o,c,smoothstep(.67,.71,d));'+
  'float s=dot(N,normalize(L+eye));o=mix(o,vec3(1.),smoothstep(.985,.99,s)*.55*gloss);'+
  'gl_FragColor=vec4(o,1.);}';
export const eye=new Vector3(0,1,0);
export const toon=(texture,gloss=0)=>new ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,
  uniforms:{map:{value:texture},useMap:{value:texture?1:0},gloss:{value:gloss},eye:{value:eye}}});

// Back faces pushed out along their normals.
export const inkLine=(color,width=.013)=>new ShaderMaterial({side:BackSide,uniforms:{c:{value:new Color(color)},w:{value:width}},
  vertexShader:'uniform float w;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*w,1.);}',
  fragmentShader:'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}'});
