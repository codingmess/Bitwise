export const gates = {
 AND: {run:(a,b)=>a&b, text:'High when both inputs are high.'}, OR:{run:(a,b)=>a|b,text:'High when either input is high.'},
 NOT:{run:a=>1-a,text:'Inverts a single input.'}, NAND:{run:(a,b)=>1-(a&b),text:'Low only when both inputs are high.'},
 NOR:{run:(a,b)=>1-(a|b),text:'High only when both inputs are low.'}, XOR:{run:(a,b)=>a^b,text:'High when the inputs differ.'},
 XNOR:{run:(a,b)=>1-(a^b),text:'High when the inputs match.'}
};
export const halfAdder=()=>[{id:'G1',type:'XOR',pins:['A','B'],name:'SUM'},{id:'G2',type:'AND',pins:['A','B'],name:'CARRY'}];
export function evaluate(inputs,nodes){const values={...inputs}; for(const g of nodes) values[g.id]=gates[g.type].run(...g.pins.map(p=>values[p])); return values;}

