// Step-by-step animations. Each kind turns its inputs into a list of frames; the player only draws them.
const stepBin=(n,w)=>(n&((1<<w)-1)).toString(2).padStart(w,'0');
function boothFrames(m,q){
  const n=5,mask=63;let A=0,Q=q&31,prev=0,M=m&mask;const out=[];
  const snap=(cycle,text)=>out.push({cycle,text,rows:[['A',stepBin(A,6)],['Q',stepBin(Q,5)],['Q₋₁',String(prev)],['M',stepBin(M,6)]]});
  snap(0,'Start: A = 0, Q holds the multiplier '+q+', M holds '+m+'. A keeps one extra sign bit so −16 also works.');
  for(let i=1;i<=n;i++){
    const pair=(Q&1)+''+prev;
    if(pair==='10'){A=(A-M)&mask;snap(i,'Q₀ Q₋₁ = 10, the start of a run of 1s: subtract M from A.');}
    else if(pair==='01'){A=(A+M)&mask;snap(i,'Q₀ Q₋₁ = 01, the end of a run of 1s: add M to A.');}
    else snap(i,'Q₀ Q₋₁ = '+pair+': no add or subtract.');
    prev=Q&1;Q=((Q>>1)|((A&1)<<4))&31;A=((A>>1)|(A&32))&mask;
    snap(i,'Shift A, Q and Q₋₁ right together, keeping the sign bit of A.');
  }
  let product=((A<<5)|Q)&1023;if(product&512)product-=1024;
  out[out.length-1].text+=' Done: A Q = '+stepBin(product,10)+' = '+product+'.';
  out.result=product;return out;
}
function divisionFrames(dividend,divisor){
  let A=0,Q=dividend;const M=divisor,out=[];
  const snap=(cycle,text)=>out.push({cycle,text,rows:[['A',stepBin(A,5)],['Q',stepBin(Q,4)],['M',stepBin(M,5)]]});
  snap(0,'Start: A = 0, Q holds '+dividend+', M holds '+divisor+'.');
  for(let i=1;i<=4;i++){
    A=((A<<1)|(Q>>3))&31;Q=(Q<<1)&15;snap(i,'Shift A and Q left. The lowest bit of Q is now empty.');
    const t=A-M;
    if(t<0)snap(i,'A − M is negative, so restore: A stays as it was and the empty bit of Q becomes 0.');
    else{A=t;Q|=1;snap(i,'A − M is not negative: keep it and put 1 in Q.');}
  }
  out[out.length-1].text+=' Done: quotient '+Q+', remainder '+A+'.';
  out.result=[Q,A];return out;
}
function cacheFrames(list){
  const lines=new Map(),out=[];let hits=0;
  list.forEach((address,i)=>{
    const tag=address>>11,block=(address>>4)&127,word=address&15,old=lines.get(block),hit=old===tag;
    if(hit)hits++;else lines.set(block,tag);
    out.push({cycle:i+1,hit,text:'Address '+address.toString(16).toUpperCase().padStart(4,'0')+': go to block '+block+' and compare tag '+tag+'. '+(hit?'It matches: a hit.':old===undefined?'The line is empty: a miss, so load the block.':'It holds tag '+old+': a miss, so replace it.')+' Hits so far: '+hits+' of '+(i+1)+'.',
      rows:[['Tag (5)',stepBin(tag,5)],['Block (7)',stepBin(block,7)],['Word (4)',stepBin(word,4)]],
      lines:[...lines].sort((a,b)=>a[0]-b[0])});
  });
  return out;
}
// Add (R3),R1 on a single internal bus: [signals, what happens, who drives the bus, who reads it]
const controlSteps=[
  ['PCout, MARin, Read, Select4, Add, Zin','Send the PC to memory and work out PC + 4.',['PC'],['MAR','Z']],
  ['Zout, PCin, Yin, WMFC','Save the new PC and wait for memory.',['Z'],['PC','Y']],
  ['MDRout, IRin','The instruction arrives and goes into IR.',['MDR'],['IR']],
  ['R3out, MARin, Read','R3 holds the address of the operand.',['R3'],['MAR']],
  ['R1out, Yin, WMFC','Put R1 into Y while memory is being read.',['R1'],['Y']],
  ['MDRout, SelectY, Add, Zin','Add the memory operand to Y.',['MDR'],['Z']],
  ['Zout, R1in, End','Store the sum in R1. The instruction is finished.',['Z'],['R1']]
];
const controlFrames=()=>controlSteps.map(([signals,text,from,to],i)=>({cycle:i+1,text,signals,from,to,rows:[]}));
const stepKinds={
  booth:{title:'Booth’s multiplication',fields:[['Multiplicand (−16 to 15)','-9'],['Multiplier (−16 to 15)','-7']],
    make:v=>{const [a,b]=v.map(Number);return v.every(x=>/^-?\d+$/.test(x.trim()))&&[a,b].every(n=>n>=-16&&n<=15)?boothFrames(a,b):'Enter two whole numbers from −16 to 15.';}},
  division:{title:'Restoring division',fields:[['Dividend (0 to 15)','13'],['Divisor (1 to 15)','7']],
    make:v=>{const [a,b]=v.map(Number);return v.every(x=>/^\d+$/.test(x.trim()))&&a<=15&&b>=1&&b<=15?divisionFrames(a,b):'Enter a dividend from 0 to 15 and a divisor from 1 to 15.';}},
  cache:{title:'Direct-mapped cache: 128 blocks of 16 words',fields:[['Addresses in hex, in order','0120 0124 0920 0128 0121']],
    make:v=>{const list=v[0].trim().split(/[\s,]+/);return list.length<=20&&list.every(x=>/^[0-9a-f]{1,4}$/i.test(x))?cacheFrames(list.map(x=>parseInt(x,16))):'Enter 1 to 20 addresses of up to 4 hex digits.';}},
  control:{title:'Control steps for Add (R3),R1',fields:[],make:controlFrames}
};
const stepTag=kind=>'<step-through data-kind="'+kind+'"></step-through>';
class StepThrough extends HTMLElement{
  connectedCallback(){
    if(this.firstChild)return;
    const k=this.kind=stepKinds[this.dataset.kind];
    this.innerHTML='<figure class="steplab"><figcaption><b>'+k.title+'</b></figcaption>'+
      (k.fields.length?'<form>'+k.fields.map(([label,value])=>'<label>'+label+'<input value="'+value+'" spellcheck="false" autocomplete="off"></label>').join('')+'<button class="quiet-btn">Run with these</button></form>':'')+
      '<p class="step-error" role="alert"></p><div class="step-view"></div><p class="step-text" aria-live="polite"></p>'+
      '<div class="row"><button type="button" class="quiet-btn" data-go="back">Back</button><button type="button" class="primary" data-go="next">Next step</button><button type="button" class="quiet-btn" data-go="play">Play</button><span class="step-count"></span></div></figure>';
    this.querySelector('form')?.addEventListener('submit',e=>{e.preventDefault();this.load();});
    this.addEventListener('click',e=>{
      const go=e.target.closest('[data-go]')?.dataset.go;if(!go)return;
      if(go==='play'){this.timer?this.stop():this.play();return;}
      this.stop();this.show(this.at+(go==='next'?1:-1));
    });
    this.load();
  }
  disconnectedCallback(){this.stop();}
  load(){
    this.stop();
    const frames=this.kind.make([...this.querySelectorAll('input')].map(i=>i.value)),bad=typeof frames==='string';
    this.querySelector('.step-error').textContent=bad?frames:'';
    if(!bad){this.frames=frames;this.show(0);}
  }
  play(){
    if(this.at>=this.frames.length-1)this.show(0);
    this.querySelector('[data-go=play]').textContent='Pause';
    this.timer=setInterval(()=>{this.show(this.at+1);if(this.at>=this.frames.length-1)this.stop();},1500);
  }
  stop(){clearInterval(this.timer);this.timer=null;const b=this.querySelector('[data-go=play]');if(b)b.textContent='Play';}
  show(i){
    const before=this.frames[this.at];
    this.at=Math.max(0,Math.min(i,this.frames.length-1));
    const f=this.frames[this.at],was=new Map(before?.rows||[]);
    let view=f.rows.map(([name,bits])=>'<div class="reg"><span>'+name+'</span><code>'+[...bits].map((c,j)=>'<i class="'+(c==='1'?'one':'')+(was.has(name)&&was.get(name)[j]!==c?' changed':'')+'">'+c+'</i>').join('')+'</code></div>').join('');
    if(f.lines)view+='<table class="step-lines"><tr><th>Cache block</th><th>Stored tag</th></tr>'+f.lines.map(([b,t])=>'<tr><td>'+b+'</td><td>'+t+'</td></tr>').join('')+'</table>';
    if(f.signals)view='<div class="bus-map">'+['PC','MAR','MDR','IR','R1','R3','Y','Z'].map(n=>'<span class="'+(f.from.includes(n)?'from':f.to.includes(n)?'to':'')+'">'+n+'<small>'+(f.from.includes(n)?'sends':f.to.includes(n)?'receives':'&nbsp;')+'</small></span>').join('')+'<b>internal bus</b></div><p class="signals"><code>'+f.signals+'</code></p>';
    this.querySelector('.step-view').innerHTML=view;
    this.querySelector('.step-text').textContent=f.text;
    this.querySelector('.step-count').textContent='Step '+(this.at+1)+' of '+this.frames.length;
    this.querySelector('[data-go=back]').disabled=this.at===0;
    this.querySelector('[data-go=next]').disabled=this.at===this.frames.length-1;
  }
}
customElements.define('step-through',StepThrough);
const lessonSteps={'-1102':'booth','-1103':'division','-5103':'control','-5206':'cache'};
export {boothFrames,divisionFrames,cacheFrames,stepKinds,stepTag,lessonSteps};
