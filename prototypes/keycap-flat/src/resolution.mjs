// Hand-authored demonstration waves. A node owns its base points, never its children's.
// IDs are positions on the 6×6 grid, starting at zero in the top left.
const cast={1:'Linden',4:'Yew',24:'Hawthorn',28:'Alder',34:'Willow',35:'Linden'};
// Example switch types in the visual demo. The switch belongs to its cell.
export const switchTypes={
  Rose:{factor:1.5,color:'#ff3079',edge:'#ae104a',light:'#ffaccb'},
  Sky:{factor:2,color:'#119cff',edge:'#0550a5',light:'#93dfff'},
  Violet:{factor:2.5,color:'#a74aff',edge:'#6422ad',light:'#d5adff'},
  Mint:{factor:3,color:'#00e697',edge:'#006745',light:'#7affe0'},
  Amber:{factor:4,color:'#ff9d00',edge:'#964300',light:'#ffe563'}
};
const demos=[
  {title:'First points',icon:'Oak',hand:'Willow',to:15,
   board:{...cast,7:'Yew',10:'Rowan',13:'Alder',14:'Oak',20:'Hawthorn',23:'Linden',27:'Yew'},
   waves:[[{id:14}]],start:'Place Willow beside Oak. Oak is due this season.',
   reason:'Oak counts two broadleaf neighbors.'},
  {title:'Multiplier',icon:'Birch',hand:'Birch',to:20,
   board:{...cast,7:'Yew',10:'Rowan',13:'Alder',14:'Oak',15:'Willow',23:'Linden',27:'Yew'},
   waves:[[{id:14,boost:20}]],start:'Place Birch beside Oak for a 50% boost.',
   reason:'Oak counts three broadleaf neighbors.'},
  {title:'Branching',icon:'Aspen',hand:'Birch',to:20,
   board:{...cast,1:'Rowan',6:'Willow',7:'Oak',9:'Alder',10:'Oak',11:'Willow',14:'Aspen',17:'Alder',22:'Rowan',25:'Yew',31:'Yew'},
   waves:[[{id:14,boost:20}],[{id:7,by:14},{id:10,by:14}]],
   start:'Snap Birch beside Aspen to wake two Oaks.',
   reason:'The Oaks count two and three broadleaf neighbors.'},
  {title:'Broken switch',icon:'Fig',hand:'Yew',to:21,
   board:{...cast,7:'Yew',10:'Linden',12:'Hawthorn',14:'Fig',15:'Oak',18:'Alder',23:'Aspen',25:'Willow'},
   waves:[[{id:14,base:3*10}]],death:'blight',
   start:'Place Yew. Fig is due and targets a young Oak.',
   reason:'Fig earns 10 per season of Oak’s age.'},
  {title:'Cleanup',icon:'Rowan',hand:'Alder',to:8,
   board:{...cast,7:'Oak',6:'Willow',12:'Yew',13:'Willow',14:'Elder',15:'Yew',16:'Rowan',23:'Hawthorn',26:'Yew'},
   death:'broken',natural:true,clear:16,
   waves:[[{id:16,base:20}],[{id:14,by:16}],[{id:7,by:14}]],
   start:'Place Alder. An aging Yew leaves a broken switch.',
   reason:'Oak counts four broadleaf neighbors.'},
  {title:'Big combo',icon:'Elder',hand:'Birch',to:19,
   board:{...cast,3:'Willow',6:'Willow',7:'Oak',8:'Willow',9:'Oak',10:'Willow',11:'Willow',14:'Elder',15:'Willow',16:'Rowan',17:'Alder',22:'Fig',26:'Yew',31:'Hawthorn'},
   death:'broken',clear:16,
   waves:[[{id:22,base:4*10}],[{id:16,by:22,base:20}],[{id:14,by:16,boost:19}],
     [{id:7,by:14},{id:9,by:14}]],
   start:'Place Birch. Fig, Rowan and Elder start a four-wave combo.',
   reason:'Both Oaks score at the same time.'},
  {title:'Five switches',icon:'Aspen',hand:'Birch',to:20,
   board:{...cast,2:'Willow',7:'Oak',9:'Oak',10:'Yew',14:'Aspen',17:'Hawthorn',19:'Oak',21:'Oak',26:'Linden',28:'Rowan',31:'Yew'},
   switches:{7:'Rose',9:'Sky',21:'Violet',19:'Mint',14:'Amber'},
   waves:[[{id:14,boost:20}],[{id:7,by:14,boost:20},{id:9,by:14,boost:20},
     {id:21,by:14,boost:20},{id:19,by:14,boost:20}]],
   start:'Place Birch to power four Oaks and a final 4× switch.',
   reason:'Each Oak counts its broadleaf neighbors.'}
];
export function resolve(d){
  let cells={...d.board},values={};
  const steps=[];
  function add(kind,ms,title,detail,extra={}){
    steps.push({kind,ms,title,detail,cells:{...cells},values:{...values},...extra});
  }
  add('snap',610,'Place '+d.hand,d.start,{id:d.to});
  cells[d.to]=d.hand;
  function death(){
    const broken=d.death==='blight';
    add('death',610,cells[15]+' falls',broken?'Young Oak leaves a blighted switch.':'A gray broken switch blocks this cell.',{id:15});
    cells[15]=d.death;
  }
  if(d.natural)death();
  const root=d.waves[0][0];
  for(const [n,wave] of d.waves.entries()){
    const links=wave.map(({id,by})=>({from:by??(d.natural?15:d.to),to:id}));
    if(n&&d.clear&&wave[0].id===d.clear)links[0].from=15;
    const names=[...new Set(wave.map(k=>cells[k.id]))].join(' + ');
    add('activate',505,'Wave '+(n+1),wave.length>1?wave.length+' Oaks wake together.':
      n===0&&!d.natural&&cells[root.id]!=='Aspen'?names+' is due this season.':names+' responds.',{links});
    if(d.clear&&wave[0].id===d.clear){
      add('clear',540,'Clear the switch','Rowan clears the snag. The socket can take a new key.',{id:15,from:d.clear});
      delete cells[15];
    }
    const earn=wave.map(k=>{
      if(cells[k.id]!=='Oak')return k;
      const broadleaf=Object.entries(cells).filter(([pos,name])=>
        Number(pos)!==k.id&&Math.abs(pos%6-k.id%6)<=1&&
        Math.abs(Math.floor(pos/6)-Math.floor(k.id/6))<=1&&
        ['Oak','Birch','Aspen','Linden','Willow','Fig','Alder'].includes(name));
      return {...k,base:10*broadleaf.length};
    }).filter(k=>k.base);
    if(earn.length){
      const detail=cells[earn[0].id]==='Rowan'?'Rowan earns 20 for clearing the snag.':
        cells[earn[0].id]==='Fig'?'Fig earns 10 × '+earn[0].base/10+' for the target’s age.':d.reason;
      add('score',760,earn.map(k=>'+'+k.base).join('   '),detail,{earn});
      for(const k of earn)values[k.id]=k.base;
    }
    if(n===0&&d.death&&!d.natural)death();
  }
  let boostCount=0;
  for(const wave of [...d.waves].reverse()){
    for(const k of wave)if(k.boost!==undefined){
      const type=d.switches?.[k.id]??'Rose';
      const value=values[k.id],{factor}=switchTypes[type];
      // Keep the first multiplication readable, then shorten repeated hits.
      const repeat=boostCount++>0;
      add('boost',repeat?420:560,factor+' × '+value,'Birch powers the '+type+' switch under '+cells[k.id]+'.',
        {from:k.boost,id:k.id,factor,type,repeat,ordinal:boostCount});
      values[k.id]*=factor;
    }
    const links=wave.filter(k=>k.by!==undefined).map(k=>({from:k.id,to:k.by,value:values[k.id]}));
    if(!links.length)continue;
    const to=links[0].to;
    const terms=[values[to],...links.map(l=>l.value)].filter(Boolean);
    const total=terms.reduce((a,b)=>a+b,0);
    const duration=links.length===1?750:1080+275*(links.length-2);
    const title=terms.length>3?terms.join(' + '):terms.length>1?terms.join(' + ')+' = '+total:'Return '+total;
    add('return',duration,title,cells[to]+' receives '+total+' points from this wave.',{links,id:to,total});
    for(const link of links)delete values[link.from];
    values[to]=total;
  }
  const total=values[root.id];
  add('collect',1240+120*d.waves.length,'+'+total+' Vitality','Only the final value enters the counter.',{id:root.id,amount:total});
  return {...d,steps,total};
}
export const scenarios=demos.map(resolve);
