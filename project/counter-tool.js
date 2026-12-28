import {counterTransition,countWord,counterDiagram,counterTiming} from './counter.js';

class CounterTool extends HTMLElement {
  connectedCallback(){
    this.model=this.closest('bitwise-app').counterState ??= {type:'JK',direction:'Up',initial:0,state:0,history:[]};
    this.model.modulus ??= 8;
    const select=(name,label,values)=>'<label>'+label+' <select data-control="'+name+'">'+values.map(([v,text])=>'<option value="'+v+'">'+text+'</option>').join('')+'</select></label>';
    this.innerHTML='<section class="tt-card ff fd"><h2>Synchronous MOD-8 counter</h2><p>Choose a direction, then pulse the shared clock. All stages sample their inputs on the same rising edge.</p><div class="ff-controls">'+
      select('modulus','Modulus',Array.from({length:31},(_,i)=>[i+2,'MOD-'+(i+2)]))+select('type','Flip-flop',['JK','D','T'].map(v=>[v,v]))+select('direction','Direction',['Up','Down'].map(v=>[v,v]))+
      select('initial','Starting state',[])+
      '</div><div class="ff-controls"><button class="resume" data-action="pulse">Clock pulse</button><button class="outline" data-action="restart">Restart trace</button><output aria-live="polite"></output></div><h3>Circuit diagram</h3><div class="fd-svg"></div><p class="ct-rule"></p><h3>Timing diagram</h3><div class="ff-wave"></div><div class="ct-history"></div><details><summary>State table for this direction</summary><div class="ct-table"></div></details></section>';
    for(const el of this.querySelectorAll('select')){
      const key=el.dataset.control;
      el.value=String(this.model[key]);
      el.onchange=()=>{
        this.model[key]=(key==='initial'||key==='modulus')?Number(el.value):el.value;
        if(key==='modulus' && this.model.initial>=this.model.modulus)this.model.initial=0;
        if(key!=='direction')this.reset();
        this.render();
      };
    }
    this.querySelector('[data-action="pulse"]').onclick=()=>{
      const m=this.model;
      const row=counterTransition(m.state,m.direction,m.type,m.modulus);
      m.history.push({...row,pulse:m.history.length+1});m.state=row.next;
      this.render();
    };
    this.querySelector('[data-action="restart"]').onclick=()=>{this.reset();this.render();};
    this.render();
  }
  reset(){this.model.state=this.model.initial;this.model.history=[];}
  render(){
    const m=this.model,row=counterTransition(m.state,m.direction,m.type,m.modulus);
    const width=row.stages.length, word=v=>countWord(v,width);
    const initial=this.querySelector('[data-control="initial"]');
    if(initial.options.length!==m.modulus){
      initial.replaceChildren(...Array.from({length:m.modulus},(_,i)=>new Option(word(i)+' ('+i+')',String(i))));
    }
    initial.value=String(m.initial);
    this.querySelector('h2').textContent='Synchronous MOD-'+m.modulus+' counter';
    this.querySelector('.ct-rule').textContent='This counter uses '+width+' flip-flop'+(width===1?'':'s')+' for states 0 through '+(m.modulus-1)+'. The next-state logic wraps '+(m.direction==='Up'?(m.modulus-1)+' to 0':'0 to '+(m.modulus-1))+'. Enable E is 1 wherever the present bit differs from the next bit.';
    this.querySelector('output').textContent='State '+word(m.state)+' ('+m.state+') · Next '+word(row.next)+' · Pulse '+m.history.length;
    this.querySelector('.fd-svg').innerHTML=counterDiagram(row,m.type);
    this.querySelector('.ff-wave').innerHTML=m.history.length?counterTiming(m.history):'<p>Press Clock pulse to start the trace.</p>';
    const table=(caption,headers,rows)=>'<div class="tt-scroll" tabindex="0" aria-label="'+caption+'"><table><caption>'+caption+'</caption><thead><tr>'+headers.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
    this.querySelector('.ct-history').innerHTML=m.history.length?(m.history.length>8?'<p>The diagram shows the latest eight pulses.</p>':'')+table('Pulse history',['Pulse','Direction','Q before','Q after'],m.history.map(r=>[r.pulse,r.direction,word(r.state),word(r.next)])):'';
    this.querySelector('.ct-table').innerHTML=table('All '+m.modulus+' transitions',['Present state','Next state'],Array.from({length:m.modulus},(_,i)=>[word(i),word(counterTransition(i,m.direction,m.type,m.modulus).next)]));
  }
}
customElements.define('counter-tool',CounterTool);
