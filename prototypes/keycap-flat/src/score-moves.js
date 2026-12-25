// The moves of the score study. The simulator plays them.
import {START,pure,plant,year} from './forest.js';
import {CHAIN} from './event-scenes.js';

const move=(name,board,soil,at)=>{
  const card=at===undefined?null:{...pure(1),age:0},before=card?board.map((c,i)=>i===at?card:c):board,{steps:[step],gained}=card?plant(board,soil,at,pure(1),1):year(board,soil,1);
  return {name,soil,before,planted:at??-1,after:step.board,fires:step.fires,deaths:step.deaths,cleared:step.cleared.map(c=>c.i),gained,waves:1+Math.max(...step.fires.map(f=>f.wave))};
};
// Two boards made for this page, found by a search: [kind, age], a negative age is a dead tree.
const BRANCHES=[[0,9],0,0,[8,5],[1,3],0,[5,4],[5,5],[9,6],0,[9,8],[0,10],0,0,0,[1,-5],[13,3],0,0,0,[4,3],0,0,[0,7],0,[2,5],[10,8],0,[9,7],0,[1,3],[6,7],[4,6],[13,-5],[1,-5],0];
const CHAINS=[[4,4],0,[10,5],0,[10,-5],0,[6,8],[10,7],[2,-5],[9,3],[4,7],0,0,[5,3],[4,7],[10,3],[6,4],0,[4,7],0,0,[10,8],[9,-5],0,0,[13,10],0,0,[9,7],[10,3],0,[6,6],0,0,0,[3,3]];
const boardOf=list=>list.map(c=>!c?null:c[1]<0?{dead:true,...pure(c[0]),lived:-c[1],stood:0}:{...pure(c[0]),age:c[1],worn:0,rest:0,wait:1}),good=Array(36).fill(1);
export const MOVES=[move('Big planting',START.board,START.soil,32),move('Long chain',CHAIN,good,19),move('Branches',boardOf(BRANCHES),good,19),move('Three chains',boardOf(CHAINS),good),move('One year',START.board,START.soil)];
