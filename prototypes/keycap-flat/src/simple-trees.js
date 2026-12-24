// Trees as clean solids. Every part is turned around one upright axis, so crown and trunk always line up.
// Same trunk for all; one bold crown each, and the crown is the moving part. Same order as the trees in grove.js.
import {CylinderGeometry,TorusGeometry,SphereGeometry,CapsuleGeometry,LatheGeometry,Vector2} from 'three';

const TAU=Math.PI*2,brass='#dd9b3a';
// Crown color, bark color.
const looks=[
  ['#467f3c','#7a5238'],['#dccb45','#eee4cc'],['#ee9f35','#e6dcc2'],['#b4da62','#7a5238'],['#d9623a','#7d5a42'],['#86c2a8','#6f5844'],
  ['#8360a3','#8a705a'],['#2f6d54','#6a4334'],['#3f8b96','#65503f'],['#efe2b2','#7a6048'],['#ea9aa6','#6d4c3c']
];
export const crownColor=i=>looks[i][0];

// What is left of a dead tree: a short trunk with a pale cut on top.
export const stump=color=>[
  color(new LatheGeometry([[0,0],[.19,0],[.18,.03],[.125,.06],[.105,.1],[.1,.16],[0,.16]].map(p=>new Vector2(Math.max(.001,p[0]),p[1])),24),'#7a6452'),
  color(new CylinderGeometry(.085,.085,.012,24).translate(0,.163,0),'#e8cfa0'),color(new TorusGeometry(.045,.007,6,20).rotateX(Math.PI/2).translate(0,.169,0),'#a9835a')
];
// color(geometry, hex) returns the colored part. c is the crown color, which a child takes from its other parent.
// blossom: a second color for the top of the crown, for a tree with two tags.
export function simpleTree(i,color,c,old,blossom){
  const bark=looks[i][1];
  const turned=(hex,points)=>color(new LatheGeometry(points.map(([r,y])=>new Vector2(Math.max(.001,r),y)),30),hex);
  // Half outline of a soft solid. square 1 is a ball, lower values are flatter pillows.
  const curve=(r,h,y,square=1,from=-1)=>Array.from({length:17},(_,k)=>{const a=(from+(1-from)*k/16)*Math.PI/2;return[r*Math.cos(a)**square,y+h*Math.sin(a)]});
  const ball=(hex,r,h,y,square)=>turned(hex,curve(r,h,y,square));
  // Flat below, round above.
  const dome=(hex,r,h,y=0)=>turned(hex,[[0,y],[r*.84,y],[r*.95,y+.02],...curve(r,h-.055,y+.055,.9,0)]);
  const beads=(hex,n,r,y,size)=>Array.from({length:n},(_,k)=>color(new SphereGeometry(size,12,9).translate(Math.cos(k/n*TAU)*r,y,Math.sin(k/n*TAU)*r),hex));
  const [tall,how,move]=[
    // Oak: one broad dome.
    ()=>[.33,'press',[dome(c,.37,.42)]],
    // Birch: slim and upright.
    ()=>[.2,'sway',[ball(c,.18,.33,.33,.75)]],
    // Aspen: a ball high on its trunk.
    ()=>[.46,'hop',[ball(c,.235,.225,.215)]],
    // Linden: round below, pointed above.
    ()=>[.27,'press',[turned(c,[[0,0],[.17,0],[.25,.035],[.29,.11],[.295,.18],[.27,.27],[.215,.38],[.14,.5],[.065,.6],[0,.67]])]],
    // Rowan: a ball with a belt of berries.
    ()=>[.31,'turn',[ball(c,.27,.25,.24),...beads('#a02c26',10,.272,.22,.04)]],
    // Willow: a cap with hanging branches.
    ()=>[.5,'turn',[dome(c,.33,.26),...Array.from({length:11},(_,k)=>color(new CapsuleGeometry(.056,.2+k%2*.07,4,9).translate(Math.cos(k/11*TAU)*.262,-.1-k%2*.035,Math.sin(k/11*TAU)*.262),c))]],
    // Fig: two wide plates.
    ()=>[.35,'press',[ball(c,.38,.085,.085,.5),color(new CylinderGeometry(.05,.05,.14,12).translate(0,.2,0),bark),ball(c,.25,.08,.315,.5)]],
    // Yew: three cones.
    ()=>[.21,'press',[0,1,2].map(k=>turned(c,[[0,k*.23],[.3-k*.06,k*.23],[.315-k*.06,k*.23+.03],[.3-k*.06,k*.23+.06],[.03,k*.23+.37],[0,k*.23+.385]]))],
    // Alder: four rounds, smaller toward the top.
    ()=>[.22,'sway',[[.255,.12,.115],[.215,.11,.3],[.165,.095,.465],[.105,.08,.605]].map(([r,h,y])=>ball(c,r,h,y,.62))],
    // Elder: a low bush in flower, three rounds and one on top.
    ()=>[.24,'pulse',[...[0,1,2].map(k=>color(new SphereGeometry(.2,22,16).scale(1,.92,1).translate(Math.cos(k*TAU/3+.52)*.16,.185,Math.sin(k*TAU/3+.52)*.16),c)),ball(c,.19,.175,.37)]],
    // Hawthorn: opens upward and is widest near the top.
    ()=>[.3,'pulse',[turned(c,[[0,0],[.13,0],[.215,.035],[.285,.1],[.325,.19],...curve(.335,.17,.25,.85,0)])]]
  ][i]();
  if(blossom){
    const heights=move.map(g=>{g.computeBoundingBox();return g.boundingBox}),lo=Math.min(...heights.map(b=>b.min.y)),hi=Math.max(...heights.map(b=>b.max.y)),line=lo+(hi-lo)*.56;
    for(const g of move){
      const y=g.attributes.position,under=g.attributes.color.array.slice();color(g,blossom);
      for(let v=0;v<y.count;v+=3)if(Math.max(y.getY(v),y.getY(v+1),y.getY(v+2))<=line)g.attributes.color.array.set(under.subarray(v*3,v*3+9),v*3);
    }
  }
  // An old tree keeps only a small crown at the top. The branches below it are bare,
  // each at its own height and length: equal ones look like the arms of a scarecrow.
  const limb=(from,to,length,x,y,tilt,turn)=>color(new CylinderGeometry(to,from,length,8).translate(0,length/2,0).rotateZ(-tilt).translate(x,y,0).rotateY(turn),bark);
  const aged=()=>[...move.map(g=>g.scale(.58,.58,.58).translate(0,.17,0)),limb(.062,.04,.24,0,0,0,0),
    ...[[.3,-.05,.46,1],[2.2,.09,.3,.72],[4.1,.01,.38,.85]].flatMap(([turn,y,length,tilt])=>[limb(.036,.017,length,0,y,tilt,turn),limb(.022,.011,length*.4,Math.sin(tilt)*length*.55,y+Math.cos(tilt)*length*.55,.1,turn)])];
  return {pivot:[0,tall,0],how,move:old?aged():move,still:[
    turned(bark,[[0,0],[.2,0],[.19,.03],[.12,.06],[.08,.11],[.068,.18],[.066,tall+.06],[0,tall+.06]]),
    color(new TorusGeometry(.078,.02,8,20).rotateX(Math.PI/2).translate(0,Math.max(.1,tall-.05),0),brass)
  ]};
}
