import {settings,saveSetting} from './settings.js';
import {escapeHTML} from './format.js';
const starterCircuits=[
  ['half-adder','Half adder','Wire A and B to make SUM and CARRY.','1B'],
  ['full-adder','Full adder','Add A, B and Cin using two half adders and an OR gate.','2A'],
  ['full-subtractor','Full subtractor','Produce Difference and Borrow from A, B and Bin.','1B'],
  ['mux-4to1','4:1 multiplexer','Select one of D0–D3 with S1 and S0.','1B'],
  ['decoder-2to4','2-to-4 decoder','Raise exactly one of Y0–Y3, only while EN is high.','1B'],
  ['comparator-1bit','1-bit comparator','Drive the greater, equal and less outputs.','2A'],
  ['comparator-2bit','2-bit comparator','Compare two 2-bit numbers, high bits first.','2A'],
  ['sr-latch','SR latch from NOR gates','Cross-couple two NOR gates and watch Q hold its value.','3B'],
  ['d-latch','Gated D latch','Make Q follow D only while EN is high.','3B']
];
async function localCall(path,body){
  if(location.protocol==='file:')throw Error('Start BITWISE with Start-BITWISE.cmd to use this.');
  const res=await fetch('/api/local/'+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:undefined);
  if(!(res.headers.get('content-type')||'').includes('application/json'))throw Error('This needs BITWISE running on your own computer (Start-BITWISE.cmd).');
  const data=await res.json();
  if(!res.ok)throw Error(data.error||'The request failed.');
  return data;
}
async function openLogisim(circuit,note){
  note.textContent='Opening Logisim...';
  note.dataset.state='busy';
  try{
    const r=await localCall('logisim/open',{circuit:circuit||'',mode:settings.labMode,side:settings.labSide,share:Number(settings.labShare)});
    note.textContent=r.message;note.dataset.state=r.warning?'warn':'ok';
  }catch(e){note.textContent=e.message;note.dataset.state='warn';}
}
function splitPicker(){
  const s=settings, share=Number(s.labShare);
  const radio=(key,value,label)=>'<label class="seg"><input type="radio" name="'+key+'" value="'+value+'" '+(String(s[key])===String(value)?'checked':'')+'><span>'+label+'</span></label>';
  const site='<div class="pane site" style="flex:'+(100-share)+'"><b>BITWISE</b><small>'+(100-share)+'%</small></div>';
  const sim='<div class="pane sim" style="flex:'+share+'"><b>Logisim</b><small>'+share+'%</small></div>';
  return '<div class="split-preview '+(s.labMode==='split'?'':'stacked')+'" aria-hidden="true">'+(s.labSide==='left'?sim+site:site+sim)+'</div>'+
    '<fieldset><legend>How Logisim opens</legend><div class="segs">'+radio('labMode','split','Split screen')+radio('labMode','window','Its own window')+'</div></fieldset>'+
    (s.labMode==='split'?'<fieldset><legend>Logisim goes on the</legend><div class="segs">'+radio('labSide','left','Left')+radio('labSide','right','Right')+'</div></fieldset>'+
    '<fieldset><legend>Width given to Logisim</legend><div class="segs">'+[40,50,60,70].map(n=>radio('labShare',n,n+'%')).join('')+'</div></fieldset>':'');
}
function bindSplitPicker(box){
  box.innerHTML=splitPicker();
  box.onchange=e=>{
    const t=e.target;saveSetting(t.name,t.name==='labShare'?Number(t.value):t.value);
    box.innerHTML=splitPicker();box.querySelector('[name="'+t.name+'"][value="'+t.value+'"]')?.focus();
  };
}
class LabLauncher extends HTMLElement{
  connectedCallback(){
    this.innerHTML='<div class="lab-top"><section class="card lab-launch"><h2>Logisim on this computer</h2><p class="lab-found" role="status">Looking for Logisim…</p><button type="button" class="primary lab-open">Open Logisim</button><p class="lab-note" role="status"></p></section><section class="card split-box"></section></div>'+
      '<h2 class="section-title">Circuits</h2><p class="muted">Try each one here, then open the wired version in Logisim. When you feel ready, open the blank one and wire it yourself from memory.</p>'+
      '<div class="pills sim-pick" role="group" aria-label="Choose a circuit">'+starterCircuits.map(([id,name],i)=>'<button type="button" data-sim="'+id+'" aria-pressed="'+(i===1)+'">'+escapeHTML(name)+'</button>').join('')+'</div><div class="sim-slot"><logic-sim data-id="full-adder"></logic-sim></div>'+
      (settings.labBrowserFallback?'<details class="card browser-lab"><summary>Browser simulator (backup, for computers without Logisim)</summary><div class="frame-slot"></div></details>':'');
    bindSplitPicker(this.querySelector('.split-box'));
    const note=this.querySelector('.lab-note');
    this.querySelector('.lab-open').onclick=()=>openLogisim('',note);
    this.querySelectorAll('[data-sim]').forEach(b=>b.onclick=()=>{
      this.querySelectorAll('[data-sim]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
      this.querySelector('.sim-slot').innerHTML='<logic-sim data-id="'+b.dataset.sim+'"></logic-sim>';
    });
    const d=this.querySelector('.browser-lab');
    if(d)d.ontoggle=()=>{const slot=d.querySelector('.frame-slot');if(d.open&&!slot.firstChild)slot.innerHTML='<iframe class="logisim-frame" title="Logisim in the browser" src="/lab/logisim/"></iframe>';};
    this.check();
  }
  async check(){
    const found=this.querySelector('.lab-found');
    try{
      const s=await localCall('logisim');
      found.textContent=s.found?'Ready: '+s.label:s.message;
      found.dataset.state=s.found?'ok':'warn';
    }catch(e){found.textContent=e.message;found.dataset.state='warn';}
  }
}
customElements.define('lab-launcher',LabLauncher);
export {starterCircuits,localCall,openLogisim,bindSplitPicker};
