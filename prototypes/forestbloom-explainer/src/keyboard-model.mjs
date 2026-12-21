// Keyboard theme model: keycaps are trees, switches are soil.
// Example values only, not simulation output.

const row=s=>s.split(' ');
export const ROWS=[
 row('KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP'),
 row('KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon'),
 row('KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash'),
];
const PUNCT={Semicolon:';',Comma:',',Period:'.',Slash:'/'};
export const labelOf=code=>PUNCT[code]??code.replace('Key','');

export function cellOf(code){
 for(let r=0;r<ROWS.length;r++){const c=ROWS[r].indexOf(code);if(c>=0)return {row:r,col:c};}
 return null;
}
const at=(r,c)=>ROWS[r]?.[c];

// Lower rows sit half a key to the right, so a key touches two keys above and two below.
export function neighbours(code){
 const p=cellOf(code);if(!p)return [];
 const {row:r,col:c}=p;
 return [at(r,c-1),at(r,c+1),at(r-1,c),at(r-1,c+1),at(r+1,c-1),at(r+1,c)].filter(Boolean);
}

const tree=(species,words,points,life,potential,recovery)=>({species,words,points,life,potential,recovery});
export const TREES={
 KeyS:tree('Oak',['Root','Share'],3,12,.9,.03),
 KeyD:tree('Willow',['Drink','Pass'],2,8,.7,.05),
 KeyE:tree('Aspen',['Spread'],1,6,.55,.06),
 KeyX:tree('Elder',['Wake','Rot'],2,9,.4,.02),
 KeyF:tree('Fig',['Strangle'],4,7,.8,.02),
 KeyR:tree('Birch',['Pioneer'],1,5,.35,.07),
 KeyC:tree('Yew',['Guard','Cross'],3,15,.6,.01),
 KeyJ:tree('Linden',['Breed'],2,10,.75,.04),
 KeyP:tree('Pine',['Shade'],2,11,.5,.03),
};

// Empty keys: soil only, values vary gently along the board.
export const SOIL=Object.fromEntries(ROWS.flat().map((code,i)=>[code,
 TREES[code]?{potential:TREES[code].potential,recovery:TREES[code].recovery}
 :{potential:+(.3+.05*(i%7)).toFixed(2),recovery:.04}]));

// Breadth-first wake order through neighbouring trees; each tree fires once.
export function chainSchedule(start){
 if(!TREES[start])return [];
 const out=[{code:start,beat:0,from:null}],seen=new Set([start]);
 for(let i=0;i<out.length;i++){
  const e=out[i];
  for(const n of neighbours(e.code))if(TREES[n]&&!seen.has(n)){seen.add(n);out.push({code:n,beat:e.beat+1,from:e.code});}
 }
 return out;
}

const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export const springHeight=(potential,spent,recovery,beatsSince)=>clamp(potential-spent+recovery*beatsSince,0,potential);

export function inspect(code){
 if(!cellOf(code))return null;
 return {code,label:labelOf(code),tree:TREES[code]??null,soil:SOIL[code]};
}
