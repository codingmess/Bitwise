import {ffPins, clockFlipFlop, ffWaveform} from './flip-flop.js';

import {conversion} from './ff-design.js';
import {pinDiagram,conversionDiagram} from './ff-diagrams.js';

class FlipFlopTool extends HTMLElement {
  connectedCallback() {
    const owner=this.closest('bitwise-app');
    this.model=owner.flipFlopState ??= {type:'JK',initial:0,q:0,inputs:[1,1],history:[]};
    this.innerHTML='<section class="tt-card ff"><h2>Flip-flop simulator</h2><p>Set the inputs, then pulse the clock. Q updates on the rising edge.</p><div class="ff-controls"><label>Flip-flop <select class="ff-type">'+Object.keys(ffPins).map(t=>'<option>'+t+'</option>').join('')+'</select></label><label>Initial Q <select class="ff-initial"><option>0</option><option>1</option></select></label><button class="outline ff-restart">Restart trace</button></div><div class="ff-inputs"></div><div class="ff-controls"><button class="resume ff-clock">Clock pulse</button><output aria-live="polite"></output></div><details class="ff-circuit"><summary>See circuit diagram</summary><div></div></details><div class="ff-trace"></div></section>';
    const type=this.querySelector('.ff-type'), initial=this.querySelector('.ff-initial');
    type.value=this.model.type;
    initial.value=String(this.model.initial);
    const restart=()=>{
      this.model.q=this.model.initial;
      this.model.history=[];
      this.update();
    };
    type.onchange=()=>{this.model.type=type.value;this.model.inputs=ffPins[type.value].map(()=>0);restart();};
    initial.onchange=()=>{this.model.initial=Number(initial.value);restart();};
    this.querySelector('.ff-restart').onclick=restart;
    this.querySelector('.ff-inputs').onclick=e=>{
      const button=e.target.closest('[data-pin]');
      if(!button)return;
      this.model.inputs[Number(button.dataset.pin)]^=1;
      this.update();
      this.querySelector('[data-pin="'+button.dataset.pin+'"]').focus();
    };
    this.querySelector('.ff-clock').onclick=()=>{
      const {type,q,inputs,history}=this.model;
      const result=clockFlipFlop(type,q,...inputs);
      history.push({pulse:history.length+1,q,inputs:[...inputs],...result});
      this.model.q=result.next;
      this.update();
    };
    this.update();
  }
  update(){
    const {type,q,inputs,history}=this.model, pins=ffPins[type];
    this.querySelector('.ff-inputs').innerHTML=pins.map((p,i)=>'<button class="outline" data-pin="'+i+'" aria-pressed="'+Boolean(inputs[i])+'">'+p+' = '+inputs[i]+'</button>').join('');
    this.querySelector('.ff-circuit div').innerHTML=pinDiagram(type,pins,inputs,q)+'<h3>Equivalent circuit using a D flip-flop</h3>'+conversionDiagram(conversion('D',type))+'<p>Connect each Q label on the left to the Q output. The D input receives the desired next state.</p>'+(type==='SR'?'<p>This implementation models valid SR inputs only. S = R = 1 is undefined.</p>':'');
    const last=history.at(-1);
    this.querySelector('output').textContent='Q = '+q+(last?' · Pulse '+last.pulse+' · '+last.rule:' · Initial state');
    this.querySelector('.ff-trace').innerHTML=history.length?
      '<h3>Timing diagram</h3><p>Dashed guides mark rising edges.'+(history.length>8?' Showing the latest eight pulses.':'')+'</p><div class="ff-wave">'+ffWaveform(type,history)+'</div>'+
      (history.some(r=>r.next==='X')?'<p>X means unknown. For active-high SR, pulse with S=1, R=0 to set Q or S=0, R=1 to reset it.</p>':'')+
      '<div class="tt-scroll" tabindex="0" aria-label="Pulse history"><table><caption>Pulse history</caption><thead><tr>'+['Pulse',...pins,'Q before','Q+','Operation'].map(t=>'<th scope="col">'+t+'</th>').join('')+'</tr></thead><tbody>'+
      history.map(r=>'<tr>'+[r.pulse,...r.inputs,r.q,r.next,r.rule].map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':
      '<p>Press Clock pulse to start the timing diagram and history.</p>';
  }
}
customElements.define('flip-flop-tool',FlipFlopTool);
