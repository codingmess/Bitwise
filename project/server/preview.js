// Dependency-free local preview uses the same SQLite service as Express.
import {labFile} from './lab-files.js';
import {handleLocal,sendBook,isTrusted} from './local.js';
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {createAPI} from './api.js';
export function sendLabFile(req,res,file){
 const size=file.bytes.length;
 res.setHeader('Content-Type',file.type);
 res.setHeader('Accept-Ranges','bytes');
 let bytes=file.bytes;
 const range=req.method==='GET' && req.headers.range;
 const match=range && /^bytes=(\d*)-(\d*)$/.exec(range);
 if(match && (match[1] || match[2])){
  const start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));
  const end=match[1] && match[2]?Math.min(size-1,Number(match[2])):size-1;
  if(start>=size || start>end){
   res.writeHead(416,{'Content-Range':'bytes */'+size,'Content-Length':0});
   return res.end();
  }
  res.statusCode=206;
  res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size);
  bytes=bytes.subarray(start,end+1);
 }
 res.setHeader('Content-Length',bytes.length);
 res.end(req.method==='HEAD'?undefined:bytes);
}

const api=createAPI();
const port=Number(process.env.PORT||4173);
export default http.createServer(async(req,res)=>{
 try{
 const url=new URL(req.url,'http://localhost');res.setHeader('Cache-Control','no-store');
 res.setHeader('X-Content-Type-Options','nosniff');
 if(!isTrusted(req,port)){res.writeHead(403,{'Content-Type':'application/json'});return res.end(JSON.stringify({error:'Open BITWISE at http://127.0.0.1:'+port+'.'}));}
 if(url.pathname==='/launch'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(await readFile(new URL('../dist/launch.html',import.meta.url)));}
 if(url.pathname.startsWith('/api/local/'))return await handleLocal(req,res,url);
 if(url.pathname.startsWith('/books/'))return await sendBook(req,res,url.pathname);
 if(url.pathname==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(await readFile(new URL('../dist/index.html',import.meta.url)));}
 if(!url.pathname.startsWith('/api/')){
  if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end();}
  if(/^\/(?:notes\/(?:unit-(?:1[ab]|2a|3[ab]|4|5[abs])|qb-[12])|papers\/papers-202[34]-2[45])\.pdf$/.test(url.pathname)){
   const bytes=await readFile(new URL('../public'+url.pathname,import.meta.url));
   return sendLabFile(req,res,{bytes,type:'application/pdf'});
  }
  const asset=/^\/(?:vendor\/pdf(?:\.worker)?\.min\.mjs|circuits\/[a-z0-9-]+\.circ)$/.exec(url.pathname);
  if(asset){
   try{return sendLabFile(req,res,{bytes:await readFile(new URL('../public'+url.pathname,import.meta.url)),type:url.pathname.endsWith('.mjs')?'text/javascript':'application/xml'});}
   catch{res.writeHead(404);return res.end('Not found.');}
  }
  const file=await labFile(url.pathname);
  if(!file){res.writeHead(404);return res.end('Lab asset unavailable. Run npm run lab:prepare, then node preview.mjs.');}
  return sendLabFile(req,res,file);
 }
 res.setHeader('Content-Type','application/json');
 let body={};if(req.method==='POST'){if(req.headers['content-type']?.split(';')[0]!=='application/json')throw Object.assign(Error('JSON required.'),{status:415});let data='',size=0;for await(const chunk of req){size+=chunk.length;if(size>32768)throw Object.assign(Error('Request too large.'),{status:413});data+=chunk;}try{body=JSON.parse(data);}catch{throw Object.assign(Error('Invalid JSON.'),{status:400});}}
 const result=await api.handle(req.method,url.pathname.slice(4),body||{},req.headers.cookie);
 if(result.cookie)res.setHeader('Set-Cookie',result.cookie);res.end(JSON.stringify(result.data));
 }catch(e){res.writeHead(e.status||500,{'Content-Type':'application/json'});res.end(JSON.stringify({error:e.status?e.message:'Server error.'}));}
}).listen(port,'127.0.0.1',()=>console.log('BITWISE is running at http://127.0.0.1:'+port));
