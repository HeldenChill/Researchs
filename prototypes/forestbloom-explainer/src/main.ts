import { mountScene } from './player';
import hero from './scenes/hero';
import kill from './scenes/kill';
import child from './scenes/child';
import boardBreed from './scenes/board';
import * as words from './scenes/words';
import resAnswer from './scenes/res-answer';
import resChain from './scenes/res-chain';
import resMap from './scenes/res-map';
import resEvents from './scenes/res-events';
import { renderVocab } from './vocab-page';
import { renderResearch } from './research';

const SCENES: Record<string, any> = { hero, kill, child, board: boardBreed, 'res-answer': resAnswer, 'res-chain': resChain, 'res-map': resMap, 'res-events': resEvents };
for (const [k, v] of Object.entries(words)) SCENES['word-' + k] = v;
renderVocab();
renderResearch();
document.querySelectorAll<HTMLElement>('figure.mc[data-scene]').forEach((f) => mountScene(f, SCENES[f.dataset.scene!], 'scene-' + f.dataset.scene));
