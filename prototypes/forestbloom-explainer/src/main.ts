import { mountScene } from './player';
import hero from './scenes/hero';
import kill from './scenes/kill';
import child from './scenes/child';
import boardBreed from './scenes/board';
import * as words from './scenes/words';
import { renderVocab } from './vocab-page';
import { renderResearch } from './research';

const SCENES: Record<string, any> = { hero, kill, child, board: boardBreed };
for (const [k, v] of Object.entries(words)) SCENES['word-' + k] = v;
renderVocab();
renderResearch();
document.querySelectorAll<HTMLElement>('figure.mc[data-scene]').forEach((f) => mountScene(f, SCENES[f.dataset.scene!], 'scene-' + f.dataset.scene));
