// Forest_Bloom explainer palette. Verb colours are the same as the Combolands explainer: a verb keeps its colour across both pages.
export const C = {
  paper: '#E9EDE5', panel: '#F6F8F3', ink: '#1E2A23', muted: '#56625A', line: '#C9D1C6',
  ground: '#D3DBC6', soil: '#8B6A45',
};
export const TAG: Record<string, string> = {
  broadleaf: '#4F7F33', conifer: '#2C5A4E', flowering: '#B8507F', deadwood: '#7D6A55', blight: '#6A4A78',
};
export const VERB: Record<string, string> = { add: '#C25E0A', change: '#B23A48', boost: '#2A63C9', modify: '#B0307E', activate: '#9A7400' };
export const FONT = {
  display: 'Bricolage Grotesque, Segoe UI, sans-serif',
  body: 'Atkinson Hyperlegible, Segoe UI, sans-serif',
  mono: 'JetBrains Mono, Consolas, monospace',
};
// Each preset: the tag colour of its first tag and a short label for the board.
export const TREE: Record<string, { tag: string; short: string }> = {
  Oak: { tag: 'broadleaf', short: 'Oak' }, Birch: { tag: 'broadleaf', short: 'Birch' }, Aspen: { tag: 'broadleaf', short: 'Aspen' },
  Linden: { tag: 'flowering', short: 'Linden' }, Rowan: { tag: 'flowering', short: 'Rowan' }, Willow: { tag: 'broadleaf', short: 'Willow' },
  Fig: { tag: 'broadleaf', short: 'Fig' }, Hazel: { tag: 'broadleaf', short: 'Hazel' }, Yew: { tag: 'conifer', short: 'Yew' }, Alder: { tag: 'broadleaf', short: 'Alder' },
};
// Rule-part colours, as in the Combolands explainer: when = violet, where/which = teal.
export const PART = { when: '#6C4BB5', select: '#157A6E', limit: '#5D6156' };
