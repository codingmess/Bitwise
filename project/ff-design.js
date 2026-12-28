import {ffPins,clockFlipFlop} from './flip-flop.js';
import {minimizeMap} from './kmap.js';

export function excitation(type,q,next){
  if(next==='X')return ffPins[type].map(()=>'X');
  if(type==='D')return [next];
  if(type==='T')return [q^next];
  if(type==='JK')return q?['X',1-next]:[next,'X'];
  if(q!==next)return [next,1-next];
  return q?['X',0]:[0,'X'];
}

export function conversion(available,target){
  const names=[...ffPins[target],'Q'];
  const rows=Array.from({length:2**names.length},(_,index)=>{
    const bits=names.map((_,i)=>(index>>(names.length-i-1))&1);
    const q=bits.at(-1);
    const {next}=clockFlipFlop(target,q,...bits.slice(0,-1));
    return {bits,next,drive:excitation(available,q,next)};
  });
  const maps=ffPins[available].map((pin,i)=>{
    const values=rows.map(row=>row.drive[i]);
    return {pin,values,...minimizeMap(names,values)};
  });
  return {available,target,names,rows,maps};
}

