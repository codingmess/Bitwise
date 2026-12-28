// Finds the Logisim installed on this computer and opens it. Local preview server only.
import {execFile,spawn} from 'node:child_process';
import {readdir,stat} from 'node:fs/promises';
import {homedir} from 'node:os';
import {join,resolve,basename} from 'node:path';
import {promisify} from 'node:util';
import {readLocalConfig} from './config.js';
const run=promisify(execFile);
const isLogisim=name=>/logisim/i.test(name)&&/\.(exe|jar|app)$/i.test(name)&&!/unins|setup|install/i.test(name);
const exists=async p=>{try{await stat(p);return true;}catch{return false;}};

async function scan(dir,depth,found){
  let entries;
  try{entries=await readdir(dir,{withFileTypes:true});}catch{return;}
  for(const e of entries){
    const path=join(dir,e.name);
    if(isLogisim(e.name)&&(e.isFile()||e.name.endsWith('.app')))found.push(path);
    else if(depth>0&&e.isDirectory()&&(depth>1||/logisim/i.test(e.name)||/^(app|bin)$/i.test(e.name)))await scan(path,depth-1,found);
  }
}
async function javaCommand(){
  for(const cmd of process.platform==='win32'?['javaw','java']:['java']){
    try{await run(cmd,['-version'],{timeout:8000});return cmd;}catch{}
  }
  return null;
}
export async function findLogisim(){
  const custom=readLocalConfig().logisimPath||process.env.LOGISIM_PATH;
  const found=[];
  if(custom&&isLogisim(basename(custom))&&await exists(custom))found.push(custom);
  if(!found.length){
    const home=homedir();
    const folders=process.platform==='win32'
      ?[process.env.ProgramFiles,process.env['ProgramFiles(x86)'],process.env.LOCALAPPDATA&&join(process.env.LOCALAPPDATA,'Programs'),process.env.LOCALAPPDATA]
      :process.platform==='darwin'?['/Applications',join(home,'Applications')]:['/opt','/usr/share','/usr/local/bin'];
    for(const f of folders.filter(Boolean))await scan(f,2,found);
    for(const f of ['Desktop','Downloads','Documents',join('OneDrive','Desktop'),join('OneDrive','Documents')])await scan(join(home,f),1,found);
    // An installed program beats a loose jar in Downloads.
    found.sort((a,b)=>Number(a.toLowerCase().endsWith('.jar'))-Number(b.toLowerCase().endsWith('.jar')));
  }
  let target=found[0],bundled=false;
  if(!target){
    const jar=resolve('public/lab/logisim/logisim.jar');
    if(await exists(jar)){target=jar;bundled=true;}
  }
  if(!target)return {found:false,message:'Logisim was not found. Set its location in Settings.'};
  const jar=target.toLowerCase().endsWith('.jar');
  const java=jar?await javaCommand():null;
  if(jar&&!java)return {found:false,path:target,message:'Found a Logisim .jar, but Java is not installed. Install Java (adoptium.net) or set your Logisim .exe in Settings.'};
  return {found:true,path:target,bundled,java,label:bundled?'the classic Logisim included with this project (runs with your Java)':target};
}

const quote=s=>'"'+String(s).replace(/"/g,'')+'"';
export async function openInLogisim({circuit,mode='split',side='right',share=50}){
  const info=await findLogisim();
  if(!info.found)throw Object.assign(Error(info.message),{status:404});
  let file='';
  if(circuit){
    if(!/^[a-z0-9-]{1,40}$/.test(circuit))throw Object.assign(Error('Unknown circuit.'),{status:400});
    const evolution=/evolution/i.test(info.path);
    const source=resolve('public/circuits',evolution ? '.' : 'classic',circuit+'.circ');
    if(!await exists(source))throw Object.assign(Error('Unknown circuit.'),{status:404});
    // Work on a copy so saving in Logisim never overwrites the starter.
    const {mkdir,copyFile}=await import('node:fs/promises');
    const dir=join(homedir(),'BITWISE circuits');
    await mkdir(dir,{recursive:true});
    const blank=circuit.endsWith('-blank');
    const name=blank ? circuit+'-'+Date.now() : circuit.endsWith('-solved') ? circuit : circuit+'-pins-v2';
    const base=evolution ? (blank||circuit.endsWith('-solved') ? name : circuit+'-pins')+'-evo5' : name;
    file=join(dir,base+'.circ');
    try { await copyFile(source,file,1); } // COPYFILE_EXCL preserves saved work
    catch(error){ if(error.code!=='EEXIST'||blank)throw error; }
  }
  mode=mode==='window'?'window':'split';
  side=side==='left'?'left':'right';
  share=Math.min(70,Math.max(30,Math.round(Number(share))||50));
  const jar=info.path.toLowerCase().endsWith('.jar');
  const exe=jar?info.java:info.path;
  const args=[...(jar?['-jar',info.path]:[]),...(file?[file]:[])];
  const saved=file?' Opened '+basename(file)+' in your BITWISE circuits folder.':'';
  if(process.platform==='win32'){
    const {stdout}=await run('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File',resolve('server/open-logisim.ps1'),
      '-Exe',exe,...(args.length?['-Arguments',args.map(quote).join(' ')]:[]),'-Mode',mode,'-Side',side,'-Share',String(share)],{timeout:45000,windowsHide:true});
    const result=stdout.trim().split(/\r?\n/).pop();
    if(result==='split')return {message:'Split screen ready: Logisim is on the '+side+'.'+saved};
    if(result==='nowindow')return {warning:true,message:'Logisim was started but its window was not detected. Snap it with Windows key + '+(side==='left'?'Left':'Right')+' arrow.'+saved};
    return {message:'Logisim is opening.'+saved};
  }
  const mac=process.platform==='darwin'&&info.path.endsWith('.app');
  const child=spawn(mac?'open':exe,mac?['-a',info.path,...(file?[file]:[])]:args,{detached:true,stdio:'ignore'});
  await new Promise((ok,bad)=>{child.once('spawn',ok);child.once('error',bad);});
  child.unref();
  return {warning:mode==='split',message:'Logisim is opening.'+(mode==='split'?' Automatic split screen works on Windows; here, place the two windows yourself.':'')+saved};
}
