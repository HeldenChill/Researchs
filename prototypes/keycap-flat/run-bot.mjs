// Two simple bots play whole runs with the page's own rules, to set the targets of run.js. Run it through capped.ps1.
//   node run-bot.mjs play 1 60     games without targets, seeds 1 to 60, for both bots. Finished games are kept in run-bot.jsonl
//   node run-bot.mjs fit 1 60      targets from those games
//   node run-bot.mjs judge 61 120  the same games against TARGETS
import {appendFileSync,existsSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {KINDS,plant,year} from './src/forest.js';
import * as hand from './src/hand.js';
import {ROUNDS,TARGETS,REWARD,TURNS,start,luck,endTurn,buy,leave} from './src/run.js';

const LINDEN=KINDS.findIndex(k=>k.name==='Linden'),near=i=>[...Array(36).keys()].filter(j=>j!==i&&Math.max(Math.abs(i%6-j%6),Math.abs(Math.floor(i/6)-Math.floor(j/6)))===1);
const alive=c=>!!c&&!c.dead,crowd=(board,i)=>near(i).filter(j=>alive(board[j])).length;
const last=result=>result.steps.at(-1),kidsOf=result=>result.steps.flatMap(s=>s.births).map(b=>({...b.card,by:b.from}));
// The page adds whole points, step by step.
const shown=result=>result.steps.reduce((n,s)=>n+Math.round(s.gained),0);
const wait=ms=>new Promise(r=>setTimeout(r,ms));

// The card and cell with the most points from planting and the year after it. The free card is always played, a paid one only for points.
// breeder also plays its oldest three seeds that are awake. plain plays only dealt cards, and never a Linden.
export function choose(deck,board,soil,seed,sort){
  const cells=[...Array(36).keys()].filter(i=>!board[i]).sort((a,b)=>crowd(board,b)-crowd(board,a)||Math.abs(a%6-2.5)+Math.abs(Math.floor(a/6)-2.5)-Math.abs(b%6-2.5)-Math.abs(Math.floor(b/6)-2.5)||a-b).slice(0,6);
  const cards=[...deck.hand.filter(c=>c&&(sort==='breeder'||c.s!==LINDEN)),...sort==='breeder'?deck.store.filter(c=>!hand.sleeps(deck,c.id)).slice(0,3):[]].filter(c=>!hand.missing(deck,c.id));
  const without=hand.cost(deck)?year(board,soil,seed+1).gained:-1;let best=null;
  for(const c of cards)for(const cell of cells){
    const a=plant(board,soil,cell,c,seed),b=year(last(a).board,last(a).soil,seed+1),n=a.gained+b.gained-without;
    if(n>(best?.n??0))best={id:c.id,cell,n};
  }
  return best;
}
// Buys from left to right what it can pay. Rich ground goes under the living tree with the most neighbors.
export function shopping(run,deck,board,soil){
  const bought=[];
  for(const what of ['tree0','tree1','land','rule']){
    const cell=[...board.keys()].filter(i=>alive(board[i])&&!run.rich.includes(i)).sort((a,b)=>crowd(board,b)-crowd(board,a)||a-b)[0]??-1,got=buy(run,deck,what,{cell,soil});
    if(got){bought.push({what,cell});run=got.run;deck=got.deck;soil=got.soil??soil}
  }
  return {run,deck,soil,bought};
}
export async function game(seed,sort,targets,rest=0){
  let {run,deck}=start(seed*1000),board=Array(36).fill(null),soil=Array(36).fill(0),score=0;const totals=[],seeds=[],moves=[],shops=[];let bought;let births=0;
  for(;;){
    for(let step=1,t=0;t<TURNS;t++){
      for(let pick;(pick=choose(deck,board,soil,luck(run)+step,sort));step++){
        const card=hand.find(deck,pick.id),result=plant(board,soil,pick.cell,card,luck(run)+step),kids=kidsOf(result);
        deck=hand.add(hand.spend(deck,pick.id),kids);({board,soil}=last(result));score+=shown(result);births+=kids.length;moves.push({round:run.round,turn:t,id:pick.id,cell:pick.cell});
        if(rest)await wait(rest);
      }
      const seed=luck(run)+step,result=year(board,soil,seed),kids=kidsOf(result);step++;
      deck=hand.turn(deck,kids,seed+deck.year*31);({board,soil}=last(result));score+=shown(result);births+=kids.length;
      ({run,deck}=endTurn(run,deck,score,targets));
    }
    totals.push(Math.round(score));
    if(run.state!=='shop')return {seed,sort,state:run.state,round:run.round,totals,seeds,births,moves,shops};
    seeds.push(deck.store.length);({run,deck,soil,bought}=shopping(run,deck,board,soil));shops.push(bought);({run,deck}=leave(run,deck));
  }
}

const FILE=new URL('./run-bot.jsonl',import.meta.url),SORTS=['breeder','plain'];
const saved=()=>existsSync(FILE)?readFileSync(FILE,'utf8').trim().split('\n').filter(Boolean).map(l=>JSON.parse(l)):[];
const middle=l=>[...l].sort((a,b)=>a-b)[Math.floor(l.length/2)];
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode,a,b]=process.argv.slice(2),in1=g=>g.seed>=+a&&g.seed<=+b&&g.reward===REWARD;
  if(mode==='play'){
    const done=new Set(saved().filter(g=>g.reward===REWARD).map(g=>g.sort+g.seed)),t=performance.now();let n=0;
    for(let s=+a;s<=+b;s++)for(const sort of SORTS)if(!done.has(sort+s)){const {moves,shops,...g}=await game(s,sort,Array(ROUNDS).fill(0),2);appendFileSync(FILE,JSON.stringify({reward:REWARD,...g,plays:moves.length})+'\n');n++}
    console.log(n+' games, '+Math.round((performance.now()-t)/1000)+' s');
  }else{
    const games=saved().filter(in1);let left=games;
    if(mode==='fit'){
      // After round r this share of all games is still in the run.
      const two=n=>{const p=10**Math.max(0,Math.floor(Math.log10(Math.max(1,n)))-1);return Math.round(n/p)*p},out=[];
      [.9,.8,.7,.6,.5].forEach((share,r)=>{const list=left.map(g=>g.totals[r]).sort((x,y)=>y-x),t=Math.max((out.at(-1)??0)+1,two(list[Math.round(share*games.length)-1]));out.push(t);left=left.filter(g=>g.totals[r]>=t)});
      console.log('TARGETS',JSON.stringify(out));
    }else for(const sort of SORTS){
      left=games.filter(g=>g.sort===sort);const all=left.length,passes=TARGETS.map((t,r)=>(left=left.filter(g=>g.totals[r]>=t)).length);
      console.log(sort,'games',all,'still in after each round',passes.join(' '));
    }
    for(const sort of SORTS){const l=games.filter(g=>g.sort===sort);console.log(sort,'middle total after each round',TARGETS.map((_,r)=>middle(l.map(g=>g.totals[r]))).join(' '),'| lowest',TARGETS.map((_,r)=>Math.min(...l.map(g=>g.totals[r]))).join(' '),'| highest at the end',Math.max(...l.map(g=>g.totals.at(-1))),'| middle seeds at each shop',[0,1,2,3].map(r=>middle(l.map(g=>g.seeds[r]))).join(' '),'| births',middle(l.map(g=>g.births)))}
  }
}
