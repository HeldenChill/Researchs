// Two simple bots play whole runs with the page's own rules, to set the targets of run.js. Run it through capped.ps1.
//   node run-bot.mjs play 1 60     games without targets, seeds 1 to 60, for all five bots, or only for some: play 1 60 first,learning. Finished games are kept in run-bot.jsonl
//   node run-bot.mjs fit 1 60      targets from the games of the two bots that search. Too hard for a beginner in rounds 1 to 3
//   node run-bot.mjs judge 61 120  the same games against TARGETS
//   GROUND=twin node run-bot.mjs measure 201 220   the same games with that ground as a gift after round 1 and no ground from the shop. GROUND=none = without. Kept in run-ground.jsonl
//   node run-bot.mjs compare       every ground against none
import {appendFileSync,existsSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {KINDS,plant,year,helps} from './src/forest.js';
import * as hand from './src/hand.js';
import {makeRng} from '../forestbloom-sim/src/rng.js';
import {ROUNDS,TARGETS,REWARD,TURNS,start,luck,endTurn,buy,leave,put,apart,priceOf} from './src/run.js';

const LINDEN=KINDS.findIndex(k=>k.name==='Linden'),near=i=>[...Array(36).keys()].filter(j=>j!==i&&Math.max(Math.abs(i%6-j%6),Math.abs(Math.floor(i/6)-Math.floor(j/6)))===1);
const alive=c=>!!c&&!c.dead,crowd=(board,i)=>near(i).filter(j=>alive(board[j])).length;
const last=result=>result.steps.at(-1),kidsOf=result=>result.steps.flatMap(s=>s.births).map(b=>({...b.card,by:b.from}));
// The page adds whole points, step by step.
const shown=result=>result.steps.reduce((n,s)=>n+Math.round(s.gained),0);
const wait=ms=>new Promise(r=>setTimeout(r,ms));

// The cards it gives for this one: dealt cards first, they are gone at the end of the year, then the oldest stored ones. null = too few.
export const payWith=(deck,id=null,price=hand.cost(deck))=>{const list=hand.payable(deck,id);return list.length<price?null:list.slice(0,price).map(c=>c.id)};
// The card and cell with the most points from planting and the year after it. The free card is always played, a paid one only for points.
// TRIES: two stand-ins for a person. first = any dealt card on any free cell beside a tree. learning = the best of four such tries.
const TRIES={first:1,learning:4};
function guess(deck,board,soil,seed,tries,land){
  const cards=deck.hand.filter(Boolean);if(cards.length<=hand.cost(deck))return null; // it pays with dealt cards only: two trees a year
  const rng=makeRng(seed*13+7),free=[...board.keys()].filter(i=>!board[i]),near1=free.filter(i=>crowd(board,i)),cells=near1.length?near1:free;if(!cells.length)return null;
  let best=null;for(let k=0;k<tries;k++){const c=rng.pick(cards),cell=rng.pick(cells),a=plant(board,soil,cell,c,seed,land),n=a.gained+(tries>1?year(last(a).board,last(a).soil,seed+1,land&&{...land,past:last(a).past}).gained:0);if(!best||n>best.n)best={id:c.id,cell,n}}
  return {...best,paid:payWith(deck,best.id)};
}
// Children in the next years if nothing more is planted.
function kidsAhead(board,soil,seed,land,years){let n=0;for(let k=1;k<=years;k++){const r=year(board,soil,seed+k,land);n+=kidsOf(r).length;({board,soil}=last(r));land=land&&{...land,past:last(r).past}}return n}
// What a child is worth to the bot hub, as a share of the best planting it sees this year, and how many years it looks for them.
const CHILD=+(process.env.CHILD??1),AHEAD=4;
// breeder also plays its oldest three seeds that are awake. plain plays only dealt cards, and never a Linden.
// hub = breeder that also counts the children a planting brings or costs. A Linden gives no points, so the other two cannot see what it is for. left = years after this one.
export function choose(deck,board,soil,seed,sort,land,left=AHEAD){
  if(TRIES[sort])return guess(deck,board,soil,seed,TRIES[sort],land);
  const cells=[...Array(36).keys()].filter(i=>!board[i]).sort((a,b)=>crowd(board,b)-crowd(board,a)||Math.abs(a%6-2.5)+Math.abs(Math.floor(a/6)-2.5)-Math.abs(b%6-2.5)-Math.abs(Math.floor(b/6)-2.5)||a-b).slice(0,6);
  const cards=[...deck.hand.filter(c=>c&&(sort!=='plain'||c.s!==LINDEN)),...sort!=='plain'?deck.store.filter(c=>!hand.sleeps(deck,c.id)).slice(0,3):[]].filter(c=>payWith(deck,c.id));
  const without=hand.cost(deck)?year(board,soil,seed+1,land).gained:-1,years=Math.min(AHEAD,left),all=[];let best=null;
  for(const c of cards)for(const cell of cells){
    const a=plant(board,soil,cell,c,seed,land),b=year(last(a).board,last(a).soil,seed+1,land&&{...land,past:last(a).past}),n=a.gained+b.gained-without;
    if(sort==='hub')all.push({id:c.id,cell,n,kids:kidsAhead(last(a).board,last(a).soil,seed,land&&{...land,past:last(a).past},years)});
    else if(n>(best?.n??0))best={id:c.id,cell,n};
  }
  if(all.length){
    const worth=CHILD*Math.max(0,...all.map(o=>o.n)),now=kidsAhead(board,soil,seed,land,years);
    for(const o of all){const n=o.n+worth*(o.kids-now);if(n>(best?.n??0))best={id:o.id,cell:o.cell,n}}
  }
  return best&&{...best,paid:payWith(deck,best.id)};
}
// Works a little, then rests three times as long: about a quarter of one processor in every second, also without the cap.
let awake=performance.now();
const nap=async()=>{const work=performance.now()-awake;if(work>12){await wait(3*work);awake=performance.now()}};
// Cells a ground could go on, the most crowded first: living trees it helps, then free cells. A Burrow takes two of them.
const crowded=board=>(a,b)=>crowd(board,b)-crowd(board,a)||a-b;
function places(kind,board,soil,land,rich,n){
  const fits=i=>kind==='rich'?!rich.includes(i):!land.ground[i]&&(helps(kind,board[i],soil[i],land.past[i])||kind==='memory'),all=[...board.keys()].filter(fits).sort(crowded(board));
  const cells=[...kind==='warm'?[]:all.filter(i=>alive(board[i])).slice(0,n),...all.filter(i=>!board[i]).slice(0,n)];
  if(kind!=='burrow')return cells.map(cell=>({cell}));
  return cells.flatMap((cell,k)=>cells.slice(k+1).filter(to=>apart(cell,to)).map(to=>({cell,to}))).sort((a,b)=>crowd(board,b.cell)+crowd(board,b.to)-crowd(board,a.cell)-crowd(board,a.to)).slice(0,2*n);
}
// Where it helps most, quick: the most points in the next three years if nothing is planted.
function ahead(board,soil,seed,land){let n=0;for(let k=1;k<=3;k++){const r=year(board,soil,seed+k,land);n+=r.gained;({board,soil}=last(r));land={...land,past:last(r).past}}return n}
export function site(kind,{run,board,soil,land}){
  let best=null,most=-1;for(const o of places(kind,board,soil,land,run.rich,3)){const next={board,soil,land,...put(kind,{...o,soil,land,board})},n=ahead(next.board,next.soil,luck(run)+90,next.land);if(n>most+1e-9){most=n;best=o}}
  return best;
}
// The same, slow: the next round is played once for each place, with other luck than the real one.
async function siteByPlaying(kind,s,sort,turns){
  let best=null,most=-1;const {run,board,soil,land}=s,other=luck(run)+500000;
  for(const o of places(kind,board,soil,land,run.rich,4)){
    const next={...s,...put(kind,{...o,soil,land,board}),deck:hand.redeal(s.deck,other+99),score:0};for(let step=1,t=0;t<turns[run.round];t++)step=await turn(next,sort,other,step,true);
    if(next.score>most){most=next.score;best=o}
  }
  return best;
}
// Buys in this order what it can pay.
export function shopping(s,list=['tree0','tree1','plain','special','rule']){
  const bought=[];
  for(const what of list){
    const kind=what==='plain'||what==='special'?s.run.offers[what]:null,at=kind?site(kind,s):{};if(!at)continue;
    const paid=payWith(s.deck,null,priceOf(s.run,what)),got=paid&&buy(s.run,s.deck,what,{...at,soil:s.soil,land:s.land,board:s.board},paid);if(got){bought.push({what,paid,...at});Object.assign(s,got)}
  }
  return bought;
}
// One year: plantings until none gives points, then the year's end. s = {deck,board,soil,land,score}, changed in place. Gives the next step of luck.
async function turn(s,sort,base,step,rest,told=()=>{},left){
  const take=result=>{const kids=kidsOf(result);({board:s.board,soil:s.soil}=last(result));s.land={...s.land,past:last(result).past};s.score+=shown(result);return kids};
  for(let pick;(pick=choose(s.deck,s.board,s.soil,base+step,sort,s.land,left));step++){
    pick.s=hand.find(s.deck,pick.id).s;
    const result=plant(s.board,s.soil,pick.cell,hand.find(s.deck,pick.id),base+step,s.land),kids=take(result);s.deck=hand.add(hand.spend(s.deck,pick.id,pick.paid),kids);told(result,kids,pick);if(rest)await nap();
  }
  const result=year(s.board,s.soil,base+step,s.land),kids=take(result);s.deck=hand.turn(s.deck,kids,base+step+s.deck.year*31);told(result,kids);if(rest)await nap();
  return step+1;
}
// gift = a ground laid for free after round 1, on the cell found by playing, then the shop sells no ground. 'none' = only the second half of that.
export async function game(seed,sort,targets,rest=0,{gift=null,list,turns=TURNS}={}){
  const s={...start(seed*1000),board:Array(36).fill(null),soil:Array(36).fill(0),score:0},totals=[],seeds=[],moves=[],shops=[];let births=0,chains=0,fires=0,longest=0,given=null;
  for(;;){
    for(let step=1,t=0,n=turns[s.run.round-1];t<n;t++){
      step=await turn(s,sort,luck(s.run),step,rest,(result,kids,pick)=>{
        births+=kids.length;if(pick)moves.push({round:s.run.round,turn:t,id:pick.id,paid:pick.paid,cell:pick.cell,s:pick.s});
        for(const x of result.steps)if(x.fires.length){chains++;fires+=x.fires.length;longest=Math.max(longest,x.fires.length)}
      },turns.slice(s.run.round-1).reduce((a,b)=>a+b)-t-1);
      Object.assign(s,endTurn(s.run,s.deck,s.score,targets,turns));
    }
    totals.push(Math.round(s.score));const {run}=s;
    if(run.state!=='shop')return {seed,sort,state:run.state,round:run.round,totals,seeds,births,moves,shops,given,chain:[Math.round(100*fires/chains)/100,longest]};
    seeds.push(s.deck.store.length);
    if(gift&&gift!=='none'&&run.round===1&&(given=await siteByPlaying(gift,s,sort,turns)))Object.assign(s,put(gift,{...given,...s}));
    shops.push(shopping(s,gift?['tree0','tree1','rule']:list));Object.assign(s,leave(s.run,s.deck));
  }
}

const FILE=new URL('./run-bot.jsonl',import.meta.url),GIFTS=new URL('./run-ground.jsonl',import.meta.url),SORTS=['breeder','plain'],ALL=[...SORTS,'hub',...Object.keys(TRIES)],now=g=>g.pay==='cards'&&g.reward===REWARD&&g.grounds===2&&String(g.turns)===String(TURNS);
const saved=(file=FILE)=>existsSync(file)?readFileSync(file,'utf8').trim().split('\n').filter(Boolean).map(l=>JSON.parse(l)):[];
const middle=l=>[...l].sort((a,b)=>a-b)[Math.floor(l.length/2)];
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode,a,b]=process.argv.slice(2),in1=g=>g.seed>=+a&&g.seed<=+b&&now(g);
  if(mode==='play'){
    const done=new Set(saved().filter(now).map(g=>g.sort+g.seed)),t=performance.now();let n=0;
    for(let s=+a;s<=+b;s++)for(const sort of process.argv[5]?.split(',')??ALL)if(!done.has(sort+s)){const {moves,shops,given,...g}=await game(s,sort,Array(ROUNDS).fill(0),1);appendFileSync(FILE,JSON.stringify({pay:'cards',reward:REWARD,grounds:2,turns:TURNS,...g,plays:moves.length,lindens:moves.filter(m=>m.s===LINDEN).length})+'\n');n++}
    console.log(n+' games, '+Math.round((performance.now()-t)/1000)+' s');
  }else if(mode==='measure'){
    const gift=process.env.GROUND,done=new Set(saved(GIFTS).filter(g=>g.pay==='cards'&&g.gift===gift).map(g=>g.sort+g.seed)),t=performance.now();let n=0;
    for(let s=+a;s<=+b;s++)for(const sort of SORTS)if(!done.has(sort+s)){const g=await game(s,sort,Array(ROUNDS).fill(0),1,{gift,turns:Array(ROUNDS).fill(4)});appendFileSync(GIFTS,JSON.stringify({pay:'cards',gift,seed:s,sort,totals:g.totals,births:g.births,chain:g.chain,given:g.given})+'\n');n++}
    console.log(gift,n+' games, '+Math.round((performance.now()-t)/1000)+' s');
  }else if(mode==='compare'){
    // Same seed, same bot, with and without. The middle of the ratios of the last totals, and how sure the mean ratio is.
    const rows=saved(GIFTS).filter(g=>g.pay==='cards'),base=new Map(rows.filter(g=>g.gift==='none').map(g=>[g.sort+g.seed,g])),mean=l=>l.reduce((n,x)=>n+x,0)/l.length;
    for(const gift of new Set(rows.map(g=>g.gift)))if(gift!=='none')for(const sort of [...SORTS,'both']){
      const l=rows.filter(g=>g.gift===gift&&g.given&&(sort==='both'||g.sort===sort)&&base.has(g.sort+g.seed)),logs=l.map(g=>Math.log(g.totals.at(-1)/base.get(g.sort+g.seed).totals.at(-1))),m=mean(logs),se=Math.sqrt(mean(logs.map(x=>(x-m)**2))/(l.length-1)),x=n=>Math.exp(n).toFixed(2);
      console.log(gift.padEnd(8),sort.padEnd(8),l.length+' games, middle x'+x(middle(logs)),'mean x'+x(m),'('+x(m-2*se)+' to '+x(m+2*se)+')','fires in a chain '+mean(l.map(g=>g.chain[0])).toFixed(1)+' against '+mean(l.map(g=>base.get(g.sort+g.seed).chain[0])).toFixed(1),'longest '+Math.max(...l.map(g=>g.chain[1])));
    }
  }else{
    const games=saved().filter(g=>in1(g)&&(mode!=='fit'||SORTS.includes(g.sort)));let left=games;
    if(mode==='fit'){
      // After round r this share of all games is still in the run.
      const two=n=>{const p=10**Math.max(0,Math.floor(Math.log10(Math.max(1,n)))-1);return Math.round(n/p)*p},out=[];
      [.9,.8,.7,.6,.5].forEach((share,r)=>{const list=left.map(g=>g.totals[r]).sort((x,y)=>y-x),t=Math.max((out.at(-1)??0)+1,two(list[Math.round(share*games.length)-1]));out.push(t);left=left.filter(g=>g.totals[r]>=t)});
      console.log('TARGETS',JSON.stringify(out));
    }else for(const sort of ALL){
      left=games.filter(g=>g.sort===sort);const all=left.length,passes=TARGETS.map((t,r)=>(left=left.filter(g=>g.totals[r]>=t)).length);
      console.log(sort,'games',all,'still in after each round',passes.join(' '));
    }
    for(const sort of mode==='fit'?SORTS:ALL){const l=games.filter(g=>g.sort===sort);console.log(sort,'middle total after each round',TARGETS.map((_,r)=>middle(l.map(g=>g.totals[r]))).join(' '),'| lowest',TARGETS.map((_,r)=>Math.min(...l.map(g=>g.totals[r]))).join(' '),'| highest at the end',Math.max(...l.map(g=>g.totals.at(-1))),'| middle seeds at each shop',[0,1,2,3].map(r=>middle(l.map(g=>g.seeds[r]))).join(' '),'| births',middle(l.map(g=>g.births)))}
  }
}
