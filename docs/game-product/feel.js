/* shared card feel: sounds, jolts, float text, card face and tooltip HTML */
let ac=null,muted=false;
function tone(f1,f2,dur,type="square",vol=.12,delay=0){if(muted)return;ac=ac||new (window.AudioContext||window.webkitAudioContext)();
  const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+dur)}
const sfx={pick:()=>tone(520,780,.07),unpick:()=>tone(600,380,.07),step:i=>tone(330*Math.pow(1.26,i),330*Math.pow(1.26,i)*1.02,.1,"square",.1),
  pop:()=>{tone(180,900,.18,"sine",.25);[523,659,784].forEach((f,i)=>tone(f,f*1.01,.16,"square",.09,.12+i*.07));tone(90,40,.25,"triangle",.3)},
  soft:()=>tone(240,700,.14,"sine",.2),thud:()=>tone(140,55,.22,"triangle",.3),deal:i=>tone(900-i*12,600,.05,"triangle",.07,i*.1)};
function setMuted(v){muted=!!v}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function jolt(el,cls="fill"){el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls)}
function shakeApp(cls){const app=document.getElementById("app");app.classList.remove("shake","thud");void app.offsetWidth;app.classList.add(cls)}
function floatText(txt,el){const r=el.getBoundingClientRect(),f=document.createElement("div");f.className="float";f.textContent=txt;f.style.left=(r.right-20)+"px";f.style.top=r.top+"px";document.body.appendChild(f);setTimeout(()=>f.remove(),1000)}
function faceHTML(p){return `<span class="corner">${p.sym}</span><div class="art">${p.art}</div><div class="name${p.name.length>11?" long":""}${p.name.length>18?" xlong":""}" title="${p.name}">${p.name}</div><div class="tag"><span title="${p.tag}"${String(p.tag).length>16?' class="tlong"':""}${p.tagBg?` style="background:${p.tagBg}"`:""}>${p.tag}</span></div><span class="corner b">${p.sym}</span>${p.tip||""}`}
function tipHTML(title,body,tag,tagStyle){return `<div class="tip pn"><div class="t">${title}</div><div class="in">${body}</div><span class="rar"${tagStyle?` style="${tagStyle}"`:""}>${tag}</span></div>`}
