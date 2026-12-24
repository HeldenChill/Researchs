// Draws one run of scoring over the board, from time alone, so turning the camera never breaks it.
// Out: wave by wave, each tree shows its own points. Back: last wave first, times its multiplier, then into the tree that woke it.
import {easeOutBack,easeInOutCubic,easeOutCubic} from '@motion-canvas/core';
import {number,burst,arc,clamp,between} from './score-fx.js';

const OUT=380,HOLD=620,BACK=700,TIMES=300,FLY=420; // ms
const round=v=>String(Math.round(v)),factor=v=>String(Math.round(v*100)/100)+'×';
// lead = wait before the first wave. end = when the points are in and the board may change.
export function timeline(fires,lead=0){
  const waves=fires.reduce((n,f)=>Math.max(n,f.wave+1),0),out=Array.from({length:waves},(_,w)=>lead+w*OUT);
  if(!waves)return {out,back:[],land:0,end:0};
  const last=out[waves-1];
  if(!fires.some(f=>f.value>0))return {out,back:[],land:0,end:last+700};
  const back=out.map((_,w)=>last+HOLD+(waves-1-w)*BACK),land=back[0]+BACK;
  return {out,back,land,end:land+60};
}
// pointOf(i) = where the number of cell i stands on screen, goal = the score. size 1 = 28 px high numbers.
export function frame(fires,{out,back,land},t,pointOf,goal,size){
  if(!land)return '';
  const under=[],over=[];
  fires.forEach(f=>{
    const start=out[f.wave]+90,turn=back[f.wave],many=Math.max(1,f.by.length),times=f.own*many,sum=f.value/times,at=pointOf(f.i);
    if(!(f.value>0)||t<start||t>=turn+BACK)return;
    const plain=Math.abs(times-1)<1e-9,gold=turn+(plain?0:TIMES),leave=turn+BACK-FLY;
    if(t<turn){if(f.base>0)under.push(number(at,round(f.base),size*easeOutBack(clamp((t-start)/200)),'gain'));return}
    if(t<gold){
      // 1.5× stands left of the number, as in the keycap demo.
      const pop=easeOutBack(between(t,turn,turn+130)),text=round(sum),s=size*.82,half=(text.length*23+factor(times).length*20)*s/2;
      over.push(number([at[0]-half+factor(times).length*10*s,at[1]],factor(times),s*pop,'boost')+number([at[0]+half-text.length*11.5*s,at[1]],text,s,'gain'));return;
    }
    const fly=easeInOutCubic(between(t,leave,turn+BACK)),pop=1+.45*(1-easeOutCubic(between(t,gold,gold+180)));
    for(const [k,to] of (f.by.length?f.by.map(w=>pointOf(fires[w].i)):[goal]).entries())
      if(!k||fly>0)over.push(number(arc(at,to,fly,46*size),round(fly>0?f.value/many:f.value),size*pop*(1-.25*fly),'total'));
  });
  return under.join('')+over.join('')+burst(goal,between(t,land-40,land+60),.5);
}
