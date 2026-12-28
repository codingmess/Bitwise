import {clockFlipFlop} from './flip-flop.js';

export const countWord = (value,width=3) => value.toString(2).padStart(width,'0');

export function counterTransition(state,direction,type,modulus=8){
  const width=Math.ceil(Math.log2(modulus));
  const desired=(state+(direction==='Up'?1:modulus-1))%modulus;
  let next=0;
  const stages=Array.from({length:width},(_,i)=>{
    const q=(state>>i)&1;
    const enabled=q^((desired>>i)&1);
    const input=type==='D'?q^enabled:enabled;
    const result=clockFlipFlop(type,q,input,input).next;
    next|=result<<i;
    return {q,input,enabled};
  });
  return {state,next,stages,direction,modulus};
}

export function counterDiagram(record,type){
  const wire=d=>'<path d="'+d+'"/>';
  const label=(x,y,s)=>'<text x="'+x+'" y="'+y+'">'+s+'</text>';
  const width=record.stages.length*190+15;
  let drawing=label(36,201,'CLK')+wire('M56 197H'+(89+190*(record.stages.length-1)));
  record.stages.forEach(({q,input,enabled},i)=>{
    const x=16+190*i;
    const term='Q'+i+' XOR next'+i;
    drawing+=label(x+72,20,'E'+i+' = '+term)+label(x+72,41,'Enable = '+enabled);
    drawing+=label(x+73,64,type==='D'?'Q'+i+' XOR E'+i:'E'+i);
    drawing+=wire('M'+(x+73)+' 70v15')+'<rect x="'+(x+16)+'" y="85" width="114" height="80"/>';
    drawing+=label(x+73,106,type==='JK'?'J = K = '+input:type+' = '+input)+label(x+72,139,type+' FF');
    drawing+=wire('M'+(x+130)+' 132h16')+label(x+163,136,'Q'+i+'='+q);
    drawing+=wire('M'+(x+73)+' 197v-32l-5 0 5 -8 5 8h-5');
    drawing+='<circle cx="'+(x+73)+'" cy="197" r="2"/>';
  });
  return '<svg viewBox="0 0 '+width+' 214" width="'+width+'" height="214" role="img" aria-label="'+record.stages.length+' '+type+' flip-flops share one rising-edge clock. Enable equations and current input values are shown above each stage.">'+drawing+'</svg>';
}

export function counterTiming(history){
  const recent=history.slice(-8), start=42, step=21;
  const width=start+recent.length*step*3+5;
  const bits=recent[0].stages.length,height=55+bits*35;
  let grid='', traces='';
  recent.forEach((r,i)=>{
    const x=start+(3*i+1)*step;
    grid+='<text x="'+x+'" y="13" text-anchor="middle">'+r.pulse+'</text><line x1="'+x+'" x2="'+x+'" y1="18" y2="'+(height-6)+'"/>';
  });
  ['CLK',...Array.from({length:bits},(_,i)=>'Q'+(bits-i-1))].forEach((name,row)=>{
    const mid=35+row*35;
    let path='';
    recent.forEach((r,i)=>{
      const shift=bits-row;
      const samples=row===0?[0,1,0]:[(r.state>>shift)&1,(r.next>>shift)&1,(r.next>>shift)&1];
      samples.forEach((v,j)=>{
        const x=start+(i*3+j)*step,y=mid+(v?-8:8);
        path+=(path?'V'+y:'M'+x+' '+y)+'H'+(x+step);
      });
    });
    traces+='<text x="2" y="'+(mid+4)+'">'+name+'</text><path d="'+path+'"/>';
  });
  return '<svg role="img" aria-label="Clock and output timing traces. Exact states appear in pulse history." width="'+width+'" height="'+height+'" viewBox="0 0 '+width+' '+height+'">'+grid+traces+'</svg>';
}
