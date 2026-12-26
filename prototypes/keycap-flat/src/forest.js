// The pixel page's bridge to the simulator's group set: copy the board in, run the waves, copy the board back.
// A card and a cell carry the simulator's own tree (genome), so the page cannot drift away from the game. The grove demo keeps scoring.js.
//   card  {s, gift, genome}   s = kind of the body, gift = kind that gave the joined ability, or null
//   cell  {...card, age, worn, wait, rest, order}   worn = years lost, wait = years until its timer, rest = years until it can breed, order = planted as number
//   stump {dead:true, s, gift, genome, lived, stood}
//   land  {ground:[null|{kind,link}], past:[years]}   link = the other cell of a Burrow.   grounds of the cells, and the years all dead trees lived there. The last argument everywhere, left out = plain land
import {CONFIG} from '../../forestbloom-sim/src/config.js';
import {makeState,placeTree,inRange} from '../../forestbloom-sim/src/board.js';
import {emit,runWaves} from '../../forestbloom-sim/src/waves.js';
import {tickTimers,ageAndBlight,mayBreed,lifeOf} from '../../forestbloom-sim/src/season.js';
import {boardBreed,canMeet} from '../../forestbloom-sim/src/boardbreed.js';
import {selectTargets} from '../../forestbloom-sim/src/rules.js';
import {GROUP_PRESETS} from '../../forestbloom-sim/src/presets.js';
import {breedCostOf,BREED_REST} from '../../forestbloom-sim/src/groups.js';
import {mergeTrees,abilitiesOf,abilityOf,isHub} from '../../forestbloom-sim/src/merge.js';
import {covers,reaches,reachCells} from '../../forestbloom-sim/src/reach.js';
import {standsOn,groupsOf,linkOf,GROUP_DIRT} from '../../forestbloom-sim/src/ground.js';

export const N=6,KINDS=GROUP_PRESETS,CFG={...CONFIG,boardSize:N,chainMode:'waves',presetSet:'groups',scoring:'d',snagRot:2,lifeScale:1};
export const ruleOf=c=>c.genome.rules[0];
const has=(genome,name)=>abilitiesOf(genome.rules[0]).some(d=>abilityOf(d)===name);
export const pure=s=>({s,gift:null,genome:KINDS[s]});
// Which kind gave the second ability? A parent that has it, or the one that parent got it from.
export function cardOf(genome,a,b){
  const s=KINDS.findIndex(k=>k.name===genome.name.split(' x ')[0]),second=abilitiesOf(genome.rules[0])[1];let gift=null;
  if(second){const name=abilityOf(second),giver=(a.s===s?[a,b]:[b,a]).find(p=>has(p.genome,name));gift=giver?has(KINDS[giver.s],name)?giver.s:giver.gift:null}
  return {s,gift:gift===s?null:gift,genome};
}
// The children two trees can have, before luck touches a number: the body of one or of the other. Whole trees, they can be planted.
export function childrenOf(a,b){
  const list=[[a,b],[b,a]].map(([body,other])=>{
    const tree=mergeTrees(body.genome,other.genome,CFG.recipes??['birth']);
    return cardOf({name:KINDS[body.s].name+' x '+KINDS[other.s].name,...tree,breedAge:Math.max(1,Math.round(tree.lifespan/2)),breedCooldown:BREED_REST},body,other);
  });
  return JSON.stringify(list[0])===JSON.stringify(list[1])?[list[0]]:list;
}
export const lifeLeft=c=>c.genome.lifespan-(c.worn??0)-c.age;
// Whole years left, and the part of one more.
export const marksOf=c=>{const left=Math.max(0,Math.round(lifeLeft(c)*10)/10),full=Math.floor(left);return {full,part:Math.round((left-full)*10)/10}};

const place=t=>t.y*N+t.x,cellOf=(state,i)=>state.cells.get(i%N+','+Math.floor(i/N)),at=p=>{const [x,y]=p.split(',').map(Number);return y*N+x};
const timer=c=>{const {every}=ruleOf(c).when;return every?c.wait??every-c.age%every:0};
export const nextOrder=board=>1+Math.max(-1,...board.map(c=>c&&!c.dead?c.order??0:-1));
export const noLand=()=>({ground:Array(N*N).fill(null),past:Array(N*N).fill(0)});
function open(board,soil,seed,land=noLand()){
  const state=makeState(seed,CFG),who=new Map();
  board.forEach((c,i)=>{const cell=cellOf(state,i);cell.soil=soil[i];cell.past=land.past[i];if(land.ground[i]){const {kind,link}=land.ground[i];cell.ground=kind;if(link!==undefined)cell.link=link%N+','+Math.floor(link/N)}if(c?.dead)cell.snag={tags:['deadwood'],blight:false,fromId:1000+i,age:c.stood,lived:c.lived,genome:c.genome};if(c?.dead)who.set(1000+i,c)});
  // In the order they were planted: the simulator breaks ties by it.
  for(const [i,c] of [...board.entries()].filter(([,c])=>c&&!c.dead).sort(([i,a],[j,b])=>(a.order??i)-(b.order??j))){
    const tree=placeTree(state,c.genome,i%N,Math.floor(i/N),{age:c.age,countdown:[timer(c)]});tree.worn=c.worn??0;tree.cooldown=c.rest??0;who.set(tree.id,{...c,i,order:c.order??i});
  }
  return {state,who,told:0};
}
const cardIn=({s,gift,genome})=>({s,gift,genome});
// Years a tree has lost so far, by cause: {birth, kids, strangle, toll}. kids = births it paid for.
export function addLost(lost,paid){
  if(!paid.length)return lost;const to={...lost};
  for(const p of paid){to[p.why]=Math.round(10*((to[p.why]??0)+p.years))/10;if(p.why==='birth')to.kids=(to.kids??0)+1}
  return to;
}
// paid = what this step took. It is written onto the tree, so it is still there on its stump.
const close=({state,who},paid=[])=>{
  const cells=[...state.cells.values()],kept=(c,i)=>{const mine=paid.filter(p=>p.i===i);if(mine.length)c.lost=addLost(c.lost,mine);return c.lost&&{lost:c.lost}};
  return {soil:cells.map(c=>c.soil),past:cells.map(c=>c.past),board:cells.map(({tree:t,snag},i)=>{
    if(t){const c=who.get(t.id);return {...cardIn(c),age:t.age,worn:t.worn??0,wait:t.countdown[0],rest:t.cooldown,order:c.order,...kept(c,i)}}
    if(!snag)return null;const c=who.get(snag.fromId);return {dead:true,...cardIn(c),lived:snag.lived,stood:snag.age??0,...kept(c,i)};
  })};
};
// Does an always-rule reach a tree there? Roots reach one cell around in this case, as in the simulator.
const touches=(state,rule,from,to)=>reaches(state,rule.reach.roots?{range:1}:rule.reach,from,to)&&(!rule.filter||rule.filter.tags.some(t=>groupsOf(state,to).includes(t)));
const pointsOf=rule=>rule.do.find(d=>abilityOf(d)==='points'),priceOf=rule=>rule.do.some(d=>d.verb==='activate')?rule.do.find(d=>d.to==='lifespan'):undefined;

// One run of waves, told in the page's words.
//   fires   on = the event it answered, source = the cells that event came from (none for its own clock). by = which fires of this run woke this one, parts = why its multiplier is what it is, from = what it counted, before the multiplier
//   worked  cells with a special ground that did something in this step
//   paid    years a tree lost, deadly ones too: to a strangling tree, for being woken, for a birth
function run(game,timers=[]){
  const {state,who}=game,first=state.chainLog.length,before=state.vitality,trees=[...state.trees],stumps=new Map([...state.cells.values()].filter(c=>c.snag).map(c=>[place(c),c.snag]));
  const worn=new Map(trees.map(t=>[t,t.worn??0])),worked=new Set(),kindAt=i=>cellOf(state,i).ground,extra=new Map(trees.filter(t=>standsOn(state,t,'memory')).map(t=>[place(t),cellOf(state,place(t)).past]));state.onFar=c=>worked.add(place(c));
  const heard=new Map();state.onEvent=(ev,_,out)=>{for(const f of out)heard.set(f.tree.id,ev)};runWaves(state,timers);
  const log=state.chainLog.slice(first),rule=e=>ruleOf(who.get(e.listenerId)),me=e=>who.get(e.listenerId).i,living=new Map(trees.map(t=>[place(t),t]));
  const deaths=[],paid=[],cleared=[],fell=new Map(),cuts=new Map();
  // Nothing is planted during a run, so a cell held one tree, or one dead tree, or a tree that died.
  const years=i=>living.get(i)?.age??stumps.get(i)?.lived??0,points=(e,i)=>{const a=pointsOf(rule(e))?.amount;return a===undefined?0:typeof a==='object'?a.times*(years(i)+(extra.get(i)??0)):a};
  const born=births(game,log,i=>who.get(stumps.get(i)?.fromId??living.get(i).id),years);
  for(const e of log){
    const r=rule(e),price=priceOf(r),cut=price?undefined:r.do.find(d=>d.to==='lifespan'),good=e.targets.filter(p=>!e.fizzled.includes(p)).map(at);
    if(cut)for(const i of e.targets.map(at))cuts.set(i,[...cuts.get(i)??[],{e,years:-cut.amount}]);
    if(r.do.some(d=>d.op==='remove'))for(const i of good)cleared.push({i,by:me(e)});
    if(e.toll){
      const i=me(e),by=me(e.wakers.find(w=>priceOf(rule(w)))??e.wakers[0]);paid.push({i,by,years:e.toll,why:'toll'});
      if(e.died){fell.set(living.get(i),e.wave);deaths.push({i,how:'toll',by:[by],add:0})}
    }
  }
  for(const b of born)if(!b.free)for(const i of b.back?[b.by[0]]:b.by)paid.push({i,by:i,years:b.price(i),why:'birth'});
  // Strangling works by wave, then by planting order, until the tree is dead. What the tree lost says how far that went,
  // the simulator's own list of failed steps does not say which step failed.
  const order=e=>who.get(e.listenerId).order;
  for(const [i,list] of cuts){
    const t=living.get(i);let left=t.worn-worn.get(t)-paid.filter(p=>p.i===i).reduce((n,p)=>n+p.years,0),last=null;
    for(const {e,years:n} of list.sort((a,b)=>a.e.wave-b.e.wave||order(a.e)-order(b.e))){if(left<n-1e-6)break;left-=n;last=e;paid.push({i,by:me(e),years:n,why:'strangle'})}
    if(!t.alive&&!fell.has(t)){fell.set(t,last.wave);deaths.push({i,how:'kill',by:[me(last)],add:points(last,i)*last.own})}
  }
  const parts=e=>{
    const m=trees.find(t=>t.id===e.listenerId),boosts=trees.filter(t=>t!==m&&!(fell.get(t)<e.wave)).flatMap(t=>{const r=ruleOf(who.get(t.id));return r.when.always&&touches(state,r,t,m)?r.do.filter(d=>d.verb==='boost').map(d=>({name:'boost',add:d.amount*(standsOn(state,t,'twin')?2:1),from:place(t)})):[]});
    const land=(e.ground??[]).map(p=>({name:'ground',kind:p.kind,add:p.add,from:place(p)})),dirt=e.own-1-[...land,...boosts].reduce((n,b)=>n+b.add,0);
    return [...(dirt>1e-9?[{name:'dirt',add:dirt,from:place(m)}]:[]),...land,...boosts.sort((a,b)=>a.from-b.from)];
  };
  // A waking comes from the tree that woke it, a birth from both parents, everything else from the cell where it happened.
  const sourceOf=e=>{
    const ev=heard.get(e.listenerId);if(!ev)return [];const cell=place(ev.cell),who_=id=>who.get(id)?.i;
    return ev.type==='activate'?[who_(ev.sourceId)??cell]:ev.type==='birth'?[...new Set([who_(ev.sourceId)??cell,who_(ev.affectedId)??cell])]:[cell];
  };
  const fires=log.map(e=>({i:me(e),on:e.event,source:sourceOf(e),wave:e.wave-1,base:e.base,own:e.own,value:e.value,toll:e.toll??0,by:e.wakers.map(w=>log.indexOf(w)).filter(k=>k>=0),parts:parts(e),
      from:e.base>0?e.targets.map(p=>({i:at(p),n:points(e,at(p))})).filter(p=>p.n>0):[]}));
  // Is j reached from i only through a Burrow? Then both ends worked.
  const cellAt=i=>cellOf(state,i),through=(i,j,reach)=>{const a=cellAt(i),b=cellAt(j);return linkOf(state,a.x,a.y)===b&&!covers(reach.roots?{range:1}:reach,b.x-a.x,b.y-a.y)};
  for(const e of log)for(const j of e.targets.map(at))if(through(me(e),j,rule(e).reach))worked.add(me(e));
  for(const [k,f] of fires.entries()){
    if(kindAt(f.i)==='twin'||log[k].event==='activate'&&!log[k].wakers.length)worked.add(f.i); // nobody woke it: Warm did
    for(const p of f.parts)if(p.kind==='well'||p.name==='boost'&&(kindAt(p.from)==='twin'||through(p.from,f.i,{range:1})))worked.add(p.from);
  }
  for(const b of born)if(b.free)worked.add(b.by[0]);
  for(const e of log){
    const r=rule(e),own=p=>living.get(at(p))?.genome.tags[0];if(e.base>0)for(const p of e.targets)if(extra.get(at(p)))worked.add(at(p));
    // Wild: taken although its own group is not asked for, or is there already.
    for(const p of e.targets)if(kindAt(at(p))==='wild'&&own(p)&&(r.filter&&!r.filter.tags.includes(own(p))||r.pick==='per group'&&e.targets.some(q=>q!==p&&own(q)===own(p))))worked.add(at(p));
  }
  for(const i of [...worked])if(kindAt(i)==='burrow')worked.add(place(linkOf(state,cellAt(i).x,cellAt(i).y)));
  return {gained:state.vitality-before,deaths,paid,cleared,births:born.map(({price,...b})=>b),worked:[...worked],fires};
}
// Children born since the last look. forced = by a tree's own rule, the others by growing side by side. back = the seed of a dead tree. free = given by Seedbed, by = the cell twice.
function births(game,log,cardAt,lived,forced=true){
  const {state,who}=game,cell=t=>who.get(t.id),from=game.told;game.told=state.born.length;
  return state.born.slice(from).map(({child,parent,partner,from})=>{
    if(from==='seedbed'){const c=cell(parent),me=cardIn(c);return {by:[c.i,c.i],from:[me,me],card:{...me,genome:child},forced,back:true,free:true,price:()=>0}}
    const p=cell(parent),life=new Map([parent,partner].filter(Boolean).map(t=>[place(t),t.genome.lifespan])),price=i=>Math.round(life.get(i)*breedCostOf(state.cfg)*10)/10;
    if(partner){const q=cell(partner);return {by:[p.i,q.i],from:[p,q].map(cardIn),card:cardOf(child,p,q),forced,back:false,price}}
    const e=log.find(e=>e.brought===child),j=e.targets.filter(t=>!e.fizzled.includes(t)).map(at).reduce((a,b)=>lived(b)>lived(a)?b:a),was=cardIn(cardAt(j));
    return {by:[p.i,j],from:[cardIn(p),was],card:{...was,genome:child},forced,back:true,price};
  });
}
const result=steps=>({steps,gained:steps.reduce((n,s)=>n+s.gained,0)});
export function plant(board,soil,i,card,seed,land){
  const game=open(board,soil,seed,land),{state,who}=game,tree=placeTree(state,card.genome,i%N,Math.floor(i/N));
  who.set(tree.id,{...cardIn(card),i,order:nextOrder(board)});state.answered=new Set();emit(state,'neighbor planted',tree,tree,tree,'player');
  const told=run(game);return result([{...told,...close(game,told.paid)}]);
}
// Same order as endSeason in the simulator: timers, age, breeding side by side, then what births and deaths wake.
export function year(board,soil,seed,land){
  const game=open(board,soil,seed,land),{state}=game,timers=tickTimers(state);state.answered=new Set();
  const first=run(game,timers),dead=ageAndBlight(state);
  for(const t of state.trees)if(standsOn(state,t,'frost'))first.worked.push(place(t));
  first.deaths.push(...dead.map(t=>({i:place(t),how:'age',by:[],add:0})));
  boardBreed(state);const side=births(game,[],null,null,false);
  for(const {price,...b} of side){first.births.push(b);for(const i of b.by)first.paid.push({i,by:i,years:price(i),why:'birth'})}
  const steps=[{...first,...close(game,first.paid)}];
  for(const t of dead)emit(state,'death',t,null,t);
  const second=run(game);if(second.fires.length||second.births.length)steps.push({...second,...close(game,second.paid)});
  return result(steps);
}
// Who breeds at the next year's end if nothing is planted before.
export const pairs=(board,soil,seed,land)=>year(board,soil,seed,land).steps.flatMap(s=>s.births).filter(b=>!b.back).map(b=>b.by);

// ---------- what a tree reaches and changes ----------
const near=(state,i)=>inRange(state,i%N,Math.floor(i/N),1).map(place);
const wakes=t=>t.genome.rules.some(r=>(r.when.every||r.when.on==='activate')&&!(r.when.mature>t.age));
// covered = cells in reach, hit = cells where the rule changes something, acts = which of its abilities do so there,
// edges = root lines from the source outward.
export function reachOf(board,i,land){
  const {state}=open(board,Array(N*N).fill(0),1,land),tree=cellOf(state,i).tree,rule=ruleOf(tree),depth=new Map([[i,0]]),edges=[],net=rule.reach.roots&&!rule.when.always;
  if(net)for(const a of depth.keys())for(const b of near(state,a))if(cellOf(state,b).tree&&!depth.has(b)){depth.set(b,depth.get(a)+1);edges.push([a,b])}
  depth.delete(i);
  if(!net)for(const c of reachCells(state,tree.x,tree.y,rule.reach.roots?{range:1}:rule.reach))depth.set(place(c),1);
  // Not every ability does something to every tree: only a tree with a timer or "on activate" wakes, and a boost needs points or trees that hand some back.
  const works={wake:t=>t&&t!==tree&&wakes(t),boost:t=>t&&t!==tree&&(has(t.genome,'points')||has(t.genome,'wake')),birth:t=>isHub(rule)?t!==tree&&mayBreed(state,t):mayBreed(state,tree)&&(!t||mayBreed(state,t))};
  const names=abilitiesOf(rule).map(abilityOf).filter((n,_,all)=>!(n==='life'&&all.includes('wake'))),found=(rule.when.always?reachCells(state,tree.x,tree.y,rule.reach.roots?{range:1}:rule.reach).filter(c=>c.tree&&touches(state,rule,tree,c.tree)):selectTargets(state,tree,rule)).sort((a,b)=>place(a)-place(b));
  // A tree that clears brings back one card: of the dead tree that lived longest.
  const years=c=>c.tree?.age??c.snag?.lived??0,mate=found.filter(c=>works.birth(c.tree)).sort((a,b)=>years(b)-years(a)||(a.tree?.order??0)-(b.tree?.order??0))[0];
  const acts=new Map(found.map(c=>[place(c),names.filter(n=>n==='birth'&&!isHub(rule)?c===mate:(works[n]??(()=>true))(c.tree))]).filter(([,l])=>l.length));
  return {covered:[...depth.keys()],hit:[...acts.keys()],acts,edges,depth};
}

// Would this ground change something for the cell as it is now? c = who stands there. A free cell or a dead tree: it can help the next one. Memory needs years that were lived there.
export function helps(kind,c,soil,past=0){
  if(kind==='well')return true;if(kind==='memory')return past>0;if(!c||c.dead)return true;const group=GROUP_DIRT[kind];
  if(group)return c.genome.tags.includes(group)&&(has(c.genome,'points')||has(c.genome,'wake'));
  if(kind==='twin')return !isHub(ruleOf(c))||has(c.genome,'boost'); // the same region twice is nothing more
  return kind==='sunny'?ruleOf(c).when.every>1:kind!=='warm';
}

// What one birth takes from each parent, in years.
export const birthPrice=c=>Math.round(c.genome.lifespan*breedCostOf(CFG)*10)/10;
// Trees a new tree could have children with once both are grown, if nothing else takes years from them: beside it, or through a Linden that still stands then.
// board already holds the new tree at i. years = year's ends until the first child. On Frost a tree never grows old enough.
export function laterMates(board,i,land){
  const {state}=open(board,Array(N*N).fill(0),1,land),me=cellOf(state,i).tree,still=t=>standsOn(state,t,'frost'),ready=t=>Math.max(still(t)&&t.age<=t.genome.breedAge?Infinity:t.genome.breedAge+1-t.age,t.cooldown??0,1);
  const can=(t,years)=>years<Infinity&&mayBreed(state,{...t,age:t.age+(still(t)?0:years)});
  const then=years=>({...state,trees:state.trees.filter(t=>still(t)||t.age+years<lifeOf(state,t))});
  return state.trees.filter(t=>t!==me).flatMap(t=>{const years=Math.max(ready(me),ready(t));return can(me,years)&&can(t,years)&&canMeet(then(years),me,t)?[{j:place(t),years}]:[]}).sort((a,b)=>a.j-b.j);
}

// Who can breed with whom around the tree at i. region = the cells it can breed in: its own and those beside it, for a Linden all it reaches.
// pairs = [a, b, sure]: sure = a child at the end of this year (now = pairs() of this board), else once both are grown. A Linden tells every pair of its region.
export function kin(board,i,now,land){
  const hub=isHub(ruleOf(board[i])),link=land?.ground[i]?.link,plus=[i%N>0&&i-1,i%N<N-1&&i+1,i-N,i+N].filter(j=>j!==false&&j>=0&&j<N*N);
  const region=[...new Set([i,...hub?reachOf(board,i,land).covered:plus,...link==null?[]:[link]])],of=a=>laterMates(board,a,land).map(l=>[a,l.j]);
  const list=hub?region.filter(j=>board[j]&&!board[j].dead).flatMap(of).filter(([a,b])=>a<b&&region.includes(b)):of(i);
  return {region,pairs:list.map(([a,b])=>[a,b,now.some(p=>p.includes(a)&&p.includes(b))])};
}

// ---------- the first board ----------
// Letters a to n = kinds 0 to 13, all of them somewhere. Birch on cell 32, in front of Aspen, is the page's example.
const letters='al.ehh'+'aad.mh'+'.dn..i'+'bb.g..'+'bfjlg.'+'.c.kk.',ages='34.345'+'203.75'+'.35..3'+'11.6..'+'24241.'+'.4.33.';
export const START={
  board:[...letters].map((k,i)=>{if(i===2)return {dead:true,...pure(3),lived:6,stood:1};if(k==='.')return null;const c={...pure(k.charCodeAt(0)-97),age:+ages[i],worn:0,rest:0,order:i};return {...c,wait:timer(c)}}),
  soil:[0,1,1,2,2,2,0,0,1,1,2,2,0,1,1,1,1,2,1,1,2,1,0,1,1,2,2,1,0,0,2,2,1,1,0,0]
};
