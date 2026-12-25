// The words of a card: what each one means, its color and its sign, and how they are found in a rule sentence.
// A word has one job (kind): what it does, whom, when, where, or life. Only what it does and whom have a color. All known words are underlined.
import {KINDS,pure} from './forest.js';
import {groupOf,ruleOf,doesOf} from './words.js';
import {ICON,signIcon,partIcon} from './icons.js';
import {GROUNDS} from './grounds.js';
import {sign} from './ground-art.js';
import {canvas} from './pixel-trees.js';
import {SOLD} from './run.js';
import {clearsAndBears,isHub} from '../../forestbloom-sim/src/merge.js';


const kin=g=>KINDS.map((k,s)=>[k.name,groupOf(pure(s))]).filter(([,x])=>x===g).map(([n])=>n).join(', ');
const event=on=>({when:{on}}),every={when:{every:2}},whom=(tags,pick)=>({filter:tags&&{tags},pick,do:[{}]}),reach=r=>({reach:r,when:{every:1}});
// key: [name, kind, color, meaning, sign]
const does=(name,sign,text)=>[name,'does',ICON[sign][0],text,()=>signIcon(sign)],group=(g,color)=>[g,'whom',color,'One of the four groups: '+kin(g)+'.',()=>partIcon('whom',whom([g]))];
export const KINDSOF={does:'What it does',whom:'Which trees',when:'When',where:'Where',life:'Life and cards',ground:'Grounds of a run'};
export const WORDS={
  points:does('score','points','Points for this tree. Rich dirt and Birch multiply them. A tree that woke it takes the result and multiplies it again.'),
  boost:does('add ×','boost','Raises the multiplier of a tree. With 0.5× more, 20 points become 30.'),
  wake:does('wake','wake','A tree with a clock or “when woken” acts right now. Each tree acts once in a chain.'),
  hurry:does('wake, for years','hurry','The tree acts right now. Then it pays years of its own life.'),
  feed:does('soil','feed','Makes the dirt under a tree rich. 1 soil gives every tree on that cell 0.25× more.'),
  child:does('breed','child','Two grown trees that touch in a + make a card with abilities of both. Each pays a tenth of its life, then rests 2 years.'),
  clear:does('clear','clear','Takes a dead tree away. The cell is free again.'),
  strangle:does('strangle','strangle','Takes years from a living tree. With no year left it dies.'),
  broadleaf:group('broadleaf','#7fc457'),conifer:group('conifer','#3fa79c'),flowering:group('flowering','#f39bb0'),pioneer:group('pioneer','#a9c1d3'),
  dead:['dead tree','whom','#d9bd8c','A tree that died. It blocks its cell for two years, if nothing clears it.',()=>partIcon('whom',whom(['deadwood']))],
  oldest:['oldest','whom','','Only one tree: the one that has stood the longest.',()=>partIcon('whom',whom(null,1))],
  each:['one of each group','whom','','At most four trees: one broadleaf, one conifer, one flowering, one pioneer.',()=>partIcon('whom',whom(null,'per group'))],
  clock:['every … years','when','','It acts by itself when its clock is full. Waking it makes it act at once too.',()=>partIcon('when',every)],
  always:['always','when','','No clock. It counts as long as the tree stands.',()=>partIcon('when',{when:{always:true}})],
  woken:['when woken','when','','It has no clock. It acts only when another tree wakes it.',()=>partIcon('when',event('activate'))],
  planted:['when planted','when','','Your planting beside it makes it act.',()=>partIcon('when',event('neighbor planted'))],
  death:['when a tree dies','when','','Old age, a Fig or the price of waking: any death beside it counts.',()=>partIcon('when',event('death'))],
  cleared:['when cleared','when','','It acts when a tree clears a dead tree beside it. Rotting away does not count.',()=>partIcon('when',event('remove'))],
  birth:['when born','when','','It acts when trees beside it have a child.',()=>partIcon('when',event('birth'))],
  near:['next to it','where','','The 8 cells around it, corners too.',()=>partIcon('where',reach({range:1}))],
  cross:['in a cross','where','','Straight lines up, down, left and right.',()=>partIcon('where',reach({range:2,shape:'cross'}))],
  diagonal:['on the diagonals','where','','Only the slanted lines.',()=>partIcon('where',reach({range:2,shape:'diagonal'}))],
  far:['cells away','where','','A square around it. The small map shows its cells.',()=>partIcon('where',reach({range:2}))],
  roots:['joined by roots','where','','Trees that touch each other form one net. It reaches all of them.',()=>partIcon('where',reach({roots:true}))],
  life:['year of life','life','','Each tree can stand a number of years, the white bars. A year taken is a year less.',null],
  age:['age','life','','Years since it was planted. Old trees are worth more here.',null],
  card:['card','life','','A tree for your hand. Plant it, or let another tree absorb it.',null],
  ...Object.fromEntries(Object.entries(GROUNDS).filter(([k,x])=>x.kind==='plain'||SOLD.includes(k)).map(([k,x])=>[k,[x.name,'ground',x.color,x.text,()=>{const c=canvas(11,11);sign(c.getContext('2d'),k,5,5);return c}]]))
};
// Longest first where two could start at the same place.
const FIND=[['points',/scores?/],['boost',/adds [\d.]+×/],['feed',/adds [\d.]+ soil/],['hurry',/wakes(?=.* pays? )/],['wake',/wakes/],['child',/breeds?/],['clear',/clears/],['strangle',/strangles|takes(?= \d+ years? of)/],
  ['each',/one tree of each group/],['dead',/dead trees?/],['oldest',/oldest(?= )/],['broadleaf',/broadleaf/],['conifer',/conifer/],['flowering',/flowering/],['pioneer',/pioneer/],
  ['clock',/every (?:\d+ years|year)/],['woken',/when woken/],['planted',/when a tree is planted/],['death',/when a tree dies/],['cleared',/is cleared/],['birth',/when a tree is born/],
  ['near',/next to it|beside it/],['cross',/in a cross/],['diagonal',/on the diagonals/],['far',/up to \d+ cells away/],['roots',/joined by roots/],
  ['life',/years? of (?:its )?life/],['age',/year of (?:its own |its )?age|its age|age of each/],['card',/card/]];
const ANY=new RegExp(FIND.map(([,r])=>'('+r.source+')').join('|'),'gi');
// A sentence in pieces: {text} or {text,key}. A word is marked once, the first time.
export function pieces(text){
  const out=[],seen=new Set();let from=0;
  for(const m of text.matchAll(ANY)){const key=FIND[m.slice(1).findIndex(x=>x!==undefined)][0];if(seen.has(key))continue;seen.add(key);if(m.index>from)out.push({text:text.slice(from,m.index)});out.push({text:m[0],key});from=m.index+m[0].length}
  if(from<text.length)out.push({text:text.slice(from)});return out;
}
export const wordHtml=(key,text=WORDS[key][0],focus=true)=>'<span class="word"'+(focus?' tabindex="0"':'')+' data-w="'+key+'" data-kind="'+WORDS[key][1]+'"'+(WORDS[key][2]?' style="--wc:'+WORDS[key][2]+'"':'')+'>'+text+'</span>';
// focus = false inside a button.
export const marked=(text,focus=true)=>pieces(text).map(p=>p.key?wordHtml(p.key,p.text,focus):p.text).join('');
const urls=new Map(),signUrl=key=>{if(!urls.has(key))urls.set(key,WORDS[key][4]?.().toDataURL()??'');return urls.get(key)};
export const signImg=key=>signUrl(key)?'<img alt="" src="'+signUrl(key)+'">':'';
export const wordList=()=>Object.entries(KINDSOF).map(([kind,name])=>'<section><h3>'+name+'</h3><dl>'+Object.entries(WORDS).filter(([,w])=>w[1]===kind).map(([k,w])=>'<div'+(w[2]?' style="--wc:'+w[2]+'"':'')+'><dt>'+signImg(k)+'<span>'+w[0]+'</span></dt><dd>'+w[3]+'</dd></div>').join('')+'</dl></section>').join('');
// Points at a word, or reaches it by key or finger: its meaning stands beside it. box = the empty tip.
export function tips(box){
  let on=null;
  const show=e=>{
    const w=e.target.closest?.('.word');if(w===on)return;on=w??null;box.hidden=!w;if(!w)return;
    const [name,,color,text]=WORDS[w.dataset.w];box.style.setProperty('--wc',color||'#ffffff');box.innerHTML=signImg(w.dataset.w)+'<b>'+name+'</b><span>'+text+'</span>';
    // Beside the panel it stands in, so that the sentence stays readable. Else above it, else under the word.
    const r=w.getClientRects()[0],h=(w.closest('section')??w).getBoundingClientRect(),{width:x,height:y}=box.getBoundingClientRect(),fit=(v,room)=>Math.max(8,Math.min(v,room-8));
    const [l,t]=h.right+12+x<innerWidth?[h.right+12,r.top-12]:h.left-12-x>0?[h.left-12-x,r.top-12]:h.top-12-y>0?[r.left,h.top-12-y]:[r.left,r.bottom+y+8<innerHeight?r.bottom+8:r.top-y-8];
    box.style.left=fit(l,innerWidth-x)+'px';box.style.top=fit(t,innerHeight-y)+'px';
  };
  for(const t of ['pointerover','focusin','pointerdown'])document.addEventListener(t,show);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){on=null;box.hidden=true}});
}
// ---------- a rule as short facts ----------
const EVENT={activate:['woken','when woken'],'neighbor planted':['planted','when planted beside'],death:['death','when a tree dies'],remove:['cleared','when one is cleared'],birth:['birth','when a child is born']};
const n=(k,one)=>k+' '+one+(k===1?'':'s'),SPAN={cross:['cross','in a cross'],diagonal:['diagonal','on the diagonals']};
// When, which trees and where in one, then each thing it does: {part,img,html}. html = words that can be pointed at.
export function facts(c){
  const rule=ruleOf(c),{when,reach,filter,pick}=rule,parts=reach.parts??[reach],w=(k,t)=>wordHtml(k,t),own=!reach.roots&&parts.every(p=>p.range===0),dead=filter?.tags.includes('deadwood'),one=pick===1;
  const kinds=dead?w('dead',one?'dead tree':'dead trees'):(filter?filter.tags.map(t=>w(t,t)).join(' or ')+' ':'')+(one?'tree':'trees');
  const where=reach.roots&&!when.always?w('roots','joined by roots'):(reach.roots?[{range:1}]:parts).map(p=>SPAN[p.shape]?w(...SPAN[p.shape])+', '+n(p.range,'cell')+' far':(p.range??1)<2?w('near','next to it'):w('far','up to '+p.range+' cells away')).join(' and ');
  const [ev,said]=when.every?['clock',when.every===1?'every year':'every '+n(when.every,'year')]:when.on?EVENT[when.on]:['always','always'];
  const does={points:({d})=>w('points','score')+' '+(typeof d.amount==='object'?d.amount.times+' per year of '+w('age','age'):d.amount+(own||one?'':' for each')),boost:({d})=>w('boost','add '+d.amount+'×'),feed:({d})=>w('feed','add '+d.amount+' soil'),wake:()=>w('wake','wake'),hurry:({size})=>w('hurry','wake')+', for '+w('life',n(+size,'year')+' of life'),
    child:()=>isHub(rule)?'let them '+w('child','breed')+' with each other':clearsAndBears(rule)?'give back its '+w('card','card'):w('child','breed'),clear:()=>w('clear','clear'),strangle:({size})=>w('strangle','strangle')+', takes '+w('life',n(+size,'year')+' of life')};
  return [{part:'when',img:partIcon('when',rule),html:w(ev,said)},{part:'whom',img:partIcon('whom',rule),where:partIcon('where',rule),html:own?'itself':pick==='per group'?w('each','one of each group')+' '+where:(one?w('oldest','the oldest')+' ':'')+kinds+' '+where},
    ...doesOf(c.genome).map(x=>({part:'does',sign:x.sign,img:signIcon(x.sign),color:ICON[x.sign][0],size:x.size,html:does[x.sign](x)}))];
}
