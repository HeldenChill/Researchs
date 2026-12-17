import { mountScene } from './player';
import season from './scenes/season';
import kill from './scenes/kill';
import child from './scenes/child';
import boardBreed from './scenes/board';
import * as words from './scenes/words';
import { renderVocab } from './vocab-page';

const SCENES: Record<string, any> = { season, kill, child, board: boardBreed };
for (const [k, v] of Object.entries(words)) SCENES['word-' + k] = v;
renderVocab();
document.querySelectorAll<HTMLElement>('figure.mc[data-scene]').forEach((f) => mountScene(f, SCENES[f.dataset.scene!], 'scene-' + f.dataset.scene));
