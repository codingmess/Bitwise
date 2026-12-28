// Keyword search (BM25) over the two course textbooks.
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {resolve} from 'node:path';
const stop=new Set('a an and are as at be but by can do does explain for from give how i in is it its me of on or please show tell that the their this to use used using what when where which why with you about between difference into we example'.split(' '));
export const words=text=>(String(text).toLowerCase().replace(/[’']s\b/g,'').replace(/karnaugh[\s-]*maps?|k[\s-]?maps?\b/g,' karnaugh ').replace(/flip[\s-]?flops?/g,' flipflop ').match(/[a-z0-9]+/g)||[])
  .filter(w=>w.length>1&&!stop.has(w)).map(w=>w.length>4&&w.endsWith('s')&&!w.endsWith('ss')?w.slice(0,-1):w);
let index=null;
function load(){
  if(index)return index;
  let kb;
  try{kb=JSON.parse(gunzipSync(readFileSync(resolve('kb/textbooks.json.gz'))));}
  catch{return index={books:[],chunks:[],postings:new Map(),lengths:[],average:1};}
  const postings=new Map(),lengths=[];
  kb.chunks.forEach(([, ,text],i)=>{
    const counts=new Map(),list=words(text);
    for(const w of list)counts.set(w,(counts.get(w)||0)+1);
    lengths[i]=list.length;
    for(const [w,n] of counts){if(!postings.has(w))postings.set(w,[]);postings.get(w).push([i,n]);}
  });
  return index={...kb,postings,lengths,average:lengths.reduce((a,b)=>a+b,0)/(lengths.length||1)};
}
export function books(){return load().books;}
export function search(query,limit=4){
  const {chunks,postings,lengths,average,books:list}=load(),scores=new Map(),terms=[...new Set(words(query))];
  for(const term of terms){
    const hits=postings.get(term);if(!hits)continue;
    const idf=Math.log(1+(chunks.length-hits.length+.5)/(hits.length+.5));
    for(const [i,n] of hits){
      const s=idf*(n*2.2)/(n+1.2*(.25+.75*lengths[i]/average));
      const prev=scores.get(i)||[0,0];scores.set(i,[prev[0]+s,prev[1]+1]);
    }
  }
  const seen=new Set();
  return [...scores].map(([i,[s,matched]])=>[i,s*(matched/terms.length),matched]).sort((a,b)=>b[1]-a[1])
    .filter(([i])=>{const key=chunks[i][0]+chunks[i][1];if(seen.has(key))return false;seen.add(key);return true;})
    .slice(0,limit).map(([i,score,matched])=>{
      const [book,page,text]=chunks[i];
      return {book,title:list.find(b=>b.id===book)?.title||book,page,text,score,coverage:matched/terms.length};
    });
}
