// Reads uploaded notes, sorts each page into a course topic and keeps everything in this browser.
import {syllabus} from './units.js';
import {settings} from './settings.js';
const noteStop=new Set('the a an and or of to in is are be with for on by as at it its this that from can we use using used each one two which when then than into not all also how what will may has have their there these those such only more other same if so do does between after before over under out up no yes but they them been being was were has had unit chapter page module lecture notes example figure table'.split(' '));
const noteWords=t=>(String(t).toLowerCase().replace(/karnaugh[\s-]*maps?|k[\s-]?maps?\b/g,' karnaugh ').replace(/flip[\s-]?flops?/g,' flipflop ').match(/[a-z][a-z0-9]+/g)||[]).filter(w=>!noteStop.has(w)).map(w=>w.length>4&&w.endsWith('s')&&!w.endsWith('ss')?w.slice(0,-1):w);
let topicModel=null;
function topics(){
  if(topicModel)return topicModel;
  const docs=syllabus.map(l=>{
    const counts=new Map();
    const add=(text,weight)=>noteWords(text).forEach(w=>counts.set(w,(counts.get(w)||0)+weight));
    add(l.title,8);add(l.label,2);add(l.head,3);add(l.goal,2);add([l.concept,l.explain,l.method].join(' '),1);
    return {lesson:l,counts};
  });
  const df=new Map();
  docs.forEach(d=>d.counts.forEach((_,w)=>df.set(w,(df.get(w)||0)+1)));
  const idf=w=>Math.log((docs.length+1)/((df.get(w)||0)+1));
  docs.forEach(d=>{
    d.vector=new Map([...d.counts].map(([w,n])=>[w,(1+Math.log(n))*idf(w)]));
    d.norm=Math.hypot(...d.vector.values())||1;
  });
  return topicModel={docs,idf,df};
}
// Returns the best lesson for a passage, or null when nothing is clearly related.
function classify(text,unitHint){
  const {docs,idf,df}=topics(),counts=new Map();
  noteWords(text).forEach(w=>{if(df.has(w))counts.set(w,(counts.get(w)||0)+1);});
  if(counts.size<3)return null;
  const vector=[...counts].map(([w,n])=>[w,(1+Math.log(n))*idf(w)]);
  const norm=Math.hypot(...vector.map(v=>v[1]))||1;
  let best=null;
  for(const d of docs){
    let dot=0;
    for(const [w,x] of vector)dot+=x*(d.vector.get(w)||0);
    let score=dot/(norm*d.norm);
    if(unitHint&&d.lesson.part.startsWith(unitHint))score*=1.6;
    if(!best||score>best.score)best={id:d.lesson.id,score};
  }
  return best&&best.score>=.11?best:null;
}
const unitFromName=name=>/(?:unit|module)[\s_\-]*([1-5])/i.exec(name||'')?.[1]||'';

async function unzip(blob){
  const bytes=new Uint8Array(await blob.arrayBuffer()),view=new DataView(bytes.buffer);
  let end=bytes.length-22;
  while(end>=0&&view.getUint32(end,true)!==0x06054b50)end--;
  if(end<0)throw Error('This file is damaged or is not a real Word/PowerPoint file.');
  let at=view.getUint32(end+16,true);
  const entries=new Map();
  for(let i=0,n=view.getUint16(end+10,true);i<n;i++){
    const method=view.getUint16(at+10,true),size=view.getUint32(at+20,true),nameLen=view.getUint16(at+28,true),
      extra=view.getUint16(at+30,true),comment=view.getUint16(at+32,true),local=view.getUint32(at+42,true);
    entries.set(new TextDecoder().decode(bytes.subarray(at+46,at+46+nameLen)),{method,size,local});
    at+=46+nameLen+extra+comment;
  }
  return {names:[...entries.keys()],async text(name){
    const e=entries.get(name);if(!e)return '';
    const start=e.local+30+view.getUint16(e.local+26,true)+view.getUint16(e.local+28,true);
    const data=bytes.subarray(start,start+e.size);
    if(e.method===0)return new TextDecoder().decode(data);
    return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  }};
}
const xml=s=>new DOMParser().parseFromString(s,'application/xml');
const paragraphText=p=>[...p.getElementsByTagName('*')].map(n=>n.localName==='t'?n.textContent:n.localName==='tab'?' ':n.localName==='br'?'\n':'').join('');
function pack(paragraphs){
  const out=[];let current=null;
  for(const {text,heading} of paragraphs){
    const t=text.trim();if(!t)continue;
    if(!current||heading&&current.text.length>200||current.text.length>1600){current={heading:heading?t:'',text:''};out.push(current);if(heading)continue;}
    if(heading&&!current.heading)current.heading=t;
    current.text+=(current.text?'\n':'')+t;
  }
  return out.map((s,i)=>({page:i+1,heading:s.heading||s.text.split('\n')[0].slice(0,80),text:s.text||s.heading}));
}
async function readPdf(blob){
  const library='/vendor/pdf.min.mjs';
  const pdfjs=await import(/* @vite-ignore */ library);
  pdfjs.GlobalWorkerOptions.workerSrc='/vendor/pdf.worker.min.mjs';
  const task=pdfjs.getDocument({data:await blob.arrayBuffer(),isEvalSupported:false});
  const doc=await task.promise,sections=[];
  for(let n=1;n<=doc.numPages;n++){
    const content=await (await doc.getPage(n)).getTextContent();
    let text='',lastY=null;
    for(const item of content.items){
      const y=item.transform?.[5];
      if(lastY!==null&&y!==undefined&&Math.abs(y-lastY)>3&&!text.endsWith('\n'))text+='\n';
      text+=item.str||'';if(item.hasEOL&&!text.endsWith('\n'))text+='\n';
      if(y!==undefined)lastY=y;
    }
    text=text.replace(/[ \t]+/g,' ').replace(/\n{2,}/g,'\n').trim();
    if(text.length>30)sections.push({page:n,heading:text.split('\n').find(l=>l.trim().length>5)?.trim().slice(0,80)||'Page '+n,text});
  }
  await task.destroy();
  return sections;
}
async function extractSections(blob,name){
  const ext=name.toLowerCase().split('.').pop();
  if(ext==='pdf')return readPdf(blob);
  if(ext==='docx'){
    const zip=await unzip(blob),doc=xml(await zip.text('word/document.xml'));
    return pack([...doc.getElementsByTagName('w:p')].map(p=>({text:paragraphText(p),heading:/heading|title/i.test(p.getElementsByTagName('w:pStyle')[0]?.getAttribute('w:val')||'')})));
  }
  if(ext==='pptx'){
    const zip=await unzip(blob);
    const slides=zip.names.filter(n=>/^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a,b)=>Number(a.match(/\d+/)[0])-Number(b.match(/\d+/)[0]));
    const out=[];
    for(const [i,n] of slides.entries()){
      const lines=[...xml(await zip.text(n)).getElementsByTagName('a:p')].map(paragraphText).map(t=>t.trim()).filter(Boolean);
      if(lines.length)out.push({page:i+1,heading:lines[0].slice(0,80),text:lines.join('\n')});
    }
    return out;
  }
  if(ext==='txt'||ext==='md'){
    const lines=(await blob.text()).split(/\r?\n/);
    return pack(lines.map(l=>({text:l.replace(/^#+\s*/,''),heading:/^#{1,4}\s/.test(l)||/^[A-Z][A-Z0-9 &\-]{6,60}$/.test(l.trim())})));
  }
  if(['png','jpg','jpeg','webp'].includes(ext))return [];
  throw Error('Use PDF, DOCX, PPTX, TXT, Markdown or an image.');
}

function db(){
  return new Promise((ok,bad)=>{
    const open=indexedDB.open('bitwise-notes',1);
    open.onupgradeneeded=()=>open.result.createObjectStore('files',{keyPath:'id'});
    open.onsuccess=()=>ok(open.result);
    open.onerror=()=>bad(Error('This browser would not open its notes storage (private window?).'));
  });
}
async function store(mode,action){
  const d=await db();
  return new Promise((ok,bad)=>{
    const tx=d.transaction('files',mode),request=action(tx.objectStore('files'));
    tx.oncomplete=()=>{d.close();ok(request?.result);};
    tx.onerror=tx.onabort=()=>{d.close();bad(Error('Saving failed. The browser may be out of storage space.'));};
  });
}
const listNotes=()=>store('readonly',s=>s.getAll());
const removeNote=id=>store('readwrite',s=>s.delete(id));
const saveNote=note=>store('readwrite',s=>s.put(note));
async function addNote(blob,name,{source='upload',topic='',id}={}){
  if(blob.size>40e6)throw Error(name+' is larger than 40 MB.');
  const sections=await extractSections(blob,name);
  const hint=unitFromName(topic)||unitFromName(name);
  // A whole-file match carries pages that are too short to judge on their own.
  const whole=classify(name+' '+topic+' '+sections.map(s=>s.text).join(' '),hint);
  let previous=null;
  for(const s of sections){
    const hit=classify(s.heading+' '+s.heading+' '+s.text,hint);
    s.lesson=hit?hit.id:s.text.length<250?(previous??whole?.id??null):null;
    previous=s.lesson;
  }
  const note={id:id||'n-'+Date.now()+'-'+Math.random().toString(36).slice(2,8),name,blob,source,topic,added:Date.now(),sections,override:null};
  await saveNote(note);
  return note;
}
// Best matching pages from the student's own notes, for Decoder.
async function searchNotes(query,limit=3){
  const terms=[...new Set(noteWords(query))];
  if(!terms.length)return [];
  const hits=[];
  for(const note of await listNotes().catch(()=>[]))for(const s of note.sections){
    const have=new Set(noteWords(s.heading+' '+s.text));
    const matched=terms.filter(t=>have.has(t)).length;
    if(matched>=Math.min(2,terms.length))hits.push({name:note.name,page:s.page,text:s.text,coverage:matched/terms.length});
  }
  return hits.sort((a,b)=>b.coverage-a.coverage).slice(0,limit);
}
export {classify,extractSections,listNotes,removeNote,saveNote,addNote,searchNotes,noteWords};
