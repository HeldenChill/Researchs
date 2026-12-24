// What the real rules say about each tree, read from the simulator, so the picture cannot drift away from the game.
// Same tree order as species in grove.js.
import {REACTION_PRESETS} from '../../forestbloom-sim/src/presets.js';
import {covers} from '../../forestbloom-sim/src/reach.js';

const N=6;
export const tags=REACTION_PRESETS.map(p=>p.tags);
export const rules=REACTION_PRESETS.map(p=>p.rules[0]);
// The owner agreed on a cross for Yew (CS-2, 2026-12-17). The simulator still holds a square.
rules[7]={...rules[7],reach:{range:2,shape:'cross'}};
// A cell or card: s gives the rule, m the family. A child of two kinds carries its own mixed rule in g, see genes.js.
export const ruleOf=c=>c.g?.rule??rules[c.s],tagsOf=c=>c.g?.tags??tags[c.m];
// Does an always-rule reach a tree there? Roots reach one cell around in this case, as in the simulator.
export const touches=(rule,dx,dy,family)=>covers(rule.reach.roots?{range:1}:rule.reach,dx,dy)&&(!rule.filter||rule.filter.tags.some(t=>family.includes(t)));

// Color shows the tag: broadleaf green, conifer dark blue-green, flowering pink. The small steps inside a family mean nothing.
export const tagColor=i=>['#4b8a38','#82b854','#6fa848','#64a043','#e8909f','#79ad5c','#57933f','#235257','#457f3d','#f6bcc1','#2f686b'][i];
// Points and years are read from the rules.
const points=i=>rules[i].do.map(d=>d.amount?.times??d.amount).find(a=>a!==undefined),timed=i=>rules[i].when.every?rules[i].when.every>1?' every '+rules[i].when.every+' years':' every year':'';
export const doing=[i=>'scores '+points(i)+' for each broadleaf tree next to it'+timed(i),i=>'adds '+points(i)+'× to scoring and waking trees next to it',()=>'wakes trees joined by roots',i=>'breeds with the oldest tree next to it'+timed(i),
  i=>'clears dead trees next to it and scores '+points(i)+' each',()=>'speeds up slow trees next to it',i=>'kills one broadleaf tree next to it'+timed(i)+' and scores '+points(i)+' for each year of its age',i=>'scores '+points(i)+timed(i)+' for each tree in a cross, 2 cells far, once it is '+rules[i].when.mature+' years old',
  i=>'feeds the soil under trees next to it'+timed(i),()=>'wakes trees next to it when something there is removed',i=>'scores '+points(i)+' for each tree next to it when woken'].map((say,i)=>say(i));

// Touching cells, diagonals too.
export const touching=i=>[-1,0,1].flatMap(b=>[-1,0,1].map(a=>[i%N+a,Math.floor(i/N)+b])).filter(([x,y])=>x>=0&&y>=0&&x<N&&y<N).map(([x,y])=>y*N+x).filter(j=>j!==i);
// Some effects do nothing on some trees: only a tree with a timer or "on activate" can be woken, and so on.
// A tree that only wakes others gains from a boost too: its multiplier works on the points that come back.
const useful={activate:r=>r.when.every||r.when.on==='activate',modify:r=>r.when.every>1,boost:r=>r.do.some(d=>d.verb==='add'&&!d.to||d.verb==='activate')};
// A dead tree can only be cleared or counted. Nothing else works on it.
// board: per cell null, {dead:true}, or {s,m,age} where s gives the rule and m gives the tags.
// covered = cells in reach, hit = cells where the rule changes something, edges = root lines from the source outward.
export function reachOf(board,i){
  const rule=ruleOf(board[i]),alive=j=>board[j]&&!board[j].dead,depth=new Map([[i,0]]),edges=[];
  if(rule.reach.roots&&!rule.when.always){
    const line=[i];
    for(const a of line)for(const b of touching(a))if(alive(b)&&!depth.has(b)){depth.set(b,depth.get(a)+1);edges.push([a,b]);line.push(b)}
  }else board.forEach((_,j)=>{if(j!==i&&covers(rule.reach.roots?{range:1}:rule.reach,j%N-i%N,Math.floor(j/N)-Math.floor(i/N)))depth.set(j,1)});
  depth.delete(i);
  const want=rule.filter?.tags,step=rule.do[0],works=useful[step.verb],covered=[...depth.keys()];
  let hit=covered.filter(j=>want?.includes('deadwood')?board[j]?.dead&&(step.op==='remove'||step.verb==='add'):alive(j)&&(!want||tagsOf(board[j]).some(t=>want.includes(t)))&&(!works||works(ruleOf(board[j]))));
  if(step.op==='create child')hit=hit.sort((a,b)=>board[b].age-board[a].age).slice(0,typeof rule.pick==='number'?rule.pick:36);
  return {covered,hit,edges,depth};
}
