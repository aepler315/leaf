// Builds the one-file film.  node tools/build.mjs  -> Leaf_2.html
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';import {lintGLSL} from './lint.mjs';import {embedAssets} from './assets.mjs';
export const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export function build(){const S=f=>fs.readFileSync(path.join(root,'src',f),'utf8'),files=fs.readdirSync(path.join(root,'src')).filter(f=>/^\d+_.*\.js$/.test(f)).sort();
 const parts=files.map(f=>{const s=S(f),bad=lintGLSL(f,s);if(bad.length)throw new Error('Integer literals in float constructors:\n'+bad.join('\n'));return s});
 parts.splice(parts.length-1,0,embedAssets(root));const out=S('shell.html').replace('/*SOURCE*/',()=>parts.join('\n'));
 if(/https?:\/\//.test(out.replace(/http:\/\/www\.w3\.org\S*/g,'')))throw new Error('The build refers to something outside itself');
 const f=path.join(root,'Leaf_2.html');fs.writeFileSync(f,out);return{file:f,bytes:out.length}}
if(process.argv[1]&&path.resolve(process.argv[1])==fileURLToPath(import.meta.url)){const r=build();console.log(r.file,(r.bytes/1e6).toFixed(2)+' MB')}
