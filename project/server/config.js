// Settings that must stay on the server: the Logisim path and optional AI key.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
const file=()=>resolve('data/local-config.json');
export function readLocalConfig(){try{return JSON.parse(readFileSync(file(),'utf8'));}catch{return {};}}
export function writeLocalConfig(changes){
  const next={...readLocalConfig(),...changes};
  mkdirSync(resolve('data'),{recursive:true});
  writeFileSync(file(),JSON.stringify(next,null,2),{mode:0o600});
  return next;
}
