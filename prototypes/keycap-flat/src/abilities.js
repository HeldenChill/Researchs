import {trees,decoration} from './marks.js';
import {ink,view,shapes} from './shapes.js';
import {easeOutBack,easeInOutCubic,easeInQuad,easeOutCubic} from '@motion-canvas/core';

// The verb is deliberately separate from a tree's identity and trigger.
const verbs={
  gain:['Vitality','M0 -8V8M-8 0H8'],
  boost:['Boost','M-6 -6L6 6M-6 6L6 -6'],
  wake:['Activate','M2 -9L-6 1H1L-2 9L6 -2H0Z'],
  breed:['Breed','M0 8Q-13 -1 -7 -6Q-3 -9 0 -4Q3 -9 7 -6Q13 -1 0 8Z'],
  rush:['Speed up','M-8 -6L-2 0L-8 6M1 -6L7 0L1 6'],
  remove:['Remove','M-8 0H8'],
  soil:['Soil','M0 5V-8M-6 -2L0 -8L6 -2M-7 9H7']
};
// Reaction preset examples only. No simulation or modification of the roster.
const rules={
  Oak:[['gain'],'Every 2 seasons, gain 10 Vitality per adjacent broadleaf.'],
  Birch:[['boost'],'Adjacent keys gain 50% more Vitality.'],
  Aspen:[['wake'],'When a neighbor is planted, activate keys linked by roots.'],
  Linden:[['breed'],'Every 2 seasons, breed with one adjacent flowering tree.'],
  Rowan:[['remove','gain'],'On death, clear nearby deadwood and gain 20 Vitality per snag.'],
  Willow:[['rush'],'Reduce the timers of adjacent keys by one season.'],
  Fig:[['remove','gain'],'Every 2 seasons, remove one adjacent broadleaf. Gain 10 Vitality per season of its age.'],
  Yew:[['gain'],'After maturing at age 4, gain 15 Vitality per tree within range 2 each season.'],
  Alder:[['soil'],'Every 2 seasons, add 1 soil under neighboring trees in the original preset.'],
  Elder:[['wake'],'On removal, activate neighboring keys.'],
  Hawthorn:[['gain'],'On activation, gain 5 Vitality per neighboring tree.']
};
const descriptions={
  pulse:'Tap a key. The yellow symbol shows its ability. Follow the pulse to see which keys it can reach.',
  badges:'Small badges show each ability beside its identity. Tap a key for its rule.',
  map:'Compare abilities across the board. Tap a symbol to see the tree behind it.'
};
function sign(ids,color=ink,stroke='white'){
  const width=ids.length===1?30:51;
  return '<rect x="'+(-width/2)+'" y="-14" width="'+width+'" height="28" rx="12" fill="'+color+'" stroke="'+stroke+'" stroke-width="2.3"/>'+
    ids.map((id,i)=>'<path transform="translate('+((i-(ids.length-1)/2)*22)+' 0)" d="'+verbs[id][1]+
      '" fill="'+(['breed','wake'].includes(id)?stroke:'none')+'" stroke="'+stroke+'" stroke-width="'+(id==='wake'?2:3.8)+'" stroke-linecap="round" stroke-linejoin="round"/>').join('');
}
const distance=(a,b)=>Math.max(Math.abs(a.i%6-b.i%6),Math.abs(Math.floor(a.i/6)-Math.floor(b.i/6)));
const group=(x,y,content,cls='')=>'<g class="'+cls+'" transform="translate('+x+' '+y+')">'+content+'</g>';
const clamp=t=>Math.min(1,Math.max(0,t));

export function abilityDemo({keys,parents,samples,isActive,placed,reduced,decorated}){
  const $=id=>document.getElementById(id);
  let trial='pulse',held=false,inspected=9,v,style,frame;
  const mode=()=>held?'map':trial;
  const family=[...samples];
  function info(k){
    const hybrid=samples.has(k.i);
    const tree=hybrid?parents[family.indexOf(k.i)%2]:k.tree;
    const name=trees[tree][0], [ids,text]=rules[name];
    const title=hybrid?parents.map(i=>trees[i][0]).join(' × '):name;
    const action=ids.map(id=>verbs[id][0]).join(' + ');
    return {name,ids,title,text,action:hybrid?name+' rule · '+action:action};
  }
  function reach(source,name){
    // Static reach examples, using the illustrated parent's tags for hybrids.
    const others=keys.filter(k=>placed(k)&&k!==source);
    if(name==='Aspen'){
      const seen=new Set([source]),queue=[source],links=[];
      for(const from of queue){
        for(const k of others){
          if(seen.has(k)||distance(k,from)!==1)continue;
          seen.add(k);queue.push(k);
          links.push({k,from,step:(links.find(l=>l.k===from)?.step??0)+1});
        }
      }
      return links;
    }
    return others.filter(k=>{
      if(distance(k,source)>(name==='Yew'?2:1))return false;
      const target=info(k).name;
      if(name==='Rowan')return false; // No snags on the sample board.
      if(name==='Oak'||name==='Fig')return ['Oak','Birch','Aspen','Linden','Willow','Fig','Alder'].includes(target);
      if(name==='Linden')return ['Linden','Rowan','Elder'].includes(target);
      return true;
    }).map(k=>({k,from:source,step:distance(k,source)}));
  }
  function summary(name,n){
    if(name==='Rowan')return 'No deadwood on this board';
    if(!n)return 'No matching keys in reach';
    if(name==='Fig'||name==='Linden')return 'Picks 1 of '+n+' eligible '+(n===1?'key':'keys');
    if(name==='Aspen')return n+' linked '+(n===1?'key':'keys');
    return n+(n===1?' key':' keys')+' in reach';
  }
  function details(source,links){
    const data=info(source),empty=!placed(source);
    const preview=view(-.17,.94,'Soft');
    const art=empty?preview.socket():samples.has(source.i)?decorated(preview,...parents):decorated(preview,source.tree);
    $('inspect').innerHTML='<svg aria-hidden="true" viewBox="-60 -75 120 120">'+art+
      '</svg><div><h2>'+(empty?'Bare switch':data.title)+'</h2><strong>'+(empty?'Empty cell':data.action)+
      '</strong><p>'+(empty?'Tap a colored key to inspect its ability.':data.text)+'</p>'+
      (empty?'':'<span id="reach">'+summary(data.name,links.length)+'</span>')+'</div>';
    $('replay').disabled=empty;
    $('replay').lastChild.textContent=trial==='pulse'?'Replay pulse':'Preview pulse';
  }
  function draw(animate=false){
    cancelAnimationFrame(frame);
    if(!isActive())return;
    const current=mode(),source=keys[inspected],data=info(source);
    const links=placed(source)?reach(source,data.name):[];
    const targets=new Set(links.map(l=>l.k));
    const pulse=current==='pulse',map=current==='map';
    for(const art of $('stage').querySelectorAll('.keyArt'))art.style.display=map?'none':'';
    const height=shapes[style][2].at(-1)[0];
    const center=k=>v.project(k.x,k.z,height);
    $('effects').innerHTML='';
    for(const b of $('trials').children)b.setAttribute('aria-pressed',String(b.dataset.trial===current));
    $('explain').textContent=descriptions[current];
    details(source,links);
    let overlay='';
    for(const k of keys){
      const key=$('key'+k.i);
      key.removeAttribute('transform');
      key.style.filter=pulse&&placed(source)&&k!==source&&!targets.has(k)?'saturate(.45) contrast(.56) brightness(1.33)':'';
      if(!placed(k))continue;
      const [x,y]=center(k),ids=info(k).ids;
      if(pulse&&k!==source&&!targets.has(k))continue;
      const active=k===source,idsHere=pulse?data.ids:ids;
      const scale=map?(ids.length===1?1.56:1.15):active?1.05:.86;
      const badge=active?sign(idsHere,'#ffda56',ink):pulse?sign(idsHere,'#fffdf6',ink):sign(idsHere);
      const dx=map?0:idsHere.length===1?26:17,dy=map?0:-19;
      const content='<g id="token'+k.i+'" transform="scale('+scale+')">'+badge+'</g>';
      overlay+=group(x+dx,y+dy,content,'abilityToken');
    }
    $('effects').innerHTML=overlay;
    if(!animate||reduced.matches||!placed(source))return;
    if(!pulse){
      $('token'+source.i).parentNode.animate([{translate:'0 4px'},{translate:'0 -3px'},{translate:'0 0'}],{duration:250});
      return;
    }
    // Motion Canvas easings drive a single, interruptible SVG timeline.
    // Transfer a spark along each link, then let the receiving key rebound.
    const start=performance.now();
    const actions=links.map(({k,from,step})=>{
      const [x,y]=center(k),[a,b]=center(from);
      const spark=document.createElementNS('http://www.w3.org/2000/svg','circle');
      spark.setAttribute('r',6);spark.setAttribute('stroke',ink);spark.setAttribute('stroke-width',2);
      spark.setAttribute('fill','#ffda56');$('effects').append(spark);
      return {x,y,a,b,spark,key:$('key'+k.i),token:$('token'+k.i),delay:90+(step-1)*180};
    });
    const duration=Math.max(360,...actions.map(l=>l.delay+530));
    const pressed=$('key'+source.i);
    function tick(now){
      const elapsed=now-start;
      const down=elapsed<95?easeInQuad(elapsed/95):1-easeOutBack(clamp((elapsed-95)/230));
      pressed.setAttribute('transform','translate(0 '+(down*8)+')');
      for(const {x,y,a,b,spark,key,token,delay} of actions){
        const t=clamp((elapsed-delay)/260),u=clamp((elapsed-delay-230)/295);
        const p=easeInOutCubic(t);
        spark.style.display=t>0&&t<1?'':'none';
        spark.setAttribute('cx',a+(x-a)*p);
        spark.setAttribute('cy',b+(y-b)*p-24*Math.sin(p*Math.PI));
        token.setAttribute('transform','scale('+(.86*easeOutBack(u))+')');
        key.setAttribute('transform','translate(0 '+(-10*Math.sin(easeOutCubic(u)*Math.PI))+')');
      }
      if(elapsed<duration)frame=requestAnimationFrame(tick);
      else for(const {spark} of actions)spark.remove();
    }
    tick(start);
  }
  $('legend').innerHTML=Object.keys(verbs).map(id=>'<span><svg aria-hidden="true" viewBox="-17 -16 34 32">'+
    sign([id])+'</svg>'+verbs[id][0]+'</span>').join('');
  for(const b of $('trials').children)b.onclick=()=>{trial=b.dataset.trial;draw(true)};
  $('replay').onclick=()=>{trial='pulse';draw(true)};
  window.addEventListener('keydown',e=>{
    if(!isActive()||e.code!=='Space'||e.altKey||e.ctrlKey||e.metaKey)return;
    e.preventDefault();e.stopPropagation();
    if(!held&&!e.repeat){held=true;draw()}
  },true);
  function release(){
    if(!held)return;
    held=false;draw();
  }
  window.addEventListener('keyup',e=>{if(e.code==='Space')release()});
  window.addEventListener('blur',release);
  return {
    sync(projection,index){v=projection;style=index;draw()},
    inspect(i){inspected=i;draw(true)},
    label(k){const d=info(k);return d.title+' · '+d.action},
    get inspected(){return inspected},
    reset(){held=false;cancelAnimationFrame(frame)}
  };
}
