// Forest_Bloom explainer palette. Verb colours are the same as the Combolands explainer: a verb keeps its colour across both pages.
// @ts-ignore plain JS module from the simulator
import { GROUP_PRESETS } from '../../forestbloom-sim/src/presets.js';

export const C = {
  paper: '#E9EDE5', panel: '#F6F8F3', ink: '#1E2A23', muted: '#56625A', line: '#C9D1C6',
  ground: '#D3DBC6', soil: '#8B6A45',
};
// A tree's colour is its group. Pioneer is the pixel page's silver, darker so white names read on it.
export const TAG: Record<string, string> = {
  broadleaf: '#4F7F33', conifer: '#2C5A4E', flowering: '#B8507F', pioneer: '#5C7482', deadwood: '#7D6A55', blight: '#6A4A78',
};
export const VERB: Record<string, string> = { add: '#C25E0A', change: '#B23A48', boost: '#2A63C9', modify: '#B0307E', activate: '#9A7400' };
export const FONT = {
  display: 'Bricolage Grotesque, Segoe UI, sans-serif',
  body: 'Atkinson Hyperlegible, Segoe UI, sans-serif',
  mono: 'JetBrains Mono, Consolas, monospace',
};
// Each tree of the set: its group colour and a short label for the board. Willow serves the one older-set animation.
export const short = (name: string) => (name === 'Strangler Fig' ? 'Fig' : name);
export const TREE: Record<string, { tag: string; short: string }> = Object.fromEntries([
  ...GROUP_PRESETS.map((g: any) => [short(g.name), { tag: g.tags[0], short: short(g.name) }]),
  ['Willow', { tag: 'pioneer', short: 'Willow' }],
]);
// Rule-part colours, as in the Combolands explainer: when = violet, where/which = teal.
export const PART = { when: '#6C4BB5', select: '#157A6E', limit: '#5D6156' };
