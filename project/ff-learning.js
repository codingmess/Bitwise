import {ffPins,clockFlipFlop} from './flip-flop.js';
import {conversion,excitation} from './ff-design.js';
import {conversionDiagram,masterDiagram} from './ff-diagrams.js';

function fdTable(headers,rows,caption){
  return '<div class="tt-scroll"><table><caption>'+caption+'</caption><thead><tr>'+headers.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
function fdMap(map,names){
  const cols=names.length===3?[0,1,3,2]:[0,1], width=names.length-1;
  const rows=[0,1].map(r=>[r,...cols.map(c=>{
    const idx=(r<<width)|c;
    const membership=map.groups.flatMap((g,i)=>g.cells.includes(idx)?['G'+(i+1)]:[]);
    return map.values[idx]+'<small>'+membership.join(', ')+'</small>';
  })]);
  return '<article class="fd-map">'+fdTable([names[0]+' / '+names.slice(1).join(''),...cols.map(c=>c.toString(2).padStart(width,'0'))],rows,map.pin+' K-map')+'<p>'+map.groups.map((g,i)=>'G'+(i+1)+' = '+g.term).join(' · ')+'</p><strong>'+map.pin+' = '+map.expression+'</strong></article>';
}
class ConversionTool extends HTMLElement {
  connectedCallback(){
    const options=Object.keys(ffPins).map(k=>'<option>'+k+'</option>').join('');
    this.innerHTML='<section class="tt-card ff fd"><h2>Flip-flop converter</h2><div class="ff-controls"><label>Available hardware <select>'+options+'</select></label><label>Desired behavior <select>'+options+'</select></label></div><div class="fd-result"></div></section>';
    const [source,target]=this.querySelectorAll('select');
    const state=this.closest('bitwise-app').conversionState ??= {source:'SR',target:'JK'};
    source.value=state.source;target.value=state.target;
    const draw=()=>{
      state.source=source.value;state.target=target.value;
      const d=conversion(source.value,target.value), pins=ffPins[d.available];
      const transitions=[[0,0],[0,1],[1,0],[1,1]].map(([q,n])=>[q,n,...excitation(d.available,q,n)]);
      this.querySelector('.fd-result').innerHTML=
        '<h3>1. Characteristic table · '+d.target+'</h3><p>Q is the present state. Q+ is the state required after the clock edge.</p>'+
        fdTable([...d.names,'Q+'],d.rows.map(r=>[...r.bits,r.next==='X'?'Invalid':r.next]),'Desired '+d.target+' behavior')+
        '<h3>2. Excitation table · '+d.available+'</h3><p>Read each Q → Q+ transition to find the required hardware inputs. X means either bit is acceptable.</p>'+
        fdTable(['Q','Q+',...pins],transitions,'Required inputs for each transition')+
        fdTable([...d.names,'Q+',...pins.map(p=>p+' drive')],d.rows.map(r=>[...r.bits,r.next==='X'?'Invalid':r.next,...r.drive]),'Conversion table')+
        (d.target==='SR'?'<p>S = R = 1 is invalid for the target SR. These rows are unspecified during minimization.</p>':'')+
        '<h3>3. Minimize each hardware input</h3><p>Cells with the same group label belong together. X cells may be used to enlarge a group.</p><div class="fd-maps">'+d.maps.map(m=>fdMap(m,d.names)).join('')+'</div>'+
        '<h3>4. Wire the circuit</h3>'+conversionDiagram(d)+'<p>Repeated labels are the same wire. Connect any Q input on the left to the flip-flop’s Q output. A triangle with a small circle inverts its input.</p>';
    };
    source.onchange=target.onchange=draw;draw();
  }
}
customElements.define('conversion-tool',ConversionTool);

class MasterSlaveTool extends HTMLElement {
  connectedCallback(){
    this.state=this.closest('bitwise-app').masterState ??= {high:false,j:1,k:1,m:0,q:0,single:0,ticks:0,cycles:0};
    this.innerHTML='<section class="tt-card ff fd"><h2>Master–slave JK</h2><p>Set J and K while CLK is low, then step through both clock phases. Inputs stay fixed for the high phase in this model.</p><div class="ff-inputs"><button class="outline" data-ms="j"></button><button class="outline" data-ms="k"></button></div><div class="ff-controls"><button class="resume" data-ms="phase"></button><button class="outline" data-ms="reset">Reset</button></div><div class="ms-drawing"></div><p class="ms-state" role="status"></p><details><summary>Why does this prevent race-around?</summary><p>With J = K = 1, a single level-sensitive JK can toggle repeatedly if the clock stays high long enough for feedback to propagate. In the master–slave circuit the slave holds Q while the master is open. When the slave opens, the master has closed, so its stored bit can transfer only once.</p><p>Set J = K = 1 and raise CLK. Advance one idealized feedback delay at a time to compare the outputs.</p><button class="outline" data-ms="delay">Advance feedback delay</button><p class="ms-compare" role="status"></p></details></section>';
    this.onclick=e=>{
      const action=e.target.closest('[data-ms]')?.dataset.ms,s=this.state;
      if(!action)return;
      if(action==='reset')Object.assign(s,{high:false,j:1,k:1,m:0,q:0,single:0,ticks:0,cycles:0});
      else if(action==='j'||action==='k'){if(!s.high)s[action]^=1;}
      else if(action==='phase'){
        s.high=!s.high;
        if(s.high){s.m=clockFlipFlop('JK',s.q,s.j,s.k).next;s.single=s.q;s.ticks=0;}
        else{s.q=s.m;s.cycles++;}
      } else if(action==='delay' && s.high){s.single=clockFlipFlop('JK',s.single,s.j,s.k).next;s.ticks++;}
      this.update();
    };
    this.update();
  }
  update(){
    const s=this.state,button=k=>this.querySelector('[data-ms="'+k+'"]');
    for(const pin of ['j','k']){button(pin).textContent=pin.toUpperCase()+' = '+s[pin];button(pin).disabled=s.high;button(pin).setAttribute('aria-pressed',Boolean(s[pin]));}
    button('phase').textContent=s.high?'Lower CLK · transfer to Q':'Raise CLK · capture in master';
    button('delay').disabled=!s.high;
    this.querySelector('.ms-drawing').innerHTML=masterDiagram(s.high,s.m,s.q);
    this.querySelector('.ms-state').textContent='Completed cycles: '+s.cycles+' · Master M = '+s.m+' · Output Q = '+s.q;
    this.querySelector('.ms-compare').textContent=s.high?'High-phase delays: '+s.ticks+' · Single-stage Q = '+s.single+' · Master–slave Q = '+s.q:'Raise the clock to compare feedback delays.';
  }
}
customElements.define('master-slave-tool',MasterSlaveTool);
