// Runs the pure-JS half of the sources in node (no GPU): numbers, the places, the path.
import fs from 'fs';import path from 'path';import vm from 'vm';import zlib from 'zlib';import {fileURLToPath} from 'url';
export const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
// the source files numbered below `to`
export const files=(to='45')=>fs.readdirSync(path.join(root,'src')).filter(f=>/^\d+_.*\.js$/.test(f)&&f<to).sort();
export function load(files,expose){
 const stubGL=new Proxy({},{get:(t,k)=>k in t?t[k]:(typeof k=='string'&&k==k.toUpperCase()?1:()=>({}))});
 const src=files.map(f=>fs.readFileSync(path.join(root,'src',f),'utf8')).join('\n');
 const ctx={console,Math,Float32Array,Float64Array,Uint8Array,Uint16Array,Uint32Array,Int16Array,Int8Array,DataView,Object,Promise,Array,performance,__gl:stubGL,__assets:Object.fromEntries(fs.readdirSync(path.join(root,'assets')).filter(f=>f.endsWith('.gz')).map(f=>{const b=zlib.gunzipSync(fs.readFileSync(path.join(root,'assets',f)));return[f.replace('.bin.gz',''),b.buffer.slice(b.byteOffset,b.byteOffset+b.length)]}))};
 vm.createContext(ctx);vm.runInContext(src+`\ngl=__gl;Object.assign(ASSET,__assets);\nthis.X={${expose}};`,ctx);return ctx.X}
