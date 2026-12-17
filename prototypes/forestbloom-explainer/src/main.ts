import { Mounted, mountScene } from './player';
import season from './scenes/season';
import sentence from './scenes/sentence';
import kill from './scenes/kill';
import child from './scenes/child';
import boardBreed from './scenes/board';
import * as modes from './scenes/modes';
import * as words from './scenes/words';
import { renderVocab } from './vocab-page';

const SCENES: Record<string, any> = { season, sentence, kill, child, board: boardBreed };
for (const [k, v] of Object.entries(words)) SCENES['word-' + k] = v;
renderVocab();
document.querySelectorAll<HTMLElement>('figure.mc[data-scene]').forEach((f) => mountScene(f, SCENES[f.dataset.scene!], 'scene-' + f.dataset.scene));

// Breeding modes: one host, tabs swap the scene and the text beside it.
const host = document.querySelector<HTMLElement>('#mode-host')!;
const tabs = document.querySelectorAll<HTMLButtonElement>('#mode-tabs button');
let current: Mounted | null = null;
const pick = (k: string) => {
  current?.destroy();
  current = mountScene(host, (modes as any)[k], 'mode-' + k);
  tabs.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.key === k)));
  document.querySelectorAll<HTMLElement>('[data-mode-text]').forEach((p) => (p.hidden = p.dataset.modeText !== k));
};
tabs.forEach((b) => b.addEventListener('click', () => pick(b.dataset.key!)));
pick('hand');
