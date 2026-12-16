import { Mounted, mountScene } from './player';
import verbs from './scenes/verbs';
import grammar from './scenes/grammar';
import growth from './scenes/growth';
import * as doWords from './scenes/doWords';
import { objectScene } from './scenes/object';
import { SHOWCASE } from './objects';
import data from './data.json';
import { GUILD } from './theme';

const SCENES: Record<string, any> = { verbs, grammar, growth };
const $ = <T extends HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T;
const el = (tag: string, cls = '', text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

// A tab group swaps which scene plays inside one host.
function tabbed(host: HTMLElement, tabs: HTMLElement, keys: string[], make: (k: string) => any, onPick?: (k: string) => void) {
  let current: Mounted | null = null;
  const pick = (k: string, play: boolean) => {
    current?.destroy();
    current = mountScene(host, make(k), 'scene-' + k, play);
    tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.key === k)));
    onPick?.(k);
  };
  tabs.querySelectorAll<HTMLButtonElement>('button').forEach((b) => b.addEventListener('click', () => pick(b.dataset.key!, true)));
  pick(keys[0], true);
}

function objectPanel() {
  const tabs = $('#object-tabs');
  SHOWCASE.forEach((s) => {
    const b = el('button', '', s.name);
    b.type = 'button'; b.dataset.key = s.key; b.setAttribute('role', 'tab');
    tabs.append(b);
  });
  const cache: Record<string, any> = {};
  tabbed($('#object-host'), tabs, SHOWCASE.map((s) => s.key), (k) => (cache[k] ??= objectScene(SHOWCASE.find((s) => s.key === k)!)), (k) => {
    const s = SHOWCASE.find((x) => x.key === k)!;
    $('#object-teaches').textContent = s.teaches;
    $('#object-source').textContent = s.source;
    $('#object-code').textContent = s.code;
  });
}

function registry() {
  const body = $('#reg-body');
  const filter = $<HTMLSelectElement>('#reg-filter');
  const reg = data.registry as { word: string; kind: string; forcedBy: string; approval: string; sample: string | null }[];
  const render = () => {
    const v = filter.value;
    body.replaceChildren(...reg.filter((r) => v === 'all' || r.approval === v || (v === 'new' && r.approval !== 'CL-5')).map((r) => {
      const tr = el('tr');
      const w = el('td'); w.append(el('code', 'k-' + r.kind + (r.kind === 'word' ? ' v-' + r.word : ''), r.word));
      tr.append(w, el('td', '', r.kind), el('td', '', r.forcedBy), el('td', '', r.approval));
      return tr;
    }));
    $('#reg-count').textContent = `${body.children.length} of ${reg.length}`;
  };
  filter.addEventListener('change', render);
  render();
}

function coverage() {
  const grid = $('#cover-grid');
  const out = $('#cover-detail');
  const items = data.items as { name: string; group: string; do: string[]; note: string; custom: boolean }[];
  const groups = [...new Set(items.map((i) => i.group))];
  for (const g of groups) {
    const row = el('div', 'cover-row');
    const lab = el('span', 'cover-label', g);
    const cells = el('div', 'cover-cells');
    items.filter((i) => i.group === g).forEach((it) => {
      const b = el('button', it.custom ? 'cell custom' : 'cell') as HTMLButtonElement;
      b.type = 'button';
      b.style.setProperty('--g', GUILD[g] ?? '#999');
      b.setAttribute('aria-label', `${it.name}${it.custom ? ', not covered' : ''}`);
      b.addEventListener('click', () => {
        grid.querySelectorAll('.cell[aria-pressed="true"]').forEach((c) => c.setAttribute('aria-pressed', 'false'));
        b.setAttribute('aria-pressed', 'true');
        out.replaceChildren(el('h3', '', it.name), el('p', 'muted', `${g}. ${it.custom ? 'Not covered: runs a custom handler.' : it.do.length ? 'Do words: ' + it.do.join(', ') : 'No Do word: it is data other rules read.'}`), el('p', '', it.note));
      });
      cells.append(b);
    });
    row.append(lab, cells);
    grid.append(row);
  }
  (grid.querySelector('.cell') as HTMLButtonElement)?.click();
}

async function start() {
  await document.fonts.ready;
  document.querySelectorAll<HTMLElement>('[data-scene]').forEach((host) => {
    const s = SCENES[host.dataset.scene!];
    if (s) mountScene(host, s, host.dataset.scene!);
  });
  const doCache: Record<string, any> = doWords as any;
  tabbed($('#do-host'), $('#do-tabs'), ['add', 'boost', 'change', 'activate', 'modify'], (k) => doCache[k]);
  objectPanel();
  registry();
  coverage();
}
start();
