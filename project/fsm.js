export function detectorMachine(mode) {
  const pattern='11011', moore=mode==='Moore';
  const states=Array.from({length:pattern.length+Number(moore)},(_,i)=>{
    const edges=[0,1].map(bit=>{
      const suffix=pattern.slice(0,i)+bit;
      const detected=suffix.endsWith(pattern);
      let to=Math.min(suffix.length,moore?pattern.length:pattern.length-1);
      while(!suffix.endsWith(pattern.slice(0,to)))to--;
      return {to,out:Number(detected)};
    });
    return {name:'S'+i,out:Number(i===pattern.length),edges};
  });
  return {mode,states,start:0};
}

export function traceMachine(machine,bits) {
  if(!/^[01]*$/.test(bits))throw Error('Use only 0 and 1 in the input sequence.');
  let current=machine.start;
  return Array.from(bits,(bit,i)=>{
    const from=current,edge=machine.states[from].edges[Number(bit)];
    current=edge.to;
    return {step:i+1,bit,from,to:current,out:machine.mode==='Moore'?machine.states[current].out:edge.out};
  });
}

export function machineDiagram(machine,current,last) {
  const n=machine.states.length,radius=Math.max(100,n*22),center=radius+94,size=center*2;
  const points=machine.states.map((_,i)=>{
    const a=2*Math.PI*i/n-Math.PI/2;
    return {x:center+radius*Math.cos(a),y:center+radius*Math.sin(a)};
  });
  let edges='',nodes='';
  machine.states.forEach((state,i)=>{
    const p=points[i],groups=new Map();
    state.edges.forEach((e,b)=>{
      if(!groups.has(e.to))groups.set(e.to,[]);
      groups.get(e.to).push(machine.mode==='Moore'?String(b):b+'/'+e.out);
    });
    for(const [to,labels] of groups){
      const t=points[to];
      let d,x,y;
      if(i===to){
        const ux=(p.x-center)/radius,uy=(p.y-center)/radius;
        const pos=(along,side)=>(p.x+along*ux-side*uy)+' '+(p.y+along*uy+side*ux);
        d='M'+pos(19,-13)+' C'+pos(69,-48)+' '+pos(69,48)+' '+pos(21,14);
        x=p.x+65*ux;y=p.y+65*uy;
      }else{
        const dx=t.x-p.x,dy=t.y-p.y,len=Math.hypot(dx,dy);
        const cx=(p.x+t.x)/2-32*dy/len,cy=(p.y+t.y)/2+32*dx/len;
        const offset=(point,r)=>{const l=Math.hypot(cx-point.x,cy-point.y);return {x:point.x+r*(cx-point.x)/l,y:point.y+r*(cy-point.y)/l};};
        const a=offset(p,25),b=offset(t,29);
        d='M'+a.x+' '+a.y+' Q'+cx+' '+cy+' '+b.x+' '+b.y;
        x=(a.x+2*cx+b.x)/4;y=(a.y+2*cy+b.y)/4;
      }
      const hot=last?.from===i&&last.to===to;
      edges+='<g class="'+(hot?'fsm-hot':'')+'"><path d="'+d+'" marker-end="url(#fsm-arrow)"/><text x="'+x+'" y="'+(y-4)+'">'+labels.join(', ')+'</text></g>';
    }
    nodes+='<g class="'+(current===i?'fsm-hot':'')+'"><circle cx="'+p.x+'" cy="'+p.y+'" r="24"/><text x="'+p.x+'" y="'+(p.y+4)+'">'+state.name+(machine.mode==='Moore'?'/'+state.out:'')+'</text></g>';
  });
  const s=points[machine.start];
  return '<svg role="img" aria-label="State diagram. The editable transition table gives every connection." viewBox="0 0 '+size+' '+size+'"><defs><marker id="fsm-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><polygon points="0,0 10,5 0,10"/></marker></defs>'+edges+'<text x="'+(s.x-58)+'" y="'+(s.y-9)+'">start</text><path d="M'+(s.x-70)+' '+s.y+'h42" marker-end="url(#fsm-arrow)"/>'+nodes+'</svg>';
}
