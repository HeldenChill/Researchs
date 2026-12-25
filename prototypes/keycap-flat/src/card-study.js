// The page of the eight card styles: one hand, the style is switched, the rule of the pointed card stays open.
import {pure,childrenOf} from './forest.js';
import {kinds} from './pixel-trees.js';
import {demo,demoSize,still} from './cards.js';
import {styles as eight,cards,windows,sizes} from './card-styles.js';
import {tips,wordList} from './glossary.js';
import {infoWindow} from './window.js';
import {keySound} from './score-audio.js';

const $=id=>document.getElementById(id),calm=matchMedia('(prefers-reduced-motion: reduce)');
const child=(a,b)=>({...childrenOf(pure(a),pure(b))[0],by:[pure(a),pure(b)]});
// Five cards at a time. Together all fourteen kinds and four children.
const hands=[[pure(0),pure(5),pure(6),pure(11),child(0,5)],[pure(1),pure(2),pure(3),pure(7),child(4,3)],[pure(4),pure(8),pure(9),pure(12),child(7,6)],[pure(10),pure(13),pure(6),pure(5),child(3,1)]];
// Second round: a card and a window are chosen apart. The first eight are one button away.
let round=2,win=0,styles=[];const load=()=>{styles=round===1?eight:cards.map(c=>({...c,box:windows[win].key,info:windows[win].info}))};load();
let style=1,deal=0,at=2,slow=false,running=0;
let sound=true;const thock=keySound(()=>sound&&navigator.userActivation?.hasBeenActive);
const opener=infoWindow($('info'),{clock:()=>performance.now()*(slow?.4:1),calm:()=>calm.matches,tick:()=>thock(8,.4)});
const card=()=>hands[deal][at],pictures=new Map();
const front=(s,c,bred=!!c.by)=>{const key=styles[s].key+JSON.stringify([c.s,c.gift,bred,c.by?.map(p=>p.s)]);if(!pictures.has(key))pictures.set(key,styles[s].front(c,bred).toDataURL());return pictures.get(key)};
const title=c=>c.by&&c.gift!==null?'<b class="two"><i>'+kinds[c.s].name+'</i><i>'+kinds[c.gift].name+'</i></b>':'<b>'+kinds[c.s].name+'</b>';
function shelf(){
  $('shelf').innerHTML=styles.map((s,k)=>'<button data-style="'+k+'" aria-pressed="'+(k===style)+'"><img alt="" src="'+front(k,card(),false)+'"><span><kbd>'+(k+1)+'</kbd>'+s.title+'</span></button>').join('');
}
function hand(){
  document.body.dataset.round=round;document.body.dataset.style=styles[style].key;$('say').textContent=styles[style].say;
  $('hand').innerHTML=hands[deal].map((c,k)=>'<div class="card" data-at="'+k+'" style="--rot:'+(k-2)*3+'deg;--up:'+(1-((k-2)/2)**2)+';--d:'+-k*.6+'s"><button aria-label="'+kinds[c.s].name+'"><img class="face" alt="" draggable="false" src="'+front(style,c)+'">'+title(c)+(styles[style].key==='roof'?'<span class="sizes">'+sizes(c).map(z=>'<i>'+z+'</i>').join('')+'</span>':'')+'</button></div>').join('');
}
function open(){
  for(const e of $('hand').children){const on=+e.dataset.at===at;e.classList.toggle('open',on);e.firstChild.setAttribute('aria-pressed',on)}
  const box=$('info'),c=card();if(round===2){running++;return opener.show(c,$('hand').children[at],{win,rate:slow?.3:1,place})}
  opener.hide();box.hidden=false;box.className=styles[style].key;box.innerHTML='';void box.offsetWidth;box.innerHTML=styles[style].info(c);place();
  const board=box.querySelector('.demo'),id=++running;
  if(board){
    const pen=board.getContext('2d'),from=performance.now();[board.width,board.height]=demoSize(c);
    const play=now=>{if(id!==running)return;demo(pen,c,Math.max(0,now-from)*(slow?.4:1));requestAnimationFrame(play)};
    if(calm.matches)demo(pen,c,still(c));else requestAnimationFrame(play);
  }
  if(slow)for(const a of document.getAnimations())if(box.contains(a.effect.target)||$('hand').contains(a.effect.target)&&a.animationName!=='bob')a.playbackRate=.3;
}
// The info stands on the open card and never leaves the window.
function place(){
  const box=$('info'),e=$('hand').children[at],r=e.getBoundingClientRect(),s=$('stage').getBoundingClientRect(),w=box.offsetWidth,mid=r.left+r.width/2-s.left;
  box.style.left=Math.max(8,Math.min(s.width-w-8,mid-w/2))+'px';box.classList.toggle('flip',mid+w/2+290>s.width);box.style.setProperty('--foot',s.bottom-r.top+(card().by?50:0)+'px');
}
const show=()=>{$('windows').hidden=round===1;$('rounds').textContent=round===1?'Newest':'First eight';[...$('windows').children].forEach((b,k)=>b.setAttribute('aria-pressed',k===win));shelf();hand();open()},pick=k=>{if(k!==at){at=k;shelf();open()}},change=k=>{style=(k+styles.length)%styles.length;show()};
$('shelf').onclick=e=>{const b=e.target.closest('button');if(b){change(+b.dataset.style);$('shelf').children[style].focus()}};
$('hand').addEventListener('pointerover',e=>{const c=e.pointerType==='mouse'&&e.target.closest('.card');if(c)pick(+c.dataset.at)});
$('hand').onclick=e=>{const c=e.target.closest('.card');if(c)+c.dataset.at===at?open():pick(+c.dataset.at)};
$('windows').innerHTML=windows.map(w=>'<button>'+w.title+'</button>').join('');[...$('windows').children].forEach((b,k)=>{b.onclick=()=>{win=k;load();show()}});
$('rounds').onclick=()=>{round=3-round;style=round===1?0:1;load();show()};
$('other').onclick=()=>{deal=(deal+1)%hands.length;show()};$('again').onclick=open;
$('slow').onclick=()=>{slow=!slow;$('slow').setAttribute('aria-pressed',slow);open()};
$('sound').onclick=()=>{sound=!sound;$('sound').setAttribute('aria-pressed',sound)};
$('words').onclick=()=>{if(!$('list').innerHTML)$('list').innerHTML=wordList();$('glossary').showModal()};
$('glossary').onclick=e=>{if(e.target===$('glossary')||e.target.closest('[data-close]'))$('glossary').close()};
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||$('glossary').open)return;const k=+e.key-1;
  if(styles[k])change(k);else if(e.key==='ArrowRight')change(style+1);else if(e.key==='ArrowLeft')change(style-1);else if(e.key.toLowerCase()==='r')open();else if(e.key.toLowerCase()==='w'&&round===2)$('windows').children[1-win].click();else return;e.preventDefault();
});
addEventListener('resize',place);tips($('word'));show();document.fonts?.ready.then(place);
