// Original, theme-aware SVG lesson figures. Coordinates are in a 600-unit viewBox.
import {escapeHTML} from './format.js';
const visualLessons={
1101:['Signed place values','bits','1 0 1 1|−8 4 2 1','Read the same four bits as 11 unsigned or −8 + 2 + 1 = −5 signed. Watch how the leading bit changes its contribution.'],
1102:['Shift and add','rows','1011 × 0101|00001011|00101100|00110111','The multiplier has ones at positions 0 and 2. Align those copies of eleven before adding. The result is 55.'],
1103:['Restoring division','flow','23 ÷ 5|5 × 4 = 20|23 − 20 = 3|Q = 4, R = 3','A shifted divisor of 40 would make the remainder negative. Undo that subtraction and try 20. Check that 3 is smaller than 5.'],
1104:['Binary32 field layout','fields','Sign · 1|Exponent · 8|Fraction · 23|0|10000001|0100…','5 = 1.01₂ × 2². Store 2 + 127 = 129. The leading one of a normal number is implicit.'],
1105:['Carry and overflow','rows','0111  (+7)|0001  (+1)|1000  (−8)|V = 1, C = 0','The unsigned sum fits. As a signed four-bit number, the result changed sign because +8 is outside the range.'],
1201:['Enabled alarm','alarm','','The upper gate accepts either sensor. The enable line then decides whether that request can reach the alarm.'],
1202:['Absorption by grouping','gate','','F = AB + AB′. Trace the two complementary paths. Exactly one is active when A is high, so F = A.'],
1203:['K-map wraparound','map','','Gray order makes the first and last columns neighbours. The four corners keep B and D at zero, giving B′D′.'],
1204:['Variable-entered map','vem','','Each entry is a function of C. The AB = 10 cell holds C′, so it contributes minterm 100 only.'],
1205:['Half adder','half','','The XOR output is the low bit. The AND output is the carry, worth two in the next column.'],
1206:['Cascading four stages','chain','FA₀|FA₁|FA₂|FA₃','Carries travel from low to high significance. With 1111 + 0001, the last stage must wait for all three earlier carries.'],
1207:['4-to-1 multiplexer','mux','','Treat S1 as the high select bit. For 10, only D2 reaches Y. Try changing the other three lines.'],
2101:['Two half adders and an OR','full','','The first half adder combines A and B. The second adds Cin. Either intermediate carry raises Cout.'],
2102:['One circuit for ADD and SUB','sub','','Mode M drives every B-side XOR and the first carry input. Setting M to one implements A + B′ + 1.'],
2103:['Carry lookahead','carry','','Generate G is high for AB = 11. Otherwise propagate P passes the incoming carry when A and B differ.'],
2104:['Grouped carry logic','flow','P₀ … P₃|Group P|P · C₀|G + P · C₀','Group P is the product of all four propagates. Group G accounts for internally generated carries, so C₄ can be found without waiting for a ripple.'],
2105:['Decimal correction','flow','8 + 7|1111₂|Add 0110|0001 0101','1111 is not a valid decimal digit. Adding six skips the six invalid codes and produces a decimal carry and digit 5.'],
2106:['Magnitude comparison','flow','A2 vs A9|A = A|2 < 9|A2 < A9','Compare the high nibble first. The low comparison is relevant only when the high nibbles match.'],
3101:['Mealy and Moore outputs','models','','The Mealy output has a direct input path. In the Moore model, an input must affect the stored state before it can change the output.'],
3102:['State from a D flip-flop','toggle','','D = Q XOR X. Trace Q back to the XOR. When X is high the new state is the opposite of the old state.'],
3103:['Serial addition','serial','','Each edge stores one carry bit for the next pair of inputs. Add least significant bits first so the stored carry has the correct weight.'],
3104:['Overlapping 101 detector','fsm','','The states remember the longest useful suffix. After 101, the last one already starts the next match. Labels show input / output.'],
3105:['Separating two states','fork','P / 0|Q / 0|R / 1|S / 0','Apply input 1 to P and Q. Their successors output different bits, so the original states cannot be merged even though both output zero.'],
3106:['Gray-coded state cycle','ring','00|01|11|10','Adjacent codes differ in only one position, including the return to 00. Compare the resulting next-state maps before choosing an encoding.'],
3107:['Recovering from unused codes','fork','110|111|000|000','A three-bit MOD-6 machine has two unused states. Assign each an unconditional next state of 000 and verify its actual next-state equations.'],
3201:['Cross-coupled NOR latch','latch','','R drives the upper NOR and S the lower one. A high S forces Q′ low, allowing Q to rise. Feedback holds Q after S returns low.'],
3202:['Transparent D latch','timing','','Q follows D during the high enable interval. The later D transition is ignored while enable is low. Propagation delay is omitted.'],
3203:['Master–slave JK','master','','Complementary enables prevent both latches being transparent together. With J = K = 1 the slave updates once per cycle.'],
3204:['Rising-edge sampling','edge','','At each marked rising edge, copy D into Q. A change between edges cannot alter Q immediately. The trace assumes ideal timing.'],
3205:['Four-bit serial shift','chain','Q₃|Q₂|Q₁|Q₀','All stages sample together. A one entering Q₃ reaches Q₀ after four edges including the entry edge.'],
3206:['Ripple and synchronous clocks','clocks','','In ripple mode each output clocks the next stage. A synchronous counter shares a clock and decides which stages toggle before the edge.'],
3207:['One-hot ring counter','ring','1000|0100|0010|0001','Feed the last stage back to the first. A one-hot seed produces four states. An all-zero seed stays at zero without recovery logic.'],
4101:['Instruction and operand paths','cpu','','An address travels to memory through MAR. Data returns through MDR. An instruction goes to IR, while an operand feeds the datapath.'],
4102:['Clock budget','flow','200 ops|1.25 CPI|250 cycles|312.5 ns','Multiply instruction count by average cycles per instruction, then divide by 800 million cycles per second.'],
4103:['Byte order at consecutive addresses','endian','','Read from the lowest address at the left. Each column stores one byte. The numerical value of the word is unchanged.'],
4104:['Indexed addressing','flow','R1 = 3500|Offset +8|EA = 3508|M[3508]','The address adder finds a location. The memory read obtains the operand. An immediate operand skips the read.'],
4105:['Counted list traversal','rows','1000     +7|1004     −2|1008     +5|SUM     10','Each iteration reads one 32-bit word and advances the pointer by four bytes. The count falls by one, not four.'],
4106:['Descending stack','stack','','Each push decreases SP before writing. A pop reads the top word before increasing SP. The oldest entry has the highest address.'],
4107:['Frame-relative access','frame','','After saving the old FP, use the new FP as a stable origin. SP can move while the argument remains at the same positive offset.'],
4108:['Status flags for 48H + 78H','rows','01001000|01111000|11000000|N=1 Z=0 V=1 C=0','The unsigned sum is 192 with no carry out. Both signed operands are positive but the result has its sign bit set.'],
5101:['Single-bus datapath','bus','','Only one output may drive the shared path. Multiple registers can latch that value. Y holds the first operand while Z holds the result.'],
5102:['Read handshake','read','','The address must be valid before memory can return data. Wait for completion before consuming MDR. The width of the wait is variable.'],
5103:['ADD (R3), R1','flow','R3 → MAR|Read M[R3]|Y + MDR|Z → R1','Fetch the instruction first. During the second read, copy R1 into Y. The address in R3 is never itself added to R1.'],
5104:['Three-bus datapath','three','','Ports A and B read different registers simultaneously. Result bus C returns the ALU output to one selected destination.'],
5105:['Control word sequencing','flow','µPC|Control ROM|µIR|Datapath','The microprogram counter selects a control word. Its fields activate transfers. Condition flags help choose the following microaddress.'],
5201:['Memory hierarchy','hier','','Moving down the hierarchy usually increases capacity and access time. A miss transfers an entire block toward the processor.'],
5202:['SRAM and DRAM cells','ram','','In SRAM, two cross-coupled inverters retain a bit while powered. DRAM senses a small capacitor charge, restores it after reading and refreshes it periodically.'],
5203:['Double data rate','ddr','','Each clock period has two transfer opportunities. If a specification already uses MT/s, the factor of two is included.'],
5204:['8K × 16 from 2K × 8 chips','banks','','A12 and A11 select one bank. A10 through A0 address both chips in that bank. Each chip supplies eight data lines.'],
5205:['A ROM as a truth table','rom','','Each address activates one row. A connection dot represents a stored one in this logical model. Address 10 selects the third word.'],
5206:['Direct-mapped address split','fields','Tag · 9|Line · 3|Offset · 4|000000001|011|0100','With 16-bit address 00B4H, eight lines and 16-byte blocks, line 3 is selected. Compare tag 1 before reading byte 4.'],
5207:['Two-way placement','cache','','Block 10 maps to set 2 in a four-set cache. Compare both valid tags in that set before declaring a miss.'],
5208:['Average access time','flow','Hit: 2 ns|Miss: 10%|Extra: 50 ns|AMAT: 7 ns','All requests pay the lookup cost. Only one in ten pays the additional 50 ns. Count each cost once.']
};
function drawCourseFigure(id){
const [title,k,labels,caption]=visualLessons[id],a=labels.split('|');
let s='',h=238;
const t=(x,y,v,c='',size=16)=>s+='<text x="'+x+'" y="'+y+'" class="'+c+'" font-size="'+size+'">'+escapeHTML(v)+'</text>';
const line=(d,end=false)=>s+='<path d="'+d+'" '+(end?'marker-end="url(#tip'+id+')"':'')+'/>';
const dot=(x,y)=>s+='<circle cx="'+x+'" cy="'+y+'" r="4"/>';
const box=(x,y,w,v,on=false,b=46)=>{s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+b+'" rx="8" class="'+(on?'on':'')+'"/>';t(x+w/2,y+b/2+5,v,on?'lit':'',v.length>11?13:16)};
const gate=(x,y,kind)=>{
 const inv=kind==='NOR',or=inv||kind==='OR'||kind==='XOR';
 s+='<g transform="translate('+x+' '+y+')">';
 line(or?'M0 -24 Q22 0 0 24 Q45 26 64 0 Q45 -26 0 -24Z':'M0 -24 H35 A24 24 0 0 1 35 24 H0 Z');
 if(kind==='XOR')line('M-7 -24 Q15 0 -7 24');
 if(inv)s+='<circle cx="69" cy="0" r="5" class="bubble"/>';
 t(31,4,kind,'',12);s+='</g>';
};
const wave=(name,y,vs)=>{t(65,y,name);let d='';vs.forEach((v,i)=>d+=(i?' V':'M125 ')+(y+(v?-15:15))+' h55');line(d)};
if(k==='bits'){h=150;a[0].split(' ').forEach((x,i)=>{box(62+i*121,28,110,x,!i);t(117+i*121,107,'× '+a[1].split(' ')[i])})}
if(k==='fields'){h=152;const w=id===1104?[100,180,260]:[240,145,155];let x=30;w.forEach((v,i)=>{t(x+v/2,44,a[i]);box(x,62,v-4,a[i+3],i===1);x+=v})}
if(k==='rows'||k==='stack'||k==='frame'){
 let data=a,side=['Start','Step 1','Step 2','Result'];
 if(k==='stack'){data=['First push','Second push','Third push','Next free'];side=['1996','1992','1988 ← SP','1984']}
 if(k==='frame'){data=['Saved R7','Return PC','Old FP','Saved R3'];side=['1988 · FP + 8','1984 · FP + 4','1980 · FP','1976 · SP']}
 if(id===4105)side=['A[0]','A[1]','A[2]','Stored sum'];
 if(id===4108||id===1105)side=['A','+ B','Sum','Flags'];
 data.forEach((v,i)=>{t(145,45+i*50,side[i]);box(240,20+i*50,285,v,i===(k==='rows'?3:2),39)});
}
if(k==='flow'||k==='chain'){h=150;a.forEach((v,i)=>{box(10+i*151,42,126,v,i===3,57);if(i<3)line('M'+(136+i*151)+' 70h23',true);if(k==='chain')t(73+i*151,125,id===1206?'bit '+i:'↑ CLK','muted',13)})}
if(k==='map'||k==='vem'){
 const g=k==='map'?['00','01','11','10']:['0','1'];h=75+g.length*41;t(104,36,k==='map'?'AB / CD':'A / B');
 g.forEach((v,i)=>{t(205+i*93,36,v);t(105,75+i*41,v);g.forEach((_,j)=>{const hit=(i===0||i===3)&&(j===0||j===3);box(160+j*93,51+i*41,89,k==='map'?String(+hit):[['0','C'],['C′','1']][i][j],k==='map'?hit:i===1&&!j,37)})})
}
if(k==='alarm'||k==='carry'||k==='half'||k==='gate'){
 const upper={alarm:'OR',carry:'AND',half:'XOR',gate:'AND'}[k];
 gate(180,62,upper);t(78,54,'A');t(78,80,'B');line('M94 49H'+(k==='half'||k==='alarm'?188:180)+' M94 75H'+(k==='half'||k==='alarm'?188:180));
 if(k==='alarm'){gate(376,111,'AND');line('M244 62H309V98H376 M115 174H309V124H376 M435 111H500',true);t(76,179,'Enable');t(533,116,'Alarm')}
 else{
 gate(180,172,'AND');t(76,164,k==='carry'?'P':'A');t(76,190,k==='carry'?'Cin':k==='gate'?'B′':'B');line('M94 159H180 M94 185H180');
 if(k==='half'){line('M244 62H450',true);line('M239 172H450',true);t(497,67,'Sum');t(497,177,'Carry')}
 else{gate(390,117,'OR');line('M239 62H314V104H398 M239 172H314V130H398 M454 117H515',true);t(549,122,k==='carry'?'Cout':'F');if(k==='carry')t(282,47,'G')}
 }}
if(k==='mux'){h=266;line('M215 20L365 65V175L215 220Z');for(let i=0;i<4;i++){t(97,65+40*i,'D'+i);line('M120 '+(60+i*40)+'H215');t(247,65+i*40,['00','01','10','11'][i],'lit')}line('M365 120H485',true);line('M285 226V199 M322 226V188');t(515,125,'Y');t(285,248,'S1');t(322,248,'S0')}
if(k==='full'){box(105,35,100,'HA 1');box(289,35,100,'HA 2');t(46,53,'A');t(46,77,'B');line('M60 48H105 M60 70H105 M205 58H289 M389 58H500',true);t(246,43,'XOR');t(533,63,'Sum');t(241,110,'Cin');line('M263 105H305V81 M155 81V185H419 M365 81V159H419');gate(410,172,'OR');line('M474 172H510',true);t(548,177,'Cout')}
if(k==='sub'){gate(164,108,'XOR');box(355,42,103,'Adder',true,130);line('M91 95H172 M91 121H172 M228 108H355 M91 61H355 M124 121V195H404V172 M458 108H513',true);dot(124,121);t(67,66,'A');t(67,100,'B');t(67,126,'M');t(307,185,'Cin');t(547,113,'Sum')}
if(k==='models'||k==='master'||k==='serial'||k==='toggle'){
 const v={models:['Input','State','Mealy Y'],master:['J, K','Master','Slave'],serial:['Aᵢ, Bᵢ','Full adder','Carry FF'],toggle:['X','XOR','D flip-flop']}[k];
 v.forEach((x,i)=>box(33+191*i,85,126,x,i===1));line('M159 108H224',true);line('M350 108H415',true);
 if(k==='models'){line('M96 85V37H478V85',true);line('M287 131V184H414',true);box(415,161,126,'Moore Y')}
 if(k==='master'){t(287,161,'CLK high');t(478,161,'CLK low');line('M541 108H566V35H286V85',true);t(422,26,'Q feedback')}
 if(k==='serial'||k==='toggle'){line('M541 108H567V193H287V131',true);t(418,180,k==='serial'?'Carry for next bit':'Q feedback');if(k==='serial'){line('M287 85V45',true);t(287,29,'Sum bit')}else t(559,91,'Q')}
}
if(k==='ring'||k==='fork'){a.forEach((v,i)=>box([95,389,389,95][i],i<2?26:165,116,v,i===0));if(k==='ring'){line('M211 49H389',true);line('M447 72V165',true);line('M389 188H211',true);line('M153 165V72',true)}else{line('M153 72V165',true);line('M447 72V165',true);t(300,124,id===3105?'Input 1':'Next clock')}}
if(k==='fsm'){['Start','1','10'].forEach((v,i)=>box(40+i*207,92,101,v,i===2));line('M141 115H247',true);line('M348 115H454',true);line('M505 92V37H298V92',true);line('M505 138V203H90V138',true);line('M72 92V54H110V92',true);line('M275 138V170H320V138',true);['1 / 0','0 / 0'].forEach((v,i)=>t(192+207*i,104,v));t(403,26,'1 / 1','lit');t(298,225,'0 / 0');t(90,42,'0 / 0');t(298,189,'1 / 0')}
if(k==='latch'){gate(258,56,'NOR');gate(258,182,'NOR');line('M99 43H266 M99 195H266 M332 56H497 M332 182H497 M392 56V87L207 153V169H266 M392 182V153L207 87V69H266');dot(392,56);dot(392,182);t(77,48,'R');t(77,200,'S');t(523,61,'Q');t(523,187,'Q′')}
if(['edge','timing','read','ddr'].includes(k)){
 const clk=[0,1,0,1,0,1,0,1];const w={edge:[['CLK',clk],['D',[0,0,1,1,0,0,1,1]],['Q',[0,0,0,1,1,0,0,1]]],timing:[['EN',[0,1,1,1,0,0,0,0]],['D',[0,0,1,1,1,0,0,0]],['Q',[0,0,1,1,1,1,1,1]]],read:[['Read',[0,1,1,1,1,1,0,0]],['MFC',[0,0,0,0,0,1,0,0]],['Data valid',[0,0,0,0,1,1,1,0]]],ddr:[['CLK',clk],['Data',[0,1,1,0,1,0,0,1]]]}[k];
 w.forEach(([n,y],i)=>wave(n,51+i*64,y));
 if(k==='edge'||k==='ddr')for(let i=1;i<8;i+=k==='ddr'?1:2)s+='<path class="guide" d="M'+(125+55*i)+' 20v180"/>';
 if(k==='ddr')for(let i=1;i<8;i++)t(125+55*i,179,'↑↓'[1-i%2],'lit')
}
if(k==='clocks'){for(let i=0;i<3;i++){box(135+i*142,29,90,'FF '+i);box(135+i*142,131,90,'FF '+i);line('M'+(180+i*142)+' 207V177',true)}line('M91 52H135 M225 52H277 M367 52H419 M91 207H464');t(61,57,'CLK');t(61,212,'CLK');t(300,105,'Ripple above · shared clock below')}
if(k==='cpu'){box(27,30,94,'PC');box(195,30,98,'MAR');box(420,30,139,'Memory',true,160);box(195,144,98,'MDR');box(27,144,94,'IR');line('M121 53H195',true);line('M293 53H420',true);line('M420 167H293',true);line('M195 167H121',true);t(358,40,'Address');t(358,154,'Data');t(159,106,'Instruction fetch','lit')}
if(k==='endian'){h=200;['100','101','102','103'].forEach((x,i)=>{t(215+96*i,36,x);box(171+i*96,54,86,['80','60','40','20'][i],!i);box(171+i*96,118,86,['20','40','60','80'][i],!i)});t(80,82,'Little endian');t(80,146,'Big endian')}
if(k==='bus'){h=270;['PC','MAR','MDR','IR','R1'].forEach((n,i)=>{box(24+i*113,20,95,n);line('M'+(72+i*113)+' 66V105')});line('M24 105H572 M83 105V174 M268 105V134H345V174 M425 105V174 M130 197H300 M375 197H385');t(293,94,'Shared bus','lit');box(36,174,94,'Y');box(300,174,75,'ALU',true);box(385,174,80,'Z');t(295,250,'Y holds operand 1 · Z holds the result')}
if(k==='three'){box(35,39,165,'Register file',false,150);box(363,55,112,'ALU',true,112);line('M200 80H363',true);line('M200 144H363',true);line('M475 111H535V211H112V189',true);t(281,65,'A · R0');t(281,129,'B · R1');t(319,201,'C · R2')}
if(k==='hier'){['Registers','L1 / L2 cache','Main memory','Secondary storage'].forEach((x,i)=>box(224-51*i,15+i*53,152+i*102,x,i===1,43))}
if(k==='banks'){h=300;box(65,76,125,'2:4 decoder',true,128);t(127,56,'A12, A11');line('M127 61V76');for(let i=0;i<4;i++){const y=41+i*56;box(293,y,115,'High byte');box(424,y,115,'Low byte');line('M190 '+(95+29*i)+'H'+(213+i*15)+'V'+(y+23)+'H293',true);t(277,y+12,String(i),'lit',13)}t(395,283,'A10 … A0 shared by all eight chips')}
if(k==='cache'){['Set 0','Set 1','Set 2','Set 3'].forEach((n,i)=>{t(192,46+i*51,n);box(240,18+i*51,134,i===2?'Block 10':'Way 0',i===2);box(389,18+i*51,134,i===2?'Block 14':'Way 1',i===2)});line('M29 143H152',true);t(90,129,'10 mod 4')}
if(k==='rom'){box(65,40,139,'Decoder',false,158);t(129,27,'A1, A0');for(let i=0;i<4;i++){line('M204 '+(60+i*40)+'H515');t(230,52+i*40,['00','01','10','11'][i]);line('M'+(300+60*i)+' 40V204');t(300+60*i,224,'D'+(3-i));for(let j=0;j<4;j++)if(['0011','0101','1001','1110'][i][j]==='1')dot(300+60*j,60+40*i)}}
if(k==='ram'){h=260;t(157,25,'SRAM · 6T','lit');t(442,25,'DRAM · 1T + 1C','lit');
 line('M28 70V201 M274 70V201 M28 138H65 M78 138H109V95H135 M109 138V182H137 M274 138H237 M223 138H201V95H179 M201 138V182H178 M135 77V113L169 95Z M178 164V200L146 182Z M63 124H80 M220 124H239 M71 124V53H230V124 M64 132V144 M78 132V144 M223 132V144 M237 132V144 M64 138H78 M223 138H237');
 s+='<circle class="bubble" cx="174" cy="95" r="5"/><circle class="bubble" cx="141" cy="182" r="5"/>';
 t(151,47,'WL','',13);t(28,62,'BL');t(274,62,'BL′');t(150,234,'Feedback stores Q');
 line('M357 64V195 M357 127H411 M411 116V138 M411 127H450 M450 116V138 M450 127H510V157 M487 157H533 M487 168H533 M510 168V195 M490 195H530 M498 202H522 M505 209H515 M409 106H452 M430 106V65');t(357,55,'BL');t(430,55,'WL');t(547,167,'C');t(451,234,'Charge stores Q')}
return '<figure class="course-art"><div tabindex="0" role="region" aria-label="Scrollable diagram"><svg viewBox="0 0 600 '+h+'" role="img" aria-label="'+escapeHTML(title)+'"><defs><marker id="tip'+id+'" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><polygon points="0,0 6,3 0,6"/></marker></defs>'+s+'</svg></div><figcaption><strong>'+escapeHTML(title)+'</strong>'+escapeHTML(caption)+'</figcaption></figure>'
}
export {drawCourseFigure};

