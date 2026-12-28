const ttPrecedence = {'|':1, '^':2, '&':3};

export function generateTruthTable(source) {
  if (source.length > 256) throw Error('Use at most 256 characters.');
  const inputs = new Set();
  const steps = new Map();
  const outputs = new Map();
  const parts = source.split(';');
  for (const part of parts) {
    const tokens = part.match(/[A-Za-z][A-Za-z0-9_]*|[^\s]/g) || [];
    let position = 0;
    const identifier = token => typeof token === 'string' && /^[A-Za-z][A-Za-z0-9_]*$/.test(token);
    let name = 'F';
    if (identifier(tokens[0]) && tokens[1] === '=') {
      name = tokens[0];
      position = 2;
    } else if (parts.length > 1) throw Error('Give each output a name, such as SUM = A ^ B; CARRY = A & B.');
    if (outputs.has(name)) throw Error('Give each output a different name.');
    function operation(op, left, right) {
      const label = right ? '(' + left.label + ' ' + op + ' ' + right.label + ')' : '!' + left.label;
      const node = {op,left,right,label};
      steps.set(label,node);
      return node;
    }
    function expression(minimum = 1) {
      const token = tokens[position++];
      let left;
      if (token === '!') {
        if (position >= tokens.length) throw Error('NOT needs an input. Try !A or !(A & B).');
        left = operation('!',expression(4));
      }
      else if (token === '(') {
        left = expression();
        if (tokens[position++] !== ')') throw Error('A closing parenthesis is missing.');
      } else if (identifier(token)) {
        inputs.add(token);
        left = {label:token};
      } else if (token === '1' || token === '0') left = {label:token};
      else throw Error('Expected an input name, 0, 1, !, or an opening parenthesis.');
      while (["!", "'", "′", "’"].includes(tokens[position])) {
        position++;
        left = operation('!',left);
      }
      while ((ttPrecedence[tokens[position]] || 0) >= minimum) {
        const op = tokens[position++];
        left = operation(op,left,expression(ttPrecedence[op]+1));
      }
      return left;
    }
    const root = expression();
    if (position !== tokens.length) throw Error('Unexpected token "' + tokens[position] + '". Check the operators and parentheses.');
    outputs.set(name,root);
  }
  if (inputs.size > 8) throw Error('Use up to eight inputs (256 rows).');
  const names = [...inputs].sort();
  const roots = new Set([...outputs.values()].map(n=>n.label));
  const middle = [...steps.keys()].filter(label=>!roots.has(label));
  const columns = [...names,...middle,...outputs.keys()];
  const rows = Array.from({length:2**names.length},(_,row)=>{
    const values = new Map([['0',0],['1',1]]);
    names.forEach((name,i)=>values.set(name,(row >> (names.length-1-i)) & 1));
    for (const [label,node] of steps) {
      const a = values.get(node.left.label);
      const b = node.right && values.get(node.right.label);
      const value = node.op === '!' ? 1-a : node.op === '&' ? a&b : node.op === '^' ? a^b : a|b;
      values.set(label,value);
    }
    return [...names,...middle,...[...outputs.values()].map(n=>n.label)].map(k=>values.get(k));
  });
  return {columns,rows,outputCount:outputs.size,inputNames:names};
}
