import {trees,decoration} from './marks.js';
import {ink,view} from './shapes.js';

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
  A:'Abilities stay on the front wall. The top always shows the tree or its parents.',
  C:'Fronts stay blank. Hold Space or tap below to replace tree symbols with abilities.',
  AC:'Keep the front marks. Hold Space or tap below to show abilities on top too.'
};
function sign(ids){
  const width=ids.length===1?31:54;
  const paths=ids.map((id,i)=>'<path transform="translate('+((i-(ids.length-1)/2)*24)+' 0)" d="'+verbs[id][1]+
    '" fill="'+(['breed','wake'].includes(id)?'white':'none')+'" stroke="white" stroke-width="'+(id==='wake'?2:3.8)+'" stroke-linecap="round" stroke-linejoin="round"/>');
  return '<rect x="'+(-width/2)+'" y="-13" width="'+width+'" height="26" rx="9" fill="'+ink+'"/>'+paths.join('');
}

export function abilityDemo({keys,parents,samples,render,isActive,placed}){
  const $=id=>document.getElementById(id);
  let trial='A',held=false,pinned=false,inspected=14,angle=48;
  const revealing=()=>trial!=='A'&&(held||pinned);
  const family=[...samples];
  function info(k){
    const hybrid=samples.has(k.i);
    // Equal parent symbols, different inherited actions. A visual comparison only.
    const tree=hybrid?parents[family.indexOf(k.i)%2]:k.tree;
    const name=trees[tree][0], [ids,text]=rules[name];
    const title=hybrid?parents.map(i=>trees[i][0]).join(' × '):name;
    const action=ids.map(id=>verbs[id][0]).join(' + ');
    return {ids,title,text,action:hybrid?name+' rule · '+action:action,
      mark:hybrid?decoration(...parents,'Raised','Pair'):decoration(tree,undefined,'Raised'),
      color:trees[hybrid?parents[0]:tree][2]};
  }
  function cap(v,data){
    const symbols=sign(data.ids);
    const scale=data.ids.length===1?2.1:1.47;
    const top=revealing()?'<g class="topAbility" transform="scale('+scale+')">'+symbols+'</g>':data.mark;
    const key=v.cap(1,data.color,false,top);
    if(trial==='C')return key;
    // Project the engraving into the SA front wall between its two skirt rings.
    const y=(v.project(0,45,7)[1]+v.project(0,32.5,49)[1])/2;
    const height=(42*v.up+12.5*v.depth)/26;
    return key+'<g class="frontAbility" transform="translate(0 '+y+') scale(1 '+Math.min(1,height*.76)+')">'+symbols+'</g>';
  }
  function inspect(i){
    inspected=i;
    const v=view(0,angle*Math.PI/180,'Soft');
    const k=keys[i],data=info(k),empty=!placed(k);
    $('inspect').innerHTML='<svg aria-hidden="true" viewBox="-55 -72 110 120">'+(empty?v.socket():cap(v,data))+
      '</svg><div><h2>'+(empty?'Bare switch':data.title)+'</h2><strong>'+(empty?'Empty cell':data.action)+
      '</strong><p>'+(empty?'Pick a colored key to inspect its ability.':data.text)+'</p></div>';
  }
  function sync(){
    for(const b of $('trials').children)b.setAttribute('aria-pressed',String(b.dataset.trial===trial));
    $('explain').textContent=descriptions[trial];
    $('reveal').hidden=trial==='A';
    $('reveal').setAttribute('aria-pressed',String(revealing()));
    $('revealText').textContent=revealing()?'Show identities':'Show abilities';
    $('tilt').value=angle;
    $('degrees').textContent=angle+'°';
    inspect(inspected);
  }
  $('legend').innerHTML=Object.keys(verbs).map(id=>'<span><svg aria-hidden="true" viewBox="-16 -14 32 28">'+
    sign([id])+'</svg>'+verbs[id][0]+'</span>').join('');
  for(const b of $('trials').children)b.onclick=()=>{
    trial=b.dataset.trial;
    held=pinned=false;
    render();
  };
  $('reveal').onclick=()=>{pinned=!pinned;render()};
  function tilt(value){
    angle=Math.max(43,Math.min(68,Math.round(value)));
  }
  $('tilt').oninput=e=>{tilt(+e.target.value);render()};
  // Space works immediately after choosing C, even with the trial button focused.
  window.addEventListener('keydown',e=>{
    if(!isActive()||e.code!=='Space'||trial==='A'||e.altKey||e.ctrlKey||e.metaKey)return;
    e.preventDefault();
    e.stopPropagation();
    if(!held&&!e.repeat){held=true;render()}
  },true);
  function release(){
    if(!held)return;
    held=false;
    if(isActive())render();
  }
  window.addEventListener('keyup',e=>{if(e.code==='Space')release()});
  window.addEventListener('blur',release);
  return {
    sync,tilt,inspect,cap,info,
    get angle(){return angle},
    get inspected(){return inspected},
    reset(){held=pinned=false}
  };
}