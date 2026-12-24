// Any song, for the tools. MAP=<json from songtest or an analysis> or SONGFILE=<path> (read with ffmpeg) in the environment choose the song the film is laid over.
import fs from 'fs';import path from 'path';import vm from 'vm';import {spawnSync} from 'child_process';import {root} from './nodeenv.mjs';
export const SR=16000;
export const engine=()=>{const c={Math,Float32Array,Float64Array,Uint8Array,Uint16Array,Int16Array,Int32Array,Array};vm.createContext(c);vm.runInContext(fs.readFileSync(path.join(root,'src','19_song.js'),'utf8')+'\nthis.X={analyzeSong,makeMap,mapFns,blankSong};',c);return c.X};
export function decode(file,sr=SR){const r=spawnSync('ffmpeg',['-v','error','-i',file,'-map','0:a:0','-ac','1','-ar',String(sr),'-f','f32le','-'],{maxBuffer:2**31-1});if(r.error||!r.stdout?.length)throw new Error('ffmpeg could not read '+file+' '+(r.error||r.stderr));const b=r.stdout;return new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+(b.length&~3)))}
const plain=(k,v)=>ArrayBuffer.isView(v)?Array.from(v):v;
export const toJSON=o=>JSON.stringify(o,plain);
let done=null;
export function songMap(){if(done!==null)return done;const E=process.env;done=false;if(E.MAP){const m=JSON.parse(fs.readFileSync(E.MAP,'utf8'));done=m.kt?m:engine().makeMap(m)}else if(E.SONGFILE){const X=engine();done=X.makeMap(X.analyzeSong(decode(E.SONGFILE),SR))}return done}
// a line of page script that puts the chosen song under the film, or nothing
export const mapScript=()=>{const m=songMap();return m?`setSong(${toJSON(m)});`:''};
export const mapEnd=()=>songMap()?songMap().END:246;
