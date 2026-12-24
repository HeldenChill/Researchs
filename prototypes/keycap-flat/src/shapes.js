// Orthographic projection. All dimensions use a 100-unit key pitch.
// Each level describes height, width, corner radius and optional front-to-back slope.
export const shapes = [
  ['Bubble', 'Puffy corners and a soft, rounded crown.',
    [[0,84,21],[5,90,23],[23,86,24],[34,79,24],[40,69,23]], 'shine'],
  ['SA', 'Tall, steep sides and a sculpted cup.',
    [[0,91,9],[7,90,10],[49,65,12],[54,61,12]], 'cup'],
  ['Cherry', 'A low wedge with a tilted typing surface.',
    [[0,92,7],[5,91,7],[22,78,7,-.20],[26,73,7,-.20]], 'bar'],
  ['DSA', 'Short tapered sides and a round finger scoop.',
    [[0,90,12],[4,88,12],[28,71,15],[31,66,16]], 'round'],
  ['G20', 'A slim tile with a wide, flat top.',
    [[0,92,12],[4,93,12],[13,93,12],[16,89,11]], 'flat'],
  ['Dot', 'A round typewriter key with a raised rim.',
    [[0,65,33],[18,64,32],[19,90,45],[32,90,45],[36,85,43]], 'ring'],
  ['Mochi', 'A squishy dome on a short square foot.',
    [[0,83,16],[10,83,16],[13,77,31],[20,91,43],[29,88,42],[40,77,38],[48,56,28]], 'dome'],
  ['Pudding', 'A colorful lid over a milky two-tone base.',
    [[0,88,14],[22,80,14],[23,86,15],[35,85,15],[39,78,15]], 'milk'],
  ['Pixel', 'Stepped edges and square corners.',
    [[0,90,0],[12,90,0],[12,76,0],[26,76,0],[26,61,0],[36,61,0]], 'pixel'],
  ['Hex', 'Six bold sides with a beveled crown.',
    [[0,92,-1],[9,92,-1],[33,79,-1],[39,66,-1]], 'cut']
];
export const palettes = [
  ['Candy', '#ff827a','#ffda55','#57dfc3','#b3a0ff','#79bfff'],
  ['Sorbet', '#ff9fc4','#ffb477','#fff1aa','#bbeb96','#9be5ff'],
  ['Arcade', '#ff576c','#ffb83e','#4ade97','#8f83fd','#42d6f5'],
  ['Milk tea', '#fff3d9','#f3b492','#b7d0be','#cfb7e2','#9eb0ce']
];
export const ink='#302946';
const fmt=n=>Math.round(n*10)/10;
const point=([x,y])=>fmt(x)+','+fmt(y);
const path=(pts,c,stroke='none',w=0)=>'<path d="M'+pts.map(point).join('L')+'Z" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
const line=(pts,c,w)=>'<path d="M'+pts.map(point).join('L')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
export function mix(a,b,t){
  const v=[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-t)+parseInt(b.substr(i,2),16)*t));
  return '#'+v.map(n=>n.toString(16).padStart(2,'0')).join('');
}
// Convex projected silhouette between two cross sections.
function hull(points){
  const ordered=points.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  function half(seq){
    const result=[];
    for(const p of seq){
      while(result.length>1){
        const a=result[result.length-2],b=result[result.length-1];
        if((b[0]-a[0])*(p[1]-a[1])>(p[0]-a[0])*(b[1]-a[1])) break;
        result.pop();
      }
      result.push(p);
    }
    return result.slice(0,-1);
  }
  return half(ordered).concat(half(ordered.reverse()));
}
export function view(yaw,pitch,outline='Original'){
  const s=Math.sin(yaw),c=Math.cos(yaw),up=Math.cos(pitch),depth=Math.sin(pitch);
  const classic=outline==='Original';
  const project=(x,z,h=0)=>[x*c-z*s,(z*c+x*s)*depth-h*up];
  function ring(h,w,r,slope=0){
    const a=w/2;
    if(r<0)return Array.from({length:6},(_,i)=>project(a*Math.cos(i*Math.PI/3),a*Math.sin(i*Math.PI/3),h));
    const pts=[],steps=r?8:0;
    r=Math.min(r,a);
    for(let j=0;j<4;j++){
      const x=(j===0||j===3?1:-1)*(a-r),z=(j<2?1:-1)*(a-r);
      for(let i=0;i<=steps;i++){
        const angle=(j+(steps?i/steps:0))*Math.PI/2;
        const b=z+Math.sin(angle)*r;
        pts.push(project(x+Math.cos(angle)*r,b,h+b*slope));
      }
    }
    return pts;
  }
  const join=(a,b,fill,outline,width)=>path(hull([...a,...b]),fill,outline,width);
  function cap(index,color,faces=false,mark=null){
    const [, ,levels,kind]=shapes[index],rings=levels.map(l=>ring(...l));
    const [height,w,r,slope=0]=levels[levels.length-1];
    const top=rings[rings.length-1],edge=mix(color,ink,.45),shade=mix(color,ink,.25);
    const bright=mix(color,'#ffffff',.65),white='#fffefa';
    let out='',silhouette='';
    // Underpainting all pieces before filling them keeps the outline on
    // the outside, even on stepped or overhanging caps.
    function layer(a,b,fill,stroke,width){
      const pts=hull([...a,...b]);
      if(!classic&&outline!=='Off'){
        const soft=outline==='Soft';
        silhouette+=path(pts,fill,soft?mix(color,ink,.48):ink,soft?4:6);
      }
      out+=path(pts,fill,classic?stroke:'none',classic?width:0);
    }
    // Separate the foot from the crown once. Extra outlines on each
    // curved section would turn a smooth cap into a stack of discs.
    const foot=['milk','ring','dome'].includes(kind);
    if(foot)layer(rings[0],rings[1],kind==='milk'?'#e5e1fc':edge,ink,3.6);
    const start=foot?1:0;
    for(let i=start+1;i<rings.length;i++){
      const pixel=kind==='pixel';
      const fill=levels[i][0]===levels[i-1][0]?color:
        (i===rings.length-1&&kind==='dome')?color:
        (i===rings.length-1||kind==='dome'&&i===5)?mix(color,ink,.13):shade;
      layer(rings[i-1],rings[i],fill,pixel?ink:'none',pixel?3.2:0);
    }
    if(classic&&kind!=='pixel')out+=path(hull(rings.slice(start).flat()),'none',ink,3.8);
    out=silhouette+out+path(top,color,classic?(kind==='dome'?color:edge):'none',kind==='dome'?1:1.8);
    if(['cup','round','ring'].includes(kind)){
      const size=w*(kind==='ring'?.82:.76);
      const curve=kind==='cup'?r*.8:size/2;
      out+=path(ring(height,size,curve),mix(color,ink,.16),bright,1.8);
      out+=path(ring(height-2,size-6,curve),color);
    }
    // Simple graphic glints, kept small enough to leave the caps blank.
    const on=(x,z)=>project(x*w,z*w,height+z*w*slope);
    if(mark){
      // Project local artwork along the same axes and tilt as the cap.
      const size=Math.min(w*.86,kind==='dome'?47:56);
      const scale=size/100;
      const transform=[c*scale,s*depth*scale,-s*scale,(c*depth-slope*up)*scale,0,-height*up];
      out+='<g class="keyArt" transform="matrix('+transform.join(' ')+')">'+mark+'</g>';
    }else if(kind==='shine'||kind==='milk'||kind==='dome'){
      out+=line([on(-.35,-.19),on(-.32,-.27),on(-.26,-.32),on(-.16,-.34)],white,5);
      out+=line([on(-.05,-.34),on(-.04,-.34)],white,4);
    }else if(kind==='pixel'){
      out+=line([on(-.36,.02),on(-.36,-.34),on(-.04,-.34)],bright,4);
    }else if(kind==='bar'||kind==='flat'||kind==='cut'){
      out+=line([on(-.27,-.33),on(.26,-.33)],bright,3);
    }
    if(faces){
      const [cx,cy]=on(0,.04);
      out+='<g transform="translate('+point([cx,cy])+') scale('+fmt(w/68)+' '+fmt((depth+slope*-up)*w/68)+')" fill="'+ink+'"><rect x="-14" y="-6" width="5" height="11" rx="2.5"/><rect x="9" y="-6" width="5" height="11" rx="2.5"/><path d="M-5 5Q0 11 5 5" fill="none" stroke="'+ink+'" stroke-width="3" stroke-linecap="round"/></g>';
    }
    return out;
  }
  // A body made of several rounded boxes, painted level by level so they read as one solid.
  // Each part is [x0, z0, x1, z1, narrower by], measured between cell centers.
  function mass(parts,levels,fills,rim,width=4){
    const slab=([x0,z0,x1,z1,slim=0],[h,w,r])=>{
      const a=(w-slim)/2,q=Math.min(r,a),pts=[];
      for(let j=0;j<4;j++)for(let i=0;i<=8;i++){
        const right=j===0||j===3,front=j<2,angle=(j+i/8)*Math.PI/2;
        pts.push(project((right?x1+a-q:x0-a+q)+Math.cos(angle)*q,(front?z1+a-q:z0-a+q)+Math.sin(angle)*q,h));
      }
      return pts;
    };
    let edge='',fill='';
    for(let i=1;i<levels.length;i++)for(const p of parts){
      const pts=hull([...slab(p,levels[i-1]),...slab(p,levels[i])]);
      if(rim)edge+=path(pts,rim,rim,width);
      fill+=path(pts,fills[i-1]);
    }
    for(const p of parts)fill+=path(slab(p,levels.at(-1)),fills.at(-1));
    return edge+fill;
  }
  const stroke=(pts,color,width)=>line(pts.map(p=>project(...p)),color,width);
  // Flat artwork placed on a level surface.
  const lay=(art,x,z,h,size)=>{
    const k=size/100,[a,b]=project(x,z,h);
    return '<g class="keyArt" transform="matrix('+[c*k,s*depth*k,-s*k,c*depth*k,a,b].join(' ')+')">'+art+'</g>';
  };
  function socket(){
    const base=ring(0,49,11),lid=ring(8,43,9);
    const cross=[[-5,-14],[5,-14],[5,-5],[14,-5],[14,5],[5,5],[5,14],[-5,14],[-5,5],[-14,5],[-14,-5],[-5,-5]];
    return join(base,lid,'#b2aacd','#867b9e',2.2)+path(lid,'#f9f5ff','#a49cba',1.8)+
      path(cross.map(([x,z])=>project(x,z,9)),'#a79ec0','#857ba2',1.6);
  }
  function board(){
    const tray=h=>ring(h,642,48);
    const bottom=tray(-37),middle=tray(-18),upper=tray(0);
    if(!classic){
      const rim=outline==='Ink'?ink:outline==='Soft'?'#8276b3':'none';
      return '<g transform="translate(6 12)">'+path(bottom,'#d5cfea')+'</g>'+
        join(bottom,upper,'#9180cf',rim,6)+join(middle,upper,'#b4a6e9')+
        path(upper,'#f1edff')+path(ring(0,608,32),'#d4cded');
    }
    return '<g transform="translate(6 12)">'+path(bottom,'#d5cfea')+'</g>'+
      join(bottom,middle,'#9684da',ink,5)+join(middle,upper,'#c2b5ff',ink,4.5)+
      path(upper,'#efeaff',ink,4.5)+path(ring(0,608,32),'#d4cded','#9287b6',2.5);
  }
  function capFocus(index){
    const contour=hull(shapes[index][2].flatMap(level=>ring(...level)));
    return path(contour,'none','#fffdf6',7)+path(contour,'none',ink,3.6);
  }
  return {project,mass,stroke,lay,plane:'matrix('+[c,s*depth,-s,c*depth,0,0].join(' ')+')',cap,socket,board,capFocus,up,depth,well:path(ring(0,94,18),'#eae6f8'),
    switchLight:path(ring(0,94,18),'var(--glow)','var(--glow)',9)+path(ring(0,92,18),'none','white',3),
    shadow:path(ring(0,88,17),'#bcb3d8'),focus:classic?path(ring(0,97,16),'none',ink,4):
      path(ring(0,98,18),'none','#6954cf',3)};
}
