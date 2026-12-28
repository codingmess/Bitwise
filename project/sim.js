import {circuits} from './circuits-data.js';
import {settings} from './settings.js';
import {openLogisim} from './lab.js';

const simOps={NOT:v=>1-v[0],AND:v=>+v.every(Boolean),OR:v=>+v.some(Boolean),XOR:v=>v.reduce((a,b)=>a^b),XNOR:v=>1-v.reduce((a,b)=>a^b),NOR:v=>+!v.some(Boolean),NAND:v=>+!v.every(Boolean)};
const simStateful=id=>id==='sr-latch'||id==='d-latch';
function simRun(c,values){
  for(let pass=0;pass<12;pass++){
    let changed=false;
    for(const [id,op,,,from] of c.gates){const next=simOps[op](from.map(n=>values[n]));if(next!==values[id]){values[id]=next;changed=true;}}
    if(!changed)break;
  }
  return values;
}
function simName(c,signal){
  const out=c.outputs.find(o=>o[1]===signal);if(out)return out[0];
  const index=c.gates.findIndex(g=>g[0]===signal);return index<0?signal:'w'+(index+1);
}
function simPhrase(c,[,op,,,from],values){
  const names=from.map(n=>simName(c,n)),shown=values?from.map(n=>values[n]):null;
  const text=op==='NOT'?'NOT '+names[0]:names.join(' '+op+' ');
  return shown?text+'  ('+(op==='NOT'?'NOT '+shown[0]:shown.join(' '+op+' '))+')':text;
}
function gateShape(op,x,y){
  const bubble=cx=>'<circle class="body" cx="'+cx+'" cy="'+y+'" r="5"/>';
  const orBody=(l,r)=>'<path class="body" d="M'+l+' '+(y-25)+' Q'+(r-15)+' '+(y-25)+' '+r+' '+y+' Q'+(r-15)+' '+(y+25)+' '+l+' '+(y+25)+' Q'+(l+15)+' '+y+' '+l+' '+(y-25)+'Z"/>';
  const andBody=(l,r)=>'<path class="body" d="M'+l+' '+(y-25)+' H'+(r-25)+' A25 25 0 0 1 '+(r-25)+' '+(y+25)+' H'+l+'Z"/>';
  const xorLine=l=>'<path class="edge" d="M'+l+' '+(y-25)+' Q'+(l+15)+' '+y+' '+l+' '+(y+25)+'"/>';
  if(op==='NOT')return '<path class="body" d="M'+(x-30)+' '+(y-14)+' L'+(x-10)+' '+y+' L'+(x-30)+' '+(y+14)+'Z"/>'+bubble(x-5);
  if(op==='AND')return andBody(x-50,x);
  if(op==='NAND')return andBody(x-60,x-10)+bubble(x-5);
  if(op==='OR')return orBody(x-50,x);
  if(op==='NOR')return orBody(x-60,x-10)+bubble(x-5);
  if(op==='XOR')return xorLine(x-60)+orBody(x-52,x);
  return xorLine(x-70)+orBody(x-62,x-10)+bubble(x-5);
}
function junctions(segments){
  const count={};
  segments.forEach(([a,b,c,d])=>[[a,b],[c,d]].forEach(p=>count[p]=(count[p]||0)+1));
  return Object.keys(count).filter(k=>count[k]>2).map(k=>k.split(',').map(Number));
}

class LogicSim extends HTMLElement{
  connectedCallback(){
    this.cid=this.dataset.id;const c=this.c=circuits[this.cid];if(!c)return;
    this.values={};
    c.inputs.forEach(([n])=>this.values[n]=0);
    c.gates.forEach(([id])=>this.values[id]=0);
    if(simStateful(this.cid))this.values.qn=1;
    simRun(c,this.values);
    this.render();
  }
  render(){
    const c=this.c,v=this.values;
    const wires=Object.entries(c.wires).map(([net,segs])=>'<g class="net" data-net="'+net+'">'+segs.map(([a,b,x,y])=>'<line x1="'+a+'" y1="'+b+'" x2="'+x+'" y2="'+y+'"/>').join('')+junctions(segs).map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="4"/>').join('')+'</g>').join('');
    // Input stubs reach into the curved back of OR-family gates.
    const stubs=c.gates.map(([,op,x,y,from])=>/OR/.test(op)?from.map((n,i)=>{const offs={2:[-20,20],3:[-20,0,20],4:[-20,-10,10,20]}[from.length];const left=x-{OR:50,XOR:60,NOR:60,XNOR:70}[op];return '<g class="net" data-net="'+n+'"><line x1="'+left+'" y1="'+(y+offs[i])+'" x2="'+(left+(offs[i]?9:13)+(/^X/.test(op)?8:0))+'" y2="'+(y+offs[i])+'"/></g>';}).join(''):'').join('');
    const gates=c.gates.map(g=>'<g class="gate"><title>'+simName(c,g[0])+' = '+simPhrase(c,g)+'</title>'+gateShape(g[1],g[2],g[3])+'</g>').join('');
    const inputs=c.inputs.map(([n,x,y])=>'<g class="in" role="switch" tabindex="0" data-in="'+n+'" aria-label="Input '+n+'"><rect class="hit" x="0" y="'+(y-15)+'" width="'+(x+2)+'" height="30"/><text x="'+(x-32)+'" y="'+(y+5)+'" text-anchor="end">'+n+'</text><rect x="'+(x-26)+'" y="'+(y-13)+'" width="26" height="26" rx="7"/><text class="bit" x="'+(x-13)+'" y="'+(y+5)+'" text-anchor="middle"></text></g>').join('');
    const outputs=c.outputs.map(([n,s,x,y])=>'<g class="out" data-out="'+s+'"><circle cx="'+(x+13)+'" cy="'+y+'" r="13"/><text class="bit" x="'+(x+13)+'" y="'+(y+5)+'" text-anchor="middle"></text><text x="'+(x+32)+'" y="'+(y+5)+'">'+n+'</text></g>').join('');
    this.innerHTML='<figure class="lsim"><figcaption><h3>'+c.title+'</h3><p>'+c.note+'</p></figcaption>'+
      '<div class="sim-scroll"><svg viewBox="0 0 '+c.w+' '+c.h+'" style="max-width:'+Math.round(c.w*1.35)+'px;min-width:'+Math.min(c.w,440)+'px" role="group" aria-label="'+c.title+' circuit diagram. Press an input to flip it.">'+wires+stubs+gates+inputs+outputs+'</svg></div>'+
      '<p class="sim-say" role="status"></p><div class="sim-detail"><div class="sim-why"><h4>Why each signal has its value</h4><ol></ol></div><div class="sim-table"><h4>'+(simStateful(this.cid)?'How it behaves':'Truth table, tap a row')+'</h4>'+this.table()+'</div></div>'+
      '<div class="row sim-actions"><button type="button" class="primary" data-open="'+this.cid+'-solved">Open wired circuit in Logisim</button><button type="button" class="quiet-btn" data-open="'+this.cid+'">Practise with pins</button><button type="button" class="quiet-btn" data-open="'+this.cid+'-blank">Open blank canvas</button><a class="quiet-btn" href="/circuits/'+this.cid+'-solved.circ" download>Download</a></div><p>Choose pins to add your own gates and wires, or blank for a new empty project. The wired version shows the solution.</p><p class="lab-note"  role="status"></p></figure>';
    this.querySelectorAll('[data-in]').forEach(g=>{
      const flip=()=>{v[g.dataset.in]^=1;simRun(c,v);this.paint();};
      g.onclick=flip;g.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();flip();}};
    });
    this.querySelectorAll('tr[data-row]').forEach(tr=>{
      const pick=()=>{[...tr.dataset.row].forEach((bit,i)=>v[c.inputs[i][0]]=Number(bit));simRun(c,v);this.paint();};
      tr.onclick=pick;tr.onkeydown=e=>{if(e.key==='Enter'){pick();}};
    });
    const note=this.querySelector('.lab-note');
    this.querySelectorAll('[data-open]').forEach(b=>{
      if(location.protocol==='file:'){b.disabled=true;note.textContent='Start BITWISE with Start-BITWISE.cmd to open circuits in Logisim.';}
      else b.onclick=()=>openLogisim(b.dataset.open,note);
    });
    this.paint();
  }
  table(){
    if(this.cid==='sr-latch')return '<table><tr><th>S</th><th>R</th><th>Q next</th></tr><tr><td>0</td><td>0</td><td>holds Q</td></tr><tr><td>0</td><td>1</td><td>0 (reset)</td></tr><tr><td>1</td><td>0</td><td>1 (set)</td></tr><tr><td>1</td><td>1</td><td>not allowed</td></tr></table>';
    if(this.cid==='d-latch')return '<table><tr><th>EN</th><th>D</th><th>Q next</th></tr><tr><td>0</td><td>X</td><td>holds Q</td></tr><tr><td>1</td><td>0</td><td>0</td></tr><tr><td>1</td><td>1</td><td>1</td></tr></table>';
    const c=this.c,n=c.inputs.length;
    let html='<div class="table-scroll"><table class="pick"><tr>'+c.inputs.map(i=>'<th>'+i[0]+'</th>').join('')+c.outputs.map(o=>'<th class="o">'+o[0]+'</th>').join('')+'</tr>';
    for(let r=0;r<1<<n;r++){
      const values={},bits=r.toString(2).padStart(n,'0');
      c.inputs.forEach(([name],i)=>values[name]=Number(bits[i]));c.gates.forEach(([id])=>values[id]=0);simRun(c,values);
      html+='<tr data-row="'+bits+'" tabindex="0">'+[...bits].map(b=>'<td>'+b+'</td>').join('')+c.outputs.map(o=>'<td class="o">'+values[o[1]]+'</td>').join('')+'</tr>';
    }
    return html+'</table></div>';
  }
  paint(){
    const c=this.c,v=this.values;
    this.querySelectorAll('[data-net]').forEach(g=>g.classList.toggle('high',v[g.dataset.net]===1));
    this.querySelectorAll('[data-in]').forEach(g=>{const on=v[g.dataset.in]===1;g.classList.toggle('high',on);g.setAttribute('aria-checked',String(on));g.querySelector('.bit').textContent=v[g.dataset.in];});
    this.querySelectorAll('[data-out]').forEach(g=>{g.classList.toggle('high',v[g.dataset.out]===1);g.querySelector('.bit').textContent=v[g.dataset.out];});
    this.querySelectorAll('tr[data-row]').forEach(tr=>tr.classList.toggle('now',tr.dataset.row===c.inputs.map(i=>v[i[0]]).join('')));
    const forbidden=this.cid==='sr-latch'&&v.S&&v.R;
    this.querySelector('.sim-say').textContent=forbidden?'S = R = 1 is not allowed: Q and Qn are both forced to 0, so they are no longer opposites.':
      'With '+c.inputs.map(i=>i[0]+' = '+v[i[0]]).join(', ')+': '+c.outputs.map(o=>o[0]+' = '+v[o[1]]).join(', ')+'.';
    this.querySelector('.sim-why ol').innerHTML=c.gates.map(g=>'<li class="'+(v[g[0]]?'high':'')+'"><b>'+simName(c,g[0])+' = '+v[g[0]]+'</b><span>'+simPhrase(c,g,v)+'</span></li>').join('');
  }
}
customElements.define('logic-sim',LogicSim);
const lessonCircuits={'-1205':['half-adder','full-subtractor'],'-2101':['full-adder'],'-1207':['mux-4to1','decoder-2to4'],'-2106':['comparator-1bit','comparator-2bit'],'-3201':['sr-latch'],'-3202':['d-latch']};
const simTag=id=>'<logic-sim data-id="'+id+'"></logic-sim>';
export {circuits,lessonCircuits,simTag};
