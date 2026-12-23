// assets/<name>.bin.gz files are embedded as base64 into ASSETS[name]
import fs from 'fs';import path from 'path';
export function embedAssets(root){const d=path.join(root,'assets');if(!fs.existsSync(d))return'';return fs.readdirSync(d).filter(f=>f.endsWith('.bin.gz')).map(f=>`ASSETS[${JSON.stringify(f.replace('.bin.gz',''))}]=${JSON.stringify(fs.readFileSync(path.join(d,f)).toString('base64'))};`).join('\n')}
