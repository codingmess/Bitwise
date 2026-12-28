import {drawCourseFigure} from './lesson-art.js';
import {traceContent} from './course-traces.js';
import {resourceNotes} from './resource-notes.js';
import './base-tool.js';
import './fsm-tool.js';
import './counter-tool.js';
import './flip-flop-tool.js';
import './ff-learning.js';
import './truth-tool.js';
import './kmap-tool.js';
import './course.js';
import {units,syllabus,syllabusTitles,unitReviews} from './units.js';
import {settings,saveSetting,themeIsDark,motionOff,applySettings} from './settings.js';
import {plainNotes} from './plain.js';
import {stepTag,lessonSteps} from './stepper.js';
import {escapeHTML,splitSentences,markMaths,bulletList,speakToggle,stopSpeaking} from './format.js';
import {bookRefs,bookNames} from './refs.js';
import {starterCircuits,openLogisim,bindSplitPicker,localCall} from './lab.js';
import './notes.js';
import './decoder.js';
import {lessonCircuits,simTag} from './sim.js';
import {examUnits} from './exam.js';

const navItems=[
  ['home','Home','M3 11 12 3l9 8 M5 10v10h5v-6h4v6h5V10'],
  ['path','Learn','M4 5h6a3 3 0 0 1 2 2 3 3 0 0 1 2-2h6v14h-6a3 3 0 0 0-2 2 3 3 0 0 0-2-2H4z M12 7v14'],
  ['exam','Exam prep','M5 4h14v17H5z M9 4V2h6v2 M8 13l3 3 5-6'],
  ['lab','Lab','M9 3h6 M10 3v6L4 19a1.500 1.500 0 0 0 1.300 2h13.400a1.500 1.500 0 0 0 1.300-2L14 9V3 M7 15h10'],
  ['practice','Practice','M3 17h4V7h5v10h5V7h4'],
  ['notes','Notes','M6 3h9l4 4v14H6z M14 3v5h5 M9 12h7 M9 16h7'],
  ['settings','Settings','M4 7h9 M17 7h3 M13 4v6h4V4z M4 17h3 M11 17h9 M7 14v6h4v-6z']
];
const navIcon=d=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="'+d+'"/></svg>';
const practiceSections=[
  ['Number systems',[['base-converter-tool','Base converter','Convert between four bases, step by step.'],['binary','Binary conversion challenge','Test your binary-to-decimal arithmetic.']]],
  ['Boolean logic',[['truth-table-tool','Truth table generator','Evaluate an expression across every input combination.'],['kmap-tool','K-map solver','Group cells and simplify a Boolean function.']]],
  ['Sequential circuits',[['flip-flop-tool','Flip-flop simulator','Pulse the clock and trace changes in Q.'],['conversion-tool','Flip-flop converter','Derive input equations for another flip-flop.'],['master-slave-tool','Master–slave JK','Step through both phases of a JK clock.'],['counter-tool','MOD-N counter','Count up or down with a chosen modulus.']]],
  ['Finite-state machines',[['fsm-tool','Mealy and Moore designer','Design transitions and trace an input sequence.']]]
];
const drills=[45,19,54,27,42,29,51];

class BitwiseApp extends HTMLElement{
  connectedCallback(){
    this.a=1;this.b=0;this.choice=null;this.online=false;this.done=new Set();
    this.index=((Math.floor(Date.now()/86400000)-20781)%7+7)%7;
    this.innerHTML='<a class="skip" href="#main">Skip to content</a>'+
      '<header class="rail"><a class="wordmark" href="#/home"><b>b_</b><span>BITWISE</span></a><nav aria-label="Main">'+
      navItems.map(([key,label,d])=>'<a href="#/'+key+'" data-nav="'+key+'">'+navIcon(d)+'<span>'+label+'</span></a>').join('')+
      '</nav><p class="rail-course">Foundations of Computer System Design<br>Year 2, semester 3</p></header>'+
      '<div class="stage"><div class="topbar"><button type="button" class="search-open" data-bw="search">Search lessons and tools <kbd>Ctrl K</kbd></button><button type="button" class="quiet-btn" data-bw="theme"></button><a class="quiet-btn" href="#/account">Account</a></div><main id="main" tabindex="-1"></main></div>'+
      '<dialog class="palette" aria-label="Search"><input type="search" aria-label="Search lessons and tools" placeholder="Try “K-map” or “cache”"><ul></ul></dialog><decoder-chat></decoder-chat>';
    this.addEventListener('click',e=>this.click(e));
    this.shortcut=e=>{
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();this.search();}
      if(e.key==='/'&&!/input|textarea|select/i.test(e.target.tagName)){e.preventDefault();this.search();}
    };
    document.addEventListener('keydown',this.shortcut);
    this.querySelector('.skip').onclick=e=>{e.preventDefault();this.querySelector('main').focus();};
    const palette=this.querySelector('.palette'),field=palette.querySelector('input');
    field.oninput=()=>this.results(field.value);
    field.onkeydown=e=>{
      const links=[...palette.querySelectorAll('a')];
      if(e.key==='Enter'&&links[0]){e.preventDefault();links[0].click();}
      if(e.key==='ArrowDown'){e.preventDefault();links[0]?.focus();}
    };
    palette.onkeydown=e=>{
      const links=[...palette.querySelectorAll('a')],i=links.indexOf(e.target);
      if(i<0)return;
      if(e.key==='ArrowDown'){e.preventDefault();links[Math.min(i+1,links.length-1)].focus();}
      if(e.key==='ArrowUp'){e.preventDefault();(links[i-1]||field).focus();}
    };
    palette.onclick=e=>{if(e.target===palette||e.target.closest('a'))palette.close();};
    document.addEventListener('bw-open-lesson',e=>{location.hash='#/lesson/'+e.detail;});
    document.addEventListener('bw-setting',()=>this.themeLabel());
    matchMedia('(prefers-color-scheme: light)').addEventListener('change',()=>applySettings());
    window.addEventListener('hashchange',()=>this.route(true));
    this.themeLabel();this.route(false);this.sync();
  }
  themeLabel(){this.querySelector('[data-bw=theme]').textContent=themeIsDark()?'Light mode':'Dark mode';}
  async sync(){
    try{
      if(location.protocol==='file:')return;
      const res=await fetch('/api/dashboard');if(!res.ok)return;
      const d=await res.json();this.online=true;this.user=d.user;
      const done=new Set(d.lessons.filter(l=>l.completed).map(l=>l.id));
      const changed=done.size!==this.done.size;this.done=done;
      if(changed&&['home','path'].includes(this.page))this.draw();
    }catch{}
  }
  route(animate){
    const [page='home',arg]=location.hash.replace(/^#\/?/,'').split('/');
    const known=['exam','home','path','lesson','lab','practice','notes','settings','account','review'];
    const changed=this.page!==page||this.arg!==arg;
    this.page=known.includes(page)?page:'home';
    this.arg=arg;
    stopSpeaking();
    const show=()=>{
      this.draw();window.scrollTo(0,0);
      if(animate&&changed)this.querySelector('main').focus({preventScroll:true});
      if(this.page==='home'||this.page==='path')this.sync();
    };
    if(animate&&document.startViewTransition&&!motionOff())document.startViewTransition(show).ready.catch(()=>{});else show();
  }
  draw(){
    const main=this.querySelector('main');
    const active={lesson:'path',review:'path'}[this.page]||this.page;
    this.querySelectorAll('[data-nav]').forEach(a=>a.dataset.nav===active?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
    this.dataset.page=this.page;
    main.innerHTML=this[this.page+'Page']();
    this.watchSections();
    if(this.page==='home')this.paintCircuit();
    if(this.page==='settings')this.bindSettings();
    if(this.page==='practice'){
      main.querySelectorAll('[data-circuit]').forEach(b=>b.onclick=()=>openLogisim(b.dataset.circuit,main.querySelector('.lab-note')));
    }
    document.title=(navItems.find(n=>n[0]===active)?.[1]||'Account')+' · BITWISE';
  }
  // Highlights the current section in the lesson's side list while you scroll.
  watchSections(){
    this.spy?.disconnect();
    const buttons=[...this.querySelectorAll('[data-jump]')];
    if(!buttons.length||!window.IntersectionObserver)return;
    this.spy=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)buttons.forEach(b=>b.classList.toggle('on',b.dataset.jump===e.target.id));}),{rootMargin:'-20% 0px -65% 0px'});
    buttons.forEach(b=>{const s=document.getElementById(b.dataset.jump);if(s)this.spy.observe(s);});
  }
  btn(action,label,cls='',v=''){return '<button type="button" class="'+cls+'" data-bw="'+action+'" data-val="'+v+'">'+label+'</button>';}
  click(e){
    if(e.target.closest('[data-plain]')){saveSetting('plainEnglish',!settings.plainEnglish);this.draw();return;}
    const b=e.target.closest('[data-bw]');if(!b)return;
    const a=b.dataset.bw,v=b.dataset.val;
    if(a==='theme')saveSetting('theme',themeIsDark()?'light':'dark');
    if(a==='search')this.search();
    if(a==='bit'){this[v]^=1;this.paintCircuit();}
    if(a==='answer'){this.choice=Number(v);this.redrawChallenge('.feedback');}
    if(a==='next'){this.index=(this.index+1)%drills.length;this.choice=null;this.redrawChallenge('.choices button');}
    if(a==='filter'){this.practiceFilter=v;this.draw();this.querySelector('[data-bw=filter][data-val="'+v+'"]')?.focus();}
    if(a==='resource-unit'){this.resourceUnit=Number(v);this.resourceTopic=null;this.draw();this.querySelector('[data-bw=resource-unit][data-val="'+v+'"]')?.focus();}
    if(a==='resource-topic'){this.resourceTopic=Number(v);this.draw();this.querySelector('[data-bw=resource-topic][data-val="'+v+'"]')?.focus();}
    if(a==='listen'){const section=b.closest('section');speakToggle(b,[...section.querySelectorAll('h2,p,li:not([hidden])')].map(n=>n.innerText).join('. '));}
    if(a==='doubt'){const l=syllabus[this.lessonIndex];this.querySelector('decoder-chat').open(true,'Explain '+l.title+' in simple words');}
    if(a==='reveal'){
      const list=b.previousElementSibling,next=list.querySelector('li[hidden]');
      if(next)next.hidden=false;
      const left=list.querySelectorAll('li[hidden]').length;
      if(!left)b.hidden=true;else b.textContent='Show next step ('+left+' left)';
    }
    if(a==='complete')this.complete(b);
  }
  async complete(button){
    if(!this.user){location.hash='#/account';return;}
    const id=syllabus[this.lessonIndex].id;
    try{
      const r=await fetch('/api/progress',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({lessonId:id})});
      if(!r.ok)throw Error();
      this.done.add(id);button.outerHTML='<strong class="done-mark">Completed</strong>';
    }catch{this.querySelector('.saveStatus').textContent='Could not save. Sign in again and retry.';}
  }
  search(){
    const palette=this.querySelector('.palette'),field=palette.querySelector('input');
    if(palette.open)return;
    field.value='';this.results('');palette.showModal();field.focus();
  }
  results(q){
    const query=q.trim().toLowerCase();
    const pool=[
      ...navItems.map(([k,label])=>[label,'Page','#/'+k,label]),
      ...practiceSections.flatMap(([section,tools])=>tools.map(([k,name,hint])=>[name,'Practice tool','#/practice/'+k,section+' '+hint])),
      ...examUnits.map(u=>[u.name+': exam questions','Exam prep','#/exam/'+u.id,u.questions.map(q=>q[0]).join(' ')]),
      ...syllabus.map((l,i)=>[l.title,'Unit '+l.part,'#/lesson/'+i,l.label+' '+l.goal+' '+l.head])
    ];
    const hits=(query?pool.filter(p=>(p[0]+' '+p[3]).toLowerCase().replace(/karnaugh/g,'karnaugh k-map').includes(query)):pool.slice(0,6)).slice(0,9);
    this.querySelector('.palette ul').innerHTML=hits.length?hits.map(([name,kind,href])=>'<li><a href="'+href+'"><b>'+escapeHTML(name)+'</b><small>'+escapeHTML(kind)+'</small></a></li>').join(''):'<li class="empty">Nothing matches. Ask Decoder instead.</li>';
  }

  /* Home: a half adder you can actually switch. */
  circuit(){
    const node=(key,y)=>'<g class="input" data-in="'+key+'"><circle cx="46" cy="'+y+'" r="24"/><text class="val" x="46" y="'+(y+7)+'"></text><text class="tag" x="46" y="'+(y-34)+'">'+key.toUpperCase()+'</text></g>';
    return '<div class="adder"><svg viewBox="0 0 520 250" aria-hidden="true">'+
      '<g class="wires"><path data-wire="a" d="M70 60H270 M170 60V170H270"/><path data-wire="b" d="M70 180H200 M200 180V90H270 M200 180V200H270"/><path data-wire="s" d="M344 75H440"/><path data-wire="c" d="M340 185H440"/></g>'+
      '<circle class="dot" data-dot="a" cx="170" cy="60" r="5"/><circle class="dot" data-dot="b" cx="200" cy="180" r="5"/>'+
      '<g class="gate"><path d="M270 47q40 0 74 28-34 28-74 28 20-28 0-56z M260 47q20 28 0 56"/><path d="M270 157h34a28 28 0 0 1 0 56h-34z" /></g>'+
      '<text class="tag" x="300" y="32">XOR</text><text class="tag" x="297" y="238">AND</text>'+
      node('a',60)+node('b',180)+
      '<g class="lamp" data-out="s"><rect x="440" y="51" width="60" height="48" rx="8"/><text class="val" x="470" y="83"></text><text class="tag" x="470" y="40">SUM</text></g>'+
      '<g class="lamp" data-out="c"><rect x="440" y="161" width="60" height="48" rx="8"/><text class="val" x="470" y="193"></text><text class="tag" x="470" y="150">CARRY</text></g>'+
      '</svg><button type="button" class="hit hit-a" data-bw="bit" data-val="a"></button><button type="button" class="hit hit-b" data-bw="bit" data-val="b"></button></div><p class="adder-line" role="status"></p>';
  }
  paintCircuit(){
    const box=this.querySelector('.adder');if(!box)return;
    const v={a:this.a,b:this.b,s:this.a^this.b,c:this.a&this.b};
    for(const k in v){
      box.querySelector('[data-wire="'+k+'"]').classList.toggle('high',!!v[k]);
      box.querySelector('[data-dot="'+k+'"]')?.classList.toggle('high',!!v[k]);
      const g=box.querySelector('[data-in="'+k+'"],[data-out="'+k+'"]');
      g.classList.toggle('high',!!v[k]);g.querySelector('.val').textContent=v[k];
    }
    for(const k of ['a','b']){const h=box.querySelector('.hit-'+k);h.setAttribute('aria-label','Input '+k.toUpperCase()+' is '+v[k]+'. Switch it.');h.setAttribute('aria-pressed',!!v[k]);}
    this.querySelector('.adder-line').textContent=this.a+' + '+this.b+' = '+(this.a+this.b).toString(2).padStart(2,'0')+' in binary, so sum is '+v.s+' and carry is '+v.c+'.';
  }
  challenge(){
    const val=drills[this.index],bin=val.toString(2),ok=this.choice===val;
    return '<section class="card challenge"><h2>Daily challenge</h2><p>What is this binary number in decimal?</p><div class="binary">'+bin+'</div><div class="choices">'+
      [val-2,val,val+2].sort((a,b)=>((a*11)%7)-((b*11)%7)).map(x=>this.btn('answer',x,this.choice===x?'selected':'',x)).join('')+'</div>'+
      (this.choice===null?'':'<div class="feedback" role="status" tabindex="-1">'+(ok?'Correct. ':'Not quite. ')+bin+'₂ = '+[...bin].flatMap((s,i)=>s==='1'?[2**(bin.length-i-1)]:[]).join(' + ')+(ok?' = '+val+'. '+this.btn('next','Next question','textbtn'):'. Add them up and try again.')+'</div>')+'</section>';
  }
  redrawChallenge(focus){
    const old=this.querySelector('.challenge');if(!old)return;
    old.outerHTML=this.challenge();this.querySelector('.challenge '+focus)?.focus();
  }
  unitProgress(){
    return '<ol class="tracks">'+syllabusTitles.map((title,i)=>{
      const all=syllabus.filter(l=>Number(l.part[0])===i+1),done=all.filter(l=>this.done.has(l.id)).length;
      return '<li><a href="#/path/'+(i+1)+'"><span class="unit-no">Unit '+(i+1)+'</span><b>'+escapeHTML(title)+'</b><span class="track" style="--p:'+(done/all.length)+'"><i></i></span><small>'+done+' of '+all.length+' lessons</small></a></li>';
    }).join('')+'</ol>';
  }
  examPage(){return '<exam-room data-view="'+escapeHTML(this.arg||'')+'"></exam-room>';}
  homePage(){
    let idx=syllabus.findIndex(l=>!this.done.has(l.id));if(idx<0)idx=0;
    const l=syllabus[idx];
    return '<section class="hero"><div class="hero-copy"><h1>Flip a bit. Watch what follows.</h1><p>Digital logic and computer organization, with circuits you can switch, worked explanations and your own textbooks behind every lesson.</p><div class="row"><a class="primary" href="#/lesson/'+idx+'">'+(this.done.size?'Continue':'Start')+': '+escapeHTML(l.title)+'</a><a class="quiet-btn" href="#/exam">Exam prep</a><a class="quiet-btn" href="#/lab">Open the lab</a></div><p><a href="/launch">About this project</a></p></div><div class="board">'+this.circuit()+'</div></section>'+
      '<div class="home-grid"><section><h2 class="section-title">Your progress</h2>'+this.unitProgress()+'</section>'+this.challenge()+'</div>';
  }
  pathPage(){
    const open=Number(this.arg)||0;
    return '<h1>Learning path</h1><p class="lede">Five units, '+syllabus.length+' lessons. Open a unit, pick a lesson.</p>'+syllabusTitles.map((title,num)=>{
      const lessons=syllabus.filter(l=>Number(l.part[0])===num+1),done=lessons.filter(l=>this.done.has(l.id)).length;
      return '<details class="unit" '+(open===num+1||!open&&num===0?'open':'')+'><summary><span>Unit '+(num+1)+'</span><b>'+escapeHTML(title)+'</b><small>'+done+'/'+lessons.length+'</small></summary>'+
        [...new Set(lessons.map(l=>l.part))].map(part=>{
          const chunk=lessons.filter(l=>l.part===part);
          return '<h3>'+part+' · '+escapeHTML(chunk[0].label)+'</h3><ul>'+chunk.map(l=>'<li><a href="#/lesson/'+syllabus.indexOf(l)+'" class="'+(this.done.has(l.id)?'is-done':'')+'"><span>'+escapeHTML(l.title)+'</span><small>'+(this.done.has(l.id)?'Completed':'Open')+'</small></a></li>').join('')+'</ul>';
        }).join('')+'<a class="review-link" href="#/review/'+(num+1)+'">Unit '+(num+1)+' review, 5 questions</a></details>';
    }).join('')+'<p><a class="quiet-btn" href="#/review/6">Final course review</a></p>';
  }
  table(table){
    if(!table)return '';
    const [headers,...rows]=table.rows;
    return '<div class="table-scroll"><table><caption>'+escapeHTML(table.title)+'</caption><thead><tr>'+headers.map(x=>'<th scope="col">'+escapeHTML(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+escapeHTML(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  }
  block(id,title,inner){return '<section id="'+id+'"><div class="section-head"><h2>'+title+'</h2>'+this.btn('listen','Listen','quiet-btn')+'</div>'+inner+'</section>';}
  lessonPage(){
    const i=Math.min(Math.max(Number(this.arg)||0,0),syllabus.length-1),l=syllabus[i];
    this.lessonIndex=i;
    const unit=Number(l.part[0]),next=syllabus[i+1],endOfUnit=!next||Number(next.part[0])!==unit;
    // Long explanations are grouped in threes so each idea has room.
    const chunks=text=>{const s=splitSentences(text),out=[];for(let k=0;k<s.length;k+=3)out.push(s.slice(k,k+3).join(' '));return out.map(p=>'<p>'+markMaths(p)+'</p>').join('');};
    const solution=splitSentences(l.solution);
    const parts=[['ideas','Key ideas'],['explain','How it works'],['method','Method'],['example','Worked example'],['problem','Guided problem'],['try','Try it yourself']];
    const sims=(lessonCircuits[l.id]||[]).map(simTag).join('');
    if(sims)parts.splice(3,0,['see','See it work']);
    const revise=examUnits.find(u=>u.id===l.part);
    if(lessonSteps[l.id])parts.splice(3,0,['steps','Step by step']);
    if(settings.plainEnglish&&plainNotes[l.id])parts.unshift(['plain','In plain words']);
    const focus=traceContent(-l.id);
    parts.splice(1,0,['diagram','Visual guide']);
    if(focus)parts.splice(parts.findIndex(([k])=>k==='example'),0,['case','Worked application']);
    const sourceLinks=resourceNotes[l.id].map(([title,file,page,caption])=>'<a href="notes/'+file+'#page='+page+'" target="_blank" rel="noopener">'+escapeHTML(caption)+' · p. '+page+' ↗</a>').join('');
    const refs=(bookRefs[l.id]||[]).map(([b,p,t])=>'<li><a href="/books/'+b+'.pdf#page='+p+'" target="_blank" rel="noopener">'+escapeHTML(t)+'</a><small>'+bookNames[b]+', PDF page '+p+'</small></li>').join('');
    return '<div class="lesson-head"><p class="crumb"><a href="#/path/'+unit+'">Unit '+l.part+'</a>, lesson '+(i+1)+' of '+syllabus.length+'</p><h1>'+escapeHTML(l.title)+'</h1><p class="lede">'+escapeHTML(l.goal)+'</p><button type="button" class="quiet-btn plain-toggle" data-plain aria-pressed="'+!!settings.plainEnglish+'">Plain English: '+(settings.plainEnglish?'on':'off')+'</button></div>'+
      '<div class="lesson-layout"><article class="reading">'+
      (settings.plainEnglish&&plainNotes[l.id]?'<section class="plain" id="plain"><h2>In plain words</h2><p>'+escapeHTML(plainNotes[l.id][0])+'</p><p class="like"><b>Picture it:</b> '+escapeHTML(plainNotes[l.id][1])+'</p></section>':'')+
      this.block('ideas','Key ideas',bulletList(l.concept))+
      '<section id="diagram"><h2>Visual guide</h2>'+drawCourseFigure(-l.id)+'</section>'+
      this.block('explain',escapeHTML(l.head),chunks(l.explain))+
      this.block('method','Method',bulletList(l.method)+this.table(l.table))+
      (sims?'<section id="see"><div class="section-head"><h2>See it work</h2></div><p class="muted">Press an input and follow the lit wires.</p>'+sims+'</section>':'')+
      (lessonSteps[l.id]?'<section id="steps"><div class="section-head"><h2>Step by step</h2></div>'+stepTag(lessonSteps[l.id])+'</section>':'')+
      (focus?'<section id="case"><h2>Worked application</h2>'+focus+'</section>':'')+
      this.block('example','Worked example','<div class="callout">'+bulletList(l.example)+'</div>')+
      this.block('problem','Guided problem','<p class="question">'+markMaths(l.problem)+'</p><p class="muted">Try it on paper first, then uncover one step at a time.</p><ol class="steps">'+solution.map(s=>'<li hidden>'+markMaths(s)+'</li>').join('')+'</ol>'+this.btn('reveal','Show first step','primary'))+
      this.block('try','Try it yourself','<p class="question">'+markMaths(l.question)+'</p><details class="answer"><summary>Show worked solution</summary>'+bulletList(l.answer)+'</details>')+
      '<section class="reading-sources"><h2>Course notes</h2>'+sourceLinks+'</section>'+
      '<div class="row lesson-actions">'+(i>0?'<a class="quiet-btn" href="#/lesson/'+(i-1)+'">Previous lesson</a>':'')+
      (this.done.has(l.id)?'<strong class="done-mark">Completed</strong>':this.btn('complete',this.user?'Mark complete':'Sign in to save progress','quiet-btn'))+
      (endOfUnit?'<a class="primary" href="#/review/'+unit+'">Review Unit '+unit+'</a>':'<a class="primary" href="#/lesson/'+(i+1)+'">Next lesson</a>')+'</div><p role="status" class="saveStatus"></p></article>'+
      '<aside class="lesson-side"><nav aria-label="On this page">'+parts.map(([id,t])=>'<button type="button" data-jump="'+id+'" onclick="document.getElementById(\''+id+'\').scrollIntoView()">'+t+'</button>').join('')+'</nav>'+(revise?'<a class="quiet-btn" href="#/exam/'+revise.id+'">Exam questions for this unit</a><a class="quiet-btn" href="#/exam/videos-'+revise.id+'">Video lectures</a>':'')+this.btn('doubt','Ask Decoder about this','primary')+'<h2>In your textbooks</h2><ul class="refs">'+refs+'</ul></aside></div>';
  }
  reviewPage(){
    const unit=Math.min(Math.max(Number(this.arg)||1,1),6),final=unit===6,questions=unitReviews[unit];
    const next=syllabus.findIndex(l=>Number(l.part[0])===unit+1);
    return '<div class="lesson-head"><h1>'+escapeHTML(final?'Final course review':'Unit '+unit+' review: '+syllabusTitles[unit-1])+'</h1><p class="lede">Work each problem on paper, then open its solution to compare your reasoning.</p></div><article class="reading">'+
      questions.map(({q,a},i)=>'<section><h2>Question '+(i+1)+'</h2><p class="question">'+markMaths(q)+'</p><details class="answer"><summary>Show worked solution</summary>'+bulletList(a)+'</details></section>').join('')+
      '<div class="row"><a class="quiet-btn" href="#/path">Learning path</a>'+(next>=0?'<a class="primary" href="#/lesson/'+next+'">Begin Unit '+(unit+1)+'</a>':!final?'<a class="primary" href="#/review/6">Final course review</a>':'')+'</div></article>';
  }
  labPage(){
    return '<h1>Lab</h1><p class="lede">Build circuits in the Logisim installed on your computer, beside this page.</p>'+
      (location.protocol==='file:'?'<p class="empty">Close this file and run Start-BITWISE.cmd. Opening Logisim needs the local BITWISE server.</p>':'<lab-launcher></lab-launcher>');
  }
  practicePage(){
    const all=practiceSections.flatMap(([,tools])=>tools),tool=all.find(([key])=>key===this.arg);
    if(tool){
      const body=tool[0]==='binary'?'<div class="narrow">'+this.challenge()+'</div>':'<'+tool[0]+'></'+tool[0]+'>';
      return '<p><a class="quiet-btn" href="#/practice">Back to Practice</a></p>'+body;
    }
    const filter=this.practiceFilter||'all';
    const filters=['All topics',...practiceSections.map(([t])=>t)].map((t,i)=>{const key=i?String(i-1):'all';return '<button type="button" data-bw="filter" data-val="'+key+'" aria-pressed="'+(key===filter)+'">'+t+'</button>';}).join('');
    const groups=practiceSections.map(([title,tools],i)=>filter!=='all'&&filter!==String(i)?'':'<section><h2 class="section-title">'+title+'</h2><ul class="tool-list">'+tools.map(([key,name,hint])=>'<li><a href="#/practice/'+key+'"><b>'+name+'</b><small>'+hint+'</small></a></li>').join('')+'</ul></section>').join('');
    return '<h1>Practice</h1><p class="lede">Quick tools here, full circuits in Logisim.</p><div class="pills" role="group" aria-label="Filter practice topics">'+filters+'</div>'+groups+
      '<section class="card"><h2>Circuit practice in Logisim</h2><p>'+(settings.labMode==='split'?'Opens beside this page in split screen.':'Opens in its own window.')+' <a href="#/lab">Change layout</a></p><div class="chips">'+starterCircuits.map(([id,name])=>'<button type="button" class="chip" data-circuit="'+id+'">'+name+'</button>').join('')+'</div><p class="lab-note" role="status"></p></section>';
  }
  notesPage(){
    const tab=this.arg||'course';
    const tabs=[['course','Course notes'],['mine','My sources and Classroom'],['books','Textbooks']];
    return '<h1>Notes</h1><nav class="tabs" aria-label="Note sources">'+tabs.map(([k,t])=>'<a href="#/notes/'+k+'" '+(k===tab?'aria-current="page"':'')+'>'+t+'</a>').join('')+'</nav>'+
      (tab==='mine'?'<notes-sources></notes-sources>':tab==='books'?'<notes-books></notes-books>':this.courseNotes());
  }
  courseNotes(){
    const unit=this.resourceUnit||1;
    const topics=syllabus.filter(l=>Number(l.part[0])===unit);
    const topic=topics.find(l=>l.id===this.resourceTopic)||topics[0];
    const unitsBar=syllabusTitles.map((title,i)=>'<button type="button" data-bw="resource-unit" data-val="'+(i+1)+'" aria-pressed="'+(unit===i+1)+'" title="'+escapeHTML(title)+'">Unit '+(i+1)+'</button>').join('');
    const list=topics.map(l=>'<button type="button" data-bw="resource-topic" data-val="'+l.id+'" aria-pressed="'+(l.id===topic.id)+'">'+escapeHTML(l.title)+'</button>').join('');
    const cards=resourceNotes[topic.id].map(([title,file,page,caption])=>'<div class="note-card"><h3>'+escapeHTML(title)+'</h3><p>'+escapeHTML(caption)+'</p><div class="row"><a class="primary" href="notes/'+file+'#page='+page+'" target="_blank" rel="noopener">Open PDF at page '+page+'</a><a class="quiet-btn" href="notes/'+file+'" download>Download</a></div></div>').join('');
    return '<div class="pills" role="group" aria-label="Select unit">'+unitsBar+'</div><h2 class="section-title">'+escapeHTML(syllabusTitles[unit-1])+'</h2><div class="notes-layout"><div class="topic-list" role="group" aria-label="Topics">'+list+'</div><section class="card"><h2>'+escapeHTML(topic.title)+'</h2>'+drawCourseFigure(-topic.id)+cards+'<a class="quiet-btn" href="#/lesson/'+syllabus.indexOf(topic)+'">Read the course lesson</a></section></div>';
  }
  settingsPage(){
    const s=settings;
    const seg=(key,options)=>'<div class="segs">'+options.map(([v,t])=>'<label class="seg"><input type="radio" name="'+key+'" value="'+v+'" '+(String(s[key])===v?'checked':'')+'><span>'+t+'</span></label>').join('')+'</div>';
    const toggle=(key,label,hint,on,off)=>'<label class="switch-row"><span><b>'+label+'</b><small>'+hint+'</small></span><input type="checkbox" role="switch" data-toggle="'+key+'" data-on="'+on+'" data-off="'+off+'" '+(s[key]===on?'checked':'')+'></label>';
    return '<h1>Settings</h1><div class="settings-grid">'+
      '<section class="card"><h2>Appearance</h2><fieldset><legend>Theme</legend>'+seg('theme',[['system','Match computer'],['dark','Dark'],['light','Light']])+'</fieldset><fieldset><legend>Text size</legend>'+seg('textSize',[['normal','Normal'],['large','Large'],['larger','Larger']])+'</fieldset>'+
        toggle('contrast','High contrast','Stronger text and outlines.',true,false)+toggle('motion','Reduce motion','Turns off page transitions and moving signals.','reduced','full')+'</section>'+
      '<section class="card"><h2>Language</h2>'+toggle('plainEnglish','Plain English','Adds an everyday-words summary to every lesson and asks Decoder to answer simply.',true,false)+'</section>'+
      '<section class="card"><h2>Reading aloud</h2><label for="rate">Voice speed: <output>'+s.voiceRate+'×</output></label><input id="rate" type="range" min="0.6" max="1.6" step="0.1" value="'+s.voiceRate+'"><p class="muted">Used by every Listen button. Voices come from your browser.</p><p class="muted">Keyboard: Ctrl K or / searches, Esc closes panels, Tab moves between controls.</p></section>'+
      '<section class="card"><h2>Logisim</h2><div class="split-box"></div><label for="sim-path">Logisim location (only if it is not found automatically)</label><div class="row"><input id="sim-path" placeholder="C:\\Program Files\\Logisim\\logisim.exe" spellcheck="false"><button type="button" class="quiet-btn save-path">Save location</button></div><p class="path-status" role="status"></p>'+
        toggle('labBrowserFallback','Show browser simulator','A backup for computers without Logisim.',true,false)+'</section>'+
      '<section class="card ai-card"><h2>Decoder</h2><p class="muted">Without a key, Decoder answers from the lessons, your notes and the textbooks. With a free key, an AI model writes answers from those same sources. Your question and the matching passages are sent to that company.</p><form class="ai-form"><label for="provider">Main AI service</label><select id="provider" name="provider"><option value="off">None</option><option value="groq">Groq</option><option value="openrouter">OpenRouter</option><option value="gemini">Google Gemini</option></select><div class="ai-fields"><label for="model">Free model</label><input id="model" name="model" list="model-list" spellcheck="false"><datalist id="model-list"></datalist><label for="apikey">API key</label><input id="apikey" name="apiKey" type="password" autocomplete="off"><p class="muted key-help"></p></div><div class="row"><button class="primary">Save Decoder settings</button><button type="button" class="quiet-btn forget">Remove this key</button></div></form><p class="ai-status" role="status"></p><p class="ai-saved muted"></p><p class="muted">Only free models can be chosen. Do not add billing or a card to these accounts, so you can never be charged. If you save keys for two services, the second takes over when the first hits its free limit.</p></section>'+
      '<section class="card"><h2>Google Classroom</h2><label for="client">Client ID</label><input id="client" value="'+escapeHTML(s.googleClientId)+'" spellcheck="false" placeholder="…apps.googleusercontent.com"><p><a href="#/notes/mine">Setup steps and import</a></p></section>'+
      '</div>';
  }
  bindSettings(){
    const main=this.querySelector('main');
    bindSplitPicker(main.querySelector('.split-box'));
    main.querySelector('.settings-grid').addEventListener('change',e=>{
      const t=e.target;
      if(['theme','textSize'].includes(t.name))saveSetting(t.name,t.value);
      if(t.dataset.toggle){const parse=v=>v==='true'?true:v==='false'?false:v;saveSetting(t.dataset.toggle,parse(t.checked?t.dataset.on:t.dataset.off));}
      if(t.id==='rate'){saveSetting('voiceRate',Number(t.value));main.querySelector('output').textContent=t.value+'×';}
      if(t.id==='client')saveSetting('googleClientId',t.value.trim());
    });
    const pathStatus=main.querySelector('.path-status'),aiStatus=main.querySelector('.ai-status'),form=main.querySelector('.ai-form');
    const keyPages={groq:['console.groq.com/keys','https://console.groq.com/keys'],openrouter:['openrouter.ai/keys','https://openrouter.ai/keys'],gemini:['aistudio.google.com/apikey','https://aistudio.google.com/apikey']};
    let config=null;
    const fillAI=id=>{
      const p=config?.providers[id];
      main.querySelector('.ai-fields').hidden=!p;form.querySelector('.forget').hidden=!p?.hasKey;
      if(!p)return;
      form.model.value=p.model;main.querySelector('#model-list').innerHTML=p.models.map(m=>'<option value="'+escapeHTML(m)+'">').join('');
      form.apiKey.value='';form.apiKey.placeholder=p.hasKey?'A key is saved':'Paste your key';
      main.querySelector('.key-help').innerHTML='Get a free key at <a href="'+keyPages[id][1]+'" target="_blank" rel="noopener">'+keyPages[id][0]+'</a>.';
    };
    const fill=c=>{
      config=c;main.querySelector('#sim-path').value=c.logisimPath;form.provider.value=c.provider;fillAI(c.provider);
      const saved=Object.values(c.providers).filter(p=>p.hasKey).map(p=>p.label);
      main.querySelector('.ai-saved').textContent=saved.length?'Keys saved for: '+saved.join(', ')+'.':'No keys saved yet.';
    };
    form.provider.onchange=()=>fillAI(form.provider.value);
    localCall('config').then(fill).catch(err=>{pathStatus.textContent=aiStatus.textContent=err.message;});
    main.querySelector('.save-path').onclick=async()=>{
      try{fill(await localCall('config',{logisimPath:main.querySelector('#sim-path').value}));pathStatus.textContent='Location saved.';}catch(err){pathStatus.textContent=err.message;}
    };
    const save=async body=>{try{fill(await localCall('config',body));aiStatus.textContent='Saved.';}catch(err){aiStatus.textContent=err.message;}};
    form.onsubmit=e=>{e.preventDefault();save({provider:form.provider.value,model:form.model.value,apiKey:form.apiKey.value});};
    main.querySelector('.forget').onclick=()=>save({provider:form.provider.value,forgetKey:true});
  }
  accountPage(){return '<course-dashboard></course-dashboard>';}
}
customElements.define('bitwise-app',BitwiseApp);
export {units};
