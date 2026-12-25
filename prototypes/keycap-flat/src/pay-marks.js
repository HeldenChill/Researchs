// What one sees while cards are chosen: the tree to plant, the cards it absorbs, the places that are still empty. And on the board: who can breed with whom.
// The game wears look 2, "Tucked in" (owner, 2026-12-26). The two others live on in the study page pay-study.js. What a click means is in pick.js, how the marks look in cards.css and pay-page.html under [data-pay].
import {canvas,ROOT,OUT,mix} from './pixel-trees.js';
import {ICON,icon} from './icons.js';
import {mini} from './cards.js';
import {sprite} from './score-looks.js';

export const looks=[
  {key:'plates',title:'Plates',say:'Words on the cards, small places under the tree.'},
  {key:'tuck',title:'Tucked in',say:'Absorbed cards slide behind the tree.'},
  {key:'roots',title:'Roots',say:'The tree sends a root to every card it absorbs.'}
];
const SPROUT=sprite(['..oo...oo..','.oaao.obbo.','.oaaaobbbo.','..oaaabbo..','...oaabo...','....oao....','....oao....','...ooaoo...','..orrrrro..','.orrrrrrro.','.ooooooooo.'],{o:'#1c1a26',a:'#9fe06a',b:'#5fae4a',r:'#8a5a34'}).toDataURL(),TAG={plant:'PLANT',absorbed:'ABSORBED'};
// need places, those of the chosen cards are full.
export const slots=(need,paid=[])=>'<span class="slots" aria-hidden="true">'+Array.from({length:need},(_,k)=>'<i style="--k:'+k+'"'+(paid[k]?' class="full"><img alt="" src="'+mini(paid[k].s).toDataURL()+'">':'>')+'</i>').join('')+'</span>';
// role: 'plant', 'absorbed' or null.
export function dress(card,role,look){
  const key=(role??'')+'/'+look;if(card.dressed===key)return;card.dressed=key;if(role)card.dataset.role=role;else delete card.dataset.role;
  const button=card.querySelector('button');button.setAttribute('aria-pressed',String(!!role));button.setAttribute('aria-description',{plant:'The tree to plant',absorbed:'Absorbed by it'}[role]??'');button.querySelector('.tag')?.remove();if(role&&look!=='tuck')button.insertAdjacentHTML('beforeend','<span class="tag">'+(look==='roots'&&role==='plant'?'<img alt="" src="'+SPROUT+'">':'')+TAG[role]+'</span>');
}
// Every card of the row by its role, and the empty places. Tucked in: they hang on the card that was absorbed last, so they stay behind it. For an offer of the shop they are on the offer.
export function mark(row,{plant,paid},need,look,cardOf){
  const offer=typeof plant==='string',last=look==='tuck'&&!offer?paid.at(-1):undefined;
  for(const e of row.querySelectorAll('.card')){
    const id=idOf(e),role=id===plant?'plant':paid.includes(id)?'absorbed':null,told=id===last?slots(need-paid.length):role==='plant'&&last===undefined?slots(need,paid.map(cardOf)):'';dress(e,role,look);
    if((e.told??'')!==told){e.told=told;e.querySelector('.slots')?.remove();e.insertAdjacentHTML('beforeend',told)}
  }
}
const idOf=e=>+e.dataset.id,TUCK=22; // how much of a tucked card looks out, in pixels of the cards
// One fan of all cards in the row. Tucked in: the absorbed ones and the empty places stand right before the tree and overlap far. The tree lies on top, so in a full hand the card after it moves aside: every card can still be reached.
// room = the width it may take, least = how much of a card stays free at least, as a part of its width. store = the element of the first stored card.
export function fan(row,{plant,paid},need,look,{room,least,store}){
  const all=[...row.querySelectorAll('.card')];if(!all.length)return;
  const w=all[0].offsetWidth,t=TUCK*w/66,tree=look==='tuck'?all.find(e=>idOf(e)===plant):null,tucked=tree?paid.map(id=>all.find(e=>idOf(e)===id)):[],side=tree?need*t:0;
  const line=all.filter(e=>!tucked.includes(e)),mid=(line.length-1)/2,first=line.find(e=>all.indexOf(e)>=all.indexOf(store)),gap=store&&first&&first!==line[0]?w*.14:0,left=room-w-gap-side*1.4,n=line.length-1,even=left/(n||1),aside=tree&&tree!==line[n]&&even<w,step=Math.max(w*least,Math.min(w*1.03,aside?(left-w*1.05)/(n-1||1):even)),turn=Math.min(3.5,16/line.length);
  const stand=[];let x=0;
  line.forEach((e,k)=>{
    if(k)x+=aside&&line[k-1]===tree?w*1.05:step;if(e===first)x+=gap;if(e===tree)x+=side;const off=k-mid,rot=off*turn,up=1-(off/(mid||1))**2;stand.push([e,x,rot,up,'']);
    if(e===tree)tucked.forEach((c,j)=>stand.push([c,x-t*(j+1),rot-2*(j+1),up,3-j]));
  });
  let last=null;stand.sort((a,b)=>a[1]-b[1]).forEach(([e,x,rot,up,z],k)=>{e.style.order=k+1;e.style.marginLeft=(last===null?x:x-last-w)+'px';last=x;for(const [name,v] of [['--rot',rot+'deg'],['--up',up],['--z',z]])e.style.setProperty(name,v)});
}
// Every card that change() moves slides to its new place.
export function slide(row,change,ms=170){
  const was=new Map([...row.querySelectorAll('.card')].map(e=>[e.dataset.id,e.offsetLeft]));change();
  for(const e of row.querySelectorAll('.card')){const dx=was.get(e.dataset.id)-e.offsetLeft;if(dx)e.animate([{transform:'translateX('+dx+'px)'},{transform:'none'}],{duration:ms,easing:'cubic-bezier(.2,1.4,.4,1)'})}
}
// Look 3: a root from each absorbed card along the ground into its place under the tree. from, to = [x, y] in pixels of the cards, floor = the row it runs along, grown = 0 to 1.
export function roots(g,links,floor,grown=1){
  const dot=(ink,x,y,w)=>{g.fillStyle=ink;g.fillRect(Math.round(x-w/2),Math.round(y-w/2),w,w)},lines=links.map(([[ax,ay],[bx,by]],n)=>{
    const line=[],way=Math.sign(ax-bx),far=Math.abs(ax-bx),down=Math.max(1,floor-by),up=Math.max(1,floor-ay);
    for(let y=0;y<down;y++)line.push([bx+Math.sin(y*.5)*.8,by+y]);for(let x=0;x<far;x++)line.push([bx+way*x,floor+Math.round(Math.sin(x*.16+n*2)*1.4)]);for(let y=0;y<up;y++)line.push([ax+Math.sin(y*.5)*.8,floor-y]);
    const cut=line.slice(0,Math.ceil(line.length*grown)),hairs=[];cut.forEach(([x,y],k)=>{if(k%13===8)for(let s=1;s<4;s++)hairs.push([x+way*s,y+(k%26<13?s:-s)])});return {cut,hairs};
  });
  for(const [ink,w,h] of [[OUT,5,3],[ROOT,3,1],[mix(ROOT,'#ffd9a0',.45),1,0]])for(const {cut,hairs} of lines){if(h)for(const [x,y] of hairs)dot(ink,x,y,h);for(const [x,y] of cut)dot(ink,x-(w===1),y-(w===1),w)}
}
// All places are full: the absorbed cards push in, the tree's card jumps and flashes, a few sparks fly. wait = until the last card has slid into its place.
export const READY='#9fe06a',WAIT=120;
export function snap(tree,paid,rate=1){
  const move=(e,frames,duration,delay,more={})=>{const a=e.animate(frames,{duration:duration/rate,delay:delay/rate,easing:'ease-out',...more});a.id='snap';return a},wait=paid.length?WAIT:WAIT/2,top=tree.querySelector('button')??tree;
  paid.forEach((e,k)=>move(e.querySelector('button'),[{transform:'none'},{transform:'translateX('+(k+1)*9+'px)',offset:.35},{transform:'none'}],240,wait-40,{composite:'add'}));
  move(top,[{transform:'none'},{transform:'translateY(-16px) scale(1.1) rotate(2deg)',offset:.3},{transform:'translateY(3px) scale(.98)',offset:.65},{transform:'none'}],300,wait,{composite:'add'});
  const face=tree.querySelector('.face');if(face)move(face,[{filter:'brightness(1)'},{filter:'brightness(1.7)',offset:.15},{filter:'brightness(1)'}],260,wait);
  const b=top.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2;
  for(let n=0;n<14;n++){
    const q=n*Math.PI/7+.2,at=k=>'translate('+(x+Math.cos(q)*b.width*k)+'px,'+(y+Math.sin(q)*b.height*k)+'px) ',e=document.createElement('i');e.className='spark';e.style.background=n%3?READY:'#fffbd0';e.style.opacity=0;document.body.append(e);
    move(e,[{transform:at(.5)+'scale(1.4)',opacity:1},{transform:at(.5+.2+n%3*.07)+'scale(0)',opacity:1}],240,wait+50).onfinish=()=>e.remove();
  }
}
// The cells it can go to now: a wave from the hand to the back, then a quiet rim. frame(i,rim,fill) paints one cell, since = the time after the snap hit.
export function open(frame,cells,middle,since){
  const far=Math.max(...cells.map(i=>middle(i)[1]),0);let moving=false;
  for(const i of cells){const u=Math.max(0,Math.min(1,(since-(far-middle(i)[1])*.8)/220));if(u<1)moving=true;if(u)frame(i,READY+(u<1?'':'a0'),READY+Math.round(24+150*(1-u)).toString(16).padStart(2,'0'))}
  return moving;
}
// Paying: copies of the absorbed cards go into the tree's card, it swells and lands at goal. Without a goal it stays: a shop offer. into can also be a point on the screen, for a ground. The row itself can change at once.
export function absorb(cards,into,goal,ms=230){
  const middle=e=>{const b=e.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]},[x,y]=Array.isArray(into)?into:middle(into.querySelector('button')??into),half=ms*(goal?.5:.8);
  const copy=(e,z)=>{const [cx,cy]=middle(e),c=e.cloneNode(true),w=e.offsetWidth,h=e.offsetHeight;c.classList.add('copy');c.removeAttribute('data-id');c.style.setProperty('--rim',getComputedStyle(e).getPropertyValue('--rim'));Object.assign(c.style,{position:'fixed',margin:0,left:cx-w/2+'px',top:cy-h/2+'px',zIndex:z,animation:'none',pointerEvents:'none'});document.body.append(c);return [c,cx,cy]};
  const runs=cards.map((e,k)=>{const [c,cx,cy]=copy(e,9);return [c,c.animate([{transform:'none'},{transform:'translate('+(x-cx)*.75+'px,'+(y-cy-20)*.75+'px) scale(.7)',offset:.6},{transform:'translate('+(x-cx)+'px,'+(y-cy)+'px) scale(.2)'}],{duration:half*.8,delay:k*half*.1,fill:'both',easing:'ease-in'})]});
  if(goal){const [c,cx,cy]=copy(into,10),to='translate('+(goal[0]-cx)+'px,'+(goal[1]-cy)+'px) ';runs.push([c,c.animate([{transform:'none'},{transform:cards.length?'scale(1.14)':'none',offset:cards.length?.5:0},{transform:to+'scale(.25) rotate(-8deg)'}],{duration:cards.length?ms:half*1.3,fill:'both',easing:'ease-in'})])}
  else if(!Array.isArray(into))into.animate([{transform:'none'},{transform:'scale(1.06)',offset:.7},{transform:'none'}],{duration:ms});
  return Promise.all(runs.map(([c,a])=>a.finished.catch(()=>{}).then(()=>c.remove())));
}
// On the board: region = the cells one can breed in, pairs = [a, b, sure]. sure = a child this year, else a faint heart: once both can. middle(i) = the middle of a cell.
const [PINK]=ICON.child;
export function ground(frame,region){for(const i of region)frame(i,PINK,PINK+'2e')}
export function hearts(g,pairs,middle){
  for(const [a,b,sure] of pairs){const [p,q]=[a,b].map(middle);g.globalAlpha=sure?1:.5;icon(g,'child',Math.round((p[0]+q[0])/2),Math.round((p[1]+q[1])/2))}
  g.globalAlpha=1;
}
// What to do next, in words. left = the cards that could pay, chosen ones too.
const cards=n=>n+' card'+(n===1?'':'s');
export const hint=({plant,paid},need,left)=>plant===null?'Pick a card. It is the tree you plant.':left<need?'Only '+cards(left)+' left. This tree needs '+need+'.':paid.length<need?'Choose '+cards(need-paid.length).replace(' ',' more ')+(typeof plant==='string'?' to pay with.':' to absorb.'):'Click a free cell.';
