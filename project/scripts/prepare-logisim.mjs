import {execFileSync} from 'node:child_process';
import {readFile,writeFile,mkdtemp,mkdir,cp,rename,rm,readdir,stat} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';

const repository='https://github.com/De-Rossi-Consulting/logisim.app.git';
const run=(command,args,cwd)=>execFileSync(command,args,{cwd,stdio:'inherit'});
const lock=resolve('logisim-revision.txt');
let revision;
try { revision=(await readFile(lock,'utf8')).trim(); }
catch(error){
 if(error.code!=='ENOENT')throw error;
 revision=execFileSync('git',['ls-remote',repository,'refs/heads/main'],{encoding:'utf8'}).split(/\s+/)[0];
 if(!/^[0-9a-f]{40}$/.test(revision))throw Error('Unable to resolve Logisim revision.');
 await writeFile(lock,revision+'\n',{flag:'wx'});
}
if(!/^[0-9a-f]{40}$/.test(revision))throw Error('Invalid Logisim revision.');
const dest=resolve('public/lab/logisim');
try {if((await readFile(join(dest,'revision.txt'),'utf8')).trim()===revision && (await stat(join(dest,'index.html'))).isFile())process.exit(0);}
catch(error){if(error.code!=='ENOENT')throw error;}
const temp=await mkdtemp(join(tmpdir(),'bitwise-logisim-'));
const parent=resolve('public/lab');
await mkdir(parent,{recursive:true});
const stage=await mkdtemp(join(parent,'.staging-'));
try{
 run('git',['init','--quiet'],temp);
 run('git',['fetch','--depth=1',repository,revision],temp);
 run('git',['checkout','--detach','FETCH_HEAD'],temp);
 const npm=process.env.npm_execpath;
 if(!npm)throw Error('Run npm run lab:prepare to build Logisim.');
 run(process.execPath,[npm,'ci'],temp);
 run(process.execPath,[npm,'run','build','--','--base=/lab/logisim/'],temp);
 const output=join(temp,'dist');
 if(!(await readdir(output)).some(n=>n.endsWith('.jar')))throw Error('Logisim JAR missing from upstream build.');
 await cp(output,stage,{recursive:true});
 await cp(join(temp,'LICENSE'),join(stage,'LICENSE'));
 run('git',['archive','--format=zip','--output',join(stage,'upstream-source.zip'),'HEAD'],temp);
 const index=join(stage,'index.html');
 let html=await readFile(index,'utf8');
 html=html.replace('</body>','<footer style="font:12px sans-serif">Built with CheerpJ · <a href="./upstream-source.zip">Logisim source</a></footer></body>');
 await writeFile(index,html);
 await writeFile(join(stage,'revision.txt'),revision+'\n');
 try{await rename(dest,join(parent,'.previous'));}catch(e){if(e.code!=='ENOENT')throw e;}
 try{await rename(stage,dest);}catch(e){await rename(join(parent,'.previous'),dest).catch(()=>{});throw e;}
 await rm(join(parent,'.previous'),{recursive:true,force:true});
}finally{
 await rm(temp,{recursive:true,force:true});
 await rm(stage,{recursive:true,force:true});
}
