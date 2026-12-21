// npm run grid bundles this scrub-friendly study for offline playback.
import {Thread, spring, StrikeSpring, easeOutCubic, easeInQuad} from '@motion-canvas/core';
import {scoreD} from './lab/scored';
import {ROWS,TREES,SOIL,chainSchedule,springHeight,inspect,labelOf} from './keyboard-model.mjs';
import {inspectCode} from './keyboard-input.mjs';


const $=id=>document.getElementById(id);
const ink='#172749',blue='#254edb',deep='#1233a2',orange='#ffac57',white='#fff',light='#f8fbff';
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>(x=clamp(x),x*x*(3-2*x));
const lerp=(x,y,t)=>x+(y-x)*t;
const group=(x,y,s,content,a=1)=>'<g transform="translate('+x+' '+y+') scale('+s+')" opacity="'+a+'">'+content+'</g>';
const rect=(x,y,w,h,r,fill,stroke='none',sw=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const line=(x,y,u,v,w,c)=>'<path d="M'+x+' '+y+' L'+u+' '+v+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>';
const label=(x,y,str,sz=18,c=ink)=>'<text x="'+x+'" y="'+y+'" font-family="Segoe UI, sans-serif" font-size="'+sz+'" font-weight="700" fill="'+c+'" text-anchor="middle">'+str+'</text>';
function tile(x,y,w=117,h=w){
 return rect(x-w/2,y-h/2+3,w,h,10,'#c4d1e9')+rect(x-w/2,y-h/2,w,h,10,light,'#c1cfe8')+dot(x,y,3,'#b2c3da');
}
function frame(shape,c=blue){
 const r=shape?36:12;
 return rect(-36,-31,72,72,r,c===blue?deep:'#a95818')+rect(-36,-37,72,72,r,c);
}
function mark(id,c=white){
 return id===0?'<path d="M0 -19L18 -1L0 17L-18 -1Z" fill="'+c+'"/>':rect(-15,-17,11,32,3,c)+rect(4,-17,11,32,3,c);
}
function token(x,y,id,s=1,m=id){return group(x,y,s,frame(id)+mark(m))}
function chip(x,y,n,s=1){
 return group(x,y,s,dot(0,2,21,'#ab5516')+dot(0,0,21,orange)+label(0,7,n,20));
}
function row(mid){
 const xs=mid?[104,230,356]:[167,293];
 return xs.map(x=>tile(x,78)).join('');
}

// Sample Motion Canvas at a fixed rate. Reverse scrubbing and replay hit identical poses.
function sampleSpring(preset) {
  const poses=[];
  const thread=new Thread(spring(preset,0,1,v=>poses.push(v)));
  while (!thread.next().done) thread.update(1/120);
  return t=>{
    const pos=clamp(t)* (poses.length-1), i=Math.floor(pos);
    return lerp(poses[i],poses[i+1]??1,pos-i);
  };
}
const settle=sampleSpring(StrikeSpring);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
if(reduced.matches) $('feel').value='0';
const force=()=>Number($('feel').value);
const ramp=(t,start,end)=>clamp((t-start)/(end-start));
const arch=t=>Math.sin(Math.PI*clamp(t));
const pop=t=>lerp(easeOutCubic(clamp(t)),settle(t),force());
function pose(x,y,size,stretch,angle,body) {
  return '<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+size*stretch+' '+size/stretch+')">'+body+'</g>';
}
function burst(x,y,t,r,hot=false,big=false){
  if(t<=0||t>=1||force()<.5)return '';
  const q=easeOutCubic(t), n=big?19:9, c=hot?'#ffb335':'#64dfff';
  let fx='<circle fill="none" stroke="'+c+'" stroke-width="'+(1-t)*5+'" r="'+r*(.58+.55*q)+'"/>';
  for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n+.28, dx=Math.cos(a),dy=Math.sin(a);
    const d=r*(.46+(.68+.37*((i*7)%11)/10)*q), l=4+13*arch(t);
    const color=i%3===0?'#fff':i%3===1?c:hot?'#ff7941':'#7087ff';
    const px=d*dx,py=d*dy+t*t*12;
    fx+=i%3===0?group(px,py,arch(t)*(big?1.4:1),'<path fill="'+color+'" d="M0 -9 Q1 -1 7 0 Q1 1 0 9 Q-1 1 -7 0 Q-1 -1 0 -9Z"/>')
      :line(px,py,px+dx*l,py+dy*l,2+i%4,color);
  }
  return group(x,y,1,fx,1-t*t);
}
function trail(point,q,c){
  if(force()<.5)return '';
  let result='';
  for(let j=8;j>0;j--){
    const [x,y]=point(clamp(q-.022*j));
    result+=group(x,y,1,dot(0,0,(10-j)*1.5,c),.09*(9-j));
  }
  return result;
}
let swapped=false;
function draw(t){
 const k=force();
 if(!k)t=t<.5?0:1;
 const p=ease(ramp(t,.12,.46)),join=$('join').value;
 let a=row(false),l=167,r=293;
 const press=k*(arch(ramp(t,.02,.18))-.48*arch(ramp(t,.18,.34)));
 const tap=k*arch(ramp(t,.46,.64));
 if(join==='rim')a+=group(230,78,pop(ramp(t,.1,.7)),rect(-113,-49,226,101,27,'#cfdbff',blue,3));
 if(join==='bridge'){
   for(const dir of [-1,1]){
     const from=230+dir*63,to=230+dir*63*(1-p);
     a+=line(from,81,to,81,21+tap*6,deep)+line(from,77,to,77,18+tap*6,blue);
   }
 }
 if(join==='body'){
   a+=group(l,78,1,frame(0))+group(r,78,1,frame(1));
   for(const [x,y,c] of [[l,47,deep],[l,41,blue]]){
     a+=rect(x,y,64*p,72,0,c)+rect(r-64*p,y,64*p,72,0,c);
   }
   a+=group(l,78,1+.14*tap,mark(0))+group(r,78,1+.14*tap,mark(1));
 }else {
   for(const i of [0,1])a+=pose(i?r:l,78+4*press-5*tap,1,1+.12*press-.085*tap,(i?1:-1)*5*press,frame(i)+mark(i));
 }
 $('one').innerHTML=a+burst(230,78,(t-.46)/.34,38);

 const q=ramp(t,.18,.54), u=easeInQuad(q), hit=ramp(t,.54,.93);
 let collapse=row(true);
 for(const i of [0,1]){
   const dir=i?1:-1;
   const x=230+dir*(126*(1-u)+9*press);
   const y=78+6*press-24*k*arch(q);
   collapse+=pose(x,y,1-ease(ramp(q,.71,1)),1+.17*press+.21*k*arch(q),dir*(7*press-14*arch(q)*k),frame(i)+mark(i));
 }
 const upgrade='<path fill="'+deep+'" d="M0 -39L39 -18V26L0 47L-39 26V-18Z"/><path fill="'+blue+'" d="M0 -44L39 -22V21L0 42L-39 21V-22Z"/><path fill="white" d="M-17 -6H-5V-18H5V-6H17V4H5V16H-5V4H-17Z"/>';
 $('two').innerHTML=collapse+burst(230,78,hit,53,true)+pose(230,78-k*8*arch(hit),pop(hit),1+.17*k*arch(hit*3),-k*8*arch(hit*2),upgrade);

 const f=+swapped,start=f?356:104,end=f?104:356;
 const travel=ease(ramp(t,.13,.53)),glyph=ease(ramp(t,.24,.65));
 const land=k*arch(ramp(t,.65,.82));
 $('three').innerHTML=row(true)+token(104,78,0,1-.1*press)+token(356,78,1,1-.1*press)+
 pose(lerp(start,230,travel),78+21*k*arch(travel),pop(ramp(t,.12,.57)),1+.13*land,12*k*arch(travel),frame(f))+
 pose(lerp(end,230,glyph),78-32*k*arch(glyph),pop(ramp(t,.23,.68))+.15*land,1,-23*k*arch(glyph),mark(1-f,glyph<.81?ink:white))+
 burst(230,78,(t-.65)/.31,51);
 const v=ramp(t,.19,.67),catching=k*arch(ramp(t,.67,.81));
 const path=z=>[327-194*z+8*press,104-61*k*arch(z)];
 $('four').innerHTML=row(true)+pose(104,78+6*catching,1,1+.16*catching,0,frame(0)+mark(0))+
 pose(356,78+6*press,1,1+.15*press,5*press,frame(1)+mark(1))+
 (v<1?trail(path,v,orange)+chip(...path(v),4):burst(133,104,(t-.67)/.32,35,true))+
 chip(133,104,v<1?2:6,1+.29*catching);
}
function anchors(){
 let base='';
 for(let i=0;i<3;i++) for(let j=0;j<3;j++)base+=tile(150+(i-1)*95,98+(j-1)*95,89);
 // Fit the 3x3 grid (about 280 units square) inside the 300x198 frame, centred on the middle cell.
 const fit=c=>group(57,38,.62,c);
 $('flat').innerHTML=fit(base+token(150,98,0,.92));
 $('tall').innerHTML=group(0,50,.999,'<g transform="scale(1 .58)">'+base+'</g>')+
 '<path d="M110 94v-8h13m54 0h13v8m0 25v8h-13m-54 0h-13v-8" stroke="#254edb" stroke-width="3" fill="none"/>'+
 '<ellipse cx="150" cy="109" rx="32" ry="12" fill="#bdcce8"/>'+
 rect(129,51,42,63,9,deep)+group(150,54,.91,frame(1)+mark(1));
 $('seam').innerHTML=fit(base+line(55,98,150,98,65,deep)+line(150,98,150,193,65,deep)+line(55,94,150,94,65,blue)+line(150,94,150,189,65,blue)+dot(55,94,7,white)+dot(150,94,7,white)+dot(150,189,7,white));
}
const buttons=Array.from($('steps').querySelectorAll('button'));

// Each unit is one beat. Outward activations travel together, followed by two return waves.
const nodes=[
 [155,306,'A',2,2,[]], [155,114,'B',1,2,[0]],
 [385,306,'C',3,1,[0]], [385,114,'D',4,1,[1,2]]
];
const model=nodes.map(([,,name,points,mult,wakers],i)=>({name,step:[0,1,1,2][i],points,mult,wakers}));
const {value,total}=scoreD(model);
const share=value[3]/2;
const captions=[
 ['Start at A','A → B + C'],
 ['Two paths reach D','B + C → D'],
 ['D splits its value','4 × 1 × 2 = '+value[3]],
 ['Both branches return',value[1]+' + '+value[2]+' → A'],
 ['Final score','(2 + '+value[1]+' + '+value[2]+') × 2 = '+total]
];
const edges=[[0,1],[0,2],[1,3],[2,3]];
const shine='#85f5ff',gold='#ffb539';
const gradient=(id,a,b)=>'<linearGradient id="'+id+'" x2="0%" y2="100%"><stop stop-color="'+a+'"/><stop offset="100%" stop-color="'+b+'"/></linearGradient>';
const defs='<defs>'+gradient('awake','#547aff','#3044df')+gradient('sleep','#46558e','#313f79')+
 gradient('gold','#ffdf66','#ff9229')+gradient('well','#131943','#253167')+
 gradient('coin','#fff4a5','#ffb439')+'</defs>';
let base=defs;
for(const [x,y] of nodes){
 base+=rect(x-109,y-90,218,180,27,'url(#well)','#374680',2);
 for(const sx of [-1,1])for(const sy of [-1,1])base+=dot(x+sx*87,y+sy*68,2.6,'#48578b');
}
function key(i,t){
 const [x,y,name,points,mult]=nodes[i];
 const wake=[.02,.76,.76,1.76][i], pay=[4,3,3,2][i];
 const active=t>=wake||i===0, won=t>=pay && (i===0||t<pay+.42);
 const k=force(), finish=i===0&&won;
 const since=t-(t>=pay?pay:wake);
 const kick=k*arch(since/.22), wind=k*arch((t-pay+.14)/.14);
 const bounce=since<0?0:k*(1-settle(since/.54));
 const scale=(finish?1.16:1)+kick*.11-bounce*.08;
 const squash=1+wind*.13+bounce*.24;
 const c=won?'#462204':active?'#fff':'#c8d3fb';
 const shade=won?'#c25416':active?'#192a97':'#242e60';
 const rim=won?'#fff2a2':active?'#87aaff':'#5a6ba4';
 const fill=won?'gold':active?'awake':'sleep';
 const body=rect(-61,-50,122,119,28,'#10163b')+rect(-61,-52,122,116,27,shade)+
 rect(-61,-60,122,116,26,'url(#'+fill+')',rim,2.3)+
 '<path d="M-49 -33Q-49 -49 -32 -49H-21" stroke="white" opacity=".43" stroke-width="5" stroke-linecap="round" fill="none"/>'+
 (won?label(0,-21,name,20,c)+label(0,32,value[i],53,c):
 label(0,-5,name,39,c)+rect(-39,9,78,33,15,active?'#2239b8':'#283564')+label(0,33,points+' × '+mult,21,c));
 let fx=burst(x,y,since/(finish?.78:.43),finish?111:78,won,finish);
 if(finish)fx+=burst(x,y,(since-.09)/.75,89,true);
 return fx+pose(x,y+8*wind-9*kick,scale,squash,(i%2?1:-1)*kick*3,body);
}
function packet(i,j,t,n){
 const [x,y]=nodes[i], [u,v]=nodes[j];
 const dx=Math.sign(u-x),dy=Math.sign(v-y);
 const p=ramp(t,.36,1);
 const flight=q=>{
   const a=q*(.65+.35*q),curve=force()*arch(a)*29;
   return [lerp(x+dx*64,u-dx*61,a)+(dy?curve:0),lerp(y+dy*64,v-dy*61,a)-(dx?curve:0)];
 };
 const [px,py]=flight(p);
 const s=pop(ramp(t,.36,.57))*(1-.45*ramp(t,.94,1));
 const body=dot(0,3,25,'#c26713')+dot(0,0,25,'url(#coin)')+dot(0,0,21,'#e49826')+dot(0,0,19,'url(#coin)')+label(0,8,n,23,'#502906');
 return trail(flight,p,gold)+pose(px,py,s,1+(dx?.12:-.1)*force()*arch(p),0,body);
}
function score(t){
 const step=Math.min(4,Math.floor(t));
 if(!force())t=[.88,1.88,2.7,3.7,5][step];
 let g='',above='';
 for(const [i,j] of edges){
   const [x,y]=nodes[i],[u,v]=nodes[j],beat=i===0?0:1;
   const p=ease(ramp(t-beat,.14,.76));
   const done=t>=4-beat;
   const track=done?'#59609c':t<2?shine:'#78baff';
   if(!p)continue;
   const head=q=>[lerp(x,u,q),lerp(y,v,q)];
   const [a,b]=head(p);
   g+=line(x,y,a,b,17,'#111645')+line(x,y,a,b,10,track)+line(x,y,a,b,3,done?'#808bc4':'#e9fcff');
   if(p<1)g+=trail(head,p,shine)+dot(a,b,14,shine)+dot(a,b,8,white);
   const ret=t-(3-beat);
   if(ret>=.36&&ret<1)above+=packet(j,i,ret,beat?share:value[j]);
 }
 const impact=ramp(t,4,4.32),shake=force()*Math.sin(impact*4*Math.PI)*(1-impact)**2;
 $('chain').innerHTML=base+group(270+3*shake,211+6*shake,1+.036*force()*arch(impact),
   group(-270,-211,1,g+nodes.map((_,i)=>key(i,t)).join('')+above));
 if(buttons[step].getAttribute('aria-current')!=='true'){
   buttons.forEach((el,i)=>el.setAttribute('aria-current',String(step===i)));
   $('cue').textContent=captions[step][0];$('math').textContent=captions[step][1];
   $('live').classList.toggle('finish',step===4);
 }
}

// Sound follows crossed beats only. Seeking never triggers a backlog of notes.
let audio,muted=true;
function note(hz,vol=.075,length=.22){
 if(!audio||muted)return;
 const start=audio.currentTime;
 for(const [factor,level] of [[1,vol],[2.005,vol*.21]]){
  const o=audio.createOscillator(),g=audio.createGain();
  o.frequency.setValueAtTime(hz*factor*1.035,start);
  o.frequency.exponentialRampToValueAtTime(hz*factor,start+.045);
  g.gain.setValueAtTime(.0001,start);
  g.gain.exponentialRampToValueAtTime(level,start+.009);
  g.gain.exponentialRampToValueAtTime(.0001,start+length);
  o.connect(g).connect(audio.destination);o.start(start);o.stop(start+length+.02);
 }
}
$('sound').onclick=async()=>{
 audio??=new AudioContext();
 if(muted)await audio.resume();
 muted=!muted;
 $('sound').setAttribute('aria-pressed',String(!muted));
 $('sound').textContent=muted?'Sound off':'Sound on';
 if(!muted)note(523);
};
const scoreNotes=[[.02,261.63],[.76,329.63],[1.76,392],[2,523.25],[2.42,659],[3,587],[3.42,784],[4,261.63],[4.045,523.25],[4.095,659],[4.15,784],[4.21,1046.5]];
const mergeNotes=[[.13,294],[.46,392],[.54,494],[.66,587]];
function player(id,range,render,unit,duration,speed,notes){
 const btn=$(id),slider=$(range),max=Number(slider.max);
 let raf=0,prev=0,val=Number(slider.value);
 function paint(){
  slider.value=String(Math.round(val));render(val/unit);
  btn.textContent=raf?'Pause':val>=max?'Replay':'Play';
 }
 function stop(){cancelAnimationFrame(raf);raf=0}
 function seek(v){stop();val=v;paint()}
 function tick(now){
  const before=val;
  val=Math.min(max,val+Math.min(80,now-prev)*max/duration*speed());
  for(const [at,hz] of notes){
   if(before<at*unit&&val>=at*unit)note(hz,at>=4?.09:.068,at>=4?.55:.24);
  }
  prev=now;
  raf=val<max?requestAnimationFrame(tick):0;paint();
 }
 function start(){
  stop();if(val>=max)val=0;
  prev=performance.now();raf=requestAnimationFrame(tick);paint();
 }
 slider.oninput=()=>seek(Number(slider.value));
 btn.onclick=()=>raf?seek(val):start();
 paint();return {seek,start,paint,pause:()=>seek(val)};
}

// Keyboard theme: caps are trees, switches are soil. One beat = 1000 ms on the slider.
const SPECIES={Oak:'#3f8f4e',Willow:'#5fae8c',Aspen:'#c9b23c',Elder:'#8b6cc9',Fig:'#c4623f',Birch:'#e8e3d3',Yew:'#25604a',Linden:'#7fb64a',Pine:'#2f7c7a'};
const KCELL={},chain=chainSchedule('KeyS'),fired={};
ROWS.forEach((r,ri)=>r.forEach((code,ci)=>KCELL[code]=[62+ci*84+ri*21,70+ri*95]));
for(const e of chain)fired[e.code]=e;
const held={};let kbT=0,kbSel=null;
const soilColour=h=>{const q=clamp(h/.9);return 'rgb('+Math.round(lerp(200,122,q))+','+Math.round(lerp(185,85,q))+','+Math.round(lerp(163,52,q))+')'};
function keyState(code,t){
 const s=SOIL[code],e=fired[code];
 if(!e)return {h:s.potential,press:0};
 const local=t-e.beat,spent=Math.min(s.potential,.5);
 const down=arch(clamp(local/.7));
 const h=local<0?s.potential:local<.35?s.potential-spent*ease(local/.35):springHeight(s.potential,spent,s.recovery*4,local-.35);
 return {h,press:local<0?0:down};
}
function drawKey(code,press,glow,h){
 const [x,y]=KCELL[code],t=TREES[code],stem=h*30,bottom=h<.15&&press>.3;
 let g=rect(x-36,y+10,72,30,8,'#0e1435');                       // plate hole
 g+=rect(x-9,y+38-stem,18,stem+2,4,soilColour(h));              // switch stem = soil
 g+=rect(x-22,y+30,44,10,4,'#2a315e');                          // switch housing
 if(!t)return g+label(x,y+58,labelOf(code),13,'#7f8cc4');
 const lift=(1-press)*Math.max(6,stem*.8),top=y-12-lift;
 const c=SPECIES[t.species],sel=kbSel===code;
 g+=rect(x-36,top+8,72,58,11,'#0a0f2b');
 g+=rect(x-36,top,72,60,11,c,bottom?'#05070f':sel?'#fff':glow>0?'#ffac57':'#ffffff55',bottom?4:sel||glow>0?3:1.5);
 g+=rect(x-27,top+5,54,36,8,'#ffffff22');
 g+=label(x-22,top+22,labelOf(code),14,t.species==='Birch'?ink:white).replace('text-anchor="middle"','text-anchor="start"');
 g+=label(x,top+44,t.words[0],13,t.species==='Birch'?ink:white);
 if(glow>0)g+=dot(x+24,top+12,4+3*glow,'#ffac57');
 return g;
}
function keyboard(t){
 kbT=t;let traces='',keys='';
 for(const e of chain)if(e.from){
  const [x,y]=KCELL[e.from],[u,v]=KCELL[e.code],p=clamp((t-e.beat+.6)/.6);
  if(p<=0)continue;
  traces+=line(x,y+25,u,v+25,4,p<1?'#ffac57':'#ffac5766');
  if(p<1)traces+=dot(lerp(x,u,p),lerp(y,v,p)+25,7,'#ffdf66');
 }
 for(const code of ROWS.flat()){
  const s=keyState(code,t),hp=held[code]?1:0;
  const e=fired[code],glow=e?clamp(1-Math.abs(t-e.beat)/.5):0;
  keys+=drawKey(code,Math.max(s.press,hp),glow,s.h);
 }
 $('board').innerHTML=traces+keys;
}
function showInfo(code){
 const r=inspect(code);if(!r)return;kbSel=code;
 const t=r.tree,pct=Math.round(r.soil.potential*100);
 $('keyinfo').innerHTML='<h3><kbd>'+r.label+'</kbd>'+(t?t.species:'Empty switch')+'</h3>'+
  (t?'<dl><dt>Words</dt><dd>'+t.words.join(', ')+'</dd><dt>Points</dt><dd>'+t.points+'</dd><dt>Life</dt><dd>'+t.life+' seasons</dd></dl>':'<p>No tree. Soil recharging.</p>')+
  '<dl><dt>Soil</dt><dd>'+pct+'% Potential<div class="bar"><i style="width:'+pct+'%"></i></div></dd><dt>Recovery</dt><dd>+'+r.soil.recovery+' per beat</dd></dl>';
 keyboard(kbT);
}
document.addEventListener('keydown',e=>{
 const code=inspectCode(e);if(!code)return;
 e.preventDefault();held[code]=true;showInfo(code);
});
document.addEventListener('keyup',e=>{if(held[e.code]){delete held[e.code];keyboard(kbT)}});
$('board').addEventListener('click',e=>{
 const b=$('board').getBoundingClientRect(),x=(e.clientX-b.left)*900/b.width,y=(e.clientY-b.top)*330/b.height;
 let best=null,d=1e9;
 for(const [code,[u,v]] of Object.entries(KCELL)){const q=(u-x)**2+(v+10-y)**2;if(q<d){d=q;best=code}}
 if(d<45*45){held[best]=true;showInfo(best);setTimeout(()=>{delete held[best];keyboard(kbT)},180)}
});

anchors();
const speed=()=>Number($('speed').value);
const comparison=player('run','time',draw,1000,1510,speed,mergeNotes);
const scoring=player('playScore','scoreTime',score,1000,5100,speed,scoreNotes);
const keys=player('playKeys','keysTime',keyboard,1000,6000,speed,[]);
buttons.forEach((el,i)=>el.onclick=()=>scoring.seek([900,1900,2700,3700,5000][i]));
$('restart').onclick=()=>{scoring.seek(0);scoring.start()};
$('feel').onchange=()=>{scoring.paint();comparison.paint()};
for(const svg of document.querySelectorAll('#compare svg')){
 svg.setAttribute('tabindex','0');
 svg.setAttribute('role','button');
 svg.setAttribute('aria-label','Replay merges. '+svg.getAttribute('aria-label'));
 svg.onclick=()=>{comparison.seek(0);comparison.start()};
 svg.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();svg.onclick()}};
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){comparison.pause();scoring.pause();keys.pause()}
});
$('swap').onclick=()=>{
 swapped=!swapped;
 $('inheritText').textContent=swapped?'The round frame comes from the right. The diamond comes from the left. The parents keep their original marks.':'Copy the square frame and the twin bars into a third cell. Both parents stay. The centre is a preview of the result.';
 comparison.seek(1000);if(force())comparison.start();
};
$('join').onchange=()=>{
 $('joinText').textContent={
  bridge:'A bridge links two bases. Each piece keeps its silhouette. Switch the shared edge above to compare how strongly they group.',
  body:'A single surface crosses the seam. Two interior marks are the remaining evidence that two cells are occupied.',
  rim:'One outline encloses both pieces. The gap stays open, so you can still see two separate silhouettes.'
 }[$('join').value];
 comparison.seek(1000);if(force())comparison.start();
};

if(!reduced.matches&&(!location.hash||location.hash==='#score'))scoring.start();
if(!reduced.matches){const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){keys.start();io.disconnect()}});io.observe($('board'))}
