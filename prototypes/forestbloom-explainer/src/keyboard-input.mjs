import {cellOf} from './keyboard-model.mjs';
// Returns the layout key to inspect, or null so the browser keeps the key.
const FORM=new Set(['INPUT','SELECT','TEXTAREA','BUTTON']);
export function inspectCode(e){
 if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return null;
 if(e.target&&FORM.has(e.target.tagName))return null;
 return cellOf(e.code)?e.code:null;
}
