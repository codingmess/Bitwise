import {minimizeMap} from './kmap.js';

class KMapTool extends HTMLElement {
  connectedCallback() {
    const app = this.closest('bitwise-app');
    this.state = app.kmapState ??= {names:['A','B'],values:[0,1,0,1],output:'F',group:0};
    this.innerHTML = '<section class="tt-card km"><h2>K-map solver</h2><div class="km-controls"><label>Manual map <select class="km-size"><option value="2">2 variables</option><option value="3">3 variables</option><option value="4">4 variables</option></select></label><label>Truth-table output <select class="km-source"></select></label><button class="outline km-import">Import output</button></div><p class="km-message" role="status"></p><h3>1. Fill the map</h3><p>Click a cell to cycle through 0, 1 and X (don’t-care). Adjacent labels differ by one bit.</p><div class="km-grid"></div><div class="km-steps"></div></section>';
    this.querySelector('.km-size').onchange = e => {
      const n = Number(e.target.value);
      Object.assign(this.state,{names:['A','B','C','D'].slice(0,n),values:Array(2**n).fill(0),output:'F',group:0});
      this.render();
    };
    this.refreshSources = () => {
      this.source = app.practiceTruthTable;
      const select = this.querySelector('.km-source');
      select.replaceChildren();
      if (this.source) {
        const {columns,outputCount} = this.source;
        columns.slice(-outputCount).forEach((name,i)=>select.add(new Option(name,String(columns.length-outputCount+i))));
      }
      const count = this.source?.inputNames.length;
      this.querySelector('.km-import').disabled = !(count >= 2 && count <= 4);
      this.querySelector('.km-message').textContent = !this.source ? 'Open Truth table generator in Practice and generate a table to import its output here.' :
        count < 2 || count > 4 ? 'Import supports truth tables with 2 to 4 inputs.' : '';
    };
    this.querySelector('.km-import').onclick = () => {
      const index = Number(this.querySelector('.km-source').value);
      Object.assign(this.state,{names:[...this.source.inputNames],values:this.source.rows.map(row=>row[index]),output:this.source.columns[index],group:0});
      this.render();
      this.querySelector('.km-message').textContent = 'Imported '+this.state.output+'.';
    };
    this.refreshSources();
    this.render();
  }
  render() {
    const {names,values,output} = this.state;
    const {groups,expression} = minimizeMap(names,values);
    this.state.group = Math.min(this.state.group,Math.max(0,groups.length-1));
    const active = groups[this.state.group];
    this.querySelector('.km-size').value = String(names.length);
    const rBits = Math.floor(names.length/2), cBits = names.length-rBits;
    const gray = n=>n===1?[0,1]:[0,1,3,2];
    const rows=gray(rBits), cols=gray(cBits);
    const binary=(v,n)=>v.toString(2).padStart(n,'0');
    const grid=this.querySelector('.km-grid');
    grid.innerHTML='<table><caption>Rows: '+names.slice(0,rBits).join(', ')+' · Columns: '+names.slice(rBits).join(', ')+'</caption><thead><tr><td></td>'+cols.map(c=>'<th scope="col">'+binary(c,cBits)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr><th scope="row">'+binary(r,rBits)+'</th>'+cols.map(c=>{
      const i=(r<<cBits)|c, selected=active?.cells.includes(i);
      return '<td><button data-cell="'+i+'" class="'+(selected?'km-hit':'')+'" aria-label="Minterm '+i+', value '+values[i]+(selected?', selected group':'')+'"><small>m'+i+'</small>'+values[i]+'</button></td>';
    }).join('')+'</tr>').join('')+'</tbody></table>';
    grid.onclick=e=>{
      const button=e.target.closest('[data-cell]');if(!button)return;
      const i=Number(button.dataset.cell);
      values[i]=values[i]===0?1:values[i]===1?'X':0;
      this.state.group=0;this.render();grid.querySelector('[data-cell="'+i+'"]').focus();
    };
    const steps=this.querySelector('.km-steps');
    let detail='There are no required 1s. Choose 0 for the output.';
    if(active){
      const wraps=(axis,shift,mask)=>{
        const coords=new Set(active.cells.map(i=>axis.indexOf((i>>shift)&mask)));
        return coords.size<axis.length && coords.has(0) && coords.has(axis.length-1);
      };
      const edges=[];
      if(wraps(rows,cBits,(1<<rBits)-1))edges.push('top and bottom');
      if(wraps(cols,0,(1<<cBits)-1))edges.push('left and right');
      detail='Highlighted cells: '+active.cells.map(i=>'m'+i).join(', ')+'. ';
      if(edges.length)detail+='This group wraps across the '+edges.join(' and ')+' edges. ';
      detail+=active.fixed.length?'Fixed: '+active.fixed.join(', ')+'. ':'All inputs vary. ';
      if(active.varying.length)detail+='Drop '+active.varying.join(', ')+'. ';
      detail+='Group term: '+active.term+'.';
    }
    steps.innerHTML='<h3>2. Inspect the groups</h3><div class="km-buttons">'+groups.map((g,i)=>'<button class="outline" data-group="'+i+'" aria-pressed="'+(this.state.group===i)+'">Group '+(i+1)+'</button>').join('')+'</div><p>'+detail+'</p><h3>3. Combine the terms with OR</h3><code></code>';
    steps.querySelector('code').textContent=output+' = '+expression;
    steps.onclick=e=>{
      const b=e.target.closest('[data-group]');if(!b)return;
      this.state.group=Number(b.dataset.group);this.render();steps.querySelector('[data-group="'+this.state.group+'"]').focus();
    };
  }
}
customElements.define('kmap-tool',KMapTool);
