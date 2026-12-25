// Eight ways to draw one card and to open its rule. Fronts are drawn on the pixel grid of the trees like the card of the game,
// infos are made of the words of glossary.js. Nothing here knows the page around it.
import {canvas,kinds,mix,random,topOf} from './pixel-trees.js';
import {CW,CH,SIDE,FOOT,EDGE,PAPER,rect,box,inside,tiny,scenery,corner,parents,face} from './faces.js';
import {covers} from '../../forestbloom-sim/src/reach.js';
import {icon,partIcon,signIcon} from './icons.js';
import {ruleOf,doesOf,drift,groupOf,sentence} from './words.js';
import {portrait,mini,parts} from './cards.js';
import {strip} from './life.js';
import {WORDS,facts,marked,pieces,signImg} from './glossary.js';

const kin=c=>WORDS[groupOf(c)][2],tone=c=>doesOf(c.genome).map(x=>WORDS[x.sign][2]);
// ---------- fronts ----------
function sheet(cell,bred,paint,paper=PAPER){
  const [a,b]=(cell.by??[cell,cell]).map(p=>p.s).sort((x,y)=>(y===cell.s)-(x===cell.s)),top=bred?27:SIDE+3,c=canvas(CW+2*SIDE,top+CH+FOOT),g=c.getContext('2d'),rnd=random(99+a*13+b*7);
  g.translate(SIDE,top);if(bred)parents(g,a,b);box(g,0,0,CW,CH,EDGE,3);
  inside(g,2,2,62,88,2,p=>{rect(p,0,0,62,88,paper);for(let n=0;n<26;n++)rect(p,Math.floor(rnd()*62),Math.floor(rnd()*88),1,1,'#00000012');rect(p,0,0,62,1,'#ffffff70');rect(p,0,0,1,88,'#ffffff50');rect(p,0,86,62,2,'#00000026');rect(p,60,0,2,86,'#0000001c')});
  paint(g,cell,rnd);if(bred)icon(g,'child',33,-6);return c;
}
// The tree in its land. A high window gets more sky.
function art(g,cell,y,h){
  box(g,3,y,60,h+3,EDGE,1);
  inside(g,5,y+1,56,h,1,p=>{const c=canvas(56,40);scenery(c.getContext('2d'),cell.s,cell.s,7+cell.s*31);if(h>40){const [r,q,b]=c.getContext('2d').getImageData(1,0,1,1).data;rect(p,0,0,56,h,`rgb(${r},${q},${b})`)}p.drawImage(c,0,h-40);const pic=portrait(cell),dy=h-40;p.drawImage(pic,3,dy+Math.max(-4-dy,-topOf(pic)))});
}
const years=(g,cell,y)=>strip(g,{...cell,age:0,worn:0},33,y);
const well=(g,x,y,w,h,img,size)=>{box(g,x,y,w,h,EDGE,1);g.drawImage(img,Math.round(x+(w-11)/2),Math.round(y+(h-11)/2)-(size?3:0));if(size)tiny(g,size,x+w/2-.5,y+h-6)};
const row=(g,cell)=>['when','where','whom'].forEach((part,k)=>well(g,8+k*17,73,15,15,partIcon(part,ruleOf(cell))));

const fronts={
  now:(cell,bred)=>face(cell,bred,0),
  notes:(cell,bred)=>sheet(cell,bred,g=>{rect(g,2,57,62,15,mix(kin(cell),PAPER,.25));rect(g,2,57,62,1,EDGE);rect(g,2,71,62,1,EDGE);art(g,cell,13,40);years(g,cell,49);row(g,cell);corner(g,cell,drift(cell))}),
  // Read from the left like the sentence: what, for which trees, where, when.
  line:(cell,bred)=>sheet(cell,bred,g=>{
    art(g,cell,18,32);years(g,cell,47);rect(g,2,55,62,33,EDGE);const list=doesOf(cell.genome),two=list.length>1;
    list.forEach((x,k)=>{const y=57+k*15,h=two?14:29;box(g,3,y,24,h,mix(tone(cell)[k],EDGE,.68),1);g.drawImage(signIcon(x.sign),two&&x.size?4:10,y+(two?2:5));if(x.size)tiny(g,x.size,two?20.5:15,y+(two?5:20))});
    ['whom','where','when'].forEach((part,k)=>{const x=28+k*12;g.drawImage(partIcon(part,ruleOf(cell)),x,66)});
  }),
  roof:(cell,bred)=>sheet(cell,bred,g=>{
    const t=tone(cell),w=62/t.length;t.forEach((color,k)=>{rect(g,2+k*w,3,w,19,color);rect(g,2+k*w,3,w,1,mix(color,'#ffffff',.5));rect(g,2+k*w,20,w,2,mix(color,EDGE,.3));rect(g,2+k*w,3,15,19,mix(color,EDGE,.78));icon(g,doesOf(cell.genome)[k].sign,Math.round(2+k*w+7),12)});rect(g,2,22,62,1,EDGE);if(t.length>1)rect(g,32,3,1,19,EDGE);
    art(g,cell,23,37);years(g,cell,58);
  }),
  turn:(cell,bred)=>sheet(cell,bred,g=>{art(g,cell,4,62);years(g,cell,63);corner(g,cell,drift(cell))},mix(kin(cell),PAPER,.45)),
  // Seen from above: its cells in the color of what it does there.
  map:(cell,bred)=>sheet(cell,bred,g=>{
    const {reach,when}=ruleOf(cell),t=tone(cell),net=reach.roots&&!when.always,area=reach.roots?{range:1}:reach;box(g,4,4,58,58,EDGE,1);
    for(let y=0;y<5;y++)for(let x=0;x<5;x++){const X=6+x*11,Y=6+y*11,on=covers(area,x-2,y-2),me=x===2&&y===2;
      rect(g,X,Y,10,10,me&&!on?'#efe6d0':'#3f5a3b');if(on)for(let b=0;b<10;b++)for(let a=0;a<10;a++)rect(g,X+a,Y+b,1,1,t[a+b>9?t.length-1:0]);else if(net)for(let b=0;b<10;b++)for(let a=b%2;a<10;a+=2)rect(g,X+a,Y+b,1,1,mix(t[0],EDGE,.35));
      if(on||me){rect(g,X,Y,10,1,'#ffffff80');rect(g,X,Y+9,10,1,'#00000030')}}
    g.drawImage(mini(cell.s),20,14);[['when',19],['whom',36]].forEach(([part,x])=>well(g,x,76,13,12,partIcon(part,ruleOf(cell))));corner(g,cell,drift(cell));
  }),
  book:(cell,bred)=>sheet(cell,bred,(g,_,rnd)=>{
    const ink='#b9ab88';for(let y=8;y<66;y+=6)rect(g,6,y,54,1,'#e0d4b6');const pic=portrait(cell),y=Math.max(8-topOf(pic),14);for(let x=12;x<54;x++)if(rnd()<.8)rect(g,x,y+34+Math.round(rnd()),1,1,ink);g.drawImage(pic,8,y);
    for(const [x,dx] of [[7,1],[47,-1]])for(let k=0;k<12;k++)rect(g,x+k,4+(dx>0?11-k:k)/3|0,1,5,mix(kin(cell),'#ffffff',.2));
    box(g,5,67,56,20,'#fffaf0',1);for(const Y of [67,86])rect(g,6,Y,54,1,ink);for(const X of [5,60])rect(g,X,68,1,18,ink);years(g,cell,56);corner(g,cell,drift(cell));
  }),
  labels:(cell,bred)=>sheet(cell,bred,(g,_,rnd)=>{
    art(g,cell,13,40);years(g,cell,49);rect(g,2,79,62,11,'#7a6248');for(let x=2;x<64;x++)rect(g,x,78-(rnd()<.35?1:0),1,2,'#587a43');for(let k=0;k<12;k++)rect(g,3+Math.floor(rnd()*58),82+Math.floor(rnd()*6),2,1,rnd()<.5?'#5d4936':'#957a5b');rect(g,2,89,62,1,EDGE);
    const list=[...tone(cell),'#f7f1df','#f7f1df'];list.forEach((color,k)=>{const x=Math.round(33+(k-(list.length-1)/2)*13);box(g,x-5,71,11,8,EDGE,1);rect(g,x-4,72,9,6,color);rect(g,x-2,74,5,1,'#1c1a2680');rect(g,x,79,1,5,EDGE)});corner(g,cell,drift(cell));
  })
};
// ---------- infos ----------
const name=c=>kinds[c.s].name+(c.gift===null?'':' × '+kinds[c.gift].name),text=c=>{const t=sentence(c);return marked(t[0].toUpperCase()+t.slice(1)+'.')},img=(c,cls='')=>'<img class="'+cls+'" alt="" src="'+c.toDataURL()+'">';
const life=c=>'<p class="life">Lives '+c.genome.lifespan+' years.</p>',board='<canvas class="demo" aria-hidden="true"></canvas>';
// In the order of the sentence: what, which trees and where, when.
const said=c=>{const [when,whom,...does]=facts(c);return [...does,whom,when]};
const pics=f=>img(f.img)+(f.where?img(f.where):'');
const infos={
  now:c=>'<h2>'+name(c)+'</h2>'+board+'<div class="signs">'+parts(c).map(p=>'<span>'+img(p.img)+(p.size?'<b>'+p.size+'</b>':'')+'</span>').join('')+'</div><p class="paper">'+text(c)+'</p>'+life(c),
  // First what it does, then when, then the rest. Three at most.
  notes:c=>{const keys=pieces(sentence(c)).map(p=>p.key).filter(Boolean),rank=['does','when','whom','where','life'];keys.sort((a,b)=>rank.indexOf(WORDS[a][1])-rank.indexOf(WORDS[b][1]));
    return '<h2>'+name(c)+'</h2><p class="paper">'+text(c)+'</p>'+life(c)+'<div class="notes">'+keys.slice(0,3).map((k,n)=>'<div style="--k:'+n+';--wc:'+(WORDS[k][2]||'#e4ebe2')+'"><b>'+signImg(k)+WORDS[k][0]+'</b>'+WORDS[k][3]+'</div>').join('')+'</div>'},
  line:c=>said(c).map((f,n)=>'<div class="tile" style="--k:'+n+';--wc:'+(f.color??'#5c6a72')+'"><i>'+pics(f)+(f.size?'<b>'+f.size+'</b>':'')+'</i><p>'+f.html+'</p></div>').join(''),
  roof:c=>'<div class="roll">'+said(c).map((f,n)=>'<p style="--k:'+n+'"><i>'+pics(f)+'</i><span>'+f.html+'</span></p>').join('')+'</div>',
  turn:c=>'<div class="back" style="--wc:'+kin(c)+'"><h2>'+name(c)+'</h2>'+said(c).map(f=>'<p><i>'+pics(f)+'</i>'+f.html+'</p>').join('')+life(c)+'</div>',
  map:c=>board+'<p>'+text(c)+'</p>',
  book:c=>'<div class="page left">'+img(portrait(c),'tree')+'<h2>'+name(c)+'</h2><p class="kin"><span class="word" tabindex="0" data-kind="whom" data-w="'+groupOf(c)+'" style="--wc:'+kin(c)+'">'+groupOf(c)+'</span></p>'+life(c)+'</div><div class="page right"><dl>'+said(c).map((f,n)=>'<div style="--k:'+n+'"><dt>'+(f.part==='does'?n?'And':'What':f.part==='whom'?'Which':'When')+'</dt><dd>'+f.html+'</dd></div>').join('')+'</dl></div>',
  labels:c=>said(c).map((f,n,all)=>'<p class="label" style="--k:'+(all.length-1-n)+';--n:'+n+';--wc:'+(f.color??'#f7f1df')+'"><i>'+pics(f)+'</i><span>'+f.html+'</span></p>').join('')
};
// say = what is different, in one line.
export const styles=[
  ['now','Now','The card of the game. The rule opens above it: small board, signs, sentence.'],
  ['notes','Side notes','The sentence, and its three most important words explained beside it.'],
  ['line','Sign sentence','The signs under the picture read like a sentence. They rise out of the card, large.'],
  ['roof','Unfold','The roof has the color of what the tree does. The card unrolls its own paper.'],
  ['turn','Turn over','A big picture. The rule is on the back of the card.'],
  ['map','Map card','The card shows its cells from above. The small board plays over it.'],
  ['book','Specimen','A tree taped on paper. It opens like a field guide.'],
  ['labels','Plant labels','Garden labels grow out of the card, one for each part of the rule.']
].map(([key,title,say])=>({key,title,say,front:fronts[key],info:infos[key]}));
// ---------- second round (owner, 2026-12-25): the card of style 1 with the color of its group, windows 1 and 6 in the manner of Balatro ----------
const signs=(g,cell,x0=8,step=17)=>['when','where','whom'].forEach((part,k)=>well(g,x0+k*step,72,15,15,partIcon(part,ruleOf(cell))));
const oneOf=c=>partIcon('whom',{filter:{tags:[groupOf(c)]},pick:1,do:[{}]}); // one tree in the color of its group
const badge=(g,cell,x,y)=>{box(g,x,y,13,13,EDGE,1);g.drawImage(oneOf(cell),x+1,y+1)};
const body=(g,cell,x0,step)=>{years(g,cell,49);signs(g,cell,x0,step);corner(g,cell,drift(cell))};
const shaded=(g,x,y,w,h,c)=>{rect(g,x,y,w,h,c);rect(g,x,y,w,1,mix(c,'#ffffff',.5));rect(g,x,y+h-2,w,2,mix(c,EDGE,.28))};
export const cards=[
  ['today','Plain','The card without a color for its group.',(c,bred)=>face(c,bred,0)],
  ['frame','Frame','The whole card has the color of its group. Name and signs stand on paper.',(c,bred)=>sheet(c,bred,g=>{art(g,c,13,40);box(g,5,56,56,33,EDGE,1);inside(g,6,57,54,31,1,p=>{rect(p,0,0,54,31,PAPER);rect(p,0,29,54,2,'#d2c6ab')});badge(g,c,49,1);body(g,c)},kin(c))],
  ['banner','Banner','Paper as today. Roof and name plate have the color of the group.',(c,bred)=>sheet(c,bred,g=>{shaded(g,2,2,62,12,kin(c));art(g,c,13,40);rect(g,2,56,62,1,EDGE);shaded(g,2,57,62,14,kin(c));badge(g,c,49,1);body(g,c)})],
  ['spine','Spine','A stripe at the left edge. It stays visible when cards overlap in the hand.',(c,bred)=>sheet(c,bred,g=>{art(g,c,13,40);inside(g,2,2,62,88,2,p=>{rect(p,0,0,12,88,kin(c));rect(p,0,0,1,88,mix(kin(c),'#ffffff',.5));rect(p,10,0,2,88,mix(kin(c),EDGE,.28));rect(p,12,0,1,88,EDGE)});badge(g,c,1,56);body(g,c,17,15)})],
  ['full','Full color','Color to the edge, name in white.',(c,bred)=>sheet(c,bred,g=>{art(g,c,13,40);for(let y=57;y<90;y++)for(let x=2;x<64;x++)if((x+y)%8<4)rect(g,x,y,1,1,'#ffffff18');rect(g,2,71,62,19,mix(kin(c),EDGE,.45));badge(g,c,49,1);body(g,c)},kin(c))]
].map(([key,title,say,front])=>({key,title,say,front}));
// Numbers take the color of what they count, as on a Balatro card.
const loud=c=>text(c).replace(/(data-kind="does" style="--wc:([^"]+)">[^<]*<\/span>)( )([\d.]+)/g,'$1$3<em style="--wc:$2">$4</em>');
const letters=c=>'<h2 aria-label="'+name(c)+'">'+[...name(c)].map((l,k)=>'<span aria-hidden="true" style="--k:'+k+'">'+(l===' '?'&nbsp;':l)+'</span>').join('')+'</h2>';
const foot=c=>'<div class="foot"><span class="word pill" tabindex="0" data-kind="whom" data-w="'+groupOf(c)+'" style="--wc:'+kin(c)+'">'+img(oneOf(c))+groupOf(c)+'</span><span class="pill">Lives '+c.genome.lifespan+' years</span></div>';
export const windows=[
  {key:'juice one',title:'Window 1',info:(c,note='')=>letters(c)+board+'<div class="signs">'+parts(c).map((p,k)=>'<span style="--k:'+k+(WORDS[p.part]?';--wc:'+WORDS[p.part][2]:'')+'">'+img(p.img)+(p.size?'<b>'+p.size+'</b>':'')+'</span>').join('')+'</div><p class="white">'+loud(c)+'</p>'+(note&&'<p class="note">'+note+'</p>')+foot(c)},
  {key:'juice six',title:'Window 6',info:c=>letters(c)+board+'<p class="white">'+loud(c)+'</p>'+foot(c)}
];
// The number beside the sign on a roof is written, not drawn.
export const sizes=c=>doesOf(c.genome).map(x=>x.size);
