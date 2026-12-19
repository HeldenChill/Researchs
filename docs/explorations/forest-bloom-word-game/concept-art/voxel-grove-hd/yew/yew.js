// Forest Bloom • Yew. Integer voxel centers. Y up, Z forward, 40 units per cell.
const yew=(()=>{
 const map=new Map();
 const {floor,round,sin,cos,abs,hypot,min,max}=Math;
 const wood='482635 613435 7F4431 A75830 CC793E EAAC60'.split(' ');
 const foliage='082F39 094041 0B514E 0B665D 10836C 269E7C 41B589 72CC8F A3DA8F D5ED93'.split(' ');
 const fruit='9D193F C92144 F73642 FF624A FFAB6F'.split(' ');
 const clamp=(v,a,b)=>min(b,max(a,v));
 function noise(...vs){
   let h=217;
   for(const v of vs)h=Math.imul(h^(v+3631),0x45d9f3b);
   h=Math.imul(h^(h>>>16),0x45d9f3b);
   return ((h^(h>>>16))>>>0)/4294967296;
 }
 const tag=(x,y,z)=>x+64*y+4096*z;
 const get=(x,y,z)=>map.get(tag(x,y,z));
 function put(x,y,z,color,part){
   if(y<0 || hypot(abs(x)+.5,abs(z)+.5)>19.7)return;
   map.set(tag(x,y,z),[x,y,z,color,part]);
 }
 function bark(x,y,z,d=0){
   const grain=noise(x,floor(y/4),z);
   const v=clamp(floor(1.2+grain*2.75+noise(x,y,z)*.54+d),0,5);
   put(x,y,z,wood[v],'Bark');
 }
 // Tapered vertical heartwood with a slight bend.
 function center(y){return [round(sin(y*.25)*.95),round(.6*sin(y*.38))]}
 for(let y=0;y<=34;y++){
   const [cx,cz]=center(y);
   const r=y<2?3.45:y<5?2.75:y<12?2.26:y<18?1.73:y<25?1.42:y<31?1.1:.73;
   for(let x=-5;x<=5;x++)for(let z=-5;z<=5;z++)
     if(hypot(x-cx,z-cz)<=r+.19*noise(x,y,z))bark(x,y,z,y<3?-.5:0);
 }
 function beam(a,b,r1,r2,shade=0){
   const N=ceilDistance(a,b);
   for(let i=0;i<=N;i++){
     const t=i/N, r=r1*(1-t)+r2*t;
     const [x,y,z]=a.map((v,j)=>round(v*(1-t)+t*b[j]));
     const R=floor(r);
     for(let u=-R;u<=R;u++)for(let v=-R;v<=R;v++)for(let w=-R;w<=R;w++)
       if(hypot(u,v,w)<=r)bark(x+u,y+v,z+w,shade);
   }
 }
 function ceilDistance(a,b){return Math.ceil(3*hypot(...a.map((v,i)=>b[i]-v)))||1}
 for(let i=0;i<7;i++){
   const a=i*.898+.1,reach=6+floor(noise(i)*4);
   const start=[1,5+round(noise(i)*2),0],knuckle=[round(3*cos(a)),1,round(3*sin(a))];
   beam(start,knuckle,1.7,1.46);
   beam(knuckle,[reach*cos(a+.25),0,reach*sin(a+.25)],1.43,.65,-.3);
 }
 // Each tier is a whorl of sweeping sprays with a dark lower face.
 const tiers=[[15,14,10,.15],[21.5,11.9,9,.53],[27.5,9.4,8,.11],[32.5,6.9,7,.48],[36,3.7,5,.04]];
 const sprays=[];
 tiers.forEach(([cy,r,m,phase],k)=>{
   for(let i=0;i<m;i++){
     const a=i*2*Math.PI/m+phase+.075*(noise(i,k)-.5);
     const l=r*(.88+.2*noise(i,k,8));
     const [cx,cz]=center(cy),dy=round((noise(k,i,27)-.5)*(k<2?3:1));
     const pt=(u,h,w=0)=>[cx+l*u*cos(a)-w*sin(a),cy+h+dy*u,cz+l*u*sin(a)+w*cos(a)];
     const end=pt(.86,-l*.31);
     beam(pt(0,-l*.45),pt(.52,-l*.24),1.36,1.04,-1);
     beam(pt(.52,-l*.24),end,1.04,.61,-.3);
     sprays.push({k,i,a,l,pt});
   }
 });
 function leaf(x,y,z,tone){
   const old=get(x,y,z);
   if(old?.[4]==='Bark'&&hypot(x,z)<2.2)return;
   const v=clamp(round(tone),0,9);
   if(old&&old[4]==='Needles'&&foliage.indexOf(old[3])>v)return;
   put(x,y,z,foliage[v],'Needles');
 }
 for(const {k,i,a,l,pt} of sprays){
   const span=1.18+l*.145;
   for(let j=0;j<=l*2;j++){
     const u=j/(l*2),w=span*(.64+.48*sin(u*Math.PI)-.31*u);
     const bottom=-l*(.145+.24*u**1.8);
     const lift=1.25+l*.21;
     for(let s=-Math.ceil(w);s<=Math.ceil(w);s++){
       const v=abs(s)/w;
       if(v>1.06)continue;
       const [x,h,z]=pt(u,bottom,s);
       const low=round(h+.72*v+.25*noise(j,k,s));
       const high=round(h+lift*(1-u**1.45)*(1-.68*v)+.52+noise(i,s,floor(j/5))*.8);
       for(let y=low;y<=high;y++){
         const f=(y-low)/max(1,high-low);
         leaf(round(x),y,round(z),.35+k*.65+u*.95+f*2.65+1.2*noise(floor(x/2),floor(y/2),floor(z/2)));
       }
     }
   }
   // Offset side shoots and brighter tips break up the skirt.
   for(let n=0;n<(k<2?5:3);n++){
     const u=.38+.13*n,side=n%2?1:-1;
     const c=pt(u,-l*(.12+.20*u)+.7,side*span*.54);
     const reach=span*(.74+.3*noise(n,i,k));
     for(let q=0;q<reach;q+=.4){
       const t=q/reach;
       const x=round(c[0]+q*(.62*cos(a)-side*.92*sin(a)));
       const z=round(c[2]+q*(.62*sin(a)+side*.92*cos(a)));
       const y=round(c[1]-.48*q+.25*sin(Math.PI*t));
       const r=t<.54?1:0;
       for(let h=-1;h<=r;h++)for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++)
         if(abs(dx)+abs(dz)<=r)leaf(x+dx,y+h,z+dz,2.3+k*.55+t*1.3+h+.68*noise(i,n));
     }
   }
 }
 for(let y=32;y<=39;y++){
   const r=[3,3,2.5,2.2,1.55,1.1,.5,.5][y-32];
   for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++)
     if(hypot(x,z)<=r)leaf(x,y,z,5.5+(y-32)*.39+noise(x,z));
 }
 // Fresh shoots brighten selected exposed surfaces, in small islands.
 for(const [x,y,z,,kind] of [...map.values()]){
   if(kind!=='Needles'||get(x,y+1,z)||noise(x,y,z,236)>.063||y>=37)continue;
   leaf(x,y+1,z,4.7+y*.09+noise(x,y,z));
   if(noise(x,z,15)<.44)leaf(x+1,y+1,z,4.7+y*.08);
 }
 // Attach scarlet arils to the outward tip of a spray. Keep gaps between clusters.
 for(const {i,k,a,l,pt} of sprays){
   if(k>=4 || (i+k)%3===0)continue;
   const [x,,z]=pt(.9,0).map(round);
   let y=round(tiers[k][0]);
   while(y>0&&get(x,y,z)?.[4]!=='Needles')y--;
   if(y<4)continue;
   const side=cos(a)>.3?1:-1;
   function berry(x,y,z){
     for(let u=0;u<2;u++)for(let w=0;w<2;w++)for(let v=0;v<2;v++)
       put(x+u,y+v,z+w,fruit[v+1+w+(u===0&&v?1:0)],'Arils');
     put(x,y+1,z,'FFB17C','Arils');
   }
   berry(x,y+1,z);
   if(k<2&&i%2===0)berry(x+2*side,y,z);
 }
 // Cull loose flecks left by rounding oblique branches.
 const queue=[get(0,0,0)],seen=new Set(queue);
 for(const [x,y,z] of queue){
   for(const d of [1,-1,64,-64,4096,-4096]){
     const neighbor=map.get(tag(x,y,z)+d);
     if(neighbor&&!seen.has(neighbor)){queue.push(neighbor);seen.add(neighbor)}
   }
 }
 return queue;
})();
if(typeof module!=='undefined')module.exports=yew;
