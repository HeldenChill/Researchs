// Bundles the scenes and page script, then inlines them into one self-contained HTML file.
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
// node build.mjs [out] [entry] [page]   Combo lab: npm run lab
const out = process.argv[2] ?? '../../docs/explorations/forest-bloom-word-game/ForestBloom-Word-Game-Explainer.html';
const r = await build({ entryPoints: [process.argv[3] ?? 'src/main.ts'], bundle: true, minify: true, format: 'iife', write: false,
  jsx: 'automatic', jsxImportSource: '@motion-canvas/2d/lib', target: 'es2020', loader: { '.json': 'json' },
  tsconfig: 'tsconfig.json', logLevel: 'warning' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const page = readFileSync(process.argv[4] ?? 'page.html', 'utf8').replace('/*__BUNDLE__*/', () => js);
writeFileSync(out, page);
console.log('wrote', out, Math.round(page.length / 1024), 'KB');
