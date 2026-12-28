import {detectorMachine,traceMachine,machineDiagram} from './fsm.js';

class FSMTool extends HTMLElement {
  connectedCallback(){
    this.session=this.closest('bitwise-app').fsmState ??= {mode:'Mealy',machines:{Mealy:detectorMachine('Mealy'),Moore:detectorMachine('Moore')},bits:'11011011',step:0};
    this.innerHTML='<section class="tt-card ff fd fsm"><h2>Finite-state machine designer</h2><div class="ff-controls"><label>Model <select data-field="mode"><option>Mealy</option><option>Moore</option></select></label><label>Starting state <select data-field="start"></select></label><button class="outline" data-do="new">New machine</button><button class="outline" data-do="example">Load 11011 detector</button></div><p class="fsm-guide"></p><div class="fsm-editor"></div><div class="ff-controls"><button class="outline" data-do="add">Add state</button><button class="outline" data-do="remove">Remove last state</button></div><h3>State diagram</h3><div class="fsm-graph"></div><label>Input sequence <input class="fsm-bits" maxlength="128" spellcheck="false"></label><div class="ff-controls"><button class="resume" data-do="step">Step one bit</button><button class="outline" data-do="run">Run sequence</button><button class="outline" data-do="reset">Restart trace</button></div><p class="fsm-status" role="status"></p><div class="fsm-trace"></div></section>';
    this.bits=this.querySelector('.fsm-bits');
    this.bits.value=this.session.bits;
    this.bits.oninput=()=>{this.session.bits=this.bits.value;this.session.step=0;this.trace();};
    this.onchange=e=>{
      const el=e.target;if(!el.dataset.field)return;
      const value=Number(el.value),field=el.dataset.field;
      if(field==='mode')this.session.mode=el.value;
      else if(field==='start')this.machine.start=value;
      else {
        const state=this.machine.states[Number(el.dataset.state)];
        if(field==='out')state.out=value;
        else state.edges[Number(el.dataset.bit)][field==='output'?'out':'to']=value;
      }
      this.session.step=0;
      if(field==='mode')this.draw();else this.trace();
    };
    this.onclick=e=>{
      const action=e.target.closest('[data-do]')?.dataset.do;
      if(!action)return;
      const s=this.session,m=this.machine;
      if(action==='step'||action==='run'){s.step=action==='step'?Math.min(s.step+1,s.bits.length):s.bits.length;this.trace();return;}
      s.step=0;
      if(action==='reset'){this.trace();return;}
      if(action==='example'){s.machines[s.mode]=detectorMachine(s.mode);s.bits=this.bits.value='11011011';}
      if(action==='new')s.machines[s.mode]={mode:s.mode,start:0,states:[this.blank(0)]};
      if(action==='add'&&m.states.length<16)m.states.push(this.blank(m.states.length));
      if(action==='remove'&&m.states.length>1){
        m.states.pop();if(m.start>=m.states.length)m.start=0;
        for(const state of m.states)for(const edge of state.edges)if(edge.to>=m.states.length)edge.to=0;
      }
      this.draw();
    };
    this.draw();
  }
  blank(i){return {name:'S'+i,out:0,edges:[{to:i,out:0},{to:i,out:0}]};}
  get machine(){return this.session.machines[this.session.mode];}
  draw(){
    const m=this.machine,moore=m.mode==='Moore';
    const options=(selected,states)=>states.map((label,i)=>'<option value="'+i+'" '+(i===selected?'selected':'')+'>'+label+'</option>').join('');
    const names=m.states.map(s=>s.name);
    const select=(i,field,bit,value,choices,label)=>'<select aria-label="'+names[i]+' '+label+'" data-state="'+i+'" data-field="'+field+'" data-bit="'+bit+'">'+options(value,choices)+'</select>';
    this.querySelector('[data-field=mode]').value=m.mode;
    this.querySelector('[data-field=start]').innerHTML=options(m.start,names);
    this.querySelector('.fsm-guide').textContent=moore?'Moore: nodes show state/output. Each trace row reports the output of the state reached after reading the bit.':'Mealy: arrows show input/output. Each trace row reports the output on the selected transition.';
    const headers=['State',...(moore?['State output']:[]),'Input 0 →',...(moore?[]:['Output (0)']),'Input 1 →',...(moore?[]:['Output (1)'])];
    this.querySelector('.fsm-editor').innerHTML='<div class="tt-scroll"><table><caption>Edit transition table</caption><thead><tr>'+headers.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+m.states.map((s,i)=>'<tr><th scope="row">'+s.name+'</th>'+(moore?'<td>'+select(i,'out',0,s.out,[0,1],'state output')+'</td>':'')+s.edges.map((edge,bit)=>'<td>'+select(i,'to',bit,edge.to,names,'next state on '+bit)+'</td>'+(moore?'':'<td>'+select(i,'output',bit,edge.out,[0,1],'output on '+bit)+'</td>')).join('')+'</tr>').join('')+'</tbody></table></div>';
    this.querySelector('[data-do=add]').disabled=m.states.length===16;
    this.querySelector('[data-do=remove]').disabled=m.states.length===1;
    this.trace();
  }
  trace(){
    const m=this.machine,s=this.session,valid=/^[01]*$/.test(s.bits);
    const rows=valid?traceMachine(m,s.bits.slice(0,s.step)):[];
    const last=rows.at(-1),current=last?.to??m.start;
    this.querySelector('.fsm-graph').innerHTML=machineDiagram(m,current,last);
    this.querySelector('.fsm-status').textContent=valid?'Current state '+m.states[current].name+' · Read '+rows.length+' of '+s.bits.length+' bits'+(rows.length?' · Output stream '+rows.map(r=>r.out).join(''):m.mode==='Moore'?' · Initial output '+m.states[current].out:''):'Use only 0 and 1 in the input sequence.';
    this.bits.setAttribute('aria-invalid',String(!valid));
    for(const a of ['step','run'])this.querySelector('[data-do='+a+']').disabled=!valid||s.step>=s.bits.length;
    this.querySelector('.fsm-trace').innerHTML=rows.length?'<div class="tt-scroll"><table><caption>Sequence trace</caption><thead><tr>'+['Bit position','From','Input','To','Output'].map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr><td>'+r.step+'</td><td>'+m.states[r.from].name+'</td><td>'+r.bit+'</td><td>'+m.states[r.to].name+'</td><td>'+r.out+'</td></tr>').join('')+'</tbody></table></div>':'';
  }
}
customElements.define('fsm-tool',FSMTool);
