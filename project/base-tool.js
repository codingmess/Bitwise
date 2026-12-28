import {numberBases,convertInteger,divisionSteps} from './base-converter.js';

class BaseConverterTool extends HTMLElement {
  connectedCallback(){
    const app=this.closest('bitwise-app');
    const state=app.baseConverterState ??= {input:'2D',base:16,target:2};
    const options=numberBases.map(([b,name])=>'<option value="'+b+'">'+name+' ('+b+')</option>').join('');
    this.innerHTML='<section class="tt-card ff"><h2>Base converter</h2><div class="ff-controls"><label>Whole number <input class="fsm-bits" spellcheck="false" autocomplete="off"></label><label>Input base <select>'+options+'</select></label></div><p role="status"></p><div class="base-answers"></div><div class="base-work"><h3>1. Expand the place values</h3><p class="base-expansion"></p><h3>2. Divide to find the output digits</h3><label>Show steps for <select>'+options+'</select></label><div class="base-divisions"></div></div></section>';
    const input=this.querySelector('input'),[source,target]=this.querySelectorAll('select');
    input.value=state.input;source.value=state.base;target.value=state.target;
    const update=()=>{
      state.input=input.value;state.base=Number(source.value);state.target=Number(target.value);
      const status=this.querySelector('[role=status]'),answers=this.querySelector('.base-answers'),work=this.querySelector('.base-work');
      let result;
      try{result=convertInteger(state.input,state.base);}
      catch(e){input.setAttribute('aria-invalid','true');status.textContent=e.message;answers.replaceChildren();work.hidden=true;return;}
      input.setAttribute('aria-invalid','false');status.textContent='';work.hidden=false;
      const {value,magnitude,terms,equivalents}=result;
      answers.innerHTML='<div class="tt-scroll"><table><caption>Equivalent values</caption><tbody>'+numberBases.map(([b,label],i)=>'<tr><th scope="row">'+label+' ('+b+')</th><td>'+equivalents[i]+'</td></tr>').join('')+'</tbody></table></div>';
      this.querySelector('.base-expansion').textContent=(value<0n?'−('+terms.join(' + ')+')':terms.join(' + '))+' = '+value+' in decimal.';
      const rows=divisionSteps(magnitude,state.target);
      this.querySelector('.base-divisions').innerHTML='<div class="tt-scroll"><table><caption>Divide the magnitude by '+state.target+'</caption><thead><tr><th>Dividend</th><th>Quotient</th><th>Remainder digit</th></tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div><p>Read the remainder digits from bottom to top'+(value<0n?' and restore the minus sign':'')+' to get <strong>'+value.toString(state.target).toUpperCase()+'</strong>.</p>';
    };
    input.oninput=source.onchange=target.onchange=update;
    update();
  }
}
customElements.define('base-converter-tool',BaseConverterTool);
