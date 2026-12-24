// The keycap demo's numerals and Slam effects, redrawn on a small pixel canvas. Everything is drawn from time alone.
import {easeInQuad,easeOutCubic,easeInOutCubic,easeOutBack} from '@motion-canvas/core';
import {glyphs,arc,between,clamp} from './score-fx.js';

export {easeInQuad,easeOutCubic,easeInOutCubic,easeOutBack,arc,between,clamp};
const INK='#0c1216';
const tones={gain:['#fffdf2','#90ffed','#108494'],boost:['#fff8f2','#ffb45e','#b34a12'],total:['#fff77f','#ffdc42','#f57024']};
const dot=(g,x,y,w,h=w)=>g.fillRect(Math.round(x-w/2),Math.round(y-h/2),w,h);
const made=new Map();
// One number, h pixels high: dark line, colored lower edge, two-color face. Hard pixels only.
function numeral(text,tone,h){
  const key=text+tone+h;if(made.has(key))return made.get(key);
  const k=h/28,pad=Math.ceil(5*k)+2;let x=0,d='';
  for(const c of text){for(const path of glyphs[c])d+='M'+path.split(' ').map((n,i)=>+n+(i%2?0:x)).join(' ')+'Z';x+=c==='.'?10:23}
  const lean=.16*h,w=Math.ceil((x-3)*k+lean)+pad*2,all=Object.assign(document.createElement('canvas'),{width:w,height:h+pad*2+Math.ceil(3*k)}),out=all.getContext('2d'),shape=new Path2D(d);
  const layer=(y,color,line)=>{
    const c=Object.assign(document.createElement('canvas'),{width:all.width,height:all.height}),g=c.getContext('2d');
    g.setTransform(k,0,-.16*k,k,pad+lean,pad+y);g.lineJoin='round';g.fillStyle=g.strokeStyle='#000';g.fill(shape,'evenodd');if(line){g.lineWidth=Math.max(6,2.4/k);g.stroke(shape)}
    const im=g.getImageData(0,0,c.width,c.height);
    for(let i=0;i<im.data.length;i+=4){
      const on=im.data[i+3]>120,row=Math.floor(i/4/c.width),v=parseInt((Array.isArray(color)?color[row<pad+h*.5?0:1]:color).slice(1),16);
      im.data[i]=v>>16;im.data[i+1]=v>>8&255;im.data[i+2]=v&255;im.data[i+3]=on?255:0;
    }
    g.setTransform(1,0,0,1,0,0);g.putImageData(im,0,0);out.drawImage(c,0,0);
  };
  const [light,base,edge]=tones[tone],drop=Math.max(1,Math.round(2.4*k));
  layer(drop,INK,true);layer(0,INK,true);layer(drop,edge);layer(0,[light,base]);
  if(made.size>600)made.clear();made.set(key,all);return all;
}
// h = height in pixels, squash > 1 = taller and thinner.
export function number(g,text,[x,y],h,tone='gain',squash=1){
  h=Math.max(5,Math.round(h));const c=numeral(text,tone,h),w=Math.round(c.width/squash),t=Math.round(c.height*squash);
  g.drawImage(c,Math.round(x-w/2),Math.round(y-t/2),w,t);
}
export const widthOf=(text,h)=>[...text].reduce((n,c)=>n+(c==='.'?10:23),0)*h/28;
// A flat ring and flying squares where something hits.
export function burst(g,[x,y],t,force=1,colors=['#ffdc42','#62ffde','#ff5376','#fffdf2']){
  if(t<=0||t>=1)return;
  const u=easeOutCubic(t),r=30*u*force;g.fillStyle='#fffdf2';
  if(t<.6)for(let a=0;a<Math.PI*2;a+=1.6/Math.max(6,r))dot(g,x+Math.cos(a)*r,y+Math.sin(a)*r*.5,t<.3?2:1);
  const n=Math.round(9*force);
  for(let i=0;i<n;i++){
    const a=i*2.39996,far=8+u*force*(15+i%4*6),s=t<.45?3:t<.75?2:1;g.fillStyle=INK;dot(g,x+Math.sin(a)*far,y+Math.cos(a)*far*.6+t*t*13,s+2);g.fillStyle=colors[i%colors.length];dot(g,x+Math.sin(a)*far,y+Math.cos(a)*far*.6+t*t*13,s);
  }
}
// A straight line that grows from a to b.
export function strike(g,[ax,ay],[bx,by],t,color){
  const n=Math.max(1,Math.abs(bx-ax),Math.abs(by-ay)),end=Math.round(n*Math.min(1,t));
  for(const [ink,o] of [[INK,1],[color,0]]){g.fillStyle=ink;for(let k=0;k<=end;k++)g.fillRect(Math.round(ax+(bx-ax)*k/n)-1-o,Math.round(ay+(by-ay)*k/n)-1-o,2+2*o,2+2*o)}
}
// A comet of light from a to b.
export function ribbon(g,a,b,u,height,color){
  if(u<=0||u>=1)return;
  const tip=u,tail=clamp((u-.4)/.6)**2;
  for(const [ink,w] of [[INK,5],[color,3],['#fffdf2',1]]){g.fillStyle=ink;for(let i=0;i<=24;i++){const [x,y]=arc(a,b,tail+(tip-tail)*i/24,height);dot(g,x,y,w)}}
}
// Keypop's Slam: up and over the receiver, then straight down onto it.
export function slam(g,a,b,u,text,h){
  const rise=26,drop=easeInQuad(between(u,.52,1));let [x,y]=arc(a,[b[0],b[1]-rise],easeOutCubic(clamp(u*1.85)),6);
  if(drop){g.fillStyle='#62ffde';for(const s of [-1,0,1])dot(g,b[0]+s*7,b[1]-rise+rise*drop/2,s?1:2,Math.round(rise*drop))}
  number(g,text,[x,y+rise*drop],h*(1+.3*Math.sin(Math.PI*u)),'gain',1+.25*drop);
}
// The sign behind the payout.
export function plate(g,[x,y],w,h){
  w=Math.round(w);h=Math.round(h);if(w<6||h<6)return;
  for(const [c,o] of [[INK,4],['#ff587e',2],['#fffdf6',-2],['#ff587e',-4]]){g.fillStyle=c;const a=w+o*2,b=h+o*2;if(b<4)continue;g.fillRect(Math.round(x-a/2)+2,Math.round(y-b/2),a-4,b);g.fillRect(Math.round(x-a/2),Math.round(y-b/2)+2,a,b-4)}
}
