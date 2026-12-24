import {shapes,palettes,view} from './shapes.js';
import {trees,icon,decoration} from './marks.js';
import {abilityDemo} from './abilities.js';
import {gameplayDemo} from './gameplay.js';
import {figureDemo} from './figures.js';
import {livingDemo} from './living.js';

const $=id=>document.getElementById(id),stage=$('stage');
const board=[
  '012045',
  '350210',
  '504321',
  '241053',
  '032510',
  '150042'
].join('');
const keys=Array.from(board,(v,i)=>({i,x:(i%6-2.5)*100,z:(Math.floor(i/6)-2.5)*100,
  color:Number(v),extra:1+(i*3+Math.floor(i/6))%5}));
const defaultYaw=-.17,defaultPitch=.94;
let style=0,palette=0,yaw=defaultYaw,pitch=defaultPitch;
let full=false,faces=false,sound=true,selected=-1,drag=null,frame;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const placed=k=>k.color||(full?k.extra:0);
const pressed=(b,value)=>b.setAttribute('aria-pressed',String(value));
const prompt='Or tap any colored key to start a ripple.';
let lab=false,abilities=false,gameplay=false,living=false;
const game=gameplayDemo({stage,reduced,thock});
const artisan=figureDemo();
const life=livingDemo({stage,reduced,thock});
const parents=[1,2],settings={finish:'Raised',layout:'Pair',outline:'Soft'};
let active=0,plainOutline='Original';
const edge=()=>lab?settings.outline:plainOutline;
const samples=new Set([9,14,22,31]);
const demo=abilityDemo({keys,parents,samples,isActive:()=>abilities,placed,reduced,decorated});
// Two copies of each original on the sparse board and four hybrid samples.
let serial=0;
for(const k of keys)k.tree=k.color&&!samples.has(k.i)?(serial++*7)%trees.length:(k.i*3)%trees.length;
const caption=i=>trees[i][0]+' · '+trees[i][1];
const hybridName=()=>parents.map(i=>trees[i][0]).join(' × ');
function decorated(v,first,second){
  return v.cap(style,trees[first][2],false,decoration(first,second,settings.finish,settings.layout));
}
function updateLab(){
  const preview=view(-.14,.86,edge());
  $('profile').textContent=shapes[style][0];
  const keyArt=(a,b)=>'<svg aria-hidden="true" viewBox="-60 -76 120 120">'+decorated(preview,a,b)+'</svg>';
  parents.forEach((i,n)=>{
    const b=$('parent'+n);
    b.innerHTML=keyArt(i)+trees[i][0];
    b.setAttribute('aria-label','Select parent '+(n+1)+', '+caption(i));
    pressed(b,n===active);
  });
  $('child').innerHTML=keyArt(...parents)+'Hybrid';
  $('child').setAttribute('aria-label',hybridName());
  $('instruction').textContent='Pick a tree for the '+(active?'second':'first')+' key. Tap a parent to edit it.';
  [...$('symbols').children].slice(0,trees.length).forEach((b,i)=>pressed(b,parents[active]===i));
}
function refresh(){
  if(lab)updateLab();
  for(const id of Object.keys(settings)){
    const value=id==='outline'?edge():settings[id];
    for(const b of $(id).children)pressed(b,b.textContent===value);
  }
  render();
}
for(const [id,choices] of Object.entries({
  layout:['Pair','Badge','Split'],finish:['Raised','Print','Inset'],outline:['Original','Soft','Ink','Off']
})){
  for(const value of choices){
    const b=document.createElement('button');b.textContent=value;
    b.onclick=()=>{
      if(id==='outline'&&!lab)plainOutline=value;
      else settings[id]=value;
      if(id==='outline')updateThumbnails();
      refresh();
    };
    $(id).append(b);
  }
}
for(const n of [0,1])$('parent'+n).onclick=()=>{active=n;updateLab()};
trees.forEach(([name],i)=>{
  const b=document.createElement('button');
  b.innerHTML=icon(i)+name;b.title=caption(i);
  b.onclick=()=>{
    if(parents[1-active]===i)parents.reverse();
    else parents[active]=i;
    active=1-active;
    refresh();
  };
  $('symbols').append(b);
});
const swap=document.createElement('button');
swap.innerHTML='<svg class="ico" viewBox="0 0 24 24"><path d="M3 7H21L17 3M21 17H3L7 21"/></svg>Swap';
swap.onclick=()=>{parents.reverse();refresh()};
$('symbols').append(swap);
$('backShape').onclick=()=>choose(style-1);
$('nextShape').onclick=()=>choose(style+1);
function mode(){
  game.pause();
  lab=location.hash==='#hybrids';
  abilities=location.hash==='#abilities';
  gameplay=location.hash==='#gameplay';
  living=location.hash==='#living';life.stop();
  const figures=location.hash==='#figures';
  $('flatView').hidden=figures;$('figureView').hidden=!figures;
  document.querySelector('.tools').hidden=figures;
  $('figureMode').setAttribute('aria-current',figures?'page':'false');
  artisan.show(figures);
  document.body.classList.toggle('gameMode',gameplay);
  $('gamePanel').hidden=$('gameHud').hidden=!gameplay;
  $('livePanel').hidden=!living;
  $('livingMode').setAttribute('aria-current',living?'page':'false');
  $('fill').hidden=gameplay||living;
  $('gameMode').setAttribute('aria-current',gameplay?'page':'false');
  demo.reset();
  selected=-1;
  document.body.classList.toggle('abilityMode',abilities);
  $('abilityPanel').hidden=!abilities;
  $('outlineRow').hidden=$('play').hidden=$('feedback').hidden=abilities||gameplay||living;
  $('original').hidden=$('faces').hidden=lab||abilities||gameplay||living;
  $('lab').hidden=!lab;
  $('plainMode').setAttribute('aria-current',lab||abilities||gameplay||living||figures?'false':'page');
  $('hybridMode').setAttribute('aria-current',lab?'page':'false');
  $('abilityMode').setAttribute('aria-current',abilities?'page':'false');
  updateThumbnails();
  refresh();
}
window.addEventListener('hashchange',mode);

function choose(next){
  style=(next+shapes.length)%shapes.length;
  $('count').textContent='Style '+String(style+1).padStart(2,'0')+' / '+shapes.length;
  $('name').textContent=shapes[style][0];
  $('detail').textContent=shapes[style][1];
  Array.from($('choices').children).forEach((b,i)=>pressed(b,i===style));
  refresh();
}
function recolor(next){
  palette=next;
  Array.from(document.querySelectorAll('.palette')).forEach((b,i)=>pressed(b,i===palette));
  updateThumbnails();
  render();
}
function updateThumbnails(){
  const miniature=view(-.32,.63,plainOutline);
  Array.from($('choices').children).forEach((b,i)=>{
    const cap=miniature.cap(i,palettes[palette][i%5+1]);
    b.innerHTML='<svg aria-hidden="true" viewBox="-69 -77 138 128">'+cap+'</svg>'+shapes[i][0];
  });
}
shapes.forEach((s,i)=>{
  const b=document.createElement('button');
  b.className='style';b.title=s[1];b.onclick=()=>choose(i);
  $('choices').append(b);
});
palettes.forEach(([name,...colors],i)=>{
  const b=document.createElement('button');
  b.title=name;b.setAttribute('aria-label',name);b.className='palette';
  b.innerHTML=colors.map(c=>'<i style="background:'+c+'"></i>').join('');
  b.onclick=()=>recolor(i);document.querySelector('.swatches').append(b);
});
$('prev').onclick=()=>choose(style-1);
$('next').onclick=()=>choose(style+1);
$('home').onclick=()=>{yaw=defaultYaw;pitch=defaultPitch;render()};
$('fill').onclick=()=>{pressed($('fill'),full=!full);render()};
$('faces').onclick=()=>{pressed($('faces'),faces=!faces);render()};
const waves=$('wave').getAttribute('d');
$('sound').onclick=()=>{
  pressed($('sound'),sound=!sound);
  $('wave').setAttribute('d',sound?waves:'M16 9L22 15M22 9L16 15');
  if(sound)thock(0);
  else game.quiet();
};

let projection;
const position=k=>projection.project(k.x,k.z);
function render(){
  stopChain();
  const decoratedBoard=lab||abilities||gameplay||living;
  projection=view(yaw,pitch,decoratedBoard?settings.outline:plainOutline);
  const v=projection,diag=Math.abs(Math.cos(yaw))+Math.abs(Math.sin(yaw));
  const scale=Math.min(764/(642*diag),674/(642*diag*v.depth+95*v.up));
  const cells=keys.map(k=>({...k,p:position(k)})).sort((a,b)=>a.p[1]-b.p[1]);
  if(living){
    life.sync({v,scale,keys});
    return;
  }
  if(gameplay){
    game.sync({v,style,cells,scale,decorated});
    return;
  }
  let defs='<g id="socket">'+v.socket()+'</g><g id="well">'+v.well+'</g><g id="shadow">'+v.shadow+'</g>';
  if(abilities)defs+='<g id="capFocus">'+v.capFocus(style)+'</g><g id="switchFocus">'+v.focus+'</g>';
  if(decoratedBoard){
    trees.forEach((_,i)=>{defs+='<g id="tree'+i+'">'+decorated(v,i)+'</g>'});
    defs+='<g id="hybrid">'+decorated(v,...parents)+'</g>';
  }else palettes[palette].slice(1).forEach((color,i)=>{
    defs+='<g id="cap'+(i+1)+'">'+v.cap(style,color,faces)+'</g>';
  });
  const floors=[],pieces=[];
  for(const k of cells){
    const color=placed(k),at='transform="translate('+k.p.join(' ')+')"';
    floors.push('<g data-key="'+k.i+'" '+at+'><use href="#well"/>'+
      (color?'<use href="#shadow" y="4"/>':'')+'</g>');
    const ref=!color?'socket':!decoratedBoard?'cap'+color:samples.has(k.i)?'hybrid':'tree'+k.tree;
    const label=!color?'Bare switch':abilities?demo.label(k):!lab?shapes[style][0]:samples.has(k.i)?hybridName():caption(k.tree);
    pieces.push('<g data-key="'+k.i+'" '+at+'><g class="key" id="key'+k.i+'">'+
      (lab||abilities?'<title>'+label+'</title>':'')+'<use href="#'+ref+'"/></g></g>');
  }
  stage.innerHTML='<defs>'+defs+'</defs><g transform="scale('+scale+')">'+v.board()+floors.join('')+
    pieces.join('')+'<g id="mark" pointer-events="none">'+(abilities?'<use/>':v.focus)+'</g>'+
    (abilities?'<g id="effects" pointer-events="none"></g>':'')+'</g>';
  if(abilities)demo.sync(v,style);
  highlight(selected);
}
function highlight(i){
  if(gameplay)return;
  selected=i;
  if(living)return life.highlight(i);
  const mark=$('mark');
  if(abilities&&i<0)i=demo.inspected;
  mark.style.display=i<0?'none':'';
  if(i<0){
    stage.setAttribute('aria-label','Six by six keycap board. Arrow keys select a cell. Space or Enter presses it.');
    return;
  }
  const k=keys[i];
  if(abilities)mark.firstElementChild.setAttribute('href',placed(k)?'#capFocus':'#switchFocus');
  mark.setAttribute('transform','translate('+position(k).join(' ')+')');
  stage.setAttribute('aria-label','Row '+(Math.floor(i/6)+1)+', column '+(i%6+1)+
    (placed(k)?', '+(lab||abilities?$('key'+i).querySelector('title').textContent:shapes[style][0])+' key':', bare switch'));
}
function hit(e){
  const item=e.target.closest('[data-key]');
  return item?Number(item.dataset.key):-1;
}
stage.addEventListener('pointerdown',e=>{
  if(drag||e.button!==0)return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,i:hit(e)};
  stage.setPointerCapture(e.pointerId);
});
stage.addEventListener('pointermove',e=>{
  if(!drag){highlight(hit(e));return}
  if(drag.id!==e.pointerId)return;
  const x=e.clientX-drag.x,y=e.clientY-drag.y;
  if(!drag.moved&&Math.hypot(x,y)<6)return;
  drag.moved=true;
  selected=-1;
  stage.classList.add('dragging');
  yaw=drag.yaw-x*.007;
  pitch=Math.max(.45,Math.min(1.49,drag.pitch+y*.006));
  if(!frame)frame=requestAnimationFrame(()=>{frame=null;render()});
});
function activate(i){
  if(gameplay)return game.play();
  if(living)return life.tap(i);
  if(!abilities)return chain(i);
  demo.inspect(i);highlight(i);
  thock(0);
}
function release(e){
  if(drag?.id!==e.pointerId)return;
  const tap=!drag.moved&&e.type==='pointerup';
  const i=drag.i;
  drag=null;stage.classList.remove('dragging');
  if(tap&&i>=0)activate(i);
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(type,release);
stage.addEventListener('pointerleave',()=>{if(!drag)highlight(-1)});
stage.addEventListener('blur',()=>highlight(-1));
stage.addEventListener('focus',()=>{if(!drag)highlight(14)});
stage.addEventListener('keydown',e=>{
  if(gameplay){
    if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)game.play()}
    else if(e.key==='ArrowRight'){e.preventDefault();game.step()}
    return;
  }
  const i=selected<0?14:selected;
  if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)activate(i);return}
  const offsets={ArrowLeft:i%6?-1:0,ArrowRight:i%6<5?1:0,ArrowUp:i>=6?-6:0,ArrowDown:i<30?6:0};
  if(Object.hasOwn(offsets,e.key)){e.preventDefault();highlight(i+offsets[e.key])}
});

// Orthogonal neighbors relay a press once. Empty switches interrupt the wave.
function groups(start){
  const layers=[[start]],seen=new Set([start]);
  if(!placed(keys[start]))return layers;
  for(const layer of layers){
    const next=[];
    for(const i of layer){
      for(const n of [i-6,i+6,i-1,i+1]){
        if(!keys[n]||seen.has(n)||!placed(keys[n]))continue;
        if(Math.abs(n-i)===1&&Math.floor(n/6)!==Math.floor(i/6))continue;
        seen.add(n);next.push(n);
      }
    }
    if(next.length)layers.push(next);
  }
  return layers;
}

let audio,noise;
function thock(step){
  if(!sound||!window.AudioContext)return;
  if(!audio){
    audio=new AudioContext();
    noise=audio.createBuffer(1,Math.ceil(audio.sampleRate*.045),audio.sampleRate);
    const samples=noise.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  }
  if(audio.state==='suspended')audio.resume();
  const t=audio.currentTime,osc=audio.createOscillator(),click=audio.createBufferSource();
  const filter=audio.createBiquadFilter(),vol=audio.createGain();
  click.buffer=noise;filter.frequency.value=1350;
  click.connect(filter).connect(vol);
  const f=185*2**(step/12);
  osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(f*.6,t+.08);
  vol.gain.setValueAtTime(.001,t);vol.gain.exponentialRampToValueAtTime(.18,t+.003);
  vol.gain.exponentialRampToValueAtTime(.001,t+.095);
  osc.connect(vol).connect(audio.destination);
  click.start(t);osc.start(t);osc.stop(t+.1);
  return audio;
}
let timers=[],animations=[];
function stopChain(){
  timers.forEach(clearTimeout);timers=[];
  animations.forEach(a=>a.cancel());animations=[];
  $('feedback').textContent=prompt;
}
function chain(start){
  stopChain();
  const layers=groups(start);
  let count=0;
  function pulse(layer,n){
    count+=layer.length;
    $('feedback').textContent=placed(keys[start])?
      count+(count===1?' key':' keys')+' triggered · '+(n+1)+(n?' waves':' wave'):'Bare switch · no chain';
    for(const i of layer){
      const height=placed(keys[i])?shapes[style][2].at(-1)[0]:9;
      const down=Math.min(19,height*.65)*projection.up;
      const lift=25*projection.up;
      const frames=reduced.matches?[{opacity:.45},{opacity:1}]:[
        {transform:'translateY(0)',offset:0},
        {transform:'translateY('+down+'px)',filter:'brightness(1.45)',offset:.23},
        {transform:'translateY(-'+lift+'px)',filter:'brightness(1.12)',offset:.55},
        {transform:'translateY(2px)',offset:.86},
        {transform:'translateY(0)',offset:1}
      ];
      animations.push($('key'+i).animate(frames,{duration:reduced.matches?150:350,easing:'ease-in-out'}));
    }
    thock(n);
  }
  layers.forEach((layer,n)=>{
    if(!n)pulse(layer,n);
    else timers.push(setTimeout(()=>pulse(layer,n),n*105));
  });
}
$('play').onclick=()=>chain(1);
recolor(0);choose(0);mode();
