// Living tab: one simple body for every piece. Equal neighbors melt into one wide piece, like a space bar.
// Sample life rules for looking at the art. They are not game rules.
import {trees,icon,decoration} from './marks.js';
import {view,ink,mix} from './shapes.js';
import {damage} from './gameplay.js';

const $=id=>document.getElementById(id);
const DIRT=['#efe5cf','#d9e2bf','#b4d09f'],SOIL='011222001122011112210000221001222100';
const PLANTS='55.77.5.00714.0x11442..3.62.+366..a.',AGES='110330102234202144225000035001330010';
// Levels are [height, width, corner radius], as in shapes.js.
const bodies={
  cap:{name:'Soft cap',say:'One soft cap. It sinks when pressed.',levels:[[0,84,21],[5,90,23],[23,86,24],[34,79,24],[40,69,23]]},
  jelly:{name:'Jelly',say:'A soft block. It squashes, then wobbles.',levels:[[0,86,34],[7,95,40],[22,94,41],[34,83,38],[42,62,30]]},
  machine:{name:'Machine',say:'A flat box with one moving button and a lamp.',levels:[[0,92,14],[15,92,14],[19,86,12]]}
};
const stageOf=c=>c.age<1?0:c.age<5?1:2,label=['sprout','grown','old'];
const nameOf=c=>c.m===undefined?trees[c.t][0]:trees[c.t][0]+' × '+trees[c.m][0];

function size(plant,kind){
  const s=stageOf(plant),small=s?1:.62,flat=[.62,1,.5][s];
  return {s,small,flat,levels:bodies[kind].levels.map(([h,w,r])=>[h*flat,w*small,r*small])};
}
// Draws one piece: a list of cells holding equal plants. Returns its body, then its moving buttons.
function draw(v,cells,plant,kind){
  const {s,small,flat,levels}=size(plant,kind),top=levels.at(-1)[0];
  const color=s===2?mix(trees[plant.t][2],'#a49eb2',.5):trees[plant.t][2],rim=mix(color,ink,.48);
  const halo=parts=>'<g class="halo">'+v.mass(parts,levels,levels.map(()=>'#fff'),ink,17)+v.mass(parts,levels,levels.map(()=>'#fff'),'#ffffff',11)+'</g>';
  const near=(a,c)=>cells.find(k=>k.x===a&&k.z===c),pairs=[],squares=[];
  for(const {x,z} of cells){
    if(near(x+100,z))pairs.push([x,z,x+100,z]);
    if(near(x,z+100))pairs.push([x,z,x,z+100]);
    if(near(x+100,z)&&near(x,z+100)&&near(x+100,z+100))squares.push([x,z,x+100,z+100]);
  }
  const solo=cells.map(({x,z})=>[x,z,x,z]);
  // Jelly keeps a narrow waist between cells. The other bodies run straight.
  const parts=[...solo,...pairs.map(p=>kind==='jelly'?[...p,20]:p),...squares];
  const mark=(x,z,h,size)=>v.lay(decoration(plant.m??plant.t,undefined,kind==='jelly'?'Inset':'Raised'),x,z,h,size*small);
  const marks=(h,size)=>cells.map(k=>'<g data-key="'+k.i+'"'+(s===2?' opacity=".62"':'')+'>'+mark(k.x,k.z,h,size)+'</g>').join('');
  const glint=(x,z,h,w)=>s===1?v.stroke([[x-w*.35,z-w*.17,h],[x-w*.31,z-w*.29,h],[x-w*.18,z-w*.34,h]],'#fffefa',4.5):'';
  const {x,z}=cells[0];
  if(kind==='machine'){
    const box=mix(color,'#ffffff',.58);
    let out=halo(parts)+v.mass(parts,levels,[mix(box,ink,.3),mix(box,ink,.12),box],rim);
    out+=pairs.map(p=>v.stroke([[p[0],p[1],top],[p[2],p[3],top]],mix(color,ink,.35),15)+v.stroke([[p[0],p[1],top],[p[2],p[3],top]],mix(color,'#ffffff',.25),8)).join('');
    const buttons=[];
    for(const k of cells){
      const h=top+28*flat,lamp=c=>v.mass([[k.x-32*small,k.z-31*small,k.x-32*small,k.z-31*small]],[[top,15*small,7],[top+3,15*small,7]],[c,c],rim,2.5);
      out+=lamp(s===2?'#b9b3c4':'#fff4c2')+'<g class="lamp" opacity="0">'+lamp('#ffd21f')+'</g>';
      buttons.push({k,art:v.mass([[k.x,k.z,k.x,k.z]],[[top,62*small,31*small],[h-4,62*small,31*small],[h,54*small,27*small]],[mix(color,ink,.27),mix(color,ink,.1),color],rim)+
        '<g'+(s===2?' opacity=".62"':'')+'>'+mark(k.x,k.z,h,44)+'</g>'});
    }
    return [out,buttons];
  }
  const n=levels.length-1,jelly=kind==='jelly';
  const fills=levels.slice(1).map((_,i)=>mix(color,ink,i===n-1?.1:jelly?.16:.25));
  let out=halo(parts)+v.mass(parts,levels,[...fills,jelly?mix(color,'#ffffff',.2):color],rim);
  // A shallow groove keeps the cells of a wide cap countable.
  if(!jelly)out+=pairs.map(([a,b,c,d])=>{const mx=(a+c)/2,mz=(b+d)/2,t=a===c;return v.stroke(t?[[mx-19,mz,top],[mx+19,mz,top]]:[[mx,mz-19,top],[mx,mz+19,top]],mix(color,ink,.2),3.4)}).join('');
  return [out+marks(top,56)+glint(x,z,top,levels[n][1]*(jelly?1.12:1)),[]];
}

export function livingDemo({stage,reduced,thock}){
  let cells,kind='cap',join=true,dirt=true,plant=0,last,pieces=[],timers=[],moves=[],focus=-1;
  const say=t=>{$('liveSay').textContent=t};
  const beside=(i,n)=>n>=0&&n<36&&(Math.abs(n-i)===6||(Math.abs(n-i)===1&&Math.floor(n/6)===Math.floor(i/6)));
  const around=i=>[i-6,i+6,i-1,i+1].filter(n=>beside(i,n));
  const live=i=>cells[i]&&cells[i]!=='dead';
  const kin=(a,b)=>live(a)&&live(b)&&cells[a].t===cells[b].t&&cells[a].m===cells[b].m&&stageOf(cells[a])===stageOf(cells[b])&&stageOf(cells[a])>0;
  function start(){
    cells=[...PLANTS].map((c,i)=>c==='.'?null:c==='+'?'dead':c==='x'?{t:4,m:0,age:1}:{t:parseInt(c,16),age:+AGES[i]});
  }
  function group(){
    const seen=new Set();pieces=[];
    for(let i=0;i<36;i++){
      if(!live(i)||seen.has(i))continue;
      const list=[i];seen.add(i);
      if(join)for(const a of list)for(const b of around(a))if(!seen.has(b)&&kin(a,b)){seen.add(b);list.push(b)}
      pieces.push(list);
    }
  }
  const pieceAt=i=>pieces.findIndex(p=>p.includes(i));
  // Back to front. A wide piece waits until every neighbor behind it is drawn.
  function ordered(v,spot){
    const y=i=>v.project(spot[i].x,spot[i].z)[1];
    const rear=(a,b)=>Math.abs(a%6-b%6)<2&&Math.abs(Math.floor(a/6)-Math.floor(b/6))<2&&y(a)<y(b)-1;
    const behind=pieces.map(p=>pieces.map(q=>q!==p&&q.some(a=>p.some(b=>rear(a,b)))));
    const low=pieces.map(p=>Math.min(...p.map(y))),rest=new Set(pieces.keys()),out=[];
    while(rest.size){
      const all=[...rest],free=all.filter(p=>!all.some(q=>behind[p][q]));
      const next=(free.length?free:all).sort((a,b)=>low[a]-low[b])[0];rest.delete(next);out.push(next);
    }
    // A bent piece can stand both behind and in front of its neighbor. Then the later piece
    // gets a mask, so that the front cells of the earlier piece stay visible.
    const masks=out.map((q,n)=>out.slice(0,n).filter(p=>behind[p][q]).map(p=>{
      const front=pieces[p].filter(a=>pieces[q].some(b=>rear(b,a))&&!pieces[q].some(b=>rear(a,b)));
      const {levels}=size(cells[pieces[p][0]],kind);
      return v.mass(front.map(i=>[spot[i].x,spot[i].z,spot[i].x,spot[i].z]),levels,levels.map(()=>'#000'),'#000',3);
    }).join(''));
    return out.map((n,i)=>[n,masks[i]]);
  }
  function sync(layout=last){
    if(!layout)return;
    stop();last=layout;group();
    const {v,scale,keys}=layout,at=i=>v.project(keys[i].x,keys[i].z).join(' ');
    // Dirt melts together: blurred squares, then a hard cut.
    const ground=!dirt?'':'<g transform="'+v.plane+'"><g clip-path="url(#tray)"><rect x="-304" y="-304" width="608" height="608" fill="'+DIRT[1]+'"/>'+[0,2].map(l=>
      '<g filter="url(#melt)">'+keys.filter(k=>+SOIL[k.i]===l).map(k=>{
        const x=k.i%6,z=Math.floor(k.i/6),w=x?0:40,n=z?0:40;
        return '<rect x="'+(k.x-50-w)+'" y="'+(k.z-50-n)+'" width="'+(100+w+(x===5?40:0))+'" height="'+(100+n+(z===5?40:0))+'" fill="'+DIRT[l]+'"/>';
      }).join('')+'</g>').join('')+'</g></g>';
    const bare=keys.filter(k=>!live(k.i)).map(k=>({k,y:v.project(k.x,k.z)[1]})).sort((a,b)=>a.y-b.y).map(({k})=>
      '<g data-key="'+k.i+'" transform="translate('+at(k.i)+')"><g opacity="0">'+v.well+'</g>'+v.socket()+(cells[k.i]==='dead'?damage(false):'')+'</g>').join('');
    const drawn=ordered(v,keys).map(([n,mask])=>[n,mask,...draw(v,pieces[n].map(i=>keys[i]),cells[pieces[n][0]],kind)]);
    // Buttons stand higher than every box, so they are painted after all boxes.
    const buttons=drawn.flatMap(([n,,,list])=>list.map(b=>({...b,n,y:v.project(b.k.x,b.k.z)[1]}))).sort((a,b)=>a.y-b.y);
    const shade=pieces.map(p=>v.mass(p.map(i=>[keys[i].x,keys[i].z+5,keys[i].x,keys[i].z+5]),[[0,stageOf(cells[p[0]])?90:58,22],[0,stageOf(cells[p[0]])?90:58,22]],['#5a4c86','#5a4c86'])).join('');
    stage.innerHTML='<defs><clipPath id="tray"><rect x="-304" y="-304" width="608" height="608" rx="32"/></clipPath>'+
      '<filter id="melt" x="-380" y="-380" width="760" height="760" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="16"/><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 26 -12.5"/></filter>'+
      drawn.map(([n,mask])=>mask&&'<mask id="mask'+n+'" maskUnits="userSpaceOnUse" x="-600" y="-600" width="1200" height="1200"><rect x="-600" y="-600" width="1200" height="1200" fill="#fff"/>'+mask+'</mask>').join('')+'</defs>'+
      '<g transform="scale('+scale+')">'+v.board()+ground+'<g opacity=".17">'+shade+'</g>'+bare+
      drawn.map(([n,mask,body])=>'<g'+(mask?' mask="url(#mask'+n+')"':'')+'><g class="key" id="piece'+n+'" data-key="'+pieces[n][0]+'">'+body+'</g></g>').join('')+
      buttons.map(b=>'<g class="piston p'+b.n+'" data-key="'+b.k.i+'">'+b.art+'</g>').join('')+
      '<g id="mark" pointer-events="none">'+v.focus+'</g></g>';
    highlight(focus);
  }
  function describe(i){
    if(!live(i))return cells[i]?'broken switch':'empty switch';
    const n=pieces[pieceAt(i)].length;
    return nameOf(cells[i])+', '+label[stageOf(cells[i])]+(n>1?', part of a wide piece of '+n:'');
  }
  function highlight(i){
    focus=i;const mark=$('mark');mark.style.display=i<0||live(i)?'none':'';
    stage.querySelector('.on')?.classList.remove('on');
    if(live(i))$('piece'+pieceAt(i)).classList.add('on');
    stage.setAttribute('aria-label',i<0?'Six by six board. Arrow keys select a cell. Enter plants or presses.':'Row '+(Math.floor(i/6)+1)+', column '+(i%6+1)+', '+describe(i));
    if(i>=0)mark.setAttribute('transform','translate('+last.v.project(last.keys[i].x,last.keys[i].z).join(' ')+')');
  }
  function stop(){timers.forEach(clearTimeout);timers=[];moves.forEach(a=>a.cancel());moves=[]}
  const act=(node,frames,duration)=>{if(node)moves.push(node.animate(reduced.matches?[{opacity:.45},{opacity:1}]:frames,{duration:reduced.matches?150:duration,easing:'ease-in-out'}))};
  function press(n){
    const node=$('piece'+n),up=last.v.up;
    if(kind==='jelly')act(node,[{transform:'scale(1)'},{transform:'scale(1.09,.74)',filter:'brightness(1.2)',offset:.2},{transform:'scale(.94,1.13)',offset:.45},{transform:'scale(1.04,.95)',offset:.7},{transform:'scale(1)'}],560);
    else if(kind==='machine'){
      stage.querySelectorAll('.p'+n).forEach(p=>act(p,[{transform:'translateY(0)'},{transform:'translateY('+20*up+'px)',offset:.25},{transform:'translateY(-'+9*up+'px)',offset:.6},{transform:'translateY(0)'}],420));
      if(!reduced.matches)node.querySelectorAll('.lamp').forEach(l=>act(l,[{opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.6},{opacity:0}],620));
    }else act(node,[{transform:'translateY(0)'},{transform:'translateY('+19*up+'px)',filter:'brightness(1.3)',offset:.23},{transform:'translateY(-'+22*up+'px)',filter:'brightness(1.1)',offset:.55},{transform:'translateY(2px)',offset:.86},{transform:'translateY(0)'}],370);
  }
  // One press wakes the whole piece, then every piece touching it.
  function chain(first){
    stop();
    const waves=[[first]],seen=new Set([first]);
    for(const wave of waves){
      const next=[];
      for(const p of wave)for(const i of pieces[p])for(const j of around(i)){const q=pieceAt(j);if(q>=0&&!seen.has(q)){seen.add(q);next.push(q)}}
      if(next.length)waves.push(next);
    }
    let count=0;
    waves.forEach((wave,n)=>{const go=()=>{wave.forEach(press);thock(n);count+=wave.length;say(count+(count===1?' piece':' pieces')+' pressed in '+(n+1)+(n?' waves.':' wave.'))};if(n)timers.push(setTimeout(go,n*125));else go()});
  }
  function drop(i){
    const n=pieceAt(i);
    for(const node of [$('piece'+n),...stage.querySelectorAll('.p'+n)])act(node,[{transform:'translateY(-46px)',opacity:0},{transform:'translateY(5px)',opacity:1,offset:.6},{transform:'none',opacity:1}],320);
  }
  function tap(i){
    if(live(i))return chain(pieceAt(i));
    if(cells[i]==='dead'){cells[i]=null;sync();thock(0);say('Broken switch cleared.');return}
    cells[i]={t:plant,age:1};sync();drop(i);thock(3);
    const n=pieces[pieceAt(i)].length;
    say(trees[plant][0]+(n>1?' joins. This piece is now '+n+' cells wide.':' planted.'));
  }
  function season(){
    let gone=0;const born=[];
    cells=cells.map(c=>{if(!live0(c))return null;const n={...c,age:c.age+1};if(n.age>6){gone++;return 'dead'}return n});
    // Up to three children a season: two different grown neighbors with an empty switch beside them.
    const homes=[];
    for(let i=0;i<36;i++)for(const j of around(i))if(live(i)&&live(j)&&cells[i].m===undefined&&cells[j].m===undefined&&cells[i].t!==cells[j].t&&stageOf(cells[i])===1&&stageOf(cells[j])===1)
      for(const h of around(i))if(cells[h]===null)homes.push([h,cells[i].t,cells[j].t]);
    while(homes.length&&born.length<3){const [h,t,m]=homes.splice(Math.floor(Math.random()*homes.length),1)[0];if(cells[h]===null){cells[h]={t,m,age:0};born.push(h)}}
    sync();thock(5);born.forEach(drop);
    say('Everything is one season older.'+(gone?' '+gone+' died.':'')+(born.length?' Born: '+born.map(h=>nameOf(cells[h])).join(', ')+'.':''));
  }
  const live0=c=>c&&c!=='dead';

  // ---------- panel ----------
  const mini=view(-.2,.84,'Soft'),one=[{x:0,z:0,i:0}];
  const picture=(plant,k=kind,list=one,box='-60 -78 120 122')=>'<svg aria-hidden="true" viewBox="'+box+'">'+draw(mini,list,plant,k).map((d,i)=>i?d.map(b=>b.art).join(''):d).join('')+'</svg>';
  function panel(){
    [...$('bodies').children].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.body===kind)));
    [...$('plants').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===plant)));
    for(const [id,on] of [['joinSeg',join],['dirtSeg',dirt]])[...$(id).children].forEach((b,i)=>b.setAttribute('aria-pressed',String(on===!i)));
    $('bodySay').textContent=bodies[kind].say;
    const wide=[{x:-50,z:0,i:0},{x:50,z:0,i:1}];
    $('life').innerHTML=[['Sprout',picture({t:plant,age:0})],['Grown',picture({t:plant,age:1})],['Joined',picture({t:plant,age:1},kind,wide,'-112 -100 224 166')],['Old',picture({t:plant,age:5})],
      ['Gone','<svg aria-hidden="true" viewBox="-60 -78 120 122">'+mini.socket()+damage(false)+'</svg>'],['Child',picture({t:plant,m:plant===1?2:1,age:1})]].map(([n,s])=>'<figure>'+s+n+'</figure>').join('');
  }
  for(const [k,b] of Object.entries(bodies)){
    const e=document.createElement('button');e.dataset.body=k;e.innerHTML=picture({t:0,age:1},k)+b.name;
    e.onclick=()=>{kind=k;panel();sync();if(pieces.length)chain(Math.max(0,pieceAt(8)))};$('bodies').append(e);
  }
  trees.forEach(([name],i)=>{const e=document.createElement('button');e.innerHTML=icon(i)+name;e.onclick=()=>{plant=i;panel()};$('plants').append(e)});
  [...$('joinSeg').children].forEach((b,i)=>{b.onclick=()=>{join=!i;panel();sync()}});
  [...$('dirtSeg').children].forEach((b,i)=>{b.onclick=()=>{dirt=!i;panel();sync()}});
  $('season').onclick=season;$('fresh').onclick=()=>{start();sync();say('Board reset.')};
  start();panel();
  return {sync,tap,highlight,stop};
}
