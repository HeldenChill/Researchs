# Pixel Board 3D View Switch Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task by task. Do not use superpowers:subagent-driven-development (project rule). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `breach-trees.html` gets a Flat / 3D / 3D flat view choice. The flat board stays unchanged and is what loads.

**Architecture:** `board3d.js` stops registering itself on load and exports `view3d`, which the game turns on and off through `view.js`. `breach.js` owns the switch. The draw code already branches on `view` every frame.

**Tech Stack:** ES modules bundled by `build.mjs` (esbuild) into one HTML file, three.js 0.186.0, puppeteer-core browser checks, Node 24, Git Bash.

**Spec:** [design](../design/2026-12-24-pixel-board-3d-view-switch.md)

## Global Constraints

- Paths are from `prototypes/keycap-flat/`, except those starting with `docs/`, `memory/` or `.cursor/` (from the repo root).
- Work on branch `feat/pixel-board-3d`. One commit per task. No push, no merge.
- The Flat view is pixel-identical to `docs/explorations/forest-bloom-word-game/breach-trees.html` at commit `7463c12`.
- Flat is the view on load. The choice is not remembered.
- No rule, scoring, card or art change. No new dependency, no install.
- No new row in the side panel.
- [CPU budget](../../../memory/2026-12-20-forest-bloom-dead-paths-pass-1-opus-handoff.md#cpu-protection-comes-first): run browser checks one at a time with `nice -n 10`, never two in parallel. On an owner heat warning, stop and wait for the owner.
- If a "replace this" anchor is not found, stop and report. Never change an expected value to make a check pass.

## Review Focus

1. **3D chosen where WebGL is not available:** the page stays flat, the 3D choices grey out, one line says why. Test: Task 3 `nowebgl`.
2. **Board turned, then Undo or Next year, then back to Flat:** the flat land is exactly where it was. Test: Task 2 `trip`.
3. **GPU context lost while in 3D** (sleep, driver reset): the board comes back with no input. Test: Task 3 `lost`.
4. **View switched while a move is being told:** the telling ends with the same score and board as a tap. Test: Task 2 `telling`.
5. **Narrow window or phone:** the controls stay in one row and cover no cell. Tests: Task 2 `layout` and `VIEW=3d ONLY=hand node cards-check.mjs`.

## Flow

Current:

```mermaid
flowchart LR
  E["breach3d.js"] --> B["board3d.js"]
  E --> G["breach.js, the game"]
  B -->|registers itself on load| V["view.js"]
  G -->|reads view each frame| V
  G --> P1["breach-trees.html: flat only"]
  E --> P2["breach-trees-3d.html: 3D only"]
```

Target:

```mermaid
flowchart TD
  S["View dropdown"] --> SV["showView in breach.js"]
  SV -->|3D chosen| ST{"view3d.start works"}
  ST -->|no| F["stay flat, grey out 3D, say why"]
  ST -->|yes| ON["view3d.enter, useView view3d"]
  SV -->|Flat chosen| OFF["view3d.leave, useView null"]
  ON --> FIT["fit, then paint"]
  OFF --> FIT
  FIT -->|view is null| D2["2D land and sprites"]
  FIT -->|view is view3d| D3["three.js land and trees, then 2D effects"]
```

## Files

| File | Change |
|---|---|
| `breach-check.mjs`, `cards-check.mjs` | run parts one at a time; `VIEW` |
| `life-check.mjs` | `VIEW` |
| `view-check.mjs` | new: checks the switch |
| `src/breach-page.html` | `#pick` row, `#view`, `#spin-home`, styles |
| `src/breach.js` | `showView`; flat places in `paintLand` |
| `src/board3d.js` | exports `view3d`; nothing happens on load; `start`, `enter`, `leave` |
| `src/breach3d.js`, `docs/.../breach-trees-3d.html` | removed |
| `docs/.../breach-trees.html` | rebuilt |

Unchanged: `src/view.js`, `src/trees3d.js`, `src/land.js`, `src/life.js`, `src/pixel-trees.js`.

---

### Task 1: Browser checks run one at a time

**Files:**
- Modify: `breach-check.mjs` (last line), `cards-check.mjs` (last three lines)

**Interfaces:**
- Produces: each check prints `OK   <part>` or `FAIL <part> <message>` and exits 1 on any failure. `ONLY=<prefix>` runs the parts whose name starts with it.

- [x] **Step 1: Branch**

Run: `git switch -c feat/pixel-board-3d`. The uncommitted spike comes along.

- [x] **Step 2: Commit the spike sources and these documents**

`git status --short` must list only: modified `breach.js`, `land.js`, `life.js`, `pixel-trees.js`; untracked `board3d.js`, `breach3d.js`, `trees3d.js`, `view.js`, `breach-trees-3d.html` and the two `2026-12-24-pixel-board-3d-view-switch.md` files. Anything else: stop and ask.

```bash
git add src/view.js src/board3d.js src/trees3d.js src/breach.js src/land.js src/life.js src/pixel-trees.js
git commit -m "feat(pixel-board): 3D board behind a view hook"
git add ../../.cursor/plans/design/2026-12-24-pixel-board-3d-view-switch.md ../../.cursor/plans/implement/2026-12-24-pixel-board-3d-view-switch.md
git commit -m "docs(pixel-board): design and plan for the view switch"
```

`breach3d.js` and `breach-trees-3d.html` stay untracked. Task 4 removes them.

- [x] **Step 3: `breach-check.mjs` runs its parts one at a time**

Replace the last line (`try{if(process.env.ONLY==='rising')…`) with:

```js
const parts={mouse,rising,moving,phone,whole,'looks 1 2 3 4 9':()=>looks([1,2,3,4,9]),'looks 5 to 8':()=>looks([5,6,7,8]),'looks on a year':()=>looks([8,2,4,5,1],true)};
for(const [name,part] of Object.entries(parts)){
  if(process.env.ONLY&&!name.startsWith(process.env.ONLY))continue;
  try{await part();console.log('OK  ',name)}catch(e){process.exitCode=1;console.log('FAIL',name,String(e.message).replace(/data:image[^'"]+/g,'…').slice(0,300))}
  finally{while(browsers.length)await browsers.pop().close()}
}
```

- [x] **Step 4: The same in `cards-check.mjs`**

Replace the last three lines (`const hands=…`, the "Two waves" comment, the `try` line) with the same loop over:

```js
const parts={'hand 1280':()=>held({width:1280,height:760}),'hand 1366':()=>held({width:1366,height:650}),'hand 800':()=>held({width:800,height:800}),'hand calm':()=>held({width:1280,height:760},'reduce'),'hand phone':()=>held({width:390,height:844,deviceScaleFactor:3,isMobile:true,hasTouch:true}),
  pay,moving,shown,phone,'room 1280':()=>room({width:1280,height:760}),'room 1366':()=>room({width:1366,height:650})};
```

- [x] **Step 5: Baseline on the current sources**

```bash
T="$(mktemp -d)"; node build.mjs src/breach.js src/breach-page.html "$T/now.html"
export PAGE="file:///$(cygpath -m "$T/now.html")"
nice -n 10 node breach-check.mjs; nice -n 10 node cards-check.mjs; nice -n 10 node life-check.mjs; nice -n 10 node genes-check.mjs
unset PAGE
```

Expected: 8 `OK` lines, 11 `OK` lines, `Life: … OK`, `Hybrids: … OK`.

- [x] **Step 6: Commit**

```bash
git add breach-check.mjs cards-check.mjs
git commit -m "test(pixel-board): run browser checks one at a time"
```

---

### Task 2: The view switch

**Files:**
- Create: `view-check.mjs`
- Modify: `src/breach-page.html`, `src/breach.js`, `src/board3d.js`, `breach-check.mjs`, `cards-check.mjs`, `life-check.mjs`
- Build: `docs/explorations/forest-bloom-word-game/breach-trees.html`

**Interfaces:**
- Consumes: the per-part runner of Task 1.
- Produces:
  - `src/board3d.js`: `export const view3d`, the object `breach.js` hands to `useView`. Members `sprites: boolean`, `start(): boolean`, `enter(): void`, `leave(): void`, plus the drawing members it has now (`fit, left, top, turn, begin, press, mark, columns, column, shadow, tree, dying, sinking, render, cellAt`).
  - `src/breach.js`: `showView(name)`, where `name` is `'flat'`, `'3d'` or `'3d-sprites'`.
  - Page ids `#pick`, `#sight`, `#view`, `#spin-home`.
  - `VIEW=3d` or `VIEW=3d-sprites` makes a page check choose that view after each load.

- [x] **Step 1: Write `view-check.mjs`**

```js
// The view switch of breach-trees.html, one browser at a time.
// ONLY=<part> runs one part. BASE=<file path of the page before the switch> turns on the "flat" part.
import puppeteer from '../forestbloom-explainer/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';

const url=process.env.PAGE||new URL('../../docs/explorations/forest-bloom-word-game/breach-trees.html',import.meta.url).href,base=process.env.BASE&&pathToFileURL(process.env.BASE).href;
const rest=ms=>new Promise(r=>setTimeout(r,ms)),same=(a,b,why)=>assert.ok(a===b,why),browsers=[],close=async()=>{while(browsers.length)await browsers.pop().close()};
// Keeps every WebGL context the page makes, to count them and to lose one.
const spy=()=>{window.gls=[];const make=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,a){const c=make.call(this,k,a);if(c&&/webgl/.test(k))gls.push(c);return c}};
const open=async({page=url,view={width:1280,height:760},motion='reduce',init=spy}={})=>{
  const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:30000});browsers.push(browser);
  const p=await browser.newPage(),errors=[];p.setDefaultTimeout(10000);p.on('pageerror',e=>errors.push(e.message));
  await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:motion}]);await p.setViewport(view);await p.evaluateOnNewDocument(init);await p.goto(page);
  const settle=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,60)))),text=id=>p.$eval('#'+id,e=>e.textContent),picture=()=>p.$eval('#stage',s=>s.toDataURL());
  // Middle of cell i at the first view. Same numbers as fit() in breach.js.
  const at=i=>p.evaluate(i=>{const s=document.getElementById('stage'),b=s.getBoundingClientRect(),k=b.width/s.width,x=i%6,y=Math.floor(i/6);
    return[b.left+(Math.floor(s.width/2)+(x-y)*32)*k,b.top+(Math.floor((s.height-252)/2)+34+(x+y)*16+16)*k]},i);
  // still = the picture with the pointer off the board, after the drop of a planted tree (under 700 ms) is over.
  const still=async()=>{await p.mouse.move(3,400);await rest(700);return picture()},choose=async v=>{await p.select('#view',v);await settle()},tap=async i=>{await p.mouse.click(...await at(i));await settle()};
  await settle();await p.click('#deck button:nth-child(2)');await settle(); // free picking
  return {p,errors,settle,text,picture,at,still,choose,tap};
};

const flat=async()=>{
  const run=async page=>{
    const {p,errors,settle,picture,at,still,tap}=await open({page}),seen=[await still()];
    for(const i of [27,7]){await p.mouse.move(...await at(i));await settle();seen.push(await picture())}
    await p.click('#trees button:nth-child(2)');await tap(32);seen.push(await still());
    await p.click('#year');seen.push(await still());
    const more=page===url?await p.evaluate(()=>({view:document.getElementById('view').value,turnButton:!document.getElementById('spin-home').hidden,webgl:gls.length})):null;
    assert.deepEqual(errors,[]);await close();return {seen,more};
  };
  const before=await run(base),now=await run(url);
  before.seen.forEach((x,k)=>same(now.seen[k],x,'picture '+k+' differs from the page before'));
  assert.deepEqual(now.more,{view:'flat',turnButton:false,webgl:0});
};
const trip=async()=>{
  const {p,errors,still,choose,tap,text}=await open(),first=await still(),turnHidden=()=>p.$eval('#spin-home',b=>b.hidden);
  await choose('3d');assert.equal(await turnHidden(),false);await choose('flat');assert.equal(await turnHidden(),true);same(await still(),first,'there and back');
  // A move made in 3D is the same move.
  await p.click('#trees button:nth-child(2)');await tap(32);const planted=await still(),total=await text('total');await p.click('#undo');
  await choose('3d');await tap(32);await choose('flat');same(await still(),planted,'planted in 3D');assert.equal(await text('total'),total);await p.click('#undo');
  // Undo paints the flat land again. A turned board must not leak into it.
  await choose('3d');await p.focus('#stage');await p.keyboard.press('z');await p.click('#year');await p.click('#undo');await choose('flat');same(await still(),first,'after a turned year and Undo');
  assert.equal(await p.evaluate(()=>gls.length),1,'one WebGL context, however often the view changes');assert.deepEqual(errors,[]);
};
const telling=async()=>{
  const {p,errors,still,choose,text}=await open({motion:'no-preference'}),first=await still();
  await p.click('#year');await rest(400);assert.equal(await text('say'),'Tap the board to skip.');
  await choose('3d');assert.match(await text('say'),/^One year later/);assert.equal(await text('total'),'298');
  await choose('flat');await p.click('#undo');await rest(1000);same(await still(),first,'switched mid-telling, then Undo');assert.deepEqual(errors,[]);
};
const turning=async()=>{
  const {p,errors,still,choose,text,at}=await open(),flatView=await still(),key=async(on,k)=>{await p.focus(on);await p.keyboard.press(k)},undoOff=()=>p.$eval('#undo',b=>b.disabled);
  for(const k of ['z','x','r'])await key('#stage',k);same(await still(),flatView,'Flat ignores Z, X and R');
  await choose('3d');assert.equal(await text('say'),'Drag the board to turn it.');const three=await still();
  await key('#view','z');assert.ok(await still()!==three,'Z turns, also from the dropdown');await p.click('#spin-home');same(await still(),three,'the button goes back');
  const [x,y]=await at(14);await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+120,y,{steps:5});await p.mouse.up();
  assert.ok(await still()!==three,'a drag turns');assert.equal(await undoOff(),true,'and plants nothing');await key('#stage','r');same(await still(),three,'R goes back');
  await choose('flat');same(await still(),flatView,'Flat after a turn');assert.equal(await p.$eval('#stage',s=>s.style.touchAction),'');assert.deepEqual(errors,[]);
};
const layout=async()=>{
  for(const view of [{width:1280,height:760},{width:1366,height:650},{width:800,height:800},{width:390,height:844,deviceScaleFactor:3,isMobile:true,hasTouch:true}]){
    const {p,errors,still,choose}=await open({view});
    const row=()=>p.evaluate(()=>{const r=id=>document.getElementById(id).getBoundingClientRect();return {oneRow:r('pick').height<=r('deck').height+1,inside:r('sight').right<=innerWidth&&document.documentElement.scrollWidth<=innerWidth}});
    for(const v of ['flat','3d']){await choose(v);assert.deepEqual(await row(),{oneRow:true,inside:true},view.width+' '+v)}
    if(view.width===1280){const three=await still();await p.setViewport({width:800,height:800});await rest(300);await p.setViewport(view);await rest(300);same(await still(),three,'resized and back')}
    assert.deepEqual(errors,[]);await close();
  }
};

for(const [name,part] of Object.entries({flat,trip,telling,turning,layout})){
  if(process.env.ONLY&&!name.startsWith(process.env.ONLY))continue;
  if(name==='flat'&&!base){console.log('SKIP flat: set BASE to the page before the switch');continue}
  try{await part();console.log('OK  ',name)}catch(e){process.exitCode=1;console.log('FAIL',name,String(e.message).slice(0,300))}finally{await close()}
}
```

`298` is the score of one year from the start board, the number `breach-check.mjs` already asserts.

- [x] **Step 2: Let the three page checks run in a chosen view**

- `breach-check.mjs`: add `if(process.env.VIEW)await p.select('#view',process.env.VIEW);` after `await p.goto(url);` in `open()`, and again in `rising()` after the `waitForFunction` that follows `p.reload()`.
- `cards-check.mjs`: the same line after `await p.goto(url);` in `open()`.
- `life-check.mjs`: the same line after the `waitForFunction` that follows `p.goto(url)`.
- In `breach-check.mjs` (`rising`) and `life-check.mjs`, pass the `getContext` override's options to 2D canvases only: `function(k,a){return make.call(this,k,k==='2d'?{willReadFrequently:true}:a)}`.

- [x] **Step 3: Run, expect failure**

```bash
git show 7463c12:docs/explorations/forest-bloom-word-game/breach-trees.html > "$TEMP/pixel-before.html"
BASE="$TEMP/pixel-before.html" nice -n 10 node view-check.mjs
VIEW=3d ONLY=mouse nice -n 10 node breach-check.mjs
```

Expected: 5 `FAIL` lines from the first, 1 from the second, each because `#view`, `#spin-home` or `#pick` does not exist.

- [x] **Step 4: Page markup and styles in `src/breach-page.html`**

Replace the `<div id="deck" …>…</div>` element with:

```html
 <div id="pick"><div id="deck" role="group" aria-label="What can be planted"><button>Cards</button><button>All trees</button></div>
  <div id="sight"><select id="view" autocomplete="off" aria-label="How the board is drawn" title="How the board is drawn"><option value="flat">Flat</option><option value="3d">3D</option><option value="3d-sprites">3D flat</option></select><button id="spin-home" title="First view (R)" aria-label="First view (R)" hidden>↺</button></div></div>
```

Styles:

| Rule now | Becomes |
|---|---|
| `#turn>button,#try>*,#set select,#deck button{…}` | add `#sight>*` to the selector |
| `#turn>button:hover:not(:disabled),#try button:hover:not(:disabled),#deck button:hover{…}` | add `#sight button:hover` |
| `#try,#set{display:flex;gap:6px}` | `#try,#set,#pick,#sight{display:flex;gap:6px}` |
| `#try>*,#set select,#deck button{padding:4px 8px 6px}` | add `#sight>*` |
| none | `#view{border-color:var(--gold)!important}` |
| `#try,#set,#deck{pointer-events:auto;max-width:330px}` in `max-width:1119px` | `#deck` becomes `#pick` |
| `#deck{position:absolute;right:12px;top:84px}` in `761px` to `1119px` | `#pick{position:absolute;right:12px;top:84px}` |

- [x] **Step 5: `src/board3d.js`**

- Delete `import {useView} from './view.js';` and the line `useView(board);`.
- `const board={flat:false,` becomes `export const view3d={sprites:false,`. Rename `flat` to `sprites` in `columns()`, `render()` and the parameter of `draw()`.
- Replace the module-level `gl` and `renderer` creation (two lines) with `let gl=null,renderer=null;`. `view3d.start()` creates both on its first call, with the same options and the same three settings as now, and returns `true`.
- `view3d.enter()`: turn input on, show `#spin-home`, set `stage.style.touchAction='none'`.
- `view3d.leave()`: turn input off, drop any drag, finish any glide at its target, hide `#spin-home`, set `stage.style.touchAction=''`.
- A drag starts only while input is on.
- Keys `z`, `x`, `r` work only while input is on. They are ignored from a `SELECT` other than `#view`.
- `$('spin-home').onclick=reset;`
- Delete the row, select and buttons made in script, the load-time `touchAction`, `document.title=…` and the `$('say').textContent+=…` line.

- [x] **Step 6: `src/breach.js`**

- Import: `import {view,useView} from './view.js';` and `import {view3d} from './board3d.js';`
- In `paintLand()`, use `flatLeft(i)` and `flatTop(i)` in the `sides(…)` and `tile(…)` calls. That sheet is only ever drawn on the flat board.
- In `paint()`, `solid=view&&!view.flat` becomes `view.sprites`.
- After the `$('mix').onchange` line add:

```js
// ---------- the view: the flat board, or the same board in 3D ----------
const showView=name=>{
  const three=name!=='flat';if(three)view3d.start();
  const told=!!busy;skip();
  view3d.sprites=name==='3d-sprites';if(three)view3d.enter();else view3d.leave();
  useView(three?view3d:null);$('view').value=name;fit();if(three&&!told)say('Drag the board to turn it.');
};
$('view').onchange=e=>{thock(3);showView(e.target.value)};
```

- [x] **Step 7: Build and check the switch**

```bash
node build.mjs src/breach.js src/breach-page.html ../../docs/explorations/forest-bloom-word-game/breach-trees.html
BASE="$TEMP/pixel-before.html" nice -n 10 node view-check.mjs
```

Expected: `OK` for `flat`, `trip`, `telling`, `turning`, `layout`.

- [x] **Step 8: Page checks in every view**

```bash
nice -n 10 node breach-check.mjs; nice -n 10 node cards-check.mjs; nice -n 10 node life-check.mjs
export VIEW=3d; nice -n 10 node breach-check.mjs; nice -n 10 node cards-check.mjs; nice -n 10 node life-check.mjs
VIEW=3d-sprites nice -n 10 node breach-check.mjs; unset VIEW
```

Expected: 8 `OK`, 11 `OK`, `Life: … OK`, the same again in 3D, then 8 `OK`.

- [x] **Step 9: Commit**

```bash
git add view-check.mjs breach-check.mjs cards-check.mjs life-check.mjs src/breach-page.html src/breach.js src/board3d.js ../../docs/explorations/forest-bloom-word-game/breach-trees.html
git commit -m "feat(pixel-board): choose Flat or 3D on the pixel page"
```

---

### Task 3: When 3D cannot draw

**Files:**
- Modify: `view-check.mjs`, `src/board3d.js`, `src/breach.js`
- Build: `docs/explorations/forest-bloom-word-game/breach-trees.html`

**Interfaces:**
- Consumes: `view3d.start()`, `showView(name)`.
- Produces: `start()` returns `false` without WebGL, on the first and every later call.

- [x] **Step 1: Add two parts to `view-check.mjs`** and add `nowebgl,lost` to the object of the last loop

```js
const nowebgl=async()=>{
  const blind=()=>{const make=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,a){return /webgl/.test(k)?null:make.call(this,k,a)}};
  const {p,errors,still,choose,text}=await open({init:blind}),first=await still();
  await choose('3d');assert.equal(await p.$eval('#view',v=>v.value),'flat');
  assert.deepEqual(await p.$$eval('#view option',l=>l.map(o=>o.disabled)),[false,true,true]);
  assert.equal(await text('say'),'This browser cannot draw in 3D.');same(await still(),first,'still flat');assert.deepEqual(errors,[]);
};
const lost=async()=>{
  const {p,errors,at,still,choose,picture}=await open();await choose('3d');const three=await still();
  await p.evaluate(()=>{window.ext=gls[0].getExtension('WEBGL_lose_context');ext.loseContext()});await rest(200);
  await p.mouse.move(...await at(7));await rest(150);assert.ok(await still()!==three,'painted without the GPU, the board is gone');
  await p.evaluate(()=>ext.restoreContext());await rest(500);same(await picture(),three,'the board comes back by itself');assert.deepEqual(errors,[]);
};
```

- [x] **Step 2: Run, expect failure**

Run: `ONLY=nowebgl nice -n 10 node view-check.mjs`, then `ONLY=lost nice -n 10 node view-check.mjs`
Expected: `nowebgl` fails with the view left at `3d`. `lost` fails with "the board comes back by itself".

- [x] **Step 3: `view3d.start()` in `src/board3d.js`**

Create only while `renderer===null`, inside `try`; on a throw set `renderer=false`; `return renderer!==false`. After creating, add `gl.addEventListener('webglcontextrestored',()=>{renderer.setClearColor(0x000000,0);request()});`. three.js restores itself first, but resets the clear color to solid black, so without the first call one frame has a black background (found while executing).

- [x] **Step 4: `showView` in `src/breach.js`**

Replace `if(three)view3d.start();` with:

```js
if(three&&!view3d.start()){for(const o of $('view').options)o.disabled=o.value!=='flat';$('view').value='flat';return say('This browser cannot draw in 3D.')}
```

- [x] **Step 5: Build and run the whole switch check**

```bash
node build.mjs src/breach.js src/breach-page.html ../../docs/explorations/forest-bloom-word-game/breach-trees.html
BASE="$TEMP/pixel-before.html" nice -n 10 node view-check.mjs   # made in Task 2 Step 3
```

Expected: 7 `OK` lines.

- [x] **Step 6: Commit**

```bash
git add view-check.mjs src/board3d.js src/breach.js ../../docs/explorations/forest-bloom-word-game/breach-trees.html
git commit -m "fix(pixel-board): stay flat without WebGL, repaint after a lost context"
```

---

### Task 4: Close

**Files:**
- Delete: `src/breach3d.js`, `docs/explorations/forest-bloom-word-game/breach-trees-3d.html`
- Modify: `src/board3d.js` (header comment), `memory/2026-12-24-forest-bloom-art-concepts-session.md`

- [x] **Step 1: Remove the spike entry and page**

```bash
rm src/breach3d.js ../../docs/explorations/forest-bloom-word-game/breach-trees-3d.html
grep -rn "breach3d\|breach-trees-3d" . ../../docs
```

Expected: the `grep` prints nothing.

- [x] **Step 2: Fix the header comment of `src/board3d.js`**

Its third line becomes `// At the first view (yaw 45, pitch 30) the land matches the flat art but for a few hundred pixels on the slab rim.`

- [x] **Step 3: Final gates on the final build**

Rebuild, then run Task 3 Step 5 and Task 2 Step 8. Expected: 7 `OK`, then 8, 11 and `Life: … OK` flat and in 3D, then 8 in `3d-sprites`. Record the counts.

- [x] **Step 4: Note the result**

Add to `memory/2026-12-24-forest-bloom-art-concepts-session.md`: the view switch, branch and commits, the gate counts, and the open question "keep 3D?".

- [x] **Step 5: Commit**

```bash
git add src/board3d.js ../../docs/explorations/forest-bloom-word-game/breach-trees.html ../../memory/2026-12-24-forest-bloom-art-concepts-session.md
git commit -m "chore(pixel-board): drop the 3D spike page, note the view switch"
```

- [x] **Step 6: Show the owner**

Open `docs/explorations/forest-bloom-word-game/breach-trees.html` and send one screenshot in Flat and one in 3D.
