// One simple machine per piece. All share an iron foot and a cream shell, and each has one painted color and one moving part.
// Front faces +z. Everything is centered on the cell. y counts up from the deck.
import {CylinderGeometry,TorusGeometry,SphereGeometry,LatheGeometry,ExtrudeGeometry,Shape,Path,Vector2} from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const TAU=Math.PI*2,iron='#5a4a50',shell='#f0dfb8',brass='#dd9b3a',dark='#33262d',white='#fff6df';
// Same order as the trees in grove.js.
export const machines=[
  ['Windmill','#cf4a33'],['Horn','#e8a92f'],['Bell','#2f9c92'],['Hatchery','#7dbb6a'],['Crane','#e6792c'],['Gear','#4585bd'],
  ['Press','#8c4c88'],['Clock','#2f6e55'],['Pump','#5560a8'],['Radar','#a3b53c'],['Coil','#e0718c']
];
export const DECK=.07;

// color(geometry, hex) returns the colored part.
export function machine(i,color){
  const c=machines[i][1];
  // Lean first, then color: snow must fall on what really points up.
  let lean=0;const paint=(g,hex)=>color(g.rotateX(lean),hex),tip=(angle,make)=>{lean=angle;const parts=make();lean=0;return parts};
  const box=(color,w,h,d,x,y,z,r=.022)=>paint(new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.1,h/2.1,d/2.1)).translate(x,y+h/2,z),color);
  const tube=(color,low,high,h,x,y,z,seg=22)=>paint(new CylinderGeometry(high,low,h,seg).translate(x,y+h/2,z),color);
  const front=(color,r,h,x,y,z)=>paint(new CylinderGeometry(r,r,h,22).rotateX(Math.PI/2).translate(x,y,z),color);
  const roof=(color,half,h,y)=>paint(new CylinderGeometry(.012,half*Math.SQRT2,h,4,1).rotateY(Math.PI/4).translate(0,y+h/2,0),color);
  const ball=(color,r,x,y,z,flat=1)=>paint(new SphereGeometry(r,20,14).scale(1,flat,1).translate(x,y,z),color);
  const hoop=(color,r,t,y)=>paint(new TorusGeometry(r,t,8,24).rotateX(Math.PI/2).translate(0,y,0),color);
  const foot=tube(iron,.28,.255,.07,0,0,0);
  const m=[
    ()=>({still:[tube(shell,.205,.13,.44,0,.07,0),tube(c,.185,.012,.19,0,.5,0),box(dark,.1,.14,.04,0,.07,.18),front(iron,.03,.14,0,.5,.11)],
      pivot:[0,.5,.2],how:'spin',move:[...[0,1,2,3].map(k=>box(k%2?white:c,.1,.25,.022,0,.045,0).rotateZ(k*TAU/4+.4)),front(brass,.045,.06,0,0,.01)]}),
    ()=>({still:[box(shell,.4,.2,.34,0,.07,0,.05),front(iron,.05,.03,-.09,.17,.175),front(iron,.05,.03,.09,.17,.175)],
      pivot:[0,.26,-.07],how:'pulse',move:tip(.85,()=>[tube(c,.045,.22,.42,0,0,0),tube('#a4551f',.18,.18,.014,0,.416,0),tube(dark,.07,.07,.012,0,.424,0),hoop(c,.205,.03,.42)])}),
    ()=>({still:[box(shell,.44,.1,.36,0,.07,0,.03),box(iron,.07,.5,.1,-.215,.16,0),box(iron,.07,.5,.1,.215,.16,0),box(c,.58,.1,.17,0,.62,0,.04)],
      pivot:[0,.63,0],how:'swing',move:[paint(new LatheGeometry([[.001,-.33],[.17,-.33],[.17,-.295],[.12,-.2],[.105,-.09],[.06,-.02],[.001,0]].map(p=>new Vector2(...p)),22),brass),ball(dark,.045,0,-.35,0)]}),
    ()=>({still:[tube(c,.17,.27,.2,0,.07,0),hoop(brass,.262,.026,.27)],
      pivot:[0,.27,0],how:'hop',move:[ball(white,.21,0,.12,0,1.3),...[[-.1,.2,.155],[.09,.1,.185],[.03,.29,.125]].map(([x,y,z],k)=>ball(c,[.045,.055,.036][k],x,y,z,1))]}),
    ()=>({still:[tube(shell,.21,.18,.13,0,.07,0)],
      pivot:[0,.2,0],how:'turn',move:[box(c,.26,.19,.26,-.03,0,0,.03),box(dark,.15,.08,.02,-.03,.07,.13),box(iron,.12,.15,.2,-.2,.02,0),
        box(c,.075,.52,.075,0,0,0).rotateZ(-.72).translate(-.02,.12,0),tube(dark,.011,.011,.2,.315,.27,0),ball(brass,.055,.315,.25,0)]}),
    ()=>({still:[box(shell,.24,.38,.15,0,.07,-.13,.03),front(iron,.05,.16,0,.4,-.02)],
      pivot:[0,.4,.05],how:'spin',move:[paint(cog(),c),front(brass,.075,.15,0,0,0)]}),
    ()=>({still:[box(iron,.075,.5,.13,-.215,.07,0),box(iron,.075,.5,.13,.215,.07,0),box(c,.54,.16,.27,0,.55,0,.035),box(shell,.3,.12,.27,0,.07,0,.03)],
      pivot:[0,.37,0],how:'stamp',move:[box(c,.28,.13,.23,0,0,0,.03),tube(brass,.055,.055,.12,0,.1,0)]}),
    ()=>({still:[box(shell,.29,.42,.29,0,.07,0,.03),box(c,.38,.3,.38,0,.46,0,.03),roof(c,.235,.22,.76),front(white,.14,.03,0,.61,.19)],
      pivot:[0,.61,.212],how:'spin',move:[box(dark,.026,.115,.014,0,-.012,0,.005),box(dark,.026,.08,.014,0,-.012,0,.005).rotateZ(-1.9)]}),
    ()=>({still:[box(shell,.54,.08,.28,0,.07,0,.03),box(iron,.05,.42,.07,0,0,0).rotateZ(.33).translate(.13,.12,0),box(iron,.05,.42,.07,0,0,0).rotateZ(-.33).translate(-.13,.12,0),tube(brass,.055,.055,.1,.25,.14,0)],
      pivot:[0,.53,0],how:'nod',move:[box(c,.54,.085,.11,0,-.042,0,.03),box(c,.11,.2,.13,.25,-.13,0,.035),box(iron,.12,.15,.15,-.23,-.1,0,.03),tube(dark,.012,.012,.22,.25,-.32,0)]}),
    ()=>({still:[tube(shell,.17,.075,.34,0,.07,0),tube(iron,.1,.1,.04,0,.38,0)],
      pivot:[0,.43,0],how:'turn',move:tip(.85,()=>[tube(c,.07,.29,.12,0,0,0),tube(shell,.25,.25,.014,0,.114,0),tube(iron,.016,.016,.15,0,.12,0),ball(brass,.042,0,.28,0)])}),
    ()=>({still:[tube(shell,.21,.2,.1,0,.07,0),tube(iron,.075,.055,.44,0,.17,0),...[0,1,2,3].map(k=>hoop(brass,.165-k*.017,.034,.215+k*.078))],
      pivot:[0,.61,0],how:'pulse',move:[ball(c,.165,0,0,0,.82)]})
  ][i]();
  m.still.unshift(foot);return m;
}
function cog(){
  const s=new Shape(),n=9,p=[];
  for(let k=0;k<n;k++)for(const [t,r] of [[-.27,.235],[-.17,.315],[.17,.315],[.27,.235]]){const a=(k+t)/n*TAU;p.push(new Vector2(Math.cos(a)*r,Math.sin(a)*r))}
  s.setFromPoints(p);
  // Four round windows make it light and show that it turns.
  for(let k=0;k<4;k++){const h=new Path();h.absarc(Math.cos(k*TAU/4+.5)*.145,Math.sin(k*TAU/4+.5)*.145,.048,0,TAU,true);s.holes.push(h)}
  return new ExtrudeGeometry(s,{depth:.07,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:1,curveSegments:10}).translate(0,0,-.035);
}
// Where the moving part is at time t, from 0 to 1. Returns [turn axis, angle, lift, scale]. It always ends at rest.
export function motion(how,t){
  const rest=1-t,ease=1-rest**3;
  return {
    spin:['z',-TAU*2*ease,0,1],
    turn:['y',Math.sin(t*TAU*1.5)*rest*1.1,0,1],
    swing:['z',Math.sin(t*TAU*2.5)*rest*.75,0,1],
    nod:['z',Math.sin(t*TAU*2.5)*rest*.34,0,1],
    hop:['z',Math.sin(t*TAU*3)*rest*.16,Math.abs(Math.sin(t*TAU*1.5))*rest*.16,1],
    stamp:['z',0,-(Math.max(0,Math.sin(t*TAU*2))**.6)*.17*(t<.75?1:0),1],
    pulse:['z',0,0,1+Math.sin(t*TAU*2.5)*rest*.24],
    // Tree crowns: pushed down like a button, or bent by wind.
    press:['z',0,-Math.sin(t*TAU*2)*rest*.13,1],
    sway:['z',Math.sin(t*TAU*2)*rest*.24,0,1]
  }[how];
}
