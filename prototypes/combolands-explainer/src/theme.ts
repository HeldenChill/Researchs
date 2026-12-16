// One colour per kind of word, the same in the page CSS and every canvas.
export const C = {
  paper: '#E9EEEA',
  panel: '#F6F8F6',
  ink: '#18303A',
  muted: '#5B6F78',
  line: '#C3CFCA',
  when: '#6C4BB5',
  select: '#157A6E',
  do: '#C0365A',
  limit: '#5B6770',
  thing: '#7A5C3A',
  ground: '#B5CC93',
  sand: '#E8D7A2',
  ocean: '#86B6D0',
  shore: '#A9CDDD',
  score: '#18303A',
};

export const FONT = {
  display: 'Bricolage Grotesque, Segoe UI, sans-serif',
  body: 'Atkinson Hyperlegible, Segoe UI, sans-serif',
  mono: 'JetBrains Mono, Consolas, monospace',
};

export const GUILD: Record<string, string> = {
  Industrial: '#7A6F66', Neutral: '#9AA5A0', Arcane: '#6C4BB5', Rogues: '#4A4A58',
  Agricultural: '#6E9A3A', Maritime: '#2F7FA8', Civic: '#B0803A', Commercial: '#C9A227',
  Martial: '#A23B3B', Frontier: '#5E7D4E', Created: '#B5B9A8', Council: '#2E5E8E', Modifier: '#C0365A',
};

export const KIND_COLOUR: Record<string, string> = {
  word: C.ink, when: C.when, reach: C.select, filter: C.select, terrain: C.thing,
  parameter: C.limit, rowKey: C.limit, ruleKey: C.limit,
};

// Each Do word has its own colour: deep for fills behind white text, glow for outlines on the board.
export const VERB: Record<string, string> = { add: '#C25E0A', change: '#B23A48', boost: '#2A63C9', modify: '#B0307E', activate: '#9A7400' };
export const VERB_GLOW: Record<string, string> = { add: '#FF9A3C', change: '#FF6B7A', boost: '#5AA2FF', modify: '#FF5FC8', activate: '#FFD23F' };
// Colour of the first Do word named in a chip text (e.g. 'change: create Lumber', 'then modify own targets').
export function verbOf(text: string): string {
  const m = text.match(/\b(add|boost|change|activate|modify)\b/);
  return m ? VERB[m[1]] : C.do;
}
