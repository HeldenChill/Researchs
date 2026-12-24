import {scenarios,switchTypes} from './resolution.mjs';
import {trees,decoration} from './marks.js';
import {view,ink,shapes} from './shapes.js';
import {easeOutBack,easeInOutCubic,easeOutCubic,easeInQuad} from '@motion-canvas/core';
import {arc,group,clamp,between,number,burst,ribbon,defs as paints} from './score-fx.js';
import {scoreAudio} from './score-audio.js';
import {motions,contact,transfer,counter,payout,switchFlash} from './score-motions.js';

const $=id=>document.getElementById(id);
const species=name=>trees.findIndex(t=>t[0]===name);
const mini=view(-.2,.84,'Soft');
const art=(name,i=0)=>mini.cap(i,trees[species(name)][2],false,decoration(species(name),undefined,'Raised'));
const shift=([x,y])=>'translate('+x+' '+y+')';
const impact={snap:.58,activate:.49,death:.1,clear:.44,attach:.21,boost:.60};
// Keep a consistent beat between arrivals when a wave has more than two branches.
const landing=(step,i)=>step.kind==='score'?.14+i*.105:step.links.length===1?.47:(.37+i*.255)*1080/step.ms;
function cues(step){
  if(step.kind==='boost')return [[impact.attach,'attach'],[impact.boost,'boost']];
  if(step.kind==='collect')return [[.2,'final'],[.82,'cash']];
  if(step.kind==='return'||step.kind==='score')return (step.earn??step.links).map((_,i)=>[landing(step,i),step.kind]);
  return [[impact[step.kind],step.kind]];
}
export function damage(blight){
  const shade=blight?'#a476de':'#9893a7';
  return '<path d="M-24 -12L-10 -21H19L25 -14V11L16 19H-17L-24 12Z" fill="'+shade+'" stroke="'+ink+'" stroke-width="3"/>'+
    '<path d="M-7 -20L0 -8L-8 0L5 6L2 18" fill="none" stroke="'+ink+'" stroke-width="5" stroke-linejoin="round"/>'+
    '<path d="M9 -10L16 -3M16 -10L9 -3" stroke="white" stroke-width="4" stroke-linecap="round"/>';
}
const icon=d=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'" fill="#fffdf6"/></svg>';
const actions={Play:icon('M6 3L20 12L6 21Z'),Pause:icon('M5 4H10V20H5ZM15 4H20V20H15Z'),Replay:icon('M6 3L20 12L6 21Z')};

export function gameplayDemo({stage,reduced,thock}){
  let scene=scenarios[5],index=0,elapsed=0,running=false,rate=1,frame,last,layout;
  let label='',sounded=-1;
  let motion=motions[0],preview=false;
  const audio=scoreAudio(thock);
  const current=()=>scene.steps[index];
  const ended=()=>index===scene.steps.length-1&&elapsed>=current().ms;
  const progress=()=>index+elapsed/current().ms;
  const accel=()=>['collect','boost'].includes(current().kind)?1:1+Number($('ramp').value)*.06*Math.min(9,index);
  const use=id=>'<use href="#'+id+'"/>';
  function controls(){
    const state=running?'Pause':ended()?'Replay':'Play';
    $('runGame').innerHTML=actions[state]+state;
    $('advance').disabled=ended();
    $('scrub').max=scene.steps.length*1000;
    [...$('cases').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(scene===scenarios[i])));
  }
  function pause(){
    running=false;cancelAnimationFrame(frame);audio.quiet();
    controls();
  }
  function reset(short=false){
    pause();preview=short;
    index=short?scene.steps.map(s=>s.kind).lastIndexOf('score'):0;
    elapsed=0;sounded=index;label='';
    controls();paint();
  }
  function play(){
    if(running){pause();return}
    if(ended())reset(preview);
    running=true;last=performance.now();
    controls();tick(last);
  }
  function step(){
    pause();
    if(ended())return;
    if(elapsed>=current().ms)index++;
    elapsed=current().ms;
    sounded=progress();
    audio.hit(ended()?'cash':current().kind,index,scene.waves.length/4);
    paint();controls();
  }
  function tick(now){
    if(!running)return;
    const pace=['score','return','collect'].includes(current().kind)?motion.pace:1;
    elapsed+=Math.min(90,now-last)*rate*accel()/pace;last=now;
    while(elapsed>=current().ms&&!ended()){
      elapsed-=current().ms;index++;
    }
    if(ended()){elapsed=current().ms;running=false;controls()}
    const nowAt=progress();
    for(const [i,[at,kind]] of cues(current()).entries()){
      if(sounded<index+at&&nowAt>=index+at)audio.hit(kind,Math.floor(index*.8)+i,scene.waves.length/4);
    }
    sounded=nowAt;
    paint();
    if(running)frame=requestAnimationFrame(tick);
  }
  $('runGame').onclick=play;
  $('advance').onclick=step;
  $('rewind').onclick=()=>{reset();play()};
  $('handKey').onclick=play;
  $('scrub').oninput=e=>{
    pause();
    const p=Number(e.target.value)/1000;
    index=Math.max(0,Math.ceil(p)-1);
    elapsed=(p-index)*current().ms;sounded=p;
    paint();controls();
  };
  for(const b of $('rate').children)b.onclick=()=>{
    rate=parseFloat(b.textContent);
    for(const other of $('rate').children)other.setAttribute('aria-pressed',String(b===other));
  };
  $('ramp').oninput=()=>{$('rampValue').textContent=['Off','Low','Mid','High'][+$('ramp').value]};
  function selectMotion(next){
    motion=next;
    $('motionName').textContent=motion.index+'  ·  '+motion.name;
    [...$('motions').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(motions[i]===motion)));
  }
  function audition(next){
    selectMotion(next);
    reset($('skipSetup').checked);
    play();
  }
  motions.forEach(m=>{
    const b=document.createElement('button');
    b.innerHTML='<b>'+m.index+'</b>'+m.icon+m.name;
    b.title='Preview '+m.name+' ('+m.index+')';
    b.setAttribute('aria-keyshortcuts',String(m.index));
    b.onclick=()=>audition(m);
    $('motions').append(b);
  });
  $('skipSetup').onchange=()=>{preview=$('skipSetup').checked};
  document.addEventListener('keydown',e=>{
    if($('gamePanel').hidden||e.repeat||e.ctrlKey||e.altKey||e.metaKey||!/^\d$/.test(e.key))return;
    const next=motions.find(m=>m.index===Number(e.key));
    if(next)audition(next);
  });
  selectMotion(motion);
  scenarios.forEach(s=>{
    const b=document.createElement('button');
    if(s.switches){
      b.id='switchRun';
      b.innerHTML=actions.Play+'<strong>'+s.title+'</strong>'+s.steps.filter(e=>e.kind==='boost').map(e=>{
        const sw=switchTypes[e.type];
        return '<span style="--chip:'+sw.light+';--edge:'+sw.edge+'">'+e.factor+'×</span>';
      }).join('');
      b.onclick=()=>{
        scene=s;
        if($('gameHud').getBoundingClientRect().top<0)$('gameHud').scrollIntoView({block:'start'});
        audition(motion);
      };
    }else{
      b.innerHTML='<svg aria-hidden="true" viewBox="-60 -75 120 120">'+art(s.icon)+'</svg>'+s.title;
      b.onclick=()=>{scene=s;reset()};
    }
    $('cases').append(b);
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)pause()});

  // Establish static geometry only on camera or profile changes.
  function sync({v,style,cells,scale,decorated}){
    const h=shapes[style][2].at(-1)[0];
    const defs=trees.map(([name,,color],i)=>'<g id="piece'+name+'">'+decorated(v,i)+'</g>'+
      '<g id="plain'+name+'">'+v.cap(style,color,false,'<g/>')+'</g>').join('');
    const floors=cells.map(k=>group(k.p,use('pad')+use('socket')+'<g id="base'+k.i+'">'+use('shadow')+'</g>')).join('');
    const pieces=cells.map(k=>'<g data-key="'+k.i+'" transform="'+shift(k.p)+'"><g class="key" id="key'+k.i+'"></g></g>').join('');
    stage.setAttribute('aria-label','Gameplay. Tap to play or pause. Drag to rotate. Right arrow advances a step.');
    stage.innerHTML='<defs>'+paints+defs+'<g id="socket">'+v.socket()+'</g><g id="shadow">'+v.shadow+'</g><g id="pad">'+v.well+'</g>'+
      '<g id="hitOutline">'+v.capFocus(style)+'</g><g id="piecebroken">'+damage(false)+'</g><g id="pieceblight">'+damage(true)+'</g></defs>'+
      '<g id="world" transform="scale('+scale+')"><g id="rig">'+v.board()+floors+
      '<g id="switchLight" opacity="0"><ellipse rx="99" ry="74" fill="url(#switchGlow)"/>'+v.switchLight+'</g>'+pieces+'</g><g id="flight" pointer-events="none"></g></g>';
    const points=[],tops=[];
    for(const k of cells){points[k.i]=k.p;tops[k.i]=v.project(k.x,k.z,h)}
    layout={v,style,points,tops,groups:points.map((_,i)=>$('key'+i)),bases:points.map((_,i)=>$('base'+i))};
    label='';
    controls();paint();
  }
  function anchor(id){
    const r=$(id).getBoundingClientRect();
    const p=new DOMPoint(r.left+r.width/2,r.top+r.height/2).matrixTransform($('world').getScreenCTM().inverse());
    return [p.x,p.y];
  }
  // The physical key stays in the board. Only the lettering moves.
  function multiply(e,t,still){
    const {id,from,factor}=e,{points,tops}=layout;
    const base=e.values[id],product=base*factor;
    const face=tops[id],[x,y]=face;
    const merged=t>=impact.boost;
    const mult=factor+'×';
    const {color}=switchTypes[e.type];
    let out='<g data-multiply="'+id+'" data-switch="'+e.type+'" role="img" aria-label="'+(merged?product:e.title)+'">';
    if(!still){
      // A broad halo behind the numerals, peaking at attachment and at the merge.
      const pulse=(at,width)=>Math.max(0,1-Math.abs(t-at)/width);
      const intensity=between(t,0,.15)*(1-between(t,.64,.95));
      const flare=.49*pulse(impact.attach,.2)+.56*pulse(impact.boost,.25);
      const radius=87+36*flare;
      out+=group(face,'<ellipse rx="'+radius+'" ry="'+radius*.82+'" opacity="'+(intensity*.44+flare)+'" fill="url(#switchGlow)"/>');
    }
    if(!merged){
      const slide=still?1:easeOutCubic(between(t,.02,impact.attach));
      const flash=still?1:between(t,impact.attach,.45);
      const stretch=still?0:Math.sin(flash*Math.PI);
      const merge=still?0:easeInQuad(between(t,.43,impact.boost));
      const gap=1-merge;
      const size=1.04*(1-.77*merge);
      const left=base>=100?41:28,right=mult.length>2?46:30;
      if(!still)out+=ribbon(tops[from],points[id],between(t,0,impact.attach),16,color);
      if(still||t>=.02){
        const at=arc([x-39,points[id][1]+8],[x-left*gap,y],slide,0);
        const appear=still?1:easeOutBack(between(t,.02,impact.attach));
        if(!still&&t>=impact.attach)out+=switchFlash(at,flash,color);
        out+=number(at,mult,size*appear,'boost',-10*(1-slide),1+.09*stretch);
      }
      out+=number([x+right*slide*gap,y],String(base),size,'gain',-5*(1-slide),1-.13*stretch);
    }else{
      const u=still?1:between(t,impact.boost,.86);
      if(!still)out+=contact(motion,face,u,1.65,color);
      const size=product>=1000?.94:product>=100?1.1:1.28;
      out+=still?number(face,String(product),size,'total'):counter(motion,face,String(product),size,'total',u);
    }
    return out+'</g>';
  }
  function paint(){
    if(!layout||!$('world'))return;
    const e=current(),{kind,id}=e;
    const {style,points,tops,groups,bases}=layout;
    const p=clamp(elapsed/e.ms),still=reduced.matches;
    const t=still&&kind!=='boost'?(p>.4?1:0):p;
    const values={...e.values},pieces={...e.cells};
    const waves=scene.steps.slice(0,index+1).filter(step=>step.kind==='activate').length;
    const power=.8+.14*waves;
    const effects=[],moves={},emphasis={},flights=[],raised=new Set(),counts={};
    const animated=!still;
    let shake=0;
    // Compact the key on contact, then lift it above its resting height.
    function strike(i,at,length=.48,strength=1){
      const u=between(t,at,at+length),pre=between(t,at-.12,at);
      if(still||!pre||u>=1)return;
      const w=1-u;
      const press=pre*pre*Math.cos(u*9)*w*w;
      const dy=press*12*strength-22*Math.sin(u*Math.PI)*w*strength;
      const sx=1+.12*press*strength;
      moves[i]='translate(0 '+dy+') scale('+sx+' '+(1/sx)+')';
      if(t>=at){
        const out=between(t,at,at+length*.95);
        effects.push(animated?contact(motion,tops[i],out,power*strength):burst(tops[i],out,power*strength));
        const weight=({Slam:11,Clash:9,Bolt:7,Comet:6}[motion.name]??0);
        shake+=Math.sin(out*23)*((1-out)**3)*strength*weight;
      }
    }
    function pop(i,at,scale=1){
      const u=between(t,at,at+.31);
      emphasis[i]=still?0:(1-u)**2*scale;
      counts[i]=u;
    }
    const credit=kind==='collect'&&t>=.82;
    const merged=kind==='boost'&&t>=impact.boost;
    const stamp=index+'-'+credit+'-'+merged;
    if(stamp!==label){
      label=stamp;
      $('stepName').textContent=scene.title+'  ·  '+(index+1)+' / '+scene.steps.length;
      $('moment').dataset.kind=kind;
      for(const [i,chip] of [...$('switchRun').querySelectorAll('span')].entries()){
        chip.classList.toggle('lit',!!scene.switches&&e.ordinal===i+1);
      }
      const calc=$('calc');
      calc.classList.toggle('scoreMath',['score','return','boost','collect'].includes(kind));
      calc.textContent=credit?'+'+scene.total+' collected':e.title;
      if(kind==='boost'){
        const {color,light,edge}=switchTypes[e.type];
        for(const el of [stage,$('moment')]){
          el.style.setProperty('--glow',color);
          el.style.setProperty('--light',light);
          el.style.setProperty('--deep',edge);
        }
        if(merged)calc.textContent=String(e.factor*e.values[id]);
        else calc.innerHTML='<span class="mult">'+e.factor+'×</span> '+e.values[id];
      }
      $('explanation').textContent=e.detail;
      $('bank').textContent=credit?scene.total:0;
      $('handArt').innerHTML=art(scene.hand,style);
      const n=scene.waves.length;
      $('charge').innerHTML=scene.waves.map((_,i)=>'<i class="'+(i<waves?(i>1?'hot':'on'):'')+'"></i>').join('')+
        '<b>'+waves+' / '+n+'</b>';
      $('charge').setAttribute('aria-label',waves+' of '+n+' waves');
    }
    $('scrub').value=Math.round(progress()*1000);
    const ready=kind==='snap'&&p===0;
    $('handArt').style.opacity=ready?'1':kind==='snap'&&t<impact.snap?'0':'.4';
    $('handLabel').textContent=ready?scene.hand:kind==='snap'&&t<impact.snap?'Placing…':'Placed ✓';
    $('handKey').disabled=!ready;
    if(kind==='snap'){
      const u=clamp(t/impact.snap);
      if(!u)effects.push(group(points[id],'<rect x="-41" y="-34" width="82" height="68" rx="15" fill="#ffda56" fill-opacity=".35" stroke="'+ink+'" stroke-width="3.5" stroke-dasharray="7 6"/>'));
      else if(u<1)effects.push(group(arc(anchor('handArt'),points[id],easeInQuad(u),65),use('piece'+scene.hand),.55+.45*easeOutCubic(u)));
      else pieces[id]=scene.hand;
      strike(id,impact.snap,.41);
    }
    if(kind==='activate')for(const link of e.links){
      const u=clamp(t/impact.activate);
      effects.push(ribbon(tops[link.from],tops[link.to],u,34,motion.color));
      strike(link.to,impact.activate);
      if(u===1)raised.add(link.to);
    }
    if(kind==='score')for(const [j,earn] of e.earn.entries()){
      const at=landing(e,j);
      if(t>=at)values[earn.id]=earn.base;
      strike(earn.id,at,.58);
      pop(earn.id,at);
    }
    if(kind==='death'&&t>=impact.death){
      const u=between(t,impact.death,.8);
      pieces[id]=scene.death;
      if(!still)effects.push(burst(points[id],u,.9));
      if(u<1){
        const [x,y]=points[id];
        effects.push('<g transform="translate('+(x+70*u)+' '+(y-137*Math.sin(u*2.6))+') rotate('+(u*70)+') scale('+(1-u*u)+')">'+use('piece'+e.cells[id])+'</g>');
      }
    }
    if(kind==='clear'){
      effects.push(ribbon(tops[e.from],points[id],clamp(t/impact.clear),23,'#62ffde'));
      if(t>=impact.clear)delete pieces[id];
      if(!still)effects.push(burst(points[id],between(t,impact.clear,.98),1.08));
    }
    if(kind==='return'){
      for(const [j,link] of e.links.entries()){
        const at=landing(e,j),begin=at-(e.links.length>1?.35*1080/e.ms:.46);
        const u=between(t,begin,at);
        if(t<begin)continue;
        delete values[link.from];
        if(u<1){
          const a=tops[link.from],b=tops[id];
          if(animated){
            flights.push(transfer(motion,a,b,u,'+'+link.value,j));
            continue;
          }
          const h=34+j*25;
          const point=arc(a,b,easeInOutCubic(u),h);
          effects.push(ribbon(a,b,u,h,'#62ffde'));
          flights.push(number(point,'+'+link.value,1+.21*Math.sin(u*Math.PI),'gain',-6+10*u));
        }else{
          const old=values[id]??0;
          values[id]=old+link.value;
          strike(id,at,.34,power);
          pop(id,at,1.13);
        }
      }
    }
    if(kind==='boost'){
      delete values[id];
      $('switchLight').setAttribute('transform',shift(points[id]));
      if(animated&&merged){
        const u=between(t,impact.boost,.88);
        shake=Math.sin(u*15)*(1-u)**2*(e.repeat?4:9);
      }
      flights.push(multiply(e,t,still));
    }
    const glow=still?1:between(t,0,.1)*(1-between(t,.57,.84));
    $('switchLight').setAttribute('opacity',kind==='boost'?glow:0);
    if(kind==='collect'){
      delete values[id];
      if(!still){
        const u=between(t,.2,.51);
        const weight=({Slam:19,Clash:16,Bolt:13,Comet:10}[motion.name]??0);
        shake+=Math.sin(u*24)*(1-u)**3*power*weight;
        const bank=anchor('bank');
        flights.push(payout(motion,tops[id],bank,e.amount,waves,t));
      }else if(!credit)flights.push(number(tops[id],'+'+e.amount,1,'total'));
    }
    const slam=between(t,.82,1);
    $('wallet').style.transform=credit&&!still?'scale('+(1+.19*Math.sin(Math.PI*slam))+')':'';
    const dim=kind==='collect'&&!still?Math.min(between(t,0,.18),1-between(t,.55,.78)):0;
    const offset=shift([shake*.46,shake]);
    $('rig').setAttribute('transform',offset);
    $('flight').setAttribute('transform',kind==='boost'?offset:'');
    $('rig').style.filter=dim>0?'brightness('+(1-.35*dim)+')':'';
    for(const [i,key] of groups.entries()){
      const piece=pieces[i]??'socket';
      const numeric=i in values;
      const ref=(numeric||(kind==='boost'&&i===id)?'plain':'piece')+piece;
      if(key.dataset.ref!==ref){
        key.dataset.ref=ref;key.dataset.piece=piece;
        key.innerHTML=piece==='socket'?'':'<title>'+piece+'</title>'+use(ref);
        bases[i].style.display=piece==='socket'?'none':'';
      }
      const move=moves[i]||'';
      if(key.getAttribute('transform')!==move)key.setAttribute('transform',move);
      if(raised.has(i))effects.unshift(group(points[i],use('hitOutline')));
      if(numeric){
        const [x,y]=tops[i],value=values[i];
        const active=emphasis[i]!==undefined;
        const force=emphasis[i]||0;
        const subtotal=active&&kind==='return';
        const size=(value>=100?.86:1)*(subtotal?1.22:active?1.06:.88);
        const tone=subtotal?'total':'gain';
        effects.push(animated?counter(motion,[x,y],'+'+value,size,tone,counts[i]??1):
          number([x,y-force*18],'+'+value,size*(1+.43*force),tone,-6-force*4,1+.11*force));
      }
    }
    $('flight').innerHTML=effects.join('')+flights.join('');
  }
  window.addEventListener('resize',()=>{if(!running&&$('world'))paint()});
  return {sync,pause,play,step,quiet:audio.quiet};
}
