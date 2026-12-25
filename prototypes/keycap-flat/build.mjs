// Bundles src/main.js with three.js and inlines it into src/page.html -> one offline HTML file.
import {build} from '../forestbloom-explainer/node_modules/esbuild/lib/main.js';
import {readFileSync,writeFileSync} from 'node:fs';
// node build.mjs [entry] [page] [out]
const [entry='src/main.js',page='src/page.html',out='../../docs/explorations/forest-bloom-word-game/keyboard-3d-styles.html']=process.argv.slice(2);
const r=await build({entryPoints:[entry],bundle:true,minify:true,format:'iife',write:false,target:'es2020',
 nodePaths:['../sandworm-driver-demo/node_modules','../forestbloom-explainer/node_modules']});
const js=r.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
writeFileSync(out,readFileSync(page,'utf8').replace('/*WINDOW*/',()=>readFileSync('src/window.css','utf8')).replace('/*CARDS*/',()=>readFileSync('src/cards.css','utf8')).replace('<!--APP-->',()=>'<script>'+js+'</script>'));
console.log('wrote',out,Math.round(js.length/1024)+' KB js');
