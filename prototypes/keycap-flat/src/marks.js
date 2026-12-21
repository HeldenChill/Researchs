// Proposed visual IDs for the 11 reaction trees. These do not encode game rules.
// Marks share a 100-unit square, centered on the face.
import {ink} from './shapes.js';

export const trees=[
  ['Oak','Heart','#ff827e','M0 40C-12 30 -44 9 -44 -15C-44 -42 -15 -49 0 -27C15 -49 44 -42 44 -15C44 9 12 30 0 40Z'],
  ['Birch','Star','#ffda57','M0 -45L14 -16L45 -12L22 11L28 42L0 27L-28 42L-22 11L-45 -12L-14 -16Z'],
  ['Aspen','Bolt','#58dfc1','M9 -44L-35 6H-6L-15 44L36 -9H6L22 -44Z'],
  ['Linden','Flower','#ffa0ca','M-15 -24C-14 -51 14 -51 15 -24C40 -35 52 -7 28 6C48 27 24 47 0 25C-24 47 -48 27 -28 6C-52 -7 -40 -35 -15 -24Z'],
  ['Rowan','Moon','#b09bff','M22 -36A42 42 0 1 0 41 15A32 32 0 0 1 22 -36Z'],
  ['Willow','Drop','#77c2ff','M0 -45C-8 -30 -34 -5 -34 10A34 34 0 0 0 34 10C34 -5 8 -30 0 -45Z'],
  ['Fig','Gem','#c497ef','M-44 -10L-25 -35H25L44 -10L0 40Z'],
  ['Yew','Triangle','#66d6b1','M0 -41L43 34H-43Z'],
  ['Alder','Plus','#ffad6a','M-14 -40H14V-14H40V14H14V40H-14V14H-40V-14H-14Z'],
  ['Elder','Crown','#ffd156','M-44 -26L-19 -6L0 -37L19 -6L44 -26L34 32H-34Z'],
  ['Hawthorn','Spark','#ff8d9c','M0 -45Q8 -8 44 0Q8 8 0 45Q-8 8 -44 0Q-8 -8 0 -45Z']
];

function glyph(i,x,y,scale,fill,edge,width){
  return '<path transform="translate('+x+' '+y+') scale('+scale+')" d="'+trees[i][3]+
    '" fill="'+fill+'" stroke="'+edge+'" stroke-width="'+width+'" stroke-linejoin="round"/>';
}

export function icon(i){
  return '<svg aria-hidden="true" viewBox="-55 -55 110 110">'+glyph(i,0,0,1,trees[i][2],ink,8)+'</svg>';
}

export function decoration(first,second,finish,layout){
  const white='#fffef3',shade='#443458';
  // Simple two-tone extrusion, a flat print, or an inset white stamp.
  const badge=(i,x,y,size,fill)=>{
    if(finish==='Inset'){
      return glyph(i,x,y+4*size,size,white,white,8)+glyph(i,x,y-2*size,size,shade,shade,7)+
        glyph(i,x,y+2*size,size*.85,fill,fill,3);
    }
    const base=finish==='Raised'?glyph(i,x,y+7*size,size,shade,shade,11):'';
    return base+glyph(i,x,y,size,finish==='Print'?ink:fill,finish==='Print'?ink:shade,finish==='Print'?5:8);
  };
  if(second===undefined)return badge(first,0,0,.81,white);
  if(layout==='Pair'){
    return badge(first,-23,-9,.5,white)+badge(second,23,9,.5,trees[second][2]);
  }
  if(layout==='Badge'){
    return badge(first,-9,-8,.68,white)+
      '<circle cx="25" cy="24" r="24" fill="'+trees[second][2]+'" stroke="'+ink+'" stroke-width="4"/>'+
      glyph(second,25,24,.35,ink,ink,5);
  }
  // A two-color, divided medallion keeps both marks legible independently.
  return '<circle r="48" fill="'+white+'" stroke="'+ink+'" stroke-width="5"/>'+
    '<path d="M0 -48A48 48 0 0 1 0 48Z" fill="'+trees[second][2]+'" stroke="'+ink+'" stroke-width="4"/>'+
    badge(first,-22,0,.39,trees[first][2])+badge(second,22,0,.39,white);
}
