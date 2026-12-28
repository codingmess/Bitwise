import {generateTruthTable} from './truth-table.js';

class TruthTableTool extends HTMLElement {
  connectedCallback() {
    this.innerHTML = '<section class="tt-card"><h2>Truth table generator</h2><form><label for="tt-expression">Boolean expression</label><div class="tt-controls"><input id="tt-expression" maxlength="256" spellcheck="false" autocomplete="off" aria-describedby="tt-help"><button class="resume">Generate table</button></div><p id="tt-help">Use !A or A&#39; for NOT, &amp; for AND, ^ for XOR, and | for OR. Use parentheses to group terms.</p></form><button type="button" class="textbtn tt-example">Try a half adder</button><p role="status"></p><div class="tt-scroll" tabindex="0" aria-label="Truth table results"></div></section>';
    const input = this.querySelector('input');
    input.value = this.closest('bitwise-app')?.truthExpression ?? 'F = A & (B | C)';
    input.oninput = () => {
      this.generated = null;
      this.closest('bitwise-app').practiceTruthTable=this.generated;
      this.closest('bitwise-app').truthExpression = input.value;
      this.querySelector('.tt-scroll').replaceChildren();
      this.querySelector('[role=status]').textContent = 'Generate the table for your edited expression.';
    };
    this.querySelector('form').onsubmit = event => {
      event.preventDefault();
      this.generate(input.value);
    };
    this.querySelector('.tt-example').onclick = () => {
      input.value = 'SUM = A ^ B; CARRY = A & B';
      this.closest('bitwise-app').truthExpression = input.value;
      this.generate(input.value);
    };
    this.generate(input.value);
  }
  generate(source) {
    const box = this.querySelector('.tt-scroll');
    const status = this.querySelector('[role=status]');
    box.replaceChildren();
    try {
      this.generated = generateTruthTable(source);
      const {columns,rows,outputCount} = this.generated;
      const table = document.createElement('table');
      table.createCaption().textContent = source;
      const header = table.createTHead().insertRow();
      for (const name of columns) {
        const cell = document.createElement('th');
        cell.scope = 'col';
        cell.textContent = name;
        header.append(cell);
      }
      const body = table.createTBody();
      for (const values of rows) {
        const row = body.insertRow();
        values.forEach((value,i)=>{
          const cell = row.insertCell();
          cell.textContent = String(value);
          if (i >= columns.length-outputCount) cell.className = 'tt-output';
        });
      }
      box.append(table);
      status.textContent = rows.length + (rows.length===1?' combination':' combinations');
    } catch(error) {
      this.generated = null;
      status.textContent = error.message;
    }
    this.closest('bitwise-app').practiceTruthTable=this.generated;
  }
}
customElements.define('truth-table-tool',TruthTableTool);
