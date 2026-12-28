import {syllabus,syllabusTitles} from './units.js';
import {settings,saveSetting} from './settings.js';
import {escapeHTML} from './format.js';
import {bookRefs,bookNames} from './refs.js';
import {listNotes,removeNote,saveNote,addNote} from './notes-lib.js';
import {importClassroom} from './classroom.js';
import {localCall} from './lab.js';
const pageRanges=pages=>pages.sort((a,b)=>a-b).reduce((r,p)=>{const last=r[r.length-1];if(last&&p<=last[1]+1)last[1]=p;else r.push([p,p]);return r;},[]).map(([a,b])=>a===b?a:a+'–'+b).join(', ');
const unitName=(noun,name)=>/\.pptx$/i.test(name)?'slide':/\.pdf$/i.test(name)?'page':noun;
class NotesSources extends HTMLElement{
  connectedCallback(){
    this.innerHTML='<div class="source-grid">'+
      '<label class="card dropzone"><h2>Upload your own notes</h2><p>Drop PDF, Word, PowerPoint or text files here, or choose them.</p><span class="primary">Choose files</span><input type="file" multiple accept=".pdf,.docx,.pptx,.txt,.md,.png,.jpg,.jpeg,.webp" hidden></label>'+
      '<form class="card gc"><h2>Import from Google Classroom</h2><label for="gc-link">Class link</label><input id="gc-link" name="link" type="url" placeholder="https://classroom.google.com/c/…" required><button class="primary">Fetch notes</button>'+
      '<details '+(settings.googleClientId?'':'open')+'><summary>One-time setup: Google Client ID '+(settings.googleClientId?'(saved)':'(needed)')+'</summary><ol><li>Open <a href="https://console.cloud.google.com/" target="_blank" rel="noopener">Google Cloud Console</a> and create a project.</li><li>Enable the Google Classroom API and the Google Drive API.</li><li>Set up the consent screen, keep it in testing, and add your own email as a test user.</li><li>Create an OAuth client ID of type Web application. Add <code>'+escapeHTML(location.origin)+'</code> as an authorised JavaScript origin.</li><li>Paste the Client ID below.</li></ol><label for="gc-id">Client ID</label><input id="gc-id" value="'+escapeHTML(settings.googleClientId)+'" placeholder="…apps.googleusercontent.com" spellcheck="false"><p class="muted">If your college blocks outside apps, download the files from Classroom and upload them instead.</p></details></form>'+
      '<form class="card drive"><h2>Add a shared Drive link</h2><label for="drive-link">A Drive, Docs or Slides link set to “Anyone with the link”</label><input id="drive-link" name="link" type="url" placeholder="https://drive.google.com/file/d/…" required><button class="primary">Add file</button></form></div>'+
      '<p class="import-status" role="status"></p><div class="library"></div><dialog class="reader" aria-label="Note reader"></dialog>';
    const status=this.querySelector('.import-status');
    const say=(t,state='')=>{status.textContent=t;status.dataset.state=state;};
    const zone=this.querySelector('.dropzone'),input=zone.querySelector('input');
    const take=async files=>{
      const bad=[];let done=0;
      for(const f of files){
        say('Reading '+f.name+'…','busy');
        try{await addNote(f,f.name);done++;}catch(e){bad.push(f.name+': '+e.message);}
      }
      say((done?'Added '+done+' file'+(done>1?'s':'')+'. ':'')+bad.join(' '),bad.length?'warn':'ok');
      this.library();
    };
    input.onchange=()=>{take([...input.files]);input.value='';};
    zone.tabIndex=0;zone.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();input.click();}};
    for(const type of ['dragover','dragleave','drop'])zone.addEventListener(type,e=>{e.preventDefault();zone.classList.toggle('over',type==='dragover');if(type==='drop')take([...e.dataTransfer.files]);});
    this.querySelector('#gc-id').onchange=e=>saveSetting('googleClientId',e.target.value.trim());
    this.querySelector('.gc').onsubmit=async e=>{
      e.preventDefault();saveSetting('googleClientId',this.querySelector('#gc-id').value.trim());
      const button=e.target.querySelector('button');button.disabled=true;
      try{
        const r=await importClassroom(e.target.link.value,t=>say(t,'busy'));
        say('Imported '+r.saved+' of '+r.total+' files from '+r.course+'.'+(r.links.length?' '+r.links.length+' web links were skipped.':'')+(r.failed.length?' Could not read: '+r.failed.join('; '):''),r.failed.length?'warn':'ok');
        this.library();
      }catch(err){say(err.message,'warn');}
      button.disabled=false;
    };
    this.querySelector('.drive').onsubmit=async e=>{
      e.preventDefault();const button=e.target.querySelector('button');button.disabled=true;say('Downloading from Google…','busy');
      try{
        const r=await localCall('drive',{url:e.target.link.value});
        const bytes=Uint8Array.from(atob(r.base64),c=>c.charCodeAt(0));
        let name=r.name;
        if(!/\.[a-z0-9]{2,4}$/i.test(name))name+=r.type.includes('pdf')?'.pdf':r.type.includes('word')?'.docx':r.type.includes('presentation')?'.pptx':'.txt';
        await addNote(new Blob([bytes],{type:r.type}),name,{source:'drive'});
        say('Added '+name+'.','ok');e.target.reset();this.library();
      }catch(err){say(err.message,'warn');}
      button.disabled=false;
    };
    this.library();
  }
  async library(){
    const box=this.querySelector('.library');
    let notes;
    try{notes=await listNotes();}catch(e){box.textContent=e.message;return;}
    if(!notes.length){box.innerHTML='<p class="empty">No notes of your own yet. Add files above and they are sorted by unit and topic.</p>';return;}
    const byLesson=new Map();
    for(const note of notes){
      const groups=new Map();
      if(!note.sections.length)groups.set(note.override,[]);
      for(const s of note.sections){const key=note.override??s.lesson;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(s);}
      for(const [key,sections] of groups){if(!byLesson.has(key))byLesson.set(key,[]);byLesson.get(key).push({note,sections});}
    }
    const entry=({note,sections},lessonId)=>'<li><button type="button" class="note-open" data-id="'+note.id+'" data-lesson="'+(lessonId??'')+'"><b>'+escapeHTML(note.name)+'</b><small>'+(sections.length?unitName('part',note.name)+' '+pageRanges(sections.map(s=>s.page)):'no readable text (scan or image)')+(note.source==='classroom'?', from Classroom':'')+'</small></button></li>';
    const block=(title,id)=>byLesson.has(id)?'<div class="topic-block"><h4>'+escapeHTML(title)+'</h4><ul>'+byLesson.get(id).map(e=>entry(e,id)).join('')+'</ul></div>':'';
    const units=syllabusTitles.map((title,i)=>{
      const inner=syllabus.filter(l=>Number(l.part[0])===i+1).map(l=>block(l.title,l.id)).join('');
      return inner?'<section class="card"><h3>Unit '+(i+1)+': '+escapeHTML(title)+'</h3>'+inner+'</section>':'';
    }).join('');
    const loose=block('Not matched to a chapter',null);
    const options=note=>'<option value="">Sort automatically</option>'+syllabus.map(l=>'<option value="'+l.id+'" '+(note.override===l.id?'selected':'')+'>'+l.part+' · '+escapeHTML(l.title)+'</option>').join('');
    box.innerHTML='<h2 class="section-title">Your notes by chapter</h2>'+units+(loose?'<section class="card">'+loose+'</section>':'')+
      '<details class="card manage"><summary>Manage files ('+notes.length+')</summary><ul>'+notes.map(n=>'<li><span>'+escapeHTML(n.name)+'</span><select aria-label="Chapter for '+escapeHTML(n.name)+'" data-move="'+n.id+'">'+options(n)+'</select><button type="button" class="quiet-btn" data-remove="'+n.id+'">Remove</button></li>').join('')+'</ul></details>';
    box.querySelectorAll('.note-open').forEach(b=>b.onclick=()=>this.read(notes.find(n=>n.id===b.dataset.id),b.dataset.lesson===''?null:Number(b.dataset.lesson)));
    box.querySelectorAll('[data-move]').forEach(s=>s.onchange=async()=>{const n=notes.find(x=>x.id===s.dataset.move);n.override=s.value===''?null:Number(s.value);await saveNote(n);this.library();});
    box.querySelectorAll('[data-remove]').forEach(b=>b.onclick=async()=>{
      if(b.textContent!=='Click again to remove'){b.textContent='Click again to remove';return;}
      await removeNote(b.dataset.remove);this.library();
    });
  }
  read(note,lessonId){
    const dialog=this.querySelector('.reader');
    const sections=note.sections.filter(s=>(note.override??s.lesson)===lessonId);
    const url=URL.createObjectURL(note.blob);
    const isPdf=/\.pdf$/i.test(note.name);
    dialog.innerHTML='<header><h2>'+escapeHTML(note.name)+'</h2><button type="button" class="quiet-btn close">Close</button></header><p><a class="quiet-btn" href="'+url+(isPdf&&sections[0]?'#page='+sections[0].page:'')+'" '+(isPdf||/\.(png|jpe?g|webp)$/i.test(note.name)?'target="_blank"':'download="'+escapeHTML(note.name)+'"')+'>Open the original</a></p>'+
      (sections.length?sections.map(s=>{
        const lines=s.text.split('\n');if(lines[0]?.slice(0,80)===s.heading)lines.shift();
        const bullets=lines.filter(l=>/^\s*[•●▪‣◦\-–*]\s+/.test(l)).length>lines.length/2;
        const body=bullets?'<ul>'+lines.map(l=>'<li>'+escapeHTML(l.replace(/^\s*[•●▪‣◦\-–*]\s+/,''))+'</li>').join('')+'</ul>':lines.join('\n').split(/(?<=[.:?!])\n/).map(p=>'<p>'+escapeHTML(p.replace(/\n/g,' '))+'</p>').join('');
        return '<article><h3>'+escapeHTML(s.heading)+'</h3><small>'+unitName('part',note.name)+' '+s.page+'</small>'+body+'</article>';
      }).join(''):'<p>This file has no text layer, so it cannot be split into topics. Open the original to read it.</p>');
    dialog.querySelector('.close').onclick=()=>dialog.close();
    dialog.onclose=()=>setTimeout(()=>URL.revokeObjectURL(url),60000);
    dialog.showModal();dialog.scrollTop=0;
  }
}
customElements.define('notes-sources',NotesSources);
class NotesBooks extends HTMLElement{
  async connectedCallback(){
    let list=[];
    try{list=await localCall('books');}catch(e){this.innerHTML='<p class="empty">'+escapeHTML(e.message)+'</p>';return;}
    const ready=new Set(list.filter(b=>b.available).map(b=>b.id));
    this.innerHTML='<p class="muted">These two books are the primary reference. Lessons link to their pages and Decoder searches them first.</p><div class="source-grid">'+
      list.map(b=>'<section class="card"><h2>'+escapeHTML(b.title)+'</h2><p>'+escapeHTML(b.author)+'</p><p class="muted">'+b.pages+' pages, searchable</p>'+(b.available?'<a class="primary" href="/books/'+b.id+'.pdf" target="_blank" rel="noopener">Open book</a>':'<p data-state="warn">To open pages, copy this PDF into project/books.</p>')+'</section>').join('')+'</div>'+
      '<form class="card book-search"><label for="bq">Search both books</label><div class="row"><input id="bq" type="search" placeholder="carry lookahead, cache mapping…" required><button class="primary">Search</button></div></form><div class="book-hits" role="status"></div>'+
      '<h2 class="section-title">Chapter map</h2>'+syllabusTitles.map((title,i)=>'<details class="card"><summary>Unit '+(i+1)+': '+escapeHTML(title)+'</summary><table><thead><tr><th>Lesson</th><th>Where to read</th></tr></thead><tbody>'+syllabus.filter(l=>Number(l.part[0])===i+1).map(l=>'<tr><td>'+escapeHTML(l.title)+'</td><td>'+(bookRefs[l.id]||[]).map(([b,p,t])=>{const label=bookNames[b].split(',')[0]+', '+escapeHTML(t)+' (PDF p. '+p+')';return ready.has(b)?'<a href="/books/'+b+'.pdf#page='+p+'" target="_blank" rel="noopener">'+label+'</a>':label;}).join('<br>')+'</td></tr>').join('')+'</tbody></table></details>').join('');
    this.querySelector('.book-search').onsubmit=async e=>{
      e.preventDefault();const out=this.querySelector('.book-hits');out.textContent='Searching…';
      try{
        const {passages}=await localCall('search?q='+encodeURIComponent(this.querySelector('#bq').value));
        out.innerHTML=passages.length?passages.map(p=>'<article class="card"><h3>'+escapeHTML(p.title)+', PDF page '+p.page+'</h3><p>'+escapeHTML(p.text.slice(0,500))+'…</p>'+(ready.has(p.book)?'<a href="/books/'+p.book+'.pdf#page='+p.page+'" target="_blank" rel="noopener">Open this page</a>':'')+'</article>').join(''):'<p class="empty">Nothing matched. Try fewer or different words.</p>';
      }catch(err){out.textContent=err.message;}
    };
  }
}
customElements.define('notes-books',NotesBooks);
