/* Note cards floating over the page while a video plays, as many as wanted, each in two stages.
   A card always floats and can be put anywhere, like a notebook card. Once it is Done, dropping it with enough speed makes it fly
   into the window border: right saves it to the notebook, left deletes it. A click edits it again.
   Finished cards are the notebook cards: same face, drift, tilt and info box (faces.js, .spot in feel.css).
   Holding a card or dropping it calmly does nothing. Global QN. Needs data.js, feel.js, faces.js and notes.js. */
const QN=(()=>{
  const KEY=NB.key(),DRAFT=KEY+"-draft",EDGE=12;
  /* A hand slows down before it lets go, so a throw is judged by its fastest moment in the last RECENT ms of movement.
     Values come from recorded hand-like drags: flicks reach 0.87 and more, quick moves to a place stay under 0.73.
     FAST is px per ms: speed needed for a throw. PULL is how fast the flight speeds up, px per ms per ms, up to TOP px per ms. Raise FAST if cards fly off by accident.
     Holding still for HOLD ms before the drop is no throw. */
  const FAST=.8,RECENT=90,HOLD=220,PULL=.014,TOP=4;
  const CALM=matchMedia("(prefers-reduced-motion:reduce)").matches;
  const put=(k,v)=>{try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);return true}catch{return false}};
  const get=k=>{try{return localStorage.getItem(k)}catch{return null}};
  const limit=(v,a,b)=>Math.max(a,Math.min(b,v));
  const layer=document.createElement("div");layer.id="qnLayer";document.body.appendChild(layer);
  const cards=new Set();let top=0;
  /* unfinished cards survive a reload */
  const keep=()=>put(DRAFT,cards.size?JSON.stringify([...cards].map(c=>c.data())):null);

  function open(d,quiet){
    const info={icon:Object.hasOwn(ICON,d.icon||"")?d.icon:"book",color:/^#[0-9a-f]{6}$/i.test(d.color)?d.color:"#1fa58f"};
    const el=document.createElement("section"),$=s=>el.querySelector(s);
    let done=false,drag=null,fly=0,typeT;
    el.className="qn";el.setAttribute("aria-label","Note card");el.style.setProperty("--c",info.color);
    el.innerHTML=`<div class="panel"><div class="pic" title="Drag the card">${pix(ICON[info.icon])}</div>
      <input class="qnTitle" maxlength="80" placeholder="Title" aria-label="Title">
      <textarea class="qnText" placeholder="Write your note here" aria-label="Note"></textarea>
      <input class="qnTag" placeholder="Tag" aria-label="Tag">
      <p class="qnMsg" role="status"></p><button class="play qnDone">Done</button></div>
      <div class="spot"><div class="card" tabindex="0" role="button"></div><span class="stamp yes">Save</span><span class="stamp no">Delete</span></div>`;
    const F={title:$(".qnTitle"),text:$(".qnText"),tag:$(".qnTag")},msg=$(".qnMsg"),spot=$(".spot"),card=$(".card"),panel=$(".panel");
    let px=0,py=0;const X=()=>px,Y=()=>py;/* the middle of the card */
    /* moved by transform only, so the browser never lays out or repaints the page while a card moves */
    const place=(x,y,turn=0)=>{px=x;py=y;el.style.transform=`translate3d(${x}px,${y}px,0) rotate(${turn}deg)`};
    const data=()=>({...info,title:F.title.value,tag:F.tag.value,text:F.text.value,x:X(),y:Y()});
    const side=()=>(done?70:125)+EDGE,tall=()=>(done?98:172)+EDGE;
    /* keeps the whole card inside the window */
    const seat=(x,y)=>place(limit(x,side(),Math.max(side(),innerWidth-side())),limit(y,tall(),Math.max(tall(),innerHeight-tall())));
    const front=()=>{el.style.zIndex=++top};
    const me={data,clamp:()=>seat(X(),Y())};

    layer.appendChild(el);front();drift(el,top);
    for(const k in F){F[k].value=typeof d[k]==="string"?d[k]:"";F[k].oninput=()=>{msg.textContent="";keep();
      /* the card holds still for a moment after each letter */
      el.classList.add("typing");clearTimeout(typeT);typeT=setTimeout(()=>el.classList.remove("typing"),1500)}}
    if(Number.isFinite(d.x)&&Number.isFinite(d.y))seat(d.x,d.y);
    else{/* over the right edge of the video panel, so the picture stays visible; each new card a step aside */
      const r=document.querySelector("#vid.open .vp")?.getBoundingClientRect(),n=cards.size%6;
      seat((r?.width?r.right-75:innerWidth-185)-n*44,(r?.width?r.top+r.height/2+30:innerHeight/2)+(n%2?1:-1)*Math.ceil(n/2)*34)}
    cards.add(me);

    /* writing: the panel. Done: the same card as in the notebook */
    function stage(on){done=on;el.classList.remove("typing");msg.textContent="";
      if(on){const f=noteFace(data());card.innerHTML=faceHTML(f);card.style.setProperty("--c",f.c);card.querySelector(".tip").inert=true;
        card.setAttribute("aria-label",`${F.title.value.trim()||"Untitled"}, finished note. Enter edits it, right arrow saves it to the notebook, left arrow deletes it.`)}
      el.classList.toggle("done",on);me.clamp();
      if(on){sfx.soft();jolt(spot,"fresh");card.focus({preventScroll:true})}else{sfx.pick();F.text.focus({preventScroll:true})}}
    $(".qnDone").onclick=()=>stage(true);
    F.title.onkeydown=e=>{if(e.key==="Enter"&&!e.isComposing){e.preventDefault();F.text.focus()}};
    card.onkeydown=e=>{const s={ArrowLeft:-1,ArrowRight:1}[e.key];if(s){if(decide(s))flyOut(s,{vx:0,vy:0})}else if(e.key==="Enter"||e.key===" ")stage(false);else return;e.preventDefault()};
    el.addEventListener("keydown",e=>{if(e.key==="Escape")e.stopPropagation()});/* Escape would close the video */
    const tipSide=()=>{const t=card.querySelector(".tip");if(t)spot.classList.toggle("low",Y()-98-t.offsetHeight-20<0)};
    el.addEventListener("focusin",()=>{front();tipSide()});spot.addEventListener("pointerenter",()=>{front();tipSide()});

    /* dragging */
    /* shown while a thrown card flies: what will happen to it */
    const stamp=s=>{$(".yes").classList.toggle("on",s>0);$(".no").classList.toggle("on",s<0)};
    function rest(){cancelAnimationFrame(fly);fly=0;el.classList.remove("drag");spot.classList.remove("drag");document.body.classList.remove("qn-drag","qn-throw");stamp(0);if(done)tiltCard(spot)}
    /* fastest 40 ms inside the last span ms of movement; a late drop event does not matter */
    function speed(span){const p=drag.path,end=p.at(-1).t;let best={vx:0,vy:0};
      const at=t=>{let i=p.length-1;while(i>0&&p[i].t>t)i--;const a=p[i],b=p[i+1];if(!b||t<=a.t)return a;const k=(t-a.t)/(b.t-a.t);return {x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k}};
      for(let t=end;t>=end-span;t-=10){const a=at(t-40),b=at(t),vx=(b.x-a.x)/40,vy=(b.y-a.y)/40;if(Math.hypot(vx,vy)>Math.hypot(best.vx,best.vy))best={vx,vy}}
      return best}
    const throwSide=v=>done&&Math.abs(v.vx)>=FAST&&Math.abs(v.vx)>Math.abs(v.vy)?Math.sign(v.vx):0;
    el.addEventListener("pointerdown",e=>{front();if(e.button||(drag&&drag.id!==e.pointerId)||(!done&&e.target.closest("input,textarea,button")))return;e.preventDefault();rest();
      drag={id:e.pointerId,cx:X(),cy:Y(),x0:e.clientX,y0:e.clientY,far:0,path:[{t:e.timeStamp,x:e.clientX,y:e.clientY}]};
      document.body.classList.add("qn-drag");/* at once: the video under the card must not catch the mouse */
      try{el.setPointerCapture(e.pointerId)}catch{}});
    el.addEventListener("pointermove",e=>{
      if(!drag){if(done&&!fly)tiltCard(spot,e);return}
      if(e.pointerId!==drag.id)return;
      const dx=e.clientX-drag.x0,dy=e.clientY-drag.y0,was=drag.far;const l=drag.path.at(-1);
      /* browsers report a mouse that stands still too; that is not movement */
      if(l.x!==e.clientX||l.y!==e.clientY)drag.path.push({t:e.timeStamp,x:e.clientX,y:e.clientY});if(drag.path.length>400)drag.path.splice(0,200);
      drag.far=Math.max(was,Math.hypot(dx,dy));if(drag.far<5)return;
      if(was<5){el.classList.add("drag");spot.classList.add("drag");document.body.classList.toggle("qn-throw",done);sfx.pick()}
      seat(drag.cx+dx,drag.cy+dy);});
    el.addEventListener("pointerup",e=>{if(!drag||e.pointerId!==drag.id)return;const {far,path}=drag,still=e.timeStamp-path.at(-1).t,fast=speed(RECENT),end=still>50?{vx:0,vy:0}:speed(0);drag=null;
      if(far<5){rest();if(done)stage(false);return}
      const s=still>HOLD?0:throwSide(fast);if(s)flyOut(s,end);else settle(end)});
    el.addEventListener("pointercancel",()=>{if(drag){drag=null;rest();keep()}});
    el.addEventListener("pointerleave",()=>{if(!drag&&done)tiltCard(spot)});

    /* moves the card with step(ms since the last call) until step says it is over */
    function run(step){if(CALM){while(step(16));return}let last=performance.now();
      const frame=now=>{const dt=Math.max(0,now-last);last=Math.max(last,now);if(step(dt))fly=requestAnimationFrame(frame)};fly=requestAnimationFrame(frame)}
    /* one unbroken movement: starts at the speed the hand had, only ever speeds up, touches the border, leaves the window */
    function flyOut(s,v){stamp(s);let vx=Math.max(0,s*v.vx),x=X(),y=Y(),turn=0;const w=innerWidth;
      run(dt=>{const was=vx;vx=Math.min(Math.max(TOP,was),was+PULL*dt);const dx=(was+vx)/2*dt;x+=s*dx;y+=v.vy*dt*.3;turn+=s*dx*.03;place(x,y,turn);
        if(cards.has(me)&&(s<0?x<=side():x>=w-side())&&!decide(s))return false;
        if(x>-160&&x<w+160)return true;el.remove();return false})}
    /* anything else glides on at the speed of the hand (87 ms = a third of the way time) and stays, like a notebook card */
    function settle({vx,vy}){const k=87*Math.min(1,1.2/Math.max(.01,Math.hypot(vx,vy))),x0=X(),y0=Y();let t=0;
      run(dt=>{t=Math.min(1,t+dt/260);const q=1-(1-t)**3;seat(x0+vx*k*q,y0+vy*k*q);if(t<1)return true;rest();sfx.unpick();keep();return false})}

    /* saves or deletes; the flight goes on. False: not saved, the card stays */
    function decide(s){const d=data(),empty=!d.title.trim()&&!d.text.trim();
      if(s>0){const why=empty?"Write something first.":save(d);if(why){rest();stage(false);jolt(panel,"nudge");sfx.thud();msg.textContent=why;return false}}
      cards.delete(me);keep();clearTimeout(typeT);document.body.classList.remove("qn-drag","qn-throw");el.inert=true;el.classList.add("away");
      if(s>0){sfx.pop();told("saved")}else{sfx.thud();if(!empty)told("deleted",d)}
      return true}

    if(!quiet){sfx.pop();F.title.focus({preventScroll:true});keep()}
    return me}

  /* reads the newest notebook each time, so notes made in another tab are kept. Returns why it failed, or "" */
  function save(d){const raw=get(KEY),bad="The browser could not save. Your card is still here.";let s=NB.empty();
    if(raw){const r=NB.parse(raw);if(r.ok)s=r.state;else if(!put(KEY+"-damaged",raw))return bad}
    const {title,text,tag,icon,color}=d;return put(KEY,NB.dump(NB.append(s,{title,text,tag,icon,color})))?"":bad}

  /* one message at the bottom; it counts what happened while it is on screen, so several deleted cards all come back */
  let toast=null,toastT,saved=0,gone=[];
  function hide(){clearTimeout(toastT);toast?.remove();toast=null;saved=0;gone=[]}
  function told(what,d){if(what==="saved")saved++;else gone.push(d);const n=k=>k===1?"1 card":k+" cards";
    clearTimeout(toastT);toast?.remove();toast=document.createElement("div");toast.id="qnToast";toast.className="pn";toast.setAttribute("role","status");
    toast.innerHTML=(saved?`<span>${n(saved)} saved</span><a class="menu" href="notebook.html" target="_blank" rel="noopener">Open notebook</a>`:"")+
      (gone.length?`<span>${n(gone.length)} deleted</span><button class="clear">Bring back</button>`:"");
    document.body.appendChild(toast);const b=toast.querySelector("button");
    if(b)b.onclick=()=>{const back=gone;hide();back.forEach(x=>open({...x,x:innerWidth/2+(back.indexOf(x)%5)*40,y:innerHeight/2+(back.indexOf(x)%5)*24}))};
    toastT=setTimeout(hide,8000)}

  addEventListener("resize",()=>cards.forEach(c=>c.clamp()));
  try{const d=JSON.parse(get(DRAFT));if(d&&typeof d==="object")(Array.isArray(d)?d:[d]).forEach(x=>{if(x&&typeof x==="object")open(x,true)})}catch{}
  return {open};
})();
