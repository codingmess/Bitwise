import {settings} from './settings.js';
// Decoder: the doubt-solving chat. Calculations run here; explanations come from the course,
// your notes and the two textbooks. With an AI key (Settings) the server writes the answer.
import {syllabus} from './units.js';
import {escapeHTML,markMaths,splitSentences,speakToggle} from './format.js';
import {generateTruthTable} from './truth-table.js';
import {minimizeMap} from './kmap.js';
import {noteWords,searchNotes} from './notes-lib.js';
import {localCall} from './lab.js';
const complement=term=>term.replace(/!([A-Za-z]\w*)/g,'$1′').replace(/ & /g,'·').replace(/ \| /g,' + ');
const tableHTML=(columns,rows)=>'<div class="mini-table"><table><thead><tr>'+columns.map(c=>'<th>'+escapeHTML(c)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';

function solveMinterms(q){
  const m=/(?:Σ\s*m?|sum\s*m?|\bm|minterms?\s*(?:of|are|:)?)\s*\(?\s*(\d+(?:\s*,\s*\d+)*)\s*\)?/i.exec(q);
  if(!m||!/simplif|minimi[sz]|k.?map|karnaugh|Σ|minterm|f\s*\(/i.test(q))return null;
  const ones=m[1].split(',').map(Number);
  const dm=/(?:\bd|don['’]?t[\s-]*cares?(?:\s*(?:of|are|:))?)\s*(?:Σ\s*m?)?\s*\(?\s*(\d+(?:\s*,\s*\d+)*)/i.exec(q);
  const dont=dm?dm[1].split(',').map(Number):[];
  const named=/f\s*\(\s*([A-Za-z](?:\s*,\s*[A-Za-z])+)\s*\)/i.exec(q);
  const top=Math.max(...ones,...dont);
  const n=named?named[1].split(',').length:Math.max(2,top.toString(2).length);
  if(n<2||n>4||top>=2**n)return {html:'<p>I can minimise functions of 2 to 4 variables, with minterm numbers inside that range.</p>'};
  const names=named?named[1].split(',').map(s=>s.trim()):['A','B','C','D'].slice(0,n);
  const values=Array.from({length:2**n},(_,i)=>ones.includes(i)?1:dont.includes(i)?'X':0);
  const r=minimizeMap(names,values);
  return {html:'<p>Minimal sum of products:</p><p class="result">F = '+escapeHTML(complement(r.expression))+'</p><ol class="steps">'+r.groups.map(g=>'<li>Group cells '+g.cells.join(', ')+' to get <code>'+escapeHTML(complement(g.term))+'</code>'+(g.varying.length?' ('+g.varying.join(', ')+' changes, so it drops out)':'')+'</li>').join('')+'</ol>'};
}
function solveTable(q){
  const m=/(?:truth\s*table(?:\s*(?:for|of))?|evaluate)\s*:?\s*(.+)$/i.exec(q.replace(/\?+$/,''));
  if(!m)return null;
  const expr=m[1].replace(/\bAND\b/g,'&').replace(/\bXOR\b/g,'^').replace(/\bOR\b/g,'|').replace(/\bNOT\s+/g,'!').replace(/·/g,'&').replace(/\+/g,'|').replace(/⊕/g,'^');
  if(!/[!&|^'′’=()]/.test(expr)&&!/^[A-Z]$/.test(expr.trim()))return null;
  try{
    const t=generateTruthTable(expr);
    if(t.inputNames.length>4)return {html:'<p>That has more than 16 rows. Use Practice, then Truth table generator.</p>'};
    return {html:'<p>Truth table for <code>'+escapeHTML(m[1])+'</code></p>'+tableHTML(t.columns,t.rows)};
  }catch(e){return {html:'<p>I could not read that expression: '+escapeHTML(e.message)+'</p>'};}
}
const bases={binary:2,bin:2,octal:8,decimal:10,hex:16,hexadecimal:16};
function solveNumbers(q){
  let m=/(?:two|2)['’]?s?\s*complement\s*(?:form\s*|representation\s*)?(?:of\s*)?\(?\s*(-|−)?\s*(\d+)\)?(?:.*?(\d+)[\s-]*bits?)?/i.exec(q);
  if(m&&!/^[01]{4,}$/.test(m[2])){
    const value=BigInt(m[2])*(m[1]?-1n:1n);
    let width=Number(m[3])||0;
    if(!width){width=4;while(width<64&&(value< -(1n<<BigInt(width-1))||value>=(1n<<BigInt(width-1))))width+=4;}
    if(width>64||value< -(1n<<BigInt(width-1))||value>=(1n<<BigInt(width-1)))return {html:'<p>'+value+' does not fit in '+width+'-bit two’s complement.</p>'};
    const pad=v=>v.toString(2).padStart(width,'0');
    const magnitude=value<0n?-value:value,out=pad(value<0n?(1n<<BigInt(width))+value:value);
    return {html:'<p class="result">'+value+' = '+out+' ('+width+' bits)</p>'+(value<0n?'<ol class="steps"><li>Write '+magnitude+' in binary: <code>'+pad(magnitude)+'</code></li><li>Invert every bit: <code>'+[...pad(magnitude)].map(b=>b==='1'?'0':'1').join('')+'</code></li><li>Add 1: <code>'+out+'</code></li></ol>':'<p>A positive number is just its binary form with leading zeros.</p>')};
  }
  m=/(?:convert\s+|what\s+is\s+)?(?:\b(binary|bin|octal|decimal|hex|hexadecimal)\s+(?:number\s+)?)?\b(0x[0-9a-f]+|0b[01]+|[0-9a-f]+)\b\s*(?:\(?\b(binary|bin|octal|decimal|hex|hexadecimal)\b\)?\s*)?(?:to|into|in)\s+(binary|bin|octal|decimal|hex|hexadecimal)\b/i.exec(q);
  if(!m)return null;
  let digits=m[2].toLowerCase(),from=bases[(m[1]||m[3]||'').toLowerCase()];
  if(digits.startsWith('0x')){from=16;digits=digits.slice(2);}else if(digits.startsWith('0b')){from=2;digits=digits.slice(2);}
  const to=bases[m[4].toLowerCase()];
  from=from||(/[a-f]/.test(digits)?16:/^[01]{4,}$/.test(digits)&&to===10?2:10);
  const alphabet='0123456789abcdef'.slice(0,from);
  if(digits.length>48||[...digits].some(c=>!alphabet.includes(c)))return {html:'<p>'+escapeHTML(m[2])+' is not a valid base '+from+' number.</p>'};
  const value=[...digits].reduce((v,c)=>v*BigInt(from)+BigInt(alphabet.indexOf(c)),0n);
  let steps='';
  if(from!==10)steps+='<p>Add up digit × '+from+'^position: <code>'+[...digits].map((c,i)=>alphabet.indexOf(c)+'×'+from+'^'+(digits.length-1-i)).join(' + ')+' = '+value+'</code></p>';
  if(to!==10){let v=value;const rows=[];do{rows.push([v,v/BigInt(to),(v%BigInt(to)).toString(to).toUpperCase()]);v/=BigInt(to);}while(v);steps+='<p>Divide by '+to+' repeatedly and read the remainders from bottom to top.</p>'+tableHTML(['Number','Quotient','Remainder'],rows);}
  return {html:'<p class="result">'+escapeHTML(m[2])+' (base '+from+') = '+value.toString(to).toUpperCase()+' (base '+to+')</p>'+steps};
}
// Exam names students use that the lesson text words differently.
const aliases=[[/race[\s-]*(around|round)/i,'master slave JK toggle clock'],[/\bfsm\b/i,'Mealy Moore state'],[/\bmux\b/i,'multiplexer'],[/quine|mccluskey|tabulation/i,'minimization prime implicant'],[/excitation table/i,'characteristic equation flipflop']];
function lessonFor(question){
  for(const [pattern,words] of aliases)if(pattern.test(question))question=question.replace(pattern,words);
  const terms=[...new Set(noteWords(question))].filter(t=>!['explain','difference','work','mean','give','tell','please','doubt','understand'].includes(t));
  if(!terms.length)return null;
  const rarity=new Map(terms.map(t=>[t,0]));
  const docs=syllabus.map((l,index)=>{
    const sets=[noteWords(l.title),noteWords(l.head+' '+l.goal),noteWords([l.concept,l.explain,l.method,l.example].join(' '))].map(a=>new Set(a));
    terms.forEach(t=>{if(sets.some(s=>s.has(t)))rarity.set(t,rarity.get(t)+1);});
    return {l,index,sets};
  });
  const weight=t=>Math.log(1+syllabus.length/(1+rarity.get(t)));
  const total=terms.reduce((a,t)=>a+weight(t),0);
  return docs.map(d=>{
    let score=0,covered=0,strong=false;
    for(const t of terms){
      const w=weight(t),place=d.sets[0].has(t)?5:d.sets[1].has(t)?2.5:d.sets[2].has(t)?1:0;
      score+=w*place;if(place)covered+=w;if(place>1)strong=true;
    }
    return {...d,score,coverage:covered/total,strong};
  }).filter(d=>d.strong&&d.coverage>=.6).sort((a,b)=>b.score-a.score)[0]||null;
}
const firstSentences=(text,n)=>splitSentences(text).slice(0,n).join(' ');
function courseAnswer(question,hit){
  const l=hit.l;
  let body='<h4>'+escapeHTML(l.title)+'</h4><ul class="points">'+splitSentences(l.concept).map(s=>'<li>'+markMaths(s)+'</li>').join('')+'</ul>';
  if(/\bwhy\b|more|detail/i.test(question))body+='<p>'+markMaths(l.explain)+'</p>';
  if(/how|step|design|method|solve|find|draw|implement/i.test(question))body+='<p>Method</p><ol class="steps">'+splitSentences(l.method).map(s=>'<li>'+markMaths(s)+'</li>').join('')+'</ol>';
  body+='<p><b>Example.</b> '+markMaths(l.example)+'</p><button type="button" class="quiet-btn" data-lesson="'+hit.index+'">Open the full lesson</button>';
  return body;
}
class DecoderChat extends HTMLElement{
  connectedCallback(){
    this.history=[];
    this.innerHTML='<button type="button" class="decoder-fab" aria-expanded="false" aria-controls="decoder-panel"><span aria-hidden="true">01</span> Ask Decoder</button>'+
      '<aside id="decoder-panel" class="decoder-panel" aria-label="Decoder, the doubt solver" inert><header><div><h2>Decoder</h2><p class="decoder-mode"></p></div><button type="button" class="quiet-btn close">Close</button></header>'+
      '<div class="decoder-log" role="log" aria-live="polite"><div class="msg bot"><p>Ask me a doubt. I can explain topics from your course and books, minimise minterms, build truth tables and convert numbers.</p><div class="chips">'+['What is a race around condition?','Simplify F(A,B,C,D) = Σm(0,2,8,10,5,7)','Truth table for A^B^C','Two’s complement of -13 in 8 bits'].map(s=>'<button type="button" class="chip">'+s+'</button>').join('')+'</div></div></div>'+
      '<form><label class="sr" for="decoder-q">Your question</label><textarea id="decoder-q" rows="2" placeholder="Type your doubt…" maxlength="1500"></textarea><button class="primary">Send</button></form></aside>';
    const panel=this.querySelector('aside'),fab=this.querySelector('.decoder-fab'),input=this.querySelector('textarea');
    this.open=(state=true,draft)=>{
      panel.classList.toggle('open',state);panel.inert=!state;fab.setAttribute('aria-expanded',state);
      if(state){if(draft)input.value=draft;input.focus();this.mode();}else fab.focus();
    };
    fab.onclick=()=>this.open(!panel.classList.contains('open'));
    this.querySelector('.close').onclick=()=>this.open(false);
    panel.onkeydown=e=>{if(e.key==='Escape')this.open(false);};
    this.querySelector('form').onsubmit=e=>{e.preventDefault();this.ask(input.value);};
    input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();this.ask(input.value);}};
    this.addEventListener('click',e=>{
      const chip=e.target.closest('.chip'),lesson=e.target.closest('[data-lesson]'),listen=e.target.closest('.listen');
      if(chip)this.ask(chip.textContent);
      if(lesson){this.open(false);document.dispatchEvent(new CustomEvent('bw-open-lesson',{detail:Number(lesson.dataset.lesson)}));}
      if(listen)speakToggle(listen,listen.closest('.msg').querySelector('.said').innerText);
    });
  }
  async mode(){
    const line=this.querySelector('.decoder-mode');
    try{const c=await localCall('config');const p=c.providers?.[c.provider],any=p&&Object.values(c.providers).some(x=>x.hasKey);line.textContent=any?'Free AI answers on ('+p.label+')':'Answering from course material and books';}
    catch{line.textContent='Answering from course material';}
  }
  add(cls,html){
    const log=this.querySelector('.decoder-log'),div=document.createElement('div');
    div.className='msg '+cls;div.innerHTML=html;log.append(div);
    log.scrollTop=cls==='user'?log.scrollHeight:div.offsetTop-log.offsetTop-8;
    return div;
  }
  async ask(text){
    const question=text.trim();
    if(!question||this.busy)return;
    this.busy=true;this.querySelector('textarea').value='';
    this.add('user','<p>'+escapeHTML(question)+'</p>');
    const wait=this.add('bot','<p class="typing"><i></i><i></i><i></i><span class="sr">Working</span></p>');
    let html='';
    try{
      const solved=solveMinterms(question)||solveTable(question)||solveNumbers(question);
      if(solved)html=solved.html;else html=await this.explain(question);
    }catch(e){html='<p>Something went wrong: '+escapeHTML(e.message)+'</p>';}
    wait.innerHTML='<div class="said">'+html+'</div><button type="button" class="listen quiet-btn">Listen</button>';
    const log=this.querySelector('.decoder-log');log.scrollTop=wait.offsetTop-log.offsetTop-8;
    this.history.push({role:'user',content:question},{role:'assistant',content:wait.querySelector('.said').innerText.slice(0,1500)});
    this.busy=false;
  }
  async explain(question){
    // Short follow-ups ("why?", "give an example") keep the previous topic.
    const followUp=noteWords(question).length<3&&this.lastTopic&&/\b(it|that|this|why|more|example|again|how)\b/i.test(question);
    const topic=followUp?this.lastTopic+' '+question:question;
    const hit=lessonFor(topic);
    this.lastTopic=followUp?this.lastTopic:question;
    const notes=await searchNotes(topic,2);
    let server=null;
    try{
      server=await localCall('ask',{question,topic,plain:!!settings.plainEnglish,history:this.history.slice(-6),context:[
        ...(hit?[{source:'BITWISE lesson: '+hit.l.title,text:[hit.l.concept,hit.l.explain,hit.l.method,hit.l.example].join('\n')}]:[]),
        ...notes.map(n=>({source:'Student note: '+n.name+', part '+n.page,text:n.text}))]});
    }catch{}
    const books=(server?.passages||[]).filter(p=>p.coverage>=.6).slice(0,3);
    const sources=(notes.length?'<p><b>In your notes</b></p>'+notes.map(n=>'<details><summary>'+escapeHTML(n.name)+', part '+n.page+'</summary><p>'+escapeHTML(n.text.slice(0,600))+'</p></details>').join(''):'')+
      (books.length?'<p><b>In your textbooks</b></p>'+books.map(p=>'<details><summary>'+escapeHTML(p.title)+', PDF page '+p.page+'</summary><p>'+escapeHTML(p.text.slice(0,600))+'…</p><a href="/books/'+p.book+'.pdf#page='+p.page+'" target="_blank" rel="noopener">Open this page</a></details>').join(''):'');
    if(server?.answer){
      const written=escapeHTML(server.answer).replace(/```[a-z]*\n?([\s\S]*?)```/g,'<pre>$1</pre>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/`([^`\n]+)`/g,'<code>$1</code>').replace(/^#{1,4}\s*(.+)$/gm,'<b>$1</b>');
      return '<div class="ai-text">'+written+'</div>'+sources;
    }
    const warn=server?.error?'<p data-state="warn">'+escapeHTML(server.error)+'</p>':'';
    if(hit)return warn+courseAnswer(question,hit)+sources;
    if(sources)return warn+'<p>No lesson matches that closely. These passages mention it:</p>'+sources;
    return warn+'<p>I could not find that in the course, your notes or the textbooks. Try naming the topic, for example “carry lookahead” or “cache mapping”.</p>';
  }
}
customElements.define('decoder-chat',DecoderChat);
export {solveMinterms,solveTable,solveNumbers,lessonFor,firstSentences};
