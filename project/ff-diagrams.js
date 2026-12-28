// IEC rectangular logic symbols. Repeated input labels are named nets.
const fdText=(x,y,s)=>'<text x="'+x+'" y="'+y+'">'+s+'</text>';
const fdWire=d=>'<path d="'+d+'"/>';
const fdBox=(x,y,w,h)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>';
const fdSvg=(w,h,body,title)=>'<div class="fd-svg"><svg role="img" aria-label="'+title+'" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'"><title>'+title+'</title>'+body+'</svg></div>';

export function pinDiagram(type,pins,inputs,q){
  let s=fdBox(145,12,120,112)+fdText(203,36,type);
  pins.forEach((p,i)=>{
    const y=52+24*i;
    s+=fdText(54,y+4,p+' = '+inputs[i])+fdWire('M85 '+y+'H145')+fdText(161,y+4,p);
  });
  s+=fdText(54,110,'CLK')+fdWire('M85 106H145 M145 100l9 6 -9 6')+fdText(249,64,'Q')+fdWire('M265 60H322')+fdText(348,64,String(q));
  return fdSvg(390,138,s,'Rising-edge '+type+' flip-flop symbol and live pin values');
}

export function conversionDiagram(design){
  let y=20,s='',outputs=[];
  for(const map of design.maps){
    const terms=map.groups.length?map.groups:[{mask:0,bits:0,term:'0'}];
    const centers=[];
    for(const g of terms){
      const literals=design.names.flatMap((name,i)=>{
        const bit=1<<(design.names.length-i-1);
        return g.mask&bit?[{name,invert:!(g.bits&bit)}]:[];
      });
      if(!literals.length)literals.push({name:g.term,invert:false});
      const height=literals.length*28,center=y+height/2;
      centers.push(center);
      literals.forEach(({name,invert},j)=>{
        const line=y+j*28+14;
        s+=fdText(32,line+4,name)+fdWire('M54 '+line+'H85');
        if(invert)s+=fdWire('M85 '+(line-8)+'l18 8 -18 8z')+'<circle cx="107" cy="'+line+'" r="4"/>';
        s+=fdWire('M'+(invert?111:85)+' '+line+'H155');
      });
      if(literals.length>1)s+=fdBox(155,y+2,55,height-4)+fdText(182,center+4,'AND');
      else s+=fdWire('M155 '+center+'H210');
      y+=height+16;
    }
    const first=centers[0],last=centers.at(-1),out=(first+last)/2;
    centers.forEach(c=>{s+=fdWire('M210 '+c+'H250');});
    if(centers.length>1)s+=fdBox(250,first-10,50,last-first+20)+fdText(275,out+4,'OR');
    else s+=fdWire('M250 '+out+'H300');
    s+=fdWire('M300 '+out+'H365');
    outputs.push([map.pin,out]);y+=8;
  }
  const top=4,clk=y+12,qy=(top+clk)/2;
  s+=fdBox(365,top,108,clk+18)+fdText(424,top+16,design.available+' FF');
  outputs.forEach(([pin,h])=>{s+=fdText(379,h+5,pin);});
  s+=fdText(302,clk+4,'CLK')+fdWire('M325 '+clk+'H365 M365 '+(clk-5)+'l9 5 -9 5')+fdText(458,qy+4,'Q')+fdWire('M473 '+qy+'H509')+fdText(532,qy+4,'Q');
  return fdSvg(560,clk+39,s,design.available+' to '+design.target+' conversion using the minimized pin equations');
}

export function masterDiagram(high,m,q){
  let s=fdBox(100,18,124,95)+fdBox(316,18,122,95);
  s+=fdText(162,40,'SR master')+fdText(376,40,'D slave')+fdText(161,69,high?'OPEN':'CLOSED')+fdText(378,69,high?'CLOSED':'OPEN');
  s+=fdText(28,49,'J · Q̅')+fdText(28,80,'K · Q')+fdWire('M56 45H100 M56 76H100 M224 57H316 M438 57H488')+fdText(271,49,'M = '+m)+fdText(520,62,'Q = '+q);
  s+=fdText(37,146,'CLK = '+Number(high))+fdWire('M80 142H260 M161 142V113 M260 134l18 8 -18 8z')+'<circle cx="282" cy="142" r="4"/>'+fdWire('M286 142H378V113');
  return fdSvg(560,166,s,'Master slave circuit: J AND Q complement and K AND Q drive the master set and reset; inverted clock enables the slave');
}
