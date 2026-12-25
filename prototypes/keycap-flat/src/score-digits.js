// Four ways to write a number on the pixel board. A number is drawn from what it shows now, what it showed before, and how long ago it changed.
import {number,widthOf} from './pixel-fx.js';
import {easeInQuad,easeOutCubic,easeInOutCubic,clamp} from './pixel-fx.js';
import {canvas,OUT} from './pixel-trees.js';

export const digitStyles=['Chunky','Rolling','Stamp','Like now'];
const F={
  0:['.####.','##..##','##..##','##..##','##..##','##..##','##..##','.####.'],1:['..##..','.###..','####..','..##..','..##..','..##..','..##..','######'],
  2:['.####.','##..##','....##','...##.','..##..','.##...','##....','######'],3:['.####.','##..##','....##','..###.','....##','....##','##..##','.####.'],
  4:['...##.','..###.','.####.','##.##.','##.##.','######','...##.','...##.'],5:['######','##....','#####.','....##','....##','....##','##..##','.####.'],
  6:['.####.','##..##','##....','#####.','##..##','##..##','##..##','.####.'],7:['######','....##','....##','...##.','..##..','..##..','..##..','..##..'],
  8:['.####.','##..##','##..##','.####.','##..##','##..##','##..##','.####.'],9:['.####.','##..##','##..##','##..##','.#####','....##','##..##','.####.'],
  '×':['......','......','##..##','.####.','..##..','.####.','##..##','......'],'+':['......','......','..##..','..##..','######','..##..','..##..','......'],
  '.':['..','..','..','..','..','..','##','##'],',':['..','..','..','..','..','##','##','#.']
};
// light, face, lower edge: points, multiplier, result, small print
const TONES={gain:['#d9fff6','#7df0dc','#14808c'],boost:['#ffe2b8','#ffad4d','#b34a12'],total:['#fff9a8','#ffd23e','#d8641c'],plain:['#ffffff','#d5dcd6','#6b7876']};
const HIGH=[0,11,18,27,36],made=new Map();
const advance=(c,z)=>(F[c][0].length+1)*z,wide=(text,z)=>[...text].reduce((n,c)=>n+advance(c,z),0)-z;
// One character with a dark line, a lower edge and a two-color face. flat = one color, for the stamp.
function glyph(c,tone,z,flat){
  const key=c+tone+z+flat;if(made.has(key))return made.get(key);
  const rows=F[c],o=z>2?2:1,d=flat?0:z,im=canvas(rows[0].length*z+2*o,8*z+2*o+d),g=im.getContext('2d'),[light,base,low]=TONES[tone];
  const each=f=>rows.forEach((r,y)=>[...r].forEach((k,x)=>k==='#'&&f(o+x*z,o+y*z,y)));
  g.fillStyle=OUT;each((x,y)=>g.fillRect(x-o,y-o,z+2*o,z+2*o+d));
  g.fillStyle=low;each((x,y)=>g.fillRect(x,y+d,z,z));
  each((x,y,r)=>{g.fillStyle=!flat&&r<4?light:base;g.fillRect(x,y,z,z)});
  made.set(key,im);im.o=o;return im;
}
const show=(v,style)=>typeof v==='string'?v:style===3?String(Math.round(v)):Math.round(v).toLocaleString('en-US');
export const sizeOf=(v,style,z)=>{const t=show(v,style);return style===3?widthOf(t,HIGH[z]):style===1?[...t].reduce((n,c)=>n+(+c>=0?7*z:advance(c,z)),0):wide(t,z)};
// v, was = number or text, ms = time since the change. z = 1 to 4, a digit is 8z pixels high. side: 0 middle, 1 ends at x, -1 starts at x.
export function digits(g,style,{v,was,ms=1e4},x,y,z,tone='gain',side=0){
  const text=show(v,style),w=sizeOf(v,style,z),fresh=1-easeOutCubic(clamp(ms/200));let left=Math.round(side===1?x-w:side<0?x:x-w/2),up=Math.round(y-4*z);
  if(style===3)return number(g,text,[left+w/2,y],HIGH[z]*(1+.5*fresh),tone==='plain'?'gain':tone);
  if(style===2){
    // Slams down from above, as one piece, with a frame when it is big.
    const im=stamp(text,tone,z),k=1+1.3*(1-easeInQuad(clamp(ms/110))),q=ms>110&&ms<230?Math.round(Math.sin(ms)*z*.7):0;
    g.globalAlpha=clamp(ms/60+.25);g.drawImage(im,Math.round(left+w/2-im.width*k/2)+q,Math.round(y-im.height*k/2),Math.round(im.width*k),Math.round(im.height*k));g.globalAlpha=1;return;
  }
  const old=was===undefined?'':show(was,style),n=text.length;
  [...text].forEach((c,k)=>{
    if(style===1&&+c>=0){ // a wheel: it turns up from the old digit, the right ones a full turn more
      const from=old.at(k-n),a=+from>=0?+from:0,turn=(+c-a+10)%10+(k===n-1&&ms<340&&was!==undefined?10:0),at=a+turn*easeInOutCubic(clamp(ms/340)),low=Math.floor(at),f=at-low;
      g.fillStyle=OUT;g.fillRect(left-1,up-z-1,7*z+1,10*z+2);g.fillStyle='#26313a';g.fillRect(left,up-z,7*z-1,10*z);
      g.save();g.beginPath();g.rect(left,up-z,7*z-1,10*z);g.clip();
      for(const [d,o] of [[low%10,0],[(low+1)%10,1]]){const im=glyph(String(d),tone,z,true);g.drawImage(im,left+(z>>1)-im.o,Math.round(up-im.o+(o-f)*10*z))}
      g.restore();left+=7*z;return;
    }
    const im=glyph(c,tone,z,false),u=clamp((ms-k*24)/190),hop=Math.round(-3*z*Math.sin(Math.PI*u)*(1-.4*u));
    g.drawImage(im,left-im.o,up-im.o+hop);left+=advance(c,z);
  });
}
function stamp(text,tone,z){
  const key='stamp'+text+tone+z;if(made.has(key))return made.get(key);
  const pad=z>1?z+4:2,w=wide(text,z),im=canvas(w+2*pad,8*z+2*pad),g=im.getContext('2d'),color=TONES[tone][1];
  if(z>1){g.fillStyle=OUT;g.fillRect(0,0,im.width,im.height);g.fillStyle=color;g.fillRect(1,1,im.width-2,im.height-2);g.fillStyle=OUT;g.fillRect(1+z/2,1+z/2,im.width-2-z,im.height-2-z)}
  let x=pad;for(const c of text){const s=glyph(c,tone,z,true);g.drawImage(s,x-s.o,pad-s.o);x+=advance(c,z)}
  if(made.size>900)made.clear();made.set(key,im);return im;
}
