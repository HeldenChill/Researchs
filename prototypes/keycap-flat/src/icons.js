// Small signs: what a tree does to a cell.
import {canvas,OUT} from './pixel-trees.js';
import {covers} from '../../forestbloom-sim/src/reach.js';
import {mixed} from './genes.js';
import {ruleOf} from './true-rules.js';

export const ICON={
  points:['#ffd23e','#b87412',['....a....','....a....','...aaa...','aaaaaaaaa','.aaaaaaa.','..aaaaa..','..aabaa..','.aab.baa.','.ab...ba.']],
  boost:['#ff9a3c','#a8481a',['....a....','...aaa...','..aaaaa..','.aaaaaaa.','aabaaabaa','...aaa...','...aaa...','...aaa...','...bbb...']],
  wake:['#8fe9ff','#2c86b8',['.....aaa.','....aaa..','...aaa...','..aaaaaa.','.aaaaaa..','...aaab..','..aaab...','..aab....','.ab......']],
  child:['#ff8fa8','#b03a5e',['.aa...aa.','aaaa.aaaa','aaaaaaaaa','aaaaaaaab','.aaaaaab.','..aaaab..','...aab...','....b....','.........']],
  kill:['#ff5a4a','#8c1d24',['aa.....aa','aaa...aaa','.aaa.aaa.','..aaaaa..','...aaa...','..aaaaa..','.aab.baa.','aab...baa','ab.....ba']],
  feed:['#7fd2ff','#2b6fae',['....a....','....a....','...aaa...','..aaaaa..','..aaaaa..','.aaaaaaa.','.aaaaaab.','..aaaab..','...bbb...']],
  speed:['#e8f0c8','#7f8f58',['a...a....','aa..aa...','aaa.aaa..','aaaaaaaa.','aaaaaaaaa','aaaaaaaa.','aab.aab..','ab..ab...','b...b....']]
};
export function icon(g,name,cx,cy){
  const [a,b,rows]=ICON[name],on=(x,y)=>rows[y]?.[x]&&rows[y][x]!=='.';
  for(let y=-1;y<=9;y++)for(let x=-1;x<=9;x++){
    const v=on(x,y)?(rows[y][x]==='a'?a:b):[-1,0,1].some(q=>[-1,0,1].some(w=>on(x+q,y+w)))?OUT:null;
    if(v){g.fillStyle=v;g.fillRect(cx-4+x,cy-4+y,1,1)}
  }
}
// ---------- the four parts of a rule as signs of 11 by 11 ----------
const SMALL={ // more signs, only used here
  'neighbor planted':['#abd16e','#4a8536',['.........','.aa...aa.','.aaa.aaa.','..aaaab..','...aab...','....b....','....b....','..#####..','.#######.']],
  death:['#e8dcc0','#8c7f66',['..aaaaa..','.aaaaaaa.','.a..a..a.','.a..a..a.','.aaa.aaa.','..aaaaa..','..a.a.a..','..b.b.b..','.........']],
  remove:['#d5dee2','#86634a',['...aab...','..aaabb..','.aaaab...','..aa.b...','.....b...','.....b...','.....b...','.....b...','.........']],
  birth:ICON.child,activate:ICON.wake
};
const DIGIT=['','.#.##..#..#.###','##...#.#.#..###','##...#.#...###.','#.##.####..#..#','####..##...###.','.###..####.####','###..#.#..#..#.','####.####.#####','####.####..###.'];
const TREE={broadleaf:['#69a04b','#2a5430'],conifer:['#468a82','#184149'],flowering:['#eeb5bb','#c47d93'],deadwood:['#c9ab80','#5a4233'],any:['#d9dfd4','#7d8783']};
const paint={
  // A clock with its years, a lit lamp for always, or what it waits for.
  when(p,{when}){
    if(when.on){const [a,b,rows]=SMALL[when.on]??SMALL.activate;rows.forEach((r,y)=>[...r].forEach((k,x)=>k!=='.'&&p({a,b,'#':'#7d6d58'}[k],x+1,y+1)));return}
    for(let y=0;y<11;y++)for(let x=0;x<11;x++){const d=Math.hypot(x-5,y-5);if(when.always?d<3.4:d>4.2&&d<5.5)p(when.always?d<1.6?'#fffbd0':'#ffd23e':'#d9dfd4',x,y);else if(when.always&&d>4.4&&d<5.5&&(x===5||y===5||Math.abs(x-5)===Math.abs(y-5)))p('#b87412',x,y)}
    if(!when.always)[...DIGIT[Math.min(9,when.every??1)]].forEach((k,n)=>k==='#'&&p('#ffd23e',4+n%3,3+Math.floor(n/3)));
  },
  // The cells it reaches, seen from above. Its own cell is white.
  where(p,{reach,when}){
    if(reach.roots&&!when.always){for(const [x,y] of [[5,0],[5,1],[5,2],[5,3],[4,4],[5,4],[6,4],[3,5],[5,5],[7,5],[2,6],[5,6],[8,6],[1,7],[4,7],[8,7],[1,8],[4,8],[9,8],[0,9],[3,9],[9,9],[3,10],[10,10]])p(y<2?'#d9dfd4':'#b8804e',x,y);return}
    for(let y=0;y<5;y++)for(let x=0;x<5;x++){const c=x===2&&y===2?'#ffffff':covers(reach.roots?{range:1}:reach,x-2,y-2)?'#ffd23e':'#333c45';for(const [a,b] of [[0,0],[1,0],[0,1],[1,1]])p(c,2*x+a,2*y+b)}
  },
  // Which trees, by the color of their family. One tree = it picks one, three = all of them.
  whom(p,{filter,pick}){
    const kinds=filter?.tags??['any'],one=(cx,cy,big,[a,b])=>{for(let y=0;y<(big?6:3);y++)for(let x=-(big?3:1);x<=(big?3:1);x++)if(big?Math.abs(x)<=[1,2,3,3,3,2][y]:x===0||y>0)p(x>0||y>(big?4:1)?b:a,cx+x,cy+y);for(let y=0;y<(big?3:1);y++)p('#86634a',cx,cy+(big?6:3)+y)};
    if(typeof pick==='number'&&pick<2)one(5,1,true,TREE[kinds[0]]??TREE.any);else [[5,0],[2,5],[8,5]].forEach(([x,y],k)=>one(x,y,false,TREE[kinds[k%kinds.length]]??TREE.any));
  },
  does(p,rule){const [a,b,rows]=ICON[signOf(rule)];rows.forEach((r,y)=>[...r].forEach((k,x)=>k!=='.'&&p(k==='a'?a:b,x+1,y+1)))}
};
const signs=new Map();
export function partIcon(part,rule){
  const key=part+JSON.stringify(rule);if(!signs.has(key)){const c=canvas(11,11),g=c.getContext('2d');paint[part]((color,x,y)=>{g.fillStyle=color;g.fillRect(x,y,1,1)},rule);signs.set(key,c)}
  return signs.get(key);
}
// The third hybrid look: a plate at the foot of the trees with when, where and does. A new part has a white frame.
export function badges(g,cell,x,y){
  if(!mixed(cell))return;const list=['when','where','does'],w=list.length*13+2;x=Math.round(x-w/2);y=Math.round(y);
  g.fillStyle='#4f6a66';g.fillRect(x-1,y-1,w+2,16);g.fillStyle=OUT;g.fillRect(x,y,w,14);
  list.forEach((part,k)=>{if(cell.g.fresh===part||cell.g.fresh&&!list.includes(cell.g.fresh)&&part==='does'){g.fillStyle='#ffffff';g.fillRect(x+k*13+1,y,13,14);g.fillStyle=OUT;g.fillRect(x+k*13+2,y+1,11,12)}g.drawImage(partIcon(part,ruleOf(cell)),x+k*13+2,y+1)});
}
// The sign of a rule. Clearing dead trees is a way to score, removing a living one is a kill.
export const signOf=({do:[d],filter})=>d.op==='remove'?filter?.tags.includes('deadwood')?'points':'kill':d.op==='create child'?'child':({add:d.to==='soil'?'feed':'points',boost:'boost',activate:'wake',modify:'speed'})[d.verb];
export const marks=Object.fromEntries(Object.keys(ICON).map(n=>{const c=canvas(11,11);icon(c.getContext('2d'),n,5,5);return[n,c.toDataURL()]}));
