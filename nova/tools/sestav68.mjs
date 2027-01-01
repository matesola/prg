// Sestaví balík epochy Květen 1968: public/nova/r68.js. Volá se z `npm run nova` hned po dnešním balíku.
// three.js se do něj nepřibaluje (importy 'three' míří na tri.cjs, který ho bere z dnešní stránky).
import {build} from 'esbuild'
import {fileURLToPath} from 'node:url'
const tri=fileURLToPath(new URL('../src/ruzyne1968/tri.cjs',import.meta.url))
const r=await build({entryPoints:[fileURLToPath(new URL('../src/ruzyne1968/epocha.js',import.meta.url))],bundle:true,minify:true,format:'esm',target:'es2022',outfile:fileURLToPath(new URL('../../public/nova/r68.js',import.meta.url)),metafile:true,
 plugins:[{name:'three-z-dneska',setup(b){b.onResolve({filter:/^three$/},()=>({path:tri}))}}]})
// pojistka: epocha nesmí přibalit nic z dnešních modulů se stavem
const cizi=Object.keys(r.metafile.inputs).filter(f=>f.startsWith('nova/src/')&&!f.startsWith('nova/src/ruzyne1968/'))
if(cizi.length){console.error('r68.js přibalil dnešní moduly:',cizi.join(', '));process.exit(1)}
