import {easeInQuad,easeOutCubic,easeInOutCubic,easeOutBack} from '@motion-canvas/core';
import {arc,between,clamp,group,number,burst} from './score-fx.js';
import {ink} from './shapes.js';

const gold='#ffda45',red='#ff587e',blue='#58bcff',white='#fffdf6';
const tau=Math.PI*2;
// Same resolution events for every style. Pace only changes playback duration.
export const motions=[
  [1,'Slam',.82,red,'M13 4H27V17H34L20 30L6 17H13Z M4 32H36'],
  [3,'Bolt',.78,gold,'M20 2H33L23 14H32L11 33L16 20H7Z'],
  [6,'Clash',.95,red,'M3 11L16 20L4 29Z M37 11L24 20L36 29Z M16 5L20 13L24 5 M16 32L20 27L24 32'],
  [8,'Comet',.9,red,'M6 30L15 14L15 20L25 8A8 8 0 1 1 34 21L22 25L25 27Z M24 15A4 4 0 1 0 32 15A4 4 0 1 0 24 15Z'],
].map(([index,name,pace,color,d])=>({
  name,pace,color,index,
  icon:'<svg aria-hidden="true" viewBox="0 0 40 35"><path d="'+d+'" stroke="'+ink+'" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" fill="'+color+'"/></svg>'
}));

const move=([x,y],dx,dy)=>[x+dx,y+dy];
const rotate=(angle,svg)=>'<g transform="rotate('+angle+')">'+svg+'</g>';
const path=(d,fill,stroke=ink,w=3)=>'<path d="'+d+'" stroke="'+stroke+'" stroke-linejoin="round" stroke-linecap="round" stroke-width="'+w+'" fill="'+fill+'"/>';
const oval=(rx,ry,color,stroke='none',w=0)=>'<ellipse rx="'+rx+'" ry="'+ry+'" fill="'+color+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
const box=(x,y,w,h,r,fill,stroke=ink,weight=3)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+weight+'"/>';
const spark=path('M0 -13L4 -4L12 0L4 4L0 13L-4 4L-12 0L-4 -4Z',white);
const loop=(n,fn)=>Array.from({length:n},(_,i)=>fn(i,i*tau/n)).join('');
function bolts(a,b,u,c){
  const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
  const k=Math.sin(Math.PI*u)*Math.min(length*.18,24);
  const d='M0 0L'+length*.36+' '+(-k)+'L'+length*.46+' '+k+'L'+length*.66+' '+(-k*.8)+'L'+length+' 0';
  return group(a,rotate(Math.atan2(dy,dx)*360/tau,path(d,'none',ink,19)+path(d,'none',c,13)+path(d,'none',white,5)));
}
function streak(a,b,v,c){
  const d='M'+a.join(' ')+'L'+b.join(' ');
  return path(d,'none',ink,21*v)+path(d,'none',c,15*v)+path(d,'none',white,6*v);
}
function trails(a,b,v,c){
  const d=Math.atan2(b[1]-a[1],b[0]-a[0]);
  return [-1,0,1].map(i=>{
    const offset=p=>move(p,-i*18*Math.sin(d)*v,i*18*Math.cos(d)*v);
    return streak(offset(arc(a,b,Math.abs(i)*.32,0)),offset(b),v*(i?.4:1),c);
  }).join('');
}
function clash(u,c){
  return loop(2,i=>rotate(i*180,group([39+75*u,0],path('M45 -24L0 0L45 24L33 0Z',c),1-u)));
}
function dent(u,c){
  return loop(2,i=>rotate(i*180,group([35+42*u,0],
    path('M1 0L19 -17L15 -5L38 -8L15 4L23 17Z',c),1-u)));
}
// Local flash on attachment. Leave the middle clear for the two operands.
export function switchFlash(point,t,color){
  if(t<0||t>=1)return '';
  const u=easeOutCubic(t);
  const rays=loop(4,i=>{
    const side=i%2?1:-1,up=i<2?-1:1;
    return group([side*(33+26*u),up*(18+20*u)],rotate(side*up*39,
      path('M-13 0L9 -5L14 0L9 5Z',i%2?white:color,ink,2)),1-t*t);
  });
  const ring=oval(42+22*u,23+10*u,'none',color,10*(1-t)**2)+
    oval(42+22*u,23+10*u,'none',white,4*(1-t)**2);
  return group(point,ring+rays);
}
export function contact(mode,point,t,strength,tint){
  if(t<=0||t>=1)return '';
  const {name,color}=mode;
  const u=easeOutCubic(t);
  let fx='';
  switch(name){
    case 'Slam': fx=dent(u,tint??gold)+oval(70*u,21*u,'none',white,10*(1-u));break;
    case 'Bolt': fx=loop(5,(i,a)=>rotate(72*i+20,group([24+u*32,0],path('M0 0L18 -11L15 -1L41 -6L9 11L12 2Z',tint??gold),1-t)));break;
    case 'Clash': fx=rotate(-9,clash(u,tint??color)+rotate(90,clash(u,gold)));break;
    case 'Comet': fx=loop(7,(i,a)=>group([Math.cos(a)*72*u,Math.sin(a)*62*u],rotate(50*i+100*t,spark),1-t));break;
  }
  return group(point,fx,Math.sqrt(strength));
}

// Source to receiver. Use the score timeline alone, including all trails,
// so a paused frame always looks the same when scrubbed in reverse.
export function transfer(mode,a,b,u,text,j=0){
  const c=mode.color;
  const v=easeInOutCubic(u),lift=Math.sin(Math.PI*u),side=j%2?1:-1;
  let point=arc(a,b,v,0),s=1+.23*lift,angle=-5,stretch=1,fx='';
  switch(mode.name){
    case 'Slam': {
      const drop=easeInQuad(between(u,.52,1));
      point=arc(a,move(b,0,-89),easeOutCubic(clamp(u*1.85)),11);
      point=move(point,0,89*drop);
      angle=-10*(1-drop);s+=.32*lift;stretch=1+.28*drop;
      if(drop)fx=trails(move(b,0,-100),point,.82,c);
      break;
    }
    case 'Bolt': {
      const z=between(u,.3,.65);
      fx=bolts(a,b,u,c)+group(arc(a,b,z,0),spark,1.5);
      point=arc(a,b,z,0);angle=side*8;s=1.08+.35*lift;
      if(z>0&&z<1)stretch=.73;
      break;
    }
    case 'Clash': {
      const prep=arc(a,move(b,side*115,side*28),easeOutCubic(clamp(u*2)),12);
      const strike=easeInQuad(between(u,.57,1));
      point=arc(prep,b,strike,0);
      if(strike)fx=streak(prep,point,1,c);
      angle=side*9*lift;s=1+.53*lift;
      break;
    }
    case 'Comet': {
      const prep=arc(a,b,-.36*easeOutCubic(clamp(u/.42)),0);
      const f=easeInQuad(between(u,.42,1));
      point=arc(prep,b,f,0);
      fx=trails(arc(prep,b,Math.max(0,f-.65),0),point,.6+f*.6,c);
      stretch=1-.27*f;angle=-13*lift;
      break;
    }
  }
  return fx+number(point,text,s,'gain',angle,stretch);
}

export function counter(mode,point,text,size,tone,t){
  const u=easeOutCubic(t),f=1-u;
  let scale=1+.48*f,dy=-15*f,angle=-5,stretch=1;
  switch(mode.name){
    case 'Slam': scale=1+.8*f;stretch=1-.35*f;dy=10*f;break;
    case 'Bolt': angle+=Math.sin(t*32)*14*f;scale=1+.64*f;break;
    case 'Clash': angle+=20*f;scale=1+.86*f;break;
    case 'Comet': stretch=1+.45*f;dy=-24*f;break;
  }
  return number(move(point,0,dy),text,size*scale,tone,angle,stretch);
}

export function payout(mode,from,to,total,waves,t){
  if(t>=.82)return '';
  const power=.72+.07*waves;
  const enter=between(t,0,.2),exit=between(t,.56,.82);
  const hit=between(t,.2,.55),flight=easeInQuad(exit);
  const center=[0,-22];
  let at=arc(from,center,easeOutCubic(enter),0),angle=-5,stretch=1,fx='';
  let scale=1+2.25*power*easeOutBack(enter);
  const envelope=clamp(easeOutBack(between(t,.08,.23)))*(1-easeInQuad(between(t,.49,.64)));
  const back=html=>group(center,html,envelope*power);
  let height=48;
  switch(mode.name){
    case 'Slam': {
      at=arc(from,center,clamp(enter*2),0);
      at=move(at,0,-184*Math.sin(Math.PI*enter**2));
      stretch=1+.32*Math.sin(enter*Math.PI)-.38*(1-hit)**5*enter;
      scale+=1.05*(1-hit)**5*enter;
      fx=back(rotate(-5,box(-194,-68,388,136,21,red,ink,8)+box(-180,-55,360,110,13,'none',white,5)))+
        group(center,dent(easeOutCubic(hit),gold),2.65*envelope);
      break;
    }
    case 'Bolt':
      fx=back(rotate(16,path('M-41 -198H80L24 -72H115L-77 187L-39 31H-117Z',gold,ink,8)))+
        group(center,contact(mode,[0,0],hit,1),3.1);
      if(enter<1)fx+=bolts(from,center,enter,gold);
      at=enter<.45?from:center;
      angle=-13+Math.sin(t*90)*(1-hit)*6;
      break;
    case 'Clash':
      fx=back(rotate(-12,path('M-274 -92H32L-32 92H-274L-222 0Z',red,ink,6)+
        path('M274 -92H32L-32 92H274L222 0Z',blue,ink,6)+path('M35 -100L-35 100','none',white,9)));
      fx+=group(center,rotate(-12,clash(hit,gold)),4.2*envelope);
      angle=-12;at=arc(from,center,easeInQuad(enter),0);
      stretch=1+.4*Math.sin(hit*tau)*(1-hit);height=0;break;
    case 'Comet': {
      const start=arc(from,[-254,128],easeOutCubic(enter),0);
      at=arc(start,center,easeInQuad(enter),0);
      at=move(at,hit*32,-hit*13);angle=-17;
      fx=trails(start,at,enter*envelope*3.2,red)+group(center,burst([0,0],hit,1.2,true));
      height=-33;break;
    }
  }
  const p=arc(at,to,flight,height);
  if(exit>0&&mode.name==='Comet')fx+=trails(at,p,2.1*(1-exit),gold);
  if(exit>0&&mode.name==='Bolt')fx+=bolts(at,p,exit,gold);
  scale*=(1-.81*exit)*(total>=1000?.85:1);
  return fx+number(p,'+'+total,scale,'total',angle,stretch);
}
