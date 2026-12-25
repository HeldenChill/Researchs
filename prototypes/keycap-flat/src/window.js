// The window over a card, and how it opens: it pops, and its signs pop up in their places right behind it, almost together.
// Each place gives way, a few sparks fly, and the words of the sentence that say the same flash up. All done in 0.4 seconds.
// Nothing waits for it: the sentence can be read from the start.
import {demo,demoSize,still,beatOf,parts} from './cards.js';
import {windows} from './card-styles.js';

export const LONG=400;const FIRST=50,STEP=25; // ms: the whole opening, when the first sign pops, how far apart they are
const POP=[{transform:'scale(.8) rotate(-2deg)'},{transform:'scale(1.05) rotate(1deg)',offset:.55},{transform:'none'}],SWAP=[{transform:'scale(.95)'},{transform:'scale(1.02)',offset:.5},{transform:'none'}];
// clock = the page's own time. tick() = the sound of opening.
export function infoWindow(box,{clock=()=>performance.now(),calm=()=>false,tick=()=>{}}={}){
  let live=[],run=0,open=false;
  const stop=()=>{for(const a of live){a.onfinish=null;a.cancel();a.node?.remove()}live=[]};
  function show(cell,card,{note='',win=0,rate=1,place=()=>{}}={}){
    stop();const swap=open,id=++run;open=true;box.hidden=false;box.className=windows[win].key;box.innerHTML=windows[win].info(cell,note);place();
    const pen=box.querySelector('.demo').getContext('2d'),wells=[...box.querySelectorAll('.signs span')],all=parts(cell);
    [pen.canvas.width,pen.canvas.height]=demoSize(cell);if(calm())return demo(pen,cell,still(cell));
    const from=clock()+LONG/rate;let lit=-1;
    const play=()=>{if(id!==run)return;const t=clock()-from,beat=t<0?-1:beatOf(cell,t);demo(pen,cell,Math.max(0,t));if(beat!==lit){wells[lit]?.classList.remove('on');wells[beat]?.classList.add('on');lit=beat}requestAnimationFrame(play)};play();
    // All places are read before anything moves.
    const goals=wells.map(w=>{const b=w.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]});
    const move=(e,frames,duration,delay=0,more={})=>{const a=e.animate(frames,{duration,delay,fill:'backwards',...more});a.playbackRate=rate;live.push(a);return a};
    move(box,swap?SWAP:POP,swap?140:190,0,{easing:'ease-out'});tick();
    move(card.querySelector('button'),[{transform:'none'},{transform:'scale(1.05) rotate(2deg)',offset:.4},{transform:'none'}],180,0,{composite:'add'});
    wells.forEach((w,k)=>{
      const land=FIRST+k*STEP,[x,y]=goals[k],color=getComputedStyle(w).getPropertyValue('--wc')||'#e4ebe2',{part}=all[k];
      move(w,[{transform:'scale(.3)',background:color},{transform:'scale(1.2,1.1) translateY(-3px)',background:color,offset:.5},{transform:'scale(1.04,.94)',offset:.78},{transform:'none'}],190,land);
      for(let n=0;n<4;n++){
        const q=n*Math.PI/2+.6+k,to='translate('+(x+Math.cos(q)*26)+'px,'+(y+Math.sin(q)*20)+'px) ',e=document.createElement('i');e.className='spark';e.style.background=color;e.style.opacity=0;document.body.append(e);
        const a=move(e,[{transform:'translate('+x+'px,'+y+'px) scale(1.3)',opacity:1},{transform:to+'scale(0)',opacity:1}],200,land+50,{fill:'none',easing:'ease-out'});a.node=e;a.onfinish=()=>e.remove();
      }
      // The same thing in the sentence.
      for(const e of box.querySelectorAll('.white .word'))if(e.dataset.kind===part||e.dataset.w===part){
        const chip=e.hasAttribute('style');move(e,chip?[{transform:'scale(1.16)'},{transform:'none'}]:[{background:'#ffd23e'},{background:'#ffd23e00'}],200,land,{fill:'none',easing:'ease-out'});
      }
    });
    [...box.querySelectorAll('.pill')].forEach(e=>move(e,[{transform:'scale(.8)'},{transform:'scale(1.05)',offset:.6},{transform:'none'}],170,120));
  }
  return {show,hide(){if(!open)return;open=false;run++;stop();box.hidden=true}};
}
