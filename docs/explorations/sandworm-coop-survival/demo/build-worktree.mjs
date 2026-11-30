// Usage: node build-worktree.mjs [path-to-node_modules]
import {readFileSync, writeFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const modules = resolve(process.argv[2] ?? 'D:/Projects/MotionCanvas/my-animation/node_modules');
const {build} = await import(pathToFileURL(join(modules, 'esbuild/lib/main.js')).href);
const {outputFiles} = await build({
  stdin: {
    contents: "import {startWorkTree} from './worktree'; startWorkTree();",
    resolveDir: join(here, 'src'),
  },
  bundle: true,
  format: 'iife',
  write: false,
});
const css = readFileSync(join(here, 'src/page.css'), 'utf8');
const worktreeCss = readFileSync(join(here, 'src/worktree.css'), 'utf8');
const tree = readFileSync(join(here, 'src/worktree.html'), 'utf8').trimEnd();
const script = outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const out = join(here, '..', 'sandworm-worktree.html');

writeFileSync(out, `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Cây công việc Sandworm</title>
<style>${css}
${worktreeCss}
</style>
</head>
<body>
<main>
${tree}
</main>
<script>${script}</script>
</body>
</html>
`);
console.log(`built ${out}`);
