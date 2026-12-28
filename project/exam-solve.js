import {minimizeMap} from './kmap.js';
import {escapeHTML} from './format.js';
import {simTag} from './sim.js';

const xTable=(head,rows,cls='')=>'<div class="table-scroll"><table class="'+cls+'">'+(head?'<tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr>':'')+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</table></div>';
const xBits=(n,width)=>n.toString(2).padStart(width,'0');
const xList=text=>text&&text!=='-'?text.split(',').map(Number):[];
const xTerm=t=>t.split(' & ').map(l=>l.startsWith('!')?l.slice(1)+'′':l).join('');
function xSOP(names,values){const groups=minimizeMap(names,values).groups;return groups.length?groups.map(g=>g.term==='1'?'1':xTerm(g.term)).join(' + '):'0';}
// POS comes from minimising the zeros, then complementing every literal.
function xPOS(names,values){
  const flipped=values.map(v=>v==='X'?'X':1-v),groups=minimizeMap(names,flipped).groups;
  if(!groups.length)return '1';
  return groups.map(g=>g.term==='1'?'0':'('+g.term.split(' & ').map(l=>l.startsWith('!')?l.slice(1):l+'′').join(' + ')+')').join('');
}
const xValues=(size,ones,dc)=>Array.from({length:size},(_,i)=>ones.includes(i)?1:dc.includes(i)?'X':0);

function xKmap(names,values){
  const n=names.length;
  if(n===5)return '<p>'+names[0]+' = 0</p>'+xKmap(names.slice(1),values.slice(0,16))+'<p>'+names[0]+' = 1</p>'+xKmap(names.slice(1),values.slice(16));
  const rb=Math.floor(n/2),cb=n-rb,gray=b=>b===1?[0,1]:[0,1,3,2];
  const rows=gray(rb||1),cols=gray(cb);
  return '<div class="km-grid">'+xTable([names.slice(0,rb).join('')+' \\ '+names.slice(rb).join(''),...cols.map(c=>xBits(c,cb))],
    rows.map(r=>['<b>'+xBits(r,rb)+'</b>',...cols.map(c=>{const i=(r<<cb)|c;return '<span class="cell v'+values[i]+'">'+values[i]+'<sub>'+i+'</sub></span>';})]),'km')+'</div>';
}

// Quine–McCluskey with every column shown, then the prime implicant chart.
function xTabulate(names,ones,dc){
  const n=names.length,ones1=s=>[...s].filter(c=>c==='1').length;
  let column=[...ones,...dc].sort((a,b)=>a-b).map(m=>({p:xBits(m,n),m:[m]}));
  const primes=[],steps=[];
  while(column.length){
    const next=new Map(),used=new Set();
    column.forEach((a,i)=>column.forEach((b,j)=>{
      if(j<=i)return;
      let at=-1;
      for(let k=0;k<n;k++)if(a.p[k]!==b.p[k]){if(at>=0||a.p[k]==='-'||b.p[k]==='-')return;at=k;}
      if(at<0)return;
      const p=a.p.slice(0,at)+'-'+a.p.slice(at+1);used.add(i).add(j);
      if(!next.has(p))next.set(p,{p,m:[...new Set([...a.m,...b.m])].sort((x,y)=>x-y)});
    }));
    steps.push(column.map((t,i)=>[ones1(t.p),t.m.join(','),'<code>'+t.p+'</code>',used.has(i)?'✓':'<b>PI</b>']).sort((a,b)=>a[0]-b[0]));
    column.forEach((t,i)=>{if(!used.has(i))primes.push(t);});
    column=[...next.values()];
  }
  return {primes,steps};
}
const xPattern=(names,p)=>[...p].map((c,i)=>c==='-'?'':c==='1'?names[i]:names[i]+'′').join('')||'1';

function xQM(spec){
  const [vars,list,dcText,flag]=spec.split(/\s+/),names=vars.split(''),ones=xList(list),dc=xList(dcText);
  const values=xValues(1<<names.length,ones,dc),{primes,steps}=xTabulate(names,ones,dc);
  const useful=primes.filter(p=>p.m.some(m=>ones.includes(m)));
  const essential=useful.filter(p=>p.m.some(m=>ones.includes(m)&&useful.filter(q=>q.m.includes(m)).length===1));
  const sop=xSOP(names,values),pos=xPOS(names,values);
  const nand=sop.split(' + ').map(t=>'('+t+')′').join(' · ');
  const nor=(pos.match(/\([^)]*\)/g)||[]).map(t=>t+'′').join(' + ');
  let html='<p><b>Step 1. K-map</b></p>'+xKmap(names,values)+'<p><b>Step 2. Tabulation</b>: combine terms that differ in one bit. ✓ means used, PI means prime implicant.</p>';
  html+=steps.map((rows,i)=>'<details'+(i?'':' open')+'><summary>Column '+(i+1)+'</summary>'+xTable(['Ones','Minterms','Pattern',''],rows)+'</details>').join('');
  html+='<p><b>Step 3. Prime implicant chart</b></p>'+xTable(['Prime implicant',...ones,''],useful.map(p=>[xPattern(names,p.p),...ones.map(m=>p.m.includes(m)?'✕':''),essential.includes(p)?'<b>Essential</b>':'']),'chart');
  const non=primes.filter(p=>!essential.includes(p)).map(p=>xPattern(names,p.p));
  html+='<ul><li>Prime implicants: '+primes.map(p=>xPattern(names,p.p)).join(', ')+'</li><li>Essential: '+(essential.map(p=>xPattern(names,p.p)).join(', ')||'none')+'</li><li>Non-essential: '+(non.join(', ')||'none')+'</li></ul>';
  html+='<p class="answer"><b>Minimum SOP:</b> F = '+sop+'</p>';
  if(flag!=='sop')html+='<p class="answer"><b>Minimum POS:</b> F = '+pos+'</p>';
  html+='<p><b>NAND-only (two levels):</b> F = ['+nand+']′. Draw one NAND per product term, then one NAND that combines them.</p>';
  if(nor)html+='<p><b>NOR-only (two levels):</b> F = ['+nor+']′, one NOR per sum term, then one NOR that combines them.</p>';
  html+='<p class="muted">Complemented inputs need a NOT gate (a NAND or NOR with its inputs tied). Another cover of the same size can also be correct.</p>';
  return html;
}

// Multiplexer realisation: the first k variables drive the select lines.
function xMux(spec){
  const [vars,k,list,dcText]=spec.split(/\s+/),names=vars.split(''),sel=names.slice(0,Number(k)),rest=names.slice(Number(k));
  const ones=xList(list),dc=xList(dcText),values=xValues(1<<names.length,ones,dc),size=1<<rest.length;
  const rows=Array.from({length:1<<sel.length},(_,i)=>{
    const part=values.slice(i*size,(i+1)*size);
    return ['I'+i,xBits(i,sel.length),part.map((v,j)=>'m'+(i*size+j)+'='+v).join(', '),'<b>'+xSOP(rest,part)+'</b>'];
  });
  return '<p>Use a <b>'+(1<<sel.length)+':1 multiplexer</b> with '+sel.join(', ')+' on the select lines ('+sel[0]+' is the most significant). For each select value, write F in terms of '+rest.join(', ')+'.</p>'+xTable(['Data input',sel.join(''),'Minterms in this block','Connect it to'],rows);
}

const xNeed={
  D:(q,n)=>[n],T:(q,n)=>[q^n],
  JK:(q,n)=>q?['X',n===1?0:1]:[n,'X'],
  SR:(q,n)=>q?(n?['X',0]:[0,1]):(n?[1,0]:[0,'X'])
};
const xPins={D:['D'],T:['T'],JK:['J','K'],SR:['S','R']};
// Synchronous counter design from a count sequence. With "updown", M = 0 counts up and M = 1 counts down.
function xCounter(spec){
  const [type,bitsText,list,mode]=spec.split(/\s+/),bits=Number(bitsText),seq=xList(list),two=mode==='updown';
  const state=['A','B','C','D'].slice(0,bits).reverse();
  const names=two?['M',...state.map(s=>'Q'+s)]:state.map(s=>'Q'+s);
  const next={};
  seq.forEach((s,i)=>{next[s]=seq[(i+1)%seq.length];if(two)next[(1<<bits)+s]=(1<<bits)+seq[(i-1+seq.length)%seq.length];});
  const size=1<<names.length,pins=xPins[type];
  const columns=state.map(()=>pins.map(()=>Array(size).fill('X')));
  const rows=[];
  const order=two?[...seq,...seq.slice().reverse().map(s=>s+(1<<bits))]:seq;
  order.forEach(index=>{
    const q=index%(1<<bits),nq=next[index]%(1<<bits),row=[...(two?[index>>bits]:[]),'<code>'+xBits(q,bits)+'</code>','<code>'+xBits(nq,bits)+'</code>'];
    state.forEach((s,j)=>{const shift=bits-1-j,need=xNeed[type]((q>>shift)&1,(nq>>shift)&1);need.forEach((v,p)=>{columns[j][p][index]=v;row.push(v);});});
    rows.push(row);
  });
  const equations=[];
  state.forEach((s,j)=>pins.forEach((pin,p)=>equations.push([pin+s,xSOP(names,columns[j][p])])));
  const clean=e=>e.replace(/Q([A-D])/g,'Q<sub>$1</sub>');
  let html='<p><b>Flip-flops needed:</b> '+bits+' '+type+' flip-flops, all on the same clock. '+state[0]+' is the most significant bit.'+(two?' M = 0 counts up, M = 1 counts down.':'')+'</p>';
  html+='<p><b>State and excitation table</b> (X = don’t care)</p>'+xTable([...(two?['M']:[]),'Present '+state.join(''),'Next',...state.flatMap(s=>pins.map(p=>p+s))],rows,'exc');
  html+='<p><b>Simplified input equations</b> (unused states are don’t-cares)</p><ul class="eqs">'+equations.map(([n,e])=>'<li class="answer">'+n+' = '+clean(e)+'</li>').join('')+'</ul>';
  if(!two){
    // Where does each unused state go with these equations? That tells us if the counter locks out.
    const value=(column,i,p)=>minimizeMap(names,column).groups.some(g=>(i&g.mask)===g.bits)?1:0;
    const unused=[...Array(size).keys()].filter(i=>!seq.includes(i));
    if(unused.length){
      const step=i=>state.reduce((out,s,j)=>{const q=(i>>(bits-1-j))&1,a=value(columns[j][0],i),b=pins.length>1?value(columns[j][1],i):0;
        const n=type==='D'?a:type==='T'?q^a:type==='JK'?(q?1-b:a):(a?1:b?0:q);return (out<<1)|n;},0);
      const lines=unused.map(u=>{let x=u,path=[xBits(u,bits)];for(let k=0;k<size&&!seq.includes(x);k++){x=step(x);path.push(xBits(x,bits));}return {path:path.join(' → '),ok:seq.includes(x)};});
      html+='<p><b>Unused states:</b> '+lines.map(l=>l.path).join('; ')+'. '+(lines.every(l=>l.ok)?'Every one returns to the sequence, so the counter is self-starting.':'At least one never returns (lock-out), so add clear/preset logic or design those states to go to a used state.')+'</p>';
    }
  }
  html+='<p><b>Circuit to draw:</b> '+bits+' flip-flops with a common clock; feed each input from the gates in the equations above.</p>';
  return html;
}

const xStates={a:['f','b',0,0],b:['d','c',0,0],c:['f','e',0,0],d:['g','a',1,0],e:['d','c',0,0],f:['f','b',1,1],g:['g','h',0,1],h:['g','a',1,0]};
// Rows are [next when x=0, next when x=1, output when x=0, output when x=1].
function xReduce(xStates,start,input){
  let blocks={};Object.entries(xStates).forEach(([s,r])=>(blocks[r[2]+''+r[3]]??=[]).push(s));
  let parts=Object.values(blocks);const history=[parts];
  while(true){
    const where=s=>parts.findIndex(p=>p.includes(s));
    const split=parts.flatMap(p=>{const m={};p.forEach(s=>(m[where(xStates[s][0])+','+where(xStates[s][1])]??=[]).push(s));return Object.values(m);});
    if(split.length===parts.length)break;
    parts=split.sort((a,b)=>a[0]<b[0]?-1:1);history.push(parts);
  }
  const name=s=>parts.find(p=>p.includes(s))[0];
  const table=states=>xTable(['Present','Next, x=0','Next, x=1','Output, x=0','Output, x=1'],states.map(s=>s));
  const run=map=>{let s=start,out='';for(const c of input||''){out+=xStates[s][2+Number(c)];s=map(xStates[s][Number(c)]);}return out;};
  return '<p><b>Given table</b></p>'+table(Object.entries(xStates).map(([s,r])=>[s,...r]))+
    '<p><b>Partitioning</b>: first group states with the same outputs, then split a group whenever its states go to different groups.</p><ol>'+history.map(h=>'<li>'+h.map(p=>'('+p.join(' ')+')').join(' ')+'</li>').join('')+'</ol>'+
    '<p class="answer">Equivalent states: '+(parts.filter(p=>p.length>1).map(p=>p.join(' ≡ ')).join(', ')||'none')+'. '+parts.length+' states remain.</p><p><b>Reduced table</b></p>'+
    table(parts.map(p=>{const r=xStates[p[0]];return [p[0],name(r[0]),name(r[1]),r[2],r[3]];}))+
    (input?'<p><b>Input '+input+' from state '+start+'</b></p>'+xTable(['Machine','Output sequence'],[['Given',run(s=>s)],['Reduced',run(name)]])+'<p>Both machines give the same output, which checks the reduction.</p>':'');
}
// Moore table from the 2024 paper: both output columns are the state's own output.
const xStates2={S0:['S1','S2',0,0],S1:['S3','S5',1,1],S2:['S5','S4',0,0],S3:['S1','S6',1,1],S4:['S5','S2',0,0],S5:['S4','S3',1,1],S6:['S5','S6',0,0]};
function x78(){
  const rows=[];
  for(const [A,B] of [[0,0],[0,1],[1,0],[1,1]])for(const x of [0,1])rows.push([A,B,x,(A&x)|(B&x),(1-A)&x,(A|B)&(1-x)]);
  return xTable(['A','B','X','A(t+1)','B(t+1)','Y'],rows)+xTable(['Present AB','X=0: next / Y','X=1: next / Y'],[0,2,4,6].map(i=>[''+rows[i][0]+rows[i][1],''+rows[i][3]+rows[i][4]+' / '+rows[i][5],''+rows[i+1][3]+rows[i+1][4]+' / '+rows[i+1][5]]));
}
// Transition tables for asynchronous circuits; a stable state (next = present) is circled.
function xAsync(which){
  const cols=[[0,0],[0,1],[1,1],[1,0]];
  const f=which==='73'
    ?{vars:'y1y2',states:[[0,0],[0,1],[1,1],[1,0]],next:(y1,y2,x1,x2)=>[x1|(x1&(1-y2))|(x2&y1),x2|(x1&(1-y1)&y2)|(x1&y1)],z:(y1,y2,x1,x2)=>x2|y1}
    :{vars:'y',states:[[0],[1]],next:(y,x1,x2)=>[(x1&(1-x2))|((x1|(1-x2))&y)],z:(y)=>y};
  const rows=[],zs=[];
  f.states.forEach(s=>{
    rows.push([s.join(''),...cols.map(([a,b])=>{const n=f.next(...s,a,b).join('');return n===s.join('')?'<span class="stable">'+n+'</span>':n;})]);
    zs.push([s.join(''),...cols.map(([a,b])=>f.z(...s,a,b))]);
  });
  const head=[f.vars+' \\ x1x2','00','01','11','10'];
  return '<p><b>Transition table</b> (circled entries are stable)</p>'+xTable(head,rows)+'<p><b>Output map Z</b></p>'+xTable(head,zs)+
    '<p><b>Flow table:</b> name each row (a = first row, b = second, and so on) and replace every binary entry with the letter of that row; keep the circles on the stable entries and write Z beside each.</p>';
}

const xInline=t=>escapeHTML(t).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/\^\{([^}]*)\}/g,'<sup>$1</sup>');
// Small markup used by the exam content: ## heading, - list, 1. steps, | table |, ~~~ code, @solver.
function examRender(text){
  const lines=text.trim().split('\n');let html='',i=0;
  const take=test=>{const out=[];while(i<lines.length&&test(lines[i]))out.push(lines[i++]);return out;};
  while(i<lines.length){
    const line=lines[i];
    if(!line.trim()){i++;continue;}
    if(line.startsWith('@')){
      const [cmd,...rest]=line.slice(1).split(' '),arg=rest.join(' ').trim();i++;
      html+=cmd==='qm'?xQM(arg):cmd==='mux'?xMux(arg):cmd==='ctr'?xCounter(arg):cmd==='sim'?simTag(arg):cmd==='reduce'?xReduce(xStates,'a','01110010011'):cmd==='reduce2'?xReduce(xStates2,'S0'):cmd==='q78'?x78():cmd==='async'?xAsync(arg):'';
    }else if(line.startsWith('## ')){html+='<h4>'+xInline(line.slice(3))+'</h4>';i++;}
    else if(line.startsWith('~~~')){i++;const code=take(l=>!l.startsWith('~~~'));i++;html+='<pre>'+escapeHTML(code.join('\n'))+'</pre>';}
    else if(line.startsWith('- '))html+='<ul>'+take(l=>l.startsWith('- ')).map(l=>'<li>'+xInline(l.slice(2))+'</li>').join('')+'</ul>';
    else if(/^\d+\. /.test(line))html+='<ol>'+take(l=>/^\d+\. /.test(l)).map(l=>'<li>'+xInline(l.replace(/^\d+\. /,''))+'</li>').join('')+'</ol>';
    else if(line.startsWith('|')){const rows=take(l=>l.startsWith('|')).map(l=>l.replace(/^\||\|$/g,'').split('|').map(c=>xInline(c.trim())));html+=xTable(rows[0],rows.slice(1));}
    else{html+='<p>'+xInline(line)+'</p>';i++;}
  }
  return html;
}
export {examRender};
