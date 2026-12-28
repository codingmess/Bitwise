// Semester end papers for CS234AI, condensed from the public archive github.com/aditya-bhandari-cd23/SECOND-YEARS-ARCHIVE.
// Each question: [number, marks, PDF page, question, answer]. "ref:1B:Q37" reuses an answer from the exam bank.
const examPapers=[
{id:'see-2025',name:'Semester exam, Feb/March 2025',file:'papers-2024-25.pdf',questions:[
['1.1',2,38,'Add (+25) and (−18) in 8-bit 2’s complement.',`
+25 = 00011001, −18 = 11101110. Sum = 1 00000111; discard the carry: **00000111 = +7**.`],
['1.2',1,38,'Multiply −9 by −7 by Booth’s algorithm in 5 bits.',`
M = −9 = 10111, multiplier −7 = 11001, recoded (MSB first) 0 −1 0 +1 −1.
Partial products: −M at bit 0 = +9, +M at bit 1 = −18, −M at bit 3 = +72. Sum = **+63 = 0000111111**.`],
['1.3',1,38,'Represent −15.375 in IEEE 754 single precision.',`
15.375 = 1111.011 = 1.111011 × 2^{3}; exponent 127 + 3 = 130 = 10000010.
**1 10000010 11101100000000000000000** (C1760000).`],
['1.4',2,38,'How many minterms can a 2-variable K-map represent?',`
2^{2} = **4**.`],
['1.5',1,38,'Why do K-map edges wrap around?',`
Rows and columns are in Gray code, so the first and last differ in one bit. Cells on opposite edges are therefore adjacent and can be grouped.`],
['1.6',2,38,'How does Quine–McCluskey treat don’t-cares?',`
Include them while combining terms (they help make larger implicants), but leave them out of the columns of the prime implicant chart, because they need not be covered.`],
['1.7',2,38,'Add A = 1010 and B = 0111 on a 4-bit parallel adder.',`
| Stage | A B Cin | Sum | Carry |
| 0 | 0 1 0 | 1 | 0 |
| 1 | 1 1 0 | 0 | 1 |
| 2 | 0 1 1 | 0 | 1 |
| 3 | 1 0 1 | 0 | 1 |
Result: carry 1, sum 0001 (10 + 7 = 17).`],
['1.8',1,38,'What is a bistable element?',`
A circuit with two stable states, such as two cross-coupled inverters. It holds one bit and is the basis of latches, flip-flops and SRAM cells.`],
['1.9',1,38,'Differentiate an SR latch and a D latch.',`
| SR latch | D latch |
| Two inputs, set and reset | One data input with enable |
| S = R = 1 is forbidden | No forbidden input |`],
['1.10',1,38,'Edge-triggered and level-triggered flip-flops.',`ref:3B:Q63`],
['1.11',2,38,'Which logic component is often used in self-correcting counters to detect errors?',`
**Decoding gates**: combinational logic (for example a NOR or AND gate) that recognises an invalid state and feeds back a correction or clear signal.`],
['1.12',2,38,'What is the purpose of an assembler directive?',`
It instructs the assembler (where to place code, how much memory to reserve, names for constants). It does not become a machine instruction. Examples: ORIGIN, RESERVE, DATAWORD, EQU, END.`],
['1.13',2,38,'Role of the instruction register, and how it differs from the PC.',`
IR holds the instruction **now being executed**, so control can decode it. PC holds the **address of the next** instruction.`],
['2a',8,38,'Explain Quine–McCluskey using F = Σ(0,1,2,5,8,9,10,14).',`
@qm ABCD 0,1,2,5,8,9,10,14`],
['2b',8,38,'Explain the IEEE single and double precision standards with examples.',`
| Format | Sign | Exponent | Fraction | Bias |
| Single (32 bit) | 1 | 8 | 23 | 127 |
| Double (64 bit) | 1 | 11 | 52 | 1023 |
Value = (−1)^{S} × 1.M × 2^{E−bias}.
Example, −6.75 = −1.1011 × 2^{2}. Single: 1 10000001 1011 followed by 19 zeros. Double: 1 10000000001 1011 followed by 48 zeros.
Special values: E = 0, M = 0 is zero; E all ones, M = 0 is infinity; E all ones, M ≠ 0 is NaN.`],
['3a',8,38,'D and JK edge-triggered flip-flops: working, truth tables, timing.',`
| D | Q next |
| 0 | 0 |
| 1 | 1 |
| J K | Q next |
| 0 0 | Q |
| 0 1 | 0 |
| 1 0 | 1 |
| 1 1 | Q′ |
Both sample their inputs only at the clock edge. The D flip-flop copies D; the JK can hold, reset, set or toggle.
~~~
CLK   _|‾|_|‾|_|‾|_|‾|_
D      1     0    1    1
Q(D)   1     0    1    1     changes only at rising edges
J=K=1
Q(JK)  1     0    1    0     toggles at every rising edge
~~~`],
['3b',8,39,'What is a priority encoder? Design a 4:2 priority encoder.',`
It encodes the highest-numbered active input and ignores the rest. D3 has the highest priority.
| D3 D2 D1 D0 | Y1 Y0 | V |
| 0 0 0 0 | X X | 0 |
| 0 0 0 1 | 0 0 | 1 |
| 0 0 1 X | 0 1 | 1 |
| 0 1 X X | 1 0 | 1 |
| 1 X X X | 1 1 | 1 |
**Y1 = D3 + D2**, **Y0 = D3 + D2′D1**, **V = D3 + D2 + D1 + D0**.`],
['4a',8,39,'Explain a 4-bit parallel adder with accumulator, with its truth table.',`
An accumulator is a register that holds one operand and receives the result. Four full adders add the accumulator A to the data register B; on the clock, the sum is loaded back into A (A ← A + B).
~~~
 [B register]      [Accumulator A] <-- sum, loaded on the clock
      |  4 bits          |  4 bits
      +-> [FA3][FA2][FA1][FA0] <- C0
             |
            C4 (carry flag)
~~~
| A B Cin | S | Cout |
| 000 | 0 | 0 |
| 001 | 1 | 0 |
| 010 | 1 | 0 |
| 011 | 0 | 1 |
| 100 | 1 | 0 |
| 101 | 0 | 1 |
| 110 | 0 | 1 |
| 111 | 1 | 1 |`],
['4b',8,39,'What is a multiplexer? Draw an 8:1 multiplexer with 4-input AND and OR gates.',`
A selector that copies one of its data inputs to the output.
Y = Σ Iₖ · mₖ(S2,S1,S0), for k = 0 to 7.
Draw three inverters and eight 4-input AND gates (three select lines plus Iₖ). An 8-input OR is needed, so use two 4-input OR gates for gates 0–3 and 4–7, then one more OR to join them (tie its two spare inputs to 0).`],
['5a',8,39,'Define counter and design a MOD-5 counter with JK flip-flops.',`
A counter is a sequential circuit that goes through a fixed sequence of states on clock pulses.
@ctr JK 3 0,1,2,3,4`],
['5b',8,39,'Explain a 3-bit shift register with a diagram.',`
~~~
In -> [D Q2] -> [D Q1] -> [D Q0] -> Out      common clock
~~~
| Clock | In | Q2 Q1 Q0 |
| 0 | – | 000 |
| 1 | 1 | 100 |
| 2 | 0 | 010 |
| 3 | 1 | 101 |
| 4 | 0 | 010 |
Each pulse moves every bit one place to the right.`],
['6a',12,39,'Design a 3-bit binary up counter with T flip-flops.',`
@ctr T 3 0,1,2,3,4,5,6,7`],
['6b',4,39,'Four applications of shift registers.',`
1. Serial-to-parallel and parallel-to-serial conversion.
2. Time delay lines.
3. Ring and Johnson counters.
4. Multiplying or dividing by 2 by shifting (also sequence generators).`],
['7a',6,39,'Steps to execute Move LOCA,R0, with the processor–memory diagram.',`
~~~
 Processor: PC, IR, MAR, MDR, R0..Rn, ALU, control
     MAR --address--> Memory
     MDR <--data----> Memory      control: Read, Write, MFC
~~~
1. PC → MAR, issue Read.
2. Wait for memory; the instruction arrives in MDR, then moves to IR. PC is incremented.
3. Decode IR.
4. Address LOCA → MAR, issue Read.
5. Wait; the operand arrives in MDR.
6. MDR → R0.`],
['7b',10,39,'What are addressing modes? Explain five with examples.',`ref:4:Explain the addressing modes`],
['8a',6,39,'What is a subroutine? Explain Call and Return with code.',`ref:4:Explain subroutines`],
['8b',10,39,'Stack frames in nested subroutines: main calls SUB1, which calls SUB2.',`
Each call pushes its own frame: parameters, return address, saved frame pointer, locals, saved registers.
~~~
Main:  Move PARAM,-(SP)      Call SUB1
SUB1:  Move FP,-(SP)         ; save caller's frame pointer
       Move SP,FP
       Subtract #8,SP        ; space for locals
       Move LINK,-(SP)       ; save return address before calling again
       Call SUB2
       Move (SP)+,LINK
       ...
       Move FP,SP            ; free locals
       Move (SP)+,FP
       Return
~~~
| Stack, top first |
| SUB2 frame |
| SUB1 saved LINK and locals |
| old FP (FP of SUB1 points here) |
| parameters from main |
Frames are removed in reverse order of the calls.`],
['9a',6,39,'Actions and control steps for Add (R3),R1.',`ref:5A:Control sequence for the complete instruction Add (R3),R1`],
['9b',10,39,'Why cache memory? Explain the mapping techniques with a diagram.',`
A small fast memory between the processor and main memory. It works because programs reuse recent data (temporal locality) and nearby data (spatial locality).
~~~
 Processor <--> Cache <--> Main memory      blocks move between cache and memory
~~~
| Mapping | Where block j can go | Address fields |
| Direct | line j mod (lines) | Tag, Block, Word |
| Associative | any line | Tag, Word |
| Set associative | any line of set j mod (sets) | Tag, Set, Word |`],
['10a',6,39,'Show with an example how a complete instruction is executed.',`ref:5A:Control sequence for Add R2,R1`],
['10b',10,39,'Organisation of a 1K × 1 memory chip.',`
1K = 2^{10}, so 10 address lines, arranged as a 32 × 32 cell array.
~~~
 A4..A0 -> 5-to-32 row decoder -> [32 x 32 cell array]
                                        |  32 columns
 A9..A5 ------------------------> 32:1 multiplexer / demultiplexer
                                        |
                  R/W, CS ----> one data line in/out
~~~
The row address selects one word line (32 cells); the column address picks one of them. This needs far fewer pins and smaller decoders than a single 10-to-1024 decoder.`]
]},
{id:'see-2024',name:'Semester exam, April/May 2024',file:'papers-2023-24.pdf',questions:[
['1.1',2,21,'Represent 263.3 in 32-bit floating point.',`
263.3 = 100000111.0100110011… = 1.000001110100110011… × 2^{8}; exponent 135 = 10000111.
**0 10000111 00000111010011001100110** (4383A666).`],
['1.2',2,21,'Which gate: two-way switch, bank locker, duplicate key, 1-bit error detection?',`
(a) XOR (b) AND, both keys are needed (c) OR, either key works (d) XOR (parity).`],
['1.3',2,21,'Express (AB + A′B′)(CD′ + C′D) using 2-input NAND gates.',`
The first factor is A XNOR B and the second is C XOR D.
- C XOR D: 4 NANDs.
- A XNOR B: 4 NANDs for XOR plus 1 used as an inverter.
- AND of the two: 1 NAND plus 1 inverter.
Total **11 two-input NAND gates**.`],
['1.4',2,21,'Build a 32:1 multiplexer from smaller ones.',`
Two 16:1 multiplexers share S3 to S0 (inputs I0–I15 and I16–I31). A 2:1 multiplexer with select S4 picks between their outputs.`],
['1.5',2,21,'Make a JK flip-flop from an SR flip-flop.',`ref:3B:Q37`],
['1.6',2,21,'Multiply +13 by −6 by bit-pair recoding.',`
−6 = 111010. Bit pairs (from the right, with an implied 0) give the digits 0, −1, −2.
Product = (−2 × 13) + (−1 × 13 × 4) + 0 = **−78**.`],
['1.7',2,21,'R4 = 2000, R5 = 3000. Effective address of Add 12(R4),R5 and Move (R4,R5),R0.',`
(a) 12 + 2000 = **2012**. (b) 2000 + 3000 = **5000**.`],
['1.8',2,21,'Two assembler directives with examples.',`
EQU names a value: SUM EQU 200. ORIGIN sets the load address: ORIGIN 100.`],
['1.9',2,21,'Two cross-connected JK flip-flops start at 00. Give the sequence at Q1.',`
From the figure J1 = Q2′, K1 = Q2, J2 = Q1, K2 = Q1′, so Q1⁺ = Q2′ and Q2⁺ = Q1.
States Q1Q2: 00 → 10 → 11 → 01 → 00. **Q1 = 0, 1, 1, 0** and repeats.`],
['1.10',2,21,'1000 instructions: 25% take 4 cycles, 40% take 5, the rest 3, at 1 GHz. Time?',`
Cycles = 250×4 + 400×5 + 350×3 = 4050. Time = **4.05 µs**.`],
['2a',6,22,'Vote circuit: shares A=10, B=20, C=30, D=40; two-thirds majority needed.',`
At least 67 of 100 shares are needed. Weight each row: 10A + 20B + 30C + 40D ≥ 67 gives minterms 3, 7, 11, 13, 15.
@qm ABCD 3,7,11,13,15
So **Z = CD + ABD**: two AND gates into one OR gate.`],
['2b',6,22,'Quine–McCluskey: F(P,Q,R,S) = Σm(0,1,2,4,5,7,8,9,14,15).',`
@qm PQRS 0,1,2,4,5,7,8,9,14,15`],
['2c',4,22,'Restoring division: 13 ÷ 7.',`
M = 00111, Q = 1101, A = 00000.
| Cycle | After shift A, Q | A − M | Result |
| 1 | 00001, 101_ | negative | restore, Q = 1010 |
| 2 | 00011, 010_ | negative | restore, Q = 0100 |
| 3 | 00110, 100_ | negative | restore, Q = 1000 |
| 4 | 01101, 000_ | 00110 | keep, Q = 0001 |
**Quotient 1, remainder 6.**`],
['3a',6,22,'Carry lookahead adder: merits, carry equations, circuit.',`ref:2A:Q18`],
['3b',4,22,'Characteristic equations and excitation tables of SR and JK.',`ref:3B:Q42`],
['3c',6,22,'0’s and 1’s catching and its cure.',`ref:3B:Q39`],
['4a',4,22,'D flip-flop output drives J and K; JK output drives D. D starts 1, JK starts 0. Sequence at the JK output?',`
Each clock: D⁺ = QJK, and QJK⁺ = QJK ⊕ D (old values).
(D, JK): (1,0) → (0,1) → (1,1) → (1,0). **JK output: 0, 1, 1** and repeats.`],
['4b',6,22,'JK flip-flop from a D flip-flop, 2:1 multiplexer and inverter.',`ref:3B:Q38`],
['4c',6,22,'4-bit universal shift register: complement, circular shift, shift, load.',`
One D flip-flop and one 4:1 multiplexer per bit, selects A1 A0.
| A1 A0 | Operation | Input chosen for Dᵢ |
| 00 | Complement | Qᵢ′ |
| 01 | Circular shift | Qᵢ₊₁ (Q0 wraps to D3) |
| 10 | Shift | Qᵢ₊₁ with serial input at D3 |
| 11 | Parallel load | Pᵢ |
State the shift direction you assume, since the paper does not.`],
['5a',10,23,'Analyse the circuit in Fig. 5a (equations, tables, state diagram).',`
Open the paper to see the figure. Method:
1. Write the input equation of each delay/flip-flop from the gates, and the equation for z.
2. Transition equations: next y equals that input.
3. Tabulate next state and z for every (y1 y2, x1 x2).
4. Draw one circle per state and an arrow per row.
Ask your teacher to confirm the wiring in the figure, which is hard to read in the scan.`],
['5b',6,23,'JK counter for 111, 110, 101, 011, 001, 000.',`
@ctr JK 3 7,6,5,3,1,0`],
['6a',8,23,'Mealy vs Moore, and a Mealy detector for 0110 or 1001.',`
| Mealy | Moore |
| Output depends on state and input | State only |
| Output on the arrows | Output in the states |
| Fewer states | More states |
| Reacts immediately | Reacts after the clock |
Overlapping detector; each cell is next state / output.
| State (useful history) | x=0 | x=1 |
| S (none) | A/0 | D/0 |
| A (0) | A/0 | B/0 |
| D (1) | E/0 | D/0 |
| B (01) | E/0 | C/0 |
| E (10) | F/0 | B/0 |
| C (011) | E/1 | D/0 |
| F (100) | A/0 | B/1 |`],
['6b',8,23,'Remove redundant states from the 7-state table S0 to S6.',`
@reduce2`],
['7a',4,23,'Steps to execute Add LOCA,R0.',`
1. PC → MAR, Read. 2. Instruction → MDR → IR; increment PC. 3. Decode. 4. LOCA → MAR, Read. 5. Operand → MDR. 6. ALU adds MDR and R0; result → R0.`],
['7b',8,23,'Five addressing modes; immediate field size with 40 instructions and 24 registers in 32 bits.',`
Opcode: 40 instructions need 6 bits. Each of 24 registers needs 5 bits. Immediate = 32 − 6 − 5 − 5 = **16 bits**.
For the modes: Immediate #5, Register R1, Absolute LOC, Indirect (R1), Index 20(R1), Autoincrement (R1)+.`],
['7c',4,23,'Factors affecting performance and two ways to improve it.',`
T = N × S / R. It depends on instruction count N, cycles per instruction S and clock rate R (also memory speed and the compiler). Improve by pipelining (S near 1), a cache (fewer stalls), a faster clock, or a better compiler (smaller N).`],
['8a',5,23,'Assembly program to add N numbers.',`ref:4:Add n numbers using register indirect`],
['8b',5,23,'Subroutine linkage and ways to pass parameters.',`ref:4:Explain subroutines`],
['8c',6,24,'y = x² + 3x + 6 with three, two and zero address instructions.',`
~~~
Three-address          Two-address           Zero-address (stack)
Mul X,X,R0             Move X,R0             Push X
Mul #3,X,R1            Mul  X,R0             Push X
Add R0,R1,R2           Move X,R1             Mul
Add #6,R2,Y            Mul  #3,R1            Push X
                       Add  R1,R0            Push #3
                       Add  #6,R0            Mul
                       Move R0,Y             Add
                                             Push #6
                                             Add
                                             Pop  Y
~~~`],
['9a',8,24,'Cache mapping; 8 GB memory, 64-bit words (the paper prints 1 word = 4 bytes), 16-word blocks, 128-block direct cache.',`
The paper says both “64-bit words” and “1 word = 4 bytes”, which disagree. State your choice.
| Word size used | Address bits | Tag | Block | Word |
| 8 bytes (64 bits) | 30 | 19 | 7 | 4 |
| 4 bytes | 31 | 20 | 7 | 4 |`],
['9b',8,24,'Control sequence for Add (R5),R3 on single and three bus datapaths.',`
The destination is the second operand: R3 ← [R3] + [[R5]].
**Single bus**
1. PCout, MARin, Read, Select4, Add, Zin
2. Zout, PCin, Yin, WMFC
3. MDRout, IRin
4. R5out, MARin, Read
5. R3out, Yin, WMFC
6. MDRout, SelectY, Add, Zin
7. Zout, R3in, End
**Three bus**
1. PCout, R=B, MARin, Read, IncPC
2. WMFC
3. MDRoutB, R=B, IRin
4. R5outB, R=B, MARin, Read
5. WMFC
6. R3outA, MDRoutB, SelectA, Add, R3in, End`],
['10a',8,24,'RAM and ROM types; design 2M × 32 from 512K × 8 chips.',`
RAM: SRAM, DRAM, SDRAM. ROM: mask ROM, PROM, EPROM, EEPROM, flash.
Chips = (2M × 32) / (512K × 8) = **16**, as 4 rows × 4 columns. Address: 21 bits; 19 go to every chip and the top 2 drive a 2-to-4 decoder for chip select.`],
['10b',8,24,'Working of the hardwired control unit.',`ref:5A:Explain hardwired control`]
]}
];
export {examPapers};
