export const ffPins = {JK:['J','K'], SR:['S','R'], D:['D'], T:['T']};

export function clockFlipFlop(type, q, a, b) {
  const hold = {next:q, rule:'Hold'};
  const toggle = {next:q === 'X' ? 'X' : 1-q, rule:'Toggle'};
  if (type === 'D') return {next:a, rule:'Capture D'};
  if (type === 'T') return a ? toggle : hold;
  if (a && b) return type === 'JK' ? toggle : {next:'X', rule:'Invalid SR input'};
  if (a) return {next:1, rule:'Set'};
  if (b) return {next:0, rule:'Reset'};
  return hold;
}

// Each sample has three equal intervals: clock low, high, then low.
// The output changes at the start of the high interval.
export function ffWaveform(type, history) {
  const recent = history.slice(-8);
  const pins = ffPins[type];
  const signals = ['CLK',...pins,'Q'];
  const left=42, step=24, width=left+recent.length*3*step+8;
  const rows=signals.map((name,row)=>{
    const mid=36+row*34, y=bit=>bit==='X'?mid:mid+(bit?-8:8);
    const parts=['<text x="2" y="'+(mid+4)+'">'+name+'</text>'];
    let previous;
    recent.forEach((record,i)=>{
      const bit=record.inputs[pins.indexOf(name)];
      const samples=name==='CLK'?[0,1,0]:name==='Q'?[record.q,record.next,record.next]:[bit,bit,bit];
      samples.forEach((level,j)=>{
        const x=left+(3*i+j)*step;
        if(previous!==undefined && previous!==level) parts.push('<path d="M'+x+' '+y(previous)+'V'+y(level)+'"/>');
        parts.push('<path '+(level==='X'?'stroke-dasharray="3 3" ':'')+'d="M'+x+' '+y(level)+'h'+step+'"/>');
        if(level==='X' && (j===0 || previous!=='X'))parts.push('<text x="'+(x+3)+'" y="'+(mid-4)+'">X</text>');
        previous=level;
      });
    });
    return '<g class="'+(name==='Q'?'ff-q':'')+'">'+parts.join('')+'</g>';
  });
  const guides=recent.map((r,i)=>{
    const x=left+(3*i+1)*step;
    return '<text x="'+x+'" y="13" text-anchor="middle">'+r.pulse+'</text><line x1="'+x+'" x2="'+x+'" y1="18" y2="'+(34*signals.length+18)+'"/>';
  });
  return '<svg role="img" aria-label="Timing diagram, pulses '+recent[0].pulse+' to '+recent.at(-1).pulse+'. Values are listed in the history table." viewBox="0 0 '+width+' '+(34*signals.length+23)+'" width="'+width+'" height="'+(34*signals.length+23)+'">'+guides.join('')+rows.join('')+'</svg>';
}
