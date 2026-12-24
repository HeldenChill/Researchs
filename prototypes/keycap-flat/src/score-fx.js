import {easeInQuad,easeOutBack,easeOutCubic,easeInOutCubic} from '@motion-canvas/core';
import {ink} from './shapes.js';

export const clamp=x=>Math.max(0,Math.min(1,x));
export const between=(t,a,b)=>clamp((t-a)/(b-a));
export const arc=([x,y],[a,b],p,h=28)=>[x+(a-x)*p,y+(b-y)*p-h*4*p*(1-p)];
export const group=([x,y],svg,scale=1)=>'<g transform="translate('+x+' '+y+') scale('+scale+')">'+svg+'</g>';
const mint='#62ffde',gold='#ffdc42',coral='#ff5376',cream='#fffdf2';

// Cut-corner, forward leaning numerals. Each outline is a single compound
// path so adjacent glyphs have one continuous outer shadow at any scale.
export const glyphs={
 '0':['5 0 15 0 20 5 20 23 15 28 5 28 0 23 0 5','8 6 12 6 13 7 13 21 12 22 8 22 7 21 7 7'],
 '1':['2 5 10 0 15 0 15 22 20 22 20 28 1 28 1 22 8 22 8 9 2 12'],
 '2':['0 5 5 0 15 0 20 5 20 13 7 21 7 22 20 22 20 28 0 28 0 18 13 10 13 7 12 6 8 6 7 7 7 10 0 10'],
 '3':['0 5 5 0 15 0 20 5 20 11 17 14 20 17 20 23 15 28 5 28 0 23 0 19 7 19 7 21 8 22 12 22 13 21 13 18 12 17 6 17 6 11 12 11 13 10 13 7 12 6 8 6 7 7 7 9 0 9'],
 '4':['10 0 19 0 19 16 22 16 22 22 19 22 19 28 12 28 12 22 0 22 0 16','12 8 12 16 7 16'],
 '5':['1 0 20 0 20 6 7 6 7 11 10 9 16 9 20 13 20 23 15 28 5 28 0 23 0 19 7 19 7 21 8 22 12 22 13 21 13 16 12 15 8 15 6 17 0 17'],
 '6':['0 5 5 0 16 0 20 4 20 8 13 8 12 6 8 6 7 7 7 12 10 10 16 10 20 14 20 23 15 28 5 28 0 23','7 17 9 16 13 16 13 21 12 22 8 22 7 21'],
 '7':['0 0 20 0 20 6 10 28 2 28 12 6 0 6'],
 '8':['5 0 15 0 20 5 20 11 17 14 20 17 20 23 15 28 5 28 0 23 0 17 3 14 0 11 0 5','7 6 13 6 13 11 7 11','7 17 13 17 13 22 7 22'],
 '9':['0 5 5 0 15 0 20 5 20 23 15 28 4 28 0 24 0 20 7 20 8 22 12 22 13 21 13 16 10 18 4 18 0 14','7 7 8 6 12 6 13 7 13 11 11 12 7 12'],
 '+':['0 11 7 11 7 4 13 4 13 11 20 11 20 17 13 17 13 24 7 24 7 17 0 17'],
 '×':['0 8 4 4 10 10 16 4 20 8 14 14 20 20 16 24 10 18 4 24 0 20 6 14'],
 '.':['0 21 7 21 7 28 0 28']
};
const paths=new Map();
function lettering(text){
  if(!paths.has(text)){
    let x=0,d='';
    for(const c of text){
      for(const path of glyphs[c])d+='M'+path.split(' ').map((n,i)=>+n+(i%2?-14:x)).join(' ')+'Z';
      x+=c==='.'?10:23;
    }
    paths.set(text,{d,width:x-3});
  }
  return paths.get(text);
}
export const defs=['gain','boost','total'].map((id,i)=>
  '<linearGradient id="'+id+'Paint" x2="0" y2="1"><stop offset=".5" stop-color="'+[cream,'#fff8f2','#fff77f'][i]+'"/><stop offset=".51" stop-color="'+['#90ffed','var(--light)',gold][i]+'"/></linearGradient>').join('')+
  '<radialGradient id="switchGlow"><stop stop-color="white"/><stop offset=".28" stop-color="var(--light)"/>'+
  '<stop offset=".5" stop-color="var(--glow)" stop-opacity=".94"/><stop offset="1" stop-color="var(--glow)" stop-opacity="0"/></radialGradient>';
export function number(point,text,size=1,tone='gain',angle=-5,squash=1){
  const {d,width}=lettering(text);
  const edge=tone==='gain'?'#108494':tone==='boost'?'var(--deep)':'#f57024';
  const layer=(y,fill,stroke,w)=>'<path transform="translate(0 '+y+')" d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
  return group(point,'<g data-score="'+text+'" transform="rotate('+angle+') scale('+(1/squash)+' '+squash+') skewX(-9) translate('+(-width/2)+' 0)" stroke-linejoin="round" fill-rule="evenodd">'+
    layer(3,ink,ink,6)+layer(0,ink,ink,6)+layer(2,edge,edge,.7)+layer(0,'url(#'+tone+'Paint)','none',0)+'</g>',size);
}
const star='<path d="M0 -12Q2 -2 10 0Q2 2 0 12Q-2 2 -10 0Q-2 -2 0 -12Z" />';
const colors=[gold,mint,coral,cream];
// Stable particle directions keep pause, step, rewind and replay identical.
export function burst(point,t,force=1,large=false){
  if(t<=0||t>=1)return '';
  const count=large?32:10,spread=easeOutCubic(t);
  let out='<circle r="'+((large?210:61)*spread*force)+'" fill="none" stroke="'+cream+'" stroke-width="'+(9*(1-t))+'"/>';
  for(let i=0;i<count;i++){
    const a=i*2.39996,dist=(large?120:21)+spread*force*(large?100+i%6*17:32+i%4*11);
    const x=Math.sin(a)*dist,y=Math.cos(a)*dist*(large?.73:1)+t*t*(large?85:23);
    const size=(large?1.3:.87)*(1-t*t);
    out+=group([x,y],'<g fill="'+colors[i%4]+'" stroke="'+ink+'" stroke-width="2" transform="rotate('+(i*47+160*t)+')">'+
      (i%3===0?star:'<rect x="-4" y="-9" width="8" height="18" rx="3"/>')+'</g>',size);
  }
  return group(point,out);
}
export function ribbon(a,b,u,height,color=gold){
  if(u<=0||u>=1)return '';
  const tip=easeInOutCubic(u),tail=clamp((u-.4)/.6)**2;
  const path=Array.from({length:13},(_,i)=>arc(a,b,tail+(tip-tail)*i/12,height).join(' ')).join(' ');
  const stroke=(c,w)=>'<polyline points="'+path+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
  return stroke(ink,15)+stroke(color,10)+stroke(cream,3)+group(arc(a,b,tip,height),
    '<circle r="12" fill="'+color+'" stroke="'+ink+'" stroke-width="3"/><g fill="white">'+star+'</g>');
}
function sunburst(r,points=14){
  const outline=Array.from({length:points*2},(_,i)=>{
    const a=Math.PI*i/points,len=i%2?r*.73:r*(1+.075*Math.sin(i*7));
    return [Math.cos(a)*len,Math.sin(a)*len*.62].join(',');
  });
  return '<polygon points="'+outline.join(' ')+'" fill="'+coral+'" stroke="'+ink+'" stroke-width="6" stroke-linejoin="round"/>';
}
export function finale(from,to,total,waves,t){
  const power=waves>=3?1:waves===2?.83:.68,center=[0,-25];
  const enter=between(t,0,.24),leave=between(t,.57,.82);
  const pivot=arc(from,center,easeOutCubic(enter),24);
  const at=arc(pivot,to,easeInQuad(leave),60);
  const flare=clamp(easeOutBack(between(t,.13,.31)))*(1-easeInQuad(between(t,.5,.7)));
  const weight=1+power*2.45*easeOutBack(enter);
  const scale=weight*(1-.81*leave);
  const width=total>=100?220:189;
  const tilt=-6+7*(1-enter)+10*leave;
  let out='';
  if(flare>0){
    out+=group(center,'<g transform="rotate('+(-7+10*t)+')">'+sunburst(width*1.17)+'</g>',flare*power);
    const label=waves>1?waves+' waves':'Vitality';
    out+=group([0,-25-89*power],'<g transform="rotate(-5)"><rect x="-73" y="-19" width="146" height="39" rx="16" fill="'+ink+'"/><text y="9" text-anchor="middle" font-size="26" font-weight="900" fill="white">'+label+'</text></g>',flare*power);
  }
  out+=burst(center,between(t,.19,.73),power,true);
  if(t<.82)out+=number(at,'+'+total,scale,'total',tilt,1+.085*Math.sin(enter*Math.PI*2));
  return out;
}
