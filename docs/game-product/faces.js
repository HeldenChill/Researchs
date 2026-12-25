/* card faces of the research, shared by index.html and notebook.html. Needs data.js and feel.js.
   A face is {c,c2,sym,art,name,tag,tagBg,tip}, drawn by faceHTML */
const fmt=s=>s.replace(/\[\[([^\]]+)\]\]/g,(_,w)=>{const e=WORDS[w.toLowerCase()];return e?`<span class="word" tabindex="0" data-w="${w.toLowerCase()}" style="--wc:${SRC_C[e[1]]||"#888"}">${w}</span>`:w});
const kw=k=>`<span class="kw word" tabindex="0" data-w="${G[k].n.toLowerCase()}" style="background:${G[k].c};--wc:${G[k].c}">${G[k].n}</span>`;
const isMix=k=>k in MIX;
const gameOf=k=>isMix(k)?MIX[k]:{n:G[k].g,y:G[k].y,t:G[k].t,info:G[k].info};
const gameFace=k=>isMix(k)?mixFace(k):soloFace(k);
function soloFace(k){const g=G[k];return {c:g.c,sym:g.s,art:pix(ICON[k]),name:g.g,tag:g.n,
  tip:tipHTML(g.g,`A typical ${kw(k)} game, from <span class="gold">${g.y}</span>. ${fmt(g.t)}`,"Typical")}}
function mixFace(key){const m=MIX[key],[ka,kb]=m.p,a=G[ka],b=G[kb];
  return {c:a.c,c2:b.c,sym:"★",art:`${pix(ICON[ka])}<span class="badge">${pix(ICON[kb])}</span>`,name:m.n,tag:"Mix",tagBg:`linear-gradient(90deg,${a.c} 50%,${b.c} 50%)`,
    tip:tipHTML(m.n,`Mixes ${kw(ka)} + ${kw(kb)}, from <span class="gold">${m.y}</span>. ${fmt(m.t)}`,"Mix","--c:#ffb020;color:#1c1a26")}}
function genreFace(k,extra=""){const g=G[k];return {c:g.c,sym:g.s,art:pix(ICON[k]),name:g.n,tag:g.g,
  tip:tipHTML(g.n,`${fmt(g.m)}<br>Typical game: <span class="gold">${g.g}</span>${extra}`,g.n)}}
function wordFace(w){const [d,src]=WORDS[w],c=SRC_C[src]||"#5a6378";return {c,sym:"Aa",art:wicon(w),name:w,tag:src,
  tip:tipHTML(w,`${d}<span class="live">Learned from: ${src}</span>`,src)}}
/* face of a research card by kind and key, or null when the data has no such card */
function refFace(kind,key){const own=o=>Object.hasOwn(o,key);
  if(kind==="game")return own(MIX)||own(G)?gameFace(key):null;
  if(kind==="genre")return own(G)?genreFace(key):null;
  return kind==="word"&&own(WORDS)?wordFace(key):null}
/* a note written by the owner, drawn the same in the notebook and over the videos. Needs notes.js */
function noteFace(c,links=0){const e=NB.esc,name=e(c.title.trim()||"Untitled"),tag=e(c.tag.trim()||"Note");
  return {c:c.color,sym:"✎",art:pix(ICON[Object.hasOwn(ICON,c.icon)?c.icon:"book"]),name,tag,
    tip:tipHTML(name,`<div class="cut">${c.text.trim()?e(c.text.trim()):"Nothing written yet. Click the card to write."}</div>${links?`<span class="live">Links: ${links}</span>`:""}`,tag)}}
/* a .spot holds a .card: each spot drifts in its own time, the card tilts to the mouse (no event: back to flat) */
function drift(spot,n){spot.style.setProperty("--dt",6+n*1.7%4+"s");spot.style.setProperty("--dd",-(n*2.3%9)+"s")}
function tiltCard(spot,e){const el=spot.querySelector(".card"),set=(k,v)=>el.style.setProperty(k,v);if(!e){set("--rx","0deg");set("--ry","0deg");return}
  const r=spot.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  set("--ry",(x-.5)*24+"deg");set("--rx",(.5-y)*24+"deg");set("--sx",x*100+"%");set("--sy",y*100+"%")}
