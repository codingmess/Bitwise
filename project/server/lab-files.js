import {readFile} from 'node:fs/promises';
import {extname,resolve,sep} from 'node:path';

const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.jar':'application/java-archive','.json':'application/json','.wasm':'application/wasm','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.txt':'text/plain','.zip':'application/zip'};
export async function labFile(pathname,root=resolve('dist/lab/logisim')){
 const prefix='/lab/logisim/';
 const local=pathname.startsWith(prefix)?pathname.slice(prefix.length)||'index.html':pathname.slice(1);
 const pieces=decodeURIComponent(local).split('/');
 if(pieces.some(p=>!p||p.startsWith('.')||/[\\:\x00]/.test(p)))return null;
 const file=resolve(root,...pieces);
 if(!file.startsWith(root+sep))return null;
 try{return {bytes:await readFile(file),type:types[extname(file)]||'application/octet-stream'};}
 catch(error){if(['ENOENT','ENOTDIR','EISDIR'].includes(error.code))return null;throw error;}
}
