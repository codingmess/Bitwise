// Features that only make sense on the student's own machine: Logisim, textbooks, Decoder, Drive links.
import {createReadStream} from 'node:fs';
import {stat,readdir} from 'node:fs/promises';
import {resolve,basename} from 'node:path';
import {findLogisim,openInLogisim} from './logisim.js';
import {readLocalConfig,writeLocalConfig} from './config.js';
import {search,books} from './kb.js';
import {askModel,providers,freeModel,modelFor} from './decoder.js';
import {fetchDrive} from './drive.js';

const fail=(status,message)=>{throw Object.assign(Error(message),{status});};
// Only this computer's own BITWISE page may call these routes (blocks DNS rebinding and other sites).
export function isTrusted(req,port){
  const hosts=['127.0.0.1:'+port,'localhost:'+port];
  if(!hosts.includes(req.headers.host))return false;
  if(req.method!=='GET'&&req.method!=='HEAD')return req.headers.origin==='http://'+req.headers.host;
  return true;
}
async function bookFile(id){
  let names;
  try{names=await readdir(resolve('books'));}catch{return null;}
  const pattern={givone:/givone|digital.*(principle|design)/i,hamacher:/hamacher|computer.?organi/i}[id];
  const name=pattern&&names.find(n=>/\.pdf$/i.test(n)&&pattern.test(n));
  return name?resolve('books',name):null;
}
export async function sendBook(req,res,pathname){
  const id=/^\/books\/(givone|hamacher)\.pdf$/.exec(pathname)?.[1];
  const file=id&&await bookFile(id);
  if(!file){res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});return res.end('Put the textbook PDFs in the project/books folder to open pages from them.');}
  const {size}=await stat(file);
  let start=0,end=size-1,status=200;
  const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range||'');
  if(m&&(m[1]||m[2])){
    start=m[1]?Number(m[1]):Math.max(0,size-Number(m[2]));
    end=m[1]&&m[2]?Math.min(size-1,Number(m[2])):size-1;
    if(start>end||start>=size){res.writeHead(416,{'Content-Range':'bytes */'+size});return res.end();}
    status=206;res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size);
  }
  res.writeHead(status,{'Content-Type':'application/pdf','Accept-Ranges':'bytes','Content-Length':end-start+1});
  if(req.method==='HEAD')return res.end();
  createReadStream(file,{start,end}).pipe(res);
}
async function readBody(req){
  if(req.headers['content-type']?.split(';')[0]!=='application/json')fail(415,'JSON required.');
  let data='',size=0;
  for await(const chunk of req){size+=chunk.length;if(size>131072)fail(413,'Request too large.');data+=chunk;}
  try{return JSON.parse(data)||{};}catch{fail(400,'Invalid JSON.');}
}
// Older builds stored a single apiKey; keep a Gemini key working.
const aiConfig=()=>{
  const c=readLocalConfig(),keys={...(c.keys||{})};
  if(c.apiKey&&c.provider==='gemini'&&!keys.gemini)keys.gemini=c.apiKey;
  for(const id of Object.keys(providers)){
    const key=process.env[id.toUpperCase()+'_API_KEY'];
    if(!keys[id] && key)keys[id]=key;
  }
  const selected=c.provider??process.env.AI_PROVIDER;
  return {...c,provider:Object.hasOwn(providers,selected)?selected:'off',keys,models:c.models||{}};
};
const publicConfig=()=>{
  const c=aiConfig();
  const list=Object.fromEntries(Object.entries(providers).map(([id,p])=>[id,{label:p.label,models:p.models,model:modelFor(c,id),hasKey:!!c.keys[id]}]));
  return {logisimPath:c.logisimPath||'',provider:c.provider,providers:list};
};
export async function handleLocal(req,res,url){
  const route=req.method+' '+url.pathname.slice('/api/local/'.length);
  const send=data=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(data));};
  if(route==='GET logisim'){const {java,...info}=await findLogisim();return send(info);}
  if(route==='POST logisim/open')return send(await openInLogisim(await readBody(req)));
  if(route==='GET config')return send(publicConfig());
  if(route==='POST config'){
    const b=await readBody(req),changes={};
    if('logisimPath' in b){
      const p=String(b.logisimPath).trim().replace(/^"|"$/g,'');
      if(p&&!(/logisim/i.test(basename(p.replace(/\\/g,'/')))&&/\.(exe|jar|app)$/i.test(p)))fail(400,'Choose the Logisim program itself: a file with “logisim” in its name ending in .exe, .jar or .app.');
      if(p&&!await stat(p).catch(()=>null))fail(400,'No file exists at that location.');
      changes.logisimPath=p;
    }
    if('provider' in b){
      if(b.provider!=='off'&&!Object.hasOwn(providers,b.provider))fail(400,'Unknown provider.');
      const c=readLocalConfig(),keys={...(c.keys||{})},models={...c.models},id=b.provider;
      if(c.provider==='gemini' && c.apiKey && !keys.gemini)keys.gemini=c.apiKey;
      if(id!=='off'){
        const model=String(b.model||'').trim();
        if(model&&!freeModel(id,model))fail(400,'BITWISE only uses free models. Pick one from the list'+(id==='openrouter'?', or an id ending in :free.':'.'));
        if(model)models[id]=model;
        if(b.apiKey)keys[id]=String(b.apiKey).trim().slice(0,300);
        if(b.forgetKey)delete keys[id];
      }
      Object.assign(changes,{provider:id,keys,models,apiKey:'',model:''});
    }
    writeLocalConfig(changes);return send(publicConfig());
  }
  if(route==='GET books')return send(await Promise.all(books().map(async b=>({...b,available:!!await bookFile(b.id)}))));
  if(route==='GET search')return send({passages:search(String(url.searchParams.get('q')||'').slice(0,300),6)});
  if(route==='POST ask'){
    const b=await readBody(req);
    const question=String(b.question||'').trim().slice(0,1500);
    if(!question)fail(400,'Ask a question first.');
    const passages=search(String(b.topic||question).slice(0,600),4);
    const config=aiConfig();
    if(config.provider==='off'||!Object.keys(config.keys).length)return send({passages,answer:null});
    try{return send({passages,...await askModel(config,question,b,passages)});}
    catch(e){return send({passages,answer:null,error:e.message});}
  }
  if(route==='POST drive')return send(await fetchDrive(String((await readBody(req)).url||'')));
  fail(404,'Unknown endpoint.');
}
