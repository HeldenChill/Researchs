// What a click on a card means. The first card is the tree to plant, the next ones pay for it, until the price is met.
// pick {plant: id | an offer of the shop | null, paid: [id]}. need = the price in cards. No page needed.
export const NONE={plant:null,paid:[]};
export function click(pick,id,need){
  if(id===pick.plant)return NONE;
  if(pick.paid.includes(id))return {...pick,paid:pick.paid.filter(p=>p!==id)};
  if(pick.plant===null||!need)return {plant:id,paid:[]};
  return {...pick,paid:[...pick.paid,id].slice(-need)}; // full: the one chosen first goes
}
export const ready=(pick,need)=>pick.plant!==null&&pick.paid.length===need;
export const aim=offer=>({plant:offer,paid:[]});
// A card dragged to the board is the tree, whatever it was before.
export const lead=(pick,id)=>id===pick.plant?pick:{plant:id,paid:pick.paid.filter(p=>p!==id)};
