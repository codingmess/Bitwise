import {examA} from './exam-data-a.js';
import {examB} from './exam-data-b.js';
import {examRender} from './exam-solve.js';
import {escapeHTML} from './format.js';
import {examPapers} from './exam-papers.js';
import {stepTag} from './stepper.js';
import {lectures,lectureCount,lectureGrid} from './videos.js';

const examOrder=['1A','1B','2A','3A','3B','4','5A','5B'];
const examUnits=[...examA,...examB].sort((a,b)=>examOrder.indexOf(a.id)-examOrder.indexOf(b.id));
const examKey='bitwise-known';
const examKnown=()=>{try{return new Set(JSON.parse(localStorage.getItem(examKey))||[]);}catch{return new Set();}};
const examStore=set=>{try{localStorage.setItem(examKey,JSON.stringify([...set]));}catch{}};
// Question ids follow the question text, so editing the order keeps your ticks.
const examId=(unit,q)=>unit+':'+q.slice(0,60);
const examRing=(done,total)=>'<span class="ring" style="--p:'+(total?done/total:0)+'"><b>'+Math.round(total?100*done/total:0)+'%</b></span>';
const examShuffle=list=>list.map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);

// Answers are built when opened, which keeps long unit pages quick.
const examItem=(unit,index,known,label)=>{
  const [q]=unit.questions[index],id=examId(unit.id,q);
  return '<article class="qa" data-u="'+unit.id+'" data-i="'+index+'"><details><summary><span>'+(label||'')+escapeHTML(q)+'</span></summary><div class="qa-body"></div></details>'+
    '<label class="know"><input type="checkbox" data-know="'+escapeHTML(id)+'" '+(known.has(id)?'checked':'')+'><span>I can answer this</span></label></article>';
};

// "ref:unit:start of question" reuses a bank answer. Bank question numbers may be combined, as in "Q36 and Q56".
function examAnswer(text){
  if(!text.startsWith('ref:'))return text;
  const [,unit,...rest]=text.split(':'),start=rest.join(':').trim();
  const list=examUnits.find(u=>u.id===unit).questions;
  const hit=list.find(([q])=>/^Q\d+$/.test(start)?new RegExp('(^|\\D)'+start+'(\\D|$)').test(q.split('.')[0]+'.'):q.startsWith(start));
  return hit?hit[1]:'This answer is in the Unit '+unit+' questions.';
}
const examPaperItem=(paper,index,known,label)=>{
  const [no,marks,page,q]=paper.questions[index],id=paper.id+':'+no;
  return '<article class="qa" data-p="'+paper.id+'" data-i="'+index+'"><details><summary><span>'+(label??no+'. ')+escapeHTML(q)+' <em class="marks">'+marks+(marks>1?' marks':' mark')+'</em></span></summary><div class="qa-body"></div></details>'+
    '<div class="qa-foot"><label class="know"><input type="checkbox" data-know="'+id+'" '+(known.has(id)?'checked':'')+'><span>I can answer this</span></label><a href="/papers/'+paper.file+'#page='+page+'" target="_blank" rel="noopener">See it in the original paper</a></div></article>';
};
class ExamRoom extends HTMLElement{
  connectedCallback(){
    const view=this.dataset.view||'';
    this.unit=examUnits.find(u=>u.id===view);
    this.tab='revise';
    if(this.unit)this.drawUnit();else if(view==='mock')this.drawMock();else if(view==='solve')this.drawSolve();else if(view==='papers')this.drawPapers();else if(view==='videos')this.drawVideos();else if(view==='steps')this.drawSteps();else if(view.startsWith('videos-'))this.drawVideos(view.slice(7));else this.drawHome();
    this.addEventListener('toggle',e=>{
      const d=e.target,a=d.closest?.('.qa');
      if(!a||d!==a.firstElementChild||!d.open)return;
      const box=d.querySelector('.qa-body');
      if(!box.firstChild){const answer=a.dataset.p?examAnswer(examPapers.find(x=>x.id===a.dataset.p).questions[a.dataset.i][4]):examUnits.find(x=>x.id===a.dataset.u).questions[a.dataset.i][1];box.innerHTML=examRender(answer)+'<button type="button" class="quiet-btn ask">Still stuck? Ask Decoder</button>';}
    },true);
    this.addEventListener('change',e=>{
      const t=e.target;if(!t.dataset.know)return;
      const known=examKnown();t.checked?known.add(t.dataset.know):known.delete(t.dataset.know);examStore(known);this.paintProgress();
    });
    this.addEventListener('click',e=>{
      const ask=e.target.closest('.ask');
      if(ask)document.querySelector('decoder-chat').open(true,'Explain simply: '+ask.closest('.qa').querySelector('summary span').textContent);
    });
  }
  paintProgress(){
    if(!this.unit)return;
    const known=examKnown(),n=this.unit.questions.filter(([q])=>known.has(examId(this.unit.id,q))).length;
    const box=this.querySelector('.unit-score');
    if(box)box.innerHTML=examRing(n,this.unit.questions.length)+'<span>'+n+' of '+this.unit.questions.length+' questions ticked</span>';
  }
  drawHome(){
    const known=examKnown(),all=examUnits.reduce((n,u)=>n+u.questions.length,0);
    const done=examUnits.reduce((n,u)=>n+u.questions.filter(([q])=>known.has(examId(u.id,q))).length,0);
    this.innerHTML='<div class="exam-hero"><div><h1>Exam prep</h1><p class="lede">'+all+' questions with answers, built around your two question banks and unit notes, plus revision sheets, flashcards and quizzes.</p><div class="row"><a class="primary" href="#/exam/papers">Previous year papers</a><a class="quiet-btn" href="#/exam/videos">Video lectures</a><a class="quiet-btn" href="#/exam/steps">Step by step</a><a class="quiet-btn" href="#/exam/mock">Take a mock paper</a><a class="quiet-btn" href="#/exam/solve">Solve your own question</a></div></div><div class="big-score">'+examRing(done,all)+'<span>'+done+' of '+all+' ticked</span></div></div>'+
      '<ul class="unit-grid">'+examUnits.map(u=>{const n=u.questions.filter(([q])=>known.has(examId(u.id,q))).length;
        return '<li data-unit="'+u.id[0]+'"><a href="#/exam/'+u.id+'">'+examRing(n,u.questions.length)+'<span><b>'+escapeHTML(u.name)+'</b><small>Unit '+u.id+', '+u.questions.length+' questions</small></span></a></li>';}).join('')+'</ul>'+
      '<label class="find-label" for="find">Find a question</label><input id="find" class="find" type="search" placeholder="Try “race around”, “MOD-10” or “cache”"><div class="found"></div>'+
      '<section class="card"><h2>How to use this for the semester exam</h2><ol><li>Read the revision sheet of a unit once.</li><li>Open a question, try it on paper, then compare.</li><li>Tick it only if you could write it without looking.</li><li>A day later, do the flashcards and quiz; in the last week, take mock papers.</li></ol><p class="muted">The answers were written for this site and calculations are worked out by code. They are not an official marking scheme, so check wording your teacher insists on against your class notes.</p></section>';
    const find=this.querySelector('.find'),out=this.querySelector('.found');
    find.oninput=()=>{
      const q=find.value.trim().toLowerCase();
      if(q.length<3){out.innerHTML='';return;}
      const hits=examUnits.flatMap(u=>u.questions.map((x,i)=>[u,i,x[0]+' '+x[1]])).filter(([, ,text])=>text.toLowerCase().includes(q)).slice(0,12);
      out.innerHTML=hits.length?hits.map(([u,i])=>examItem(u,i,examKnown(),'Unit '+u.id+'. ')).join(''):'<p class="empty">No question mentions that. Try a shorter word.</p>';
    };
  }
  drawUnit(){
    const u=this.unit;
    const tabs=[['revise','Revision sheet'],['questions','Questions'],['cards','Flashcards'],['quiz','Quiz']];
    const at=examUnits.indexOf(u),next=examUnits[at+1];
    this.innerHTML='<p class="crumb"><a href="#/exam">Exam prep</a></p><h1>'+escapeHTML(u.name)+'</h1><div class="unit-score" role="status"></div>'+
      '<p><a href="#/exam/videos-'+u.id+'">'+lectures[u.id].length+' video lectures for this unit</a></p>'+
      '<div class="pills exam-tabs" role="group" aria-label="Section">'+tabs.map(([k,t])=>'<button type="button" data-tab="'+k+'" aria-pressed="'+(k===this.tab)+'">'+t+'</button>').join('')+'</div><div class="exam-body"></div>'+
      '<div class="row lesson-actions">'+(next?'<a class="quiet-btn" href="#/exam/'+next.id+'">Next: '+escapeHTML(next.name)+'</a>':'')+'<button type="button" class="quiet-btn print">Print or save as PDF</button></div>';
    this.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{
      this.tab=b.dataset.tab;
      this.querySelectorAll('[data-tab]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
      this.drawTab();
    });
    this.querySelector('.print').onclick=()=>window.print();
    this.drawTab();this.paintProgress();
  }
  drawTab(){
    const u=this.unit,box=this.querySelector('.exam-body');
    if(this.tab==='revise')box.innerHTML='<article class="reading sheet">'+examRender(u.sheet)+'</article>';
    if(this.tab==='questions'){const known=examKnown();box.innerHTML=u.questions.map((q,i)=>examItem(u,i,known)).join('');}
    if(this.tab==='cards')this.drawCards(box,examShuffle(u.cards),0);
    if(this.tab==='quiz')this.drawQuiz(box,u.quiz.map(([q,right,...rest])=>({q,right,why:rest.at(-1),options:examShuffle([right,...rest.slice(0,-1)])})),0,0);
  }
  drawCards(box,cards,i){
    const [front,back]=cards[i];
    box.innerHTML='<button type="button" class="flash" aria-live="polite"><span class="face front">'+escapeHTML(front)+'<small>Press to see the answer</small></span><span class="face back" aria-hidden="true">'+escapeHTML(back)+'</span></button><div class="row center"><button type="button" class="quiet-btn prev">Previous</button><span>'+(i+1)+' of '+cards.length+'</span><button type="button" class="primary next">Next card</button></div>';
    const card=box.querySelector('.flash');
    card.onclick=()=>{const on=card.classList.toggle('flipped');card.querySelector('.front').setAttribute('aria-hidden',String(on));card.querySelector('.back').setAttribute('aria-hidden',String(!on));};
    box.querySelector('.prev').onclick=()=>this.drawCards(box,cards,(i+cards.length-1)%cards.length);
    box.querySelector('.next').onclick=()=>this.drawCards(box,cards,(i+1)%cards.length);
  }
  drawQuiz(box,quiz,i,score){
    if(i===quiz.length){box.innerHTML='<div class="card center-text"><h2>You scored '+score+' of '+quiz.length+'</h2><button type="button" class="primary again">Try again</button></div>';box.querySelector('.again').onclick=()=>this.drawTab();return;}
    const item=quiz[i];
    box.innerHTML='<div class="card"><p class="muted">Question '+(i+1)+' of '+quiz.length+'</p><h2>'+escapeHTML(item.q)+'</h2><div class="options">'+item.options.map((o,n)=>'<button type="button" data-n="'+n+'">'+escapeHTML(o)+'</button>').join('')+'</div><p class="why" role="status"></p><button type="button" class="primary next" hidden>Continue</button></div>';
    box.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{
      const ok=item.options[b.dataset.n]===item.right;if(ok)score++;
      box.querySelectorAll('[data-n]').forEach(x=>{x.disabled=true;if(item.options[x.dataset.n]===item.right)x.classList.add('right');});
      if(!ok)b.classList.add('wrong');
      box.querySelector('.why').textContent=(ok?'Correct. ':'Not quite. ')+item.why;
      const next=box.querySelector('.next');next.hidden=false;next.focus();
    });
    box.querySelector('.next').onclick=()=>this.drawQuiz(box,quiz,i+1,score);
  }
  drawVideos(only){
    const list=examUnits.filter(u=>!only||u.id===only);
    this.innerHTML='<p class="crumb"><a href="#/exam">Exam prep</a></p><h1>Video lectures</h1><p class="lede">'+lectureCount+' lectures by Dr K Badari Nath and Prapulla S B, sorted by unit. They play from YouTube, so this page needs the internet.</p>'+
      (only?'<p><a href="#/exam/videos">Show every unit</a></p>':'')+
      list.map(u=>'<h2 class="section-title">Unit '+u.id+': '+u.name+'</h2>'+lectureGrid(u.id)).join('');
  }
  drawSteps(){
    this.innerHTML='<p class="crumb"><a href="#/exam">Exam prep</a></p><h1>Step by step</h1><p class="lede">Watch the registers change one step at a time. Put in the numbers from your question and compare with your working.</p>'+['booth','division','cache','control'].map(stepTag).join('');
  }
  drawPapers(){
    const known=examKnown();
    this.innerHTML='<p class="crumb"><a href="#/exam">Exam prep</a></p><h1>Previous year papers</h1><p class="lede">Both semester exams for CS234AI, question by question. Answers are written for this site; the scans also hold the test papers and marking schemes.</p>'+
      '<div class="row">'+examPapers.map(p=>'<a class="quiet-btn" href="/papers/'+p.file+'" target="_blank" rel="noopener">All papers, '+p.file.slice(7,14)+' (PDF)</a>').join('')+'</div>'+
      examPapers.map(p=>'<h2 class="section-title">'+p.name+'</h2>'+p.questions.map((_,i)=>examPaperItem(p,i,known)).join('')).join('')+
      '<p class="muted">Source: the public study archive <a href="https://github.com/aditya-bhandari-cd23/SECOND-YEARS-ARCHIVE" target="_blank" rel="noopener">aditya-bhandari-cd23/SECOND-YEARS-ARCHIVE</a>.</p>';
  }
  drawMock(){
    const known=examKnown();
    const pick=()=>examPapers[Math.floor(Math.random()*examPapers.length)];
    const items=(paper,test)=>paper.questions.map((q,i)=>[paper,i,q]).filter(([, ,q])=>test(q[0]));
    const full=n=>items(pick(),no=>new RegExp('^'+n+'[a-z]?$').test(no));
    const block=list=>list.map(([p,i,q])=>examPaperItem(p,i,known,q[0]+'. ')).join('');
    // Part A: short questions adding up to 20 marks.
    let total=0;const shorts=[];
    for(const item of examShuffle(examPapers.flatMap(p=>items(p,no=>no.startsWith('1.'))))){
      if(total+item[2][1]<=20){shorts.push(item);total+=item[2][1];}
    }
    const paper='<h2 class="section-title">Part A, answer all ('+total+' marks)</h2>'+block(shorts)+
      '<h2 class="section-title">Part B, question 2 is compulsory</h2>'+block(full(2))+
      [3,5,7,9].map(n=>'<h2 class="section-title">Answer question '+n+' or question '+(n+1)+'</h2>'+block(full(n))+'<p class="or">or</p>'+block(full(n+1))).join('');
    this.innerHTML='<p class="crumb"><a href="#/exam">Exam prep</a></p><h1>Mock paper</h1><p class="lede">100 marks in 3 hours, in the pattern of the semester exam, mixed from the two previous papers. Write first, then open each question to check.</p><div class="row timer-row"><button type="button" class="primary start">Start a 3 hour timer</button><output class="timer" aria-live="off"></output><button type="button" class="quiet-btn fresh">New paper</button></div>'+paper;
    this.querySelector('.fresh').onclick=()=>{clearInterval(this.clock);this.drawMock();window.scrollTo(0,0);};
    this.querySelector('.start').onclick=()=>{
      clearInterval(this.clock);const end=Date.now()+3*3600e3,out=this.querySelector('.timer');
      const tick=()=>{const s=Math.max(0,Math.round((end-Date.now())/1000));out.textContent=[s/3600,s%3600/60,s%60].map(v=>String(Math.floor(v)).padStart(2,'0')).join(':');if(!s)clearInterval(this.clock);};
      tick();this.clock=setInterval(tick,1000);
    };
  }
  disconnectedCallback(){clearInterval(this.clock);}
  drawSolve(){
    this.innerHTML='<p class="crumb"><a href="#/exam">Exam prep</a></p><h1>Solve your own question</h1><p class="lede">Type the numbers from your question and get the working, step by step. This needs no AI and no internet.</p><div class="pills" role="group" aria-label="Kind of question"><button type="button" data-kind="qm" aria-pressed="true">Minimise minterms</button><button type="button" data-kind="mux" aria-pressed="false">Use a multiplexer</button><button type="button" data-kind="ctr" aria-pressed="false">Design a counter</button></div><form class="card solve-form"></form><div class="solve-out reading" aria-live="polite"></div>';
    const form=this.querySelector('form'),out=this.querySelector('.solve-out');
    const field=(name,label,value)=>'<label>'+label+'<input name="'+name+'" value="'+value+'" autocomplete="off"></label>';
    const forms={
      qm:field('vars','Variables, most significant first','ABCD')+field('ones','Minterms','0,1,2,5,8,9,10')+field('dc','Don’t-cares (optional)',''),
      mux:field('vars','Variables','ABCD')+field('ones','Minterms','0,1,3,4,8,9,15')+'<label>Multiplexer size<select name="sel"><option value="3">8:1</option><option value="2">4:1</option></select></label>',
      ctr:field('seq','Count sequence in decimal, without repeating the first','0,1,2,3,4,5')+'<label>Flip-flop<select name="type"><option>JK</option><option>D</option><option>T</option><option>SR</option></select></label><label class="check"><input type="checkbox" name="updown"> Up/down counter</label>'
    };
    let kind='qm';
    const show=()=>{form.innerHTML=forms[kind]+'<button class="primary">Show the working</button>';out.innerHTML='';};
    this.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{kind=b.dataset.kind;this.querySelectorAll('[data-kind]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));show();});
    form.onsubmit=e=>{
      e.preventDefault();
      const data=new FormData(form),text=name=>String(data.get(name)||'').trim();
      const numbers=name=>text(name)?text(name).split(/[,\s]+/).filter(Boolean).map(Number):[];
      try{
        const valid=(list,max)=>{if(list.some(n=>!Number.isInteger(n)||n<0||n>max))throw Error('Use whole numbers from 0 to '+max+'.');return [...new Set(list)];};
        if(kind==='ctr'){
          const seq=numbers('seq');valid(seq,15);
          if(seq.length<2||new Set(seq).size!==seq.length)throw Error('Give at least two different states, each once.');
          const bits=Math.max(2,Math.max(...seq).toString(2).length);
          out.innerHTML=examRender('@ctr '+text('type')+' '+bits+' '+seq.join(',')+(data.get('updown')?' updown':''));
        }else{
          const vars=text('vars').replace(/[,\s]/g,'');
          if(!/^[A-Za-z]{2,5}$/.test(vars)||new Set(vars).size!==vars.length)throw Error('Use 2 to 5 different letters for the variables.');
          const max=(1<<vars.length)-1,ones=valid(numbers('ones'),max),dc=kind==='qm'?valid(numbers('dc'),max):[];
          if(!ones.length)throw Error('Enter at least one minterm.');
          if(ones.some(n=>dc.includes(n)))throw Error('A number cannot be both a minterm and a don’t-care.');
          if(kind==='mux'&&Number(text('sel'))>=vars.length)throw Error('Pick a smaller multiplexer for this many variables.');
          out.innerHTML=examRender(kind==='qm'?'@qm '+vars+' '+ones.join(',')+' '+(dc.join(',')||'-'):'@mux '+vars+' '+text('sel')+' '+ones.join(','));
        }
      }catch(err){out.innerHTML='<p class="empty" data-state="warn">'+escapeHTML(err.message)+'</p>';}
    };
    show();
  }
}
customElements.define('exam-room',ExamRoom);
export {examUnits};
