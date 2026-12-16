// Bundles the scenes and page script, then inlines them into one self-contained HTML file.
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
const out = process.argv[2] ?? '../../docs/explorations/combolands-logical-space/Combolands-Pass3-Primitives-Explainer.html';
const r = await build({ entryPoints: ['src/main.ts'], bundle: true, minify: true, format: 'iife', write: false,
  jsx: 'automatic', jsxImportSource: '@motion-canvas/2d/lib', target: 'es2020', loader: { '.json': 'json' },
  tsconfig: 'tsconfig.json', logLevel: 'warning' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const page = readFileSync('page.html', 'utf8').replace('/*__BUNDLE__*/', () => js);
writeFileSync(out, page);
console.log('wrote', out, Math.round(page.length / 1024), 'KB');
