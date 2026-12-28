// Revision content for the computer organization units (question bank 2 and the unit 5 notes).
const examB=[
{id:'4',name:'Computer structure and instruction set',sheet:`
## Functional units
- Input, output, memory, arithmetic and logic unit, control unit.
## Performance
- T = (N × S) / R: program time = instructions × clock cycles per instruction / clock rate.
## Addressing modes
| Mode | Syntax | Effective address |
| Immediate | #Value | operand is in the instruction |
| Register | Ri | EA = Ri |
| Absolute (direct) | LOC | EA = LOC |
| Indirect | (LOC) or (Ri) | EA = [LOC] or [Ri] |
| Index | X(Ri) | EA = X + [Ri] |
| Base with index | (Ri,Rj) | EA = [Ri] + [Rj] |
| Base, index, offset | X(Ri,Rj) | EA = X + [Ri] + [Rj] |
| Relative | X(PC) | EA = X + [PC] |
| Autoincrement | (Ri)+ | EA = [Ri], then increment Ri |
| Autodecrement | −(Ri) | decrement Ri, then EA = [Ri] |
## Instruction cycle
- IR ← [[PC]], PC ← [PC] + 4, then decode and execute.`,
questions:[
['What are the four types of operations performed by computer instructions?',`
1. Data transfers between memory and processor registers.
2. Arithmetic and logic operations on data.
3. Program sequencing and control.
4. I/O transfers.`],
['Explain register transfer notation and assembly language notation.',`
Register transfer notation shows where data goes. [X] means “contents of X” and ← means replace.
| Register transfer | Assembly | Meaning |
| R1 ← [LOC] | Move LOC,R1 | load from memory |
| R3 ← [R1] + [R2] | Add R1,R2,R3 | add two registers |
| [LOC] ← [R1] | Move R1,LOC | store (written LOC ← [R1]) |
The right side is a value and the left side is a location, which is overwritten.`],
['Explain three, two, one and zero address instructions with C = A + B.',`
| Format | Program for C = A + B |
| Three address | Add A,B,C |
| Two address | Move B,C  then  Add A,C |
| One address (accumulator) | Load A, Add B, Store C |
| Zero address (stack) | Push A, Push B, Add, Pop C |
Fewer addresses make shorter instructions but need more of them.`],
['Evaluate A*B + C*D on a single-accumulator processor.',`
~~~
Load     A
Multiply B
Store    TEMP
Load     C
Multiply D
Add      TEMP
Store    RESULT
~~~`],
['Define straight-line sequencing and branching. Compare them for adding n numbers.',`
**Straight-line sequencing:** the PC fetches instructions one after another in increasing address order. Adding n numbers this way needs one Add instruction per number.
**Branching:** one Add sits inside a loop that runs n times; a conditional branch loads the loop address into the PC while the counter is above 0.
~~~
        Move      N,R1
        Clear     R0
LOOP    ... get next number, Add it to R0 ...
        Decrement R1
        Branch>0  LOOP
        Move      R0,SUM
~~~`],
['Explain instruction execution (the fetch and execute phases).',`
1. **Fetch:** the word at the address in PC is read into IR, and PC is incremented.
2. **Execute:** IR is decoded, operands are fetched, the ALU operates and the result is written to its destination.
The two phases repeat for every instruction.`],
['Explain the addressing modes with examples.',`
| Mode | Example | Effect |
| Immediate | Move #200,R0 | R0 = 200 |
| Register | Move R1,R2 | copy R1 to R2 |
| Absolute | Move LOC,R2 | R2 = contents of LOC |
| Indirect | Add (R1),R0 | operand is at the address held in R1 |
| Index | Add 20(R1),R2 | operand at 20 + [R1]; with R1 = 1000 that is 1020 |
| Base with index | Move (R0,R1),R2 | operand at [R0] + [R1] |
| Relative | Branch>0 LOOP | target = PC + offset |
| Autoincrement | Add (R2)+,R0 | use [R2], then R2 += 4 for words |
| Autodecrement | Move −(R2),R0 | R2 −= 4, then use it |
Index mode suits arrays and records, indirect mode implements pointers, and autoincrement/decrement implement stacks.`],
['Add n numbers using register indirect and autoincrement addressing.',`
~~~
; register indirect
        Move      N,R1
        Move      #NUM1,R2
        Clear     R0
LOOP    Add       (R2),R0
        Add       #4,R2
        Decrement R1
        Branch>0  LOOP
        Move      R0,SUM

; autoincrement: the two lines Add (R2),R0 and Add #4,R2 become
LOOP    Add       (R2)+,R0
~~~`],
['R1 = 1200 and R2 = 4600. Find the effective address for common modes.',`
| Instruction operand | Effective address |
| 20(R1) in Load 20(R1),R5 | 1220 |
| #3000 | no address, the operand is 3000 |
| 30(R1,R2) | 30 + 1200 + 4600 = 5830 |
| −(R2) | 4599 for bytes (4596 for 4-byte words) |
| (R1)+ | 1200, and R1 is incremented afterwards |`],
['What are assembler directives? Illustrate with a program.',`
Directives instruct the assembler and produce no machine instruction.
| Directive | Purpose |
| EQU | give a name to a value |
| ORIGIN | set the address where code or data goes |
| RESERVE | keep a block of memory |
| DATAWORD | place a value in memory |
| RETURN, END | end of subroutine and of the source text |
~~~
SUM     EQU       200
        ORIGIN    204
N       DATAWORD  100
NUM1    RESERVE   400
        ORIGIN    100
START   Move      N,R1
        ...
        END       START
~~~
A two-pass assembler builds the symbol table in the first pass and substitutes addresses in the second.`],
['Explain basic input/output operations (program-controlled I/O).',`
The keyboard and display are slow, so the processor checks a status flag before each transfer.
~~~
READWAIT   Branch to READWAIT if SIN = 0
           Move DATAIN,R1          ; SIN is cleared
WRITEWAIT  Branch to WRITEWAIT if SOUT = 0
           Move R1,DATAOUT         ; SOUT is cleared
~~~
With **memory-mapped I/O** the device registers have memory addresses, so ordinary Move instructions access them. Other methods are interrupts and direct memory access (DMA).`],
['Explain the role of stacks and queues.',`
A **stack** is last in, first out; push and pop act at one end. With SP and a stack growing to lower addresses:
~~~
Push:  Move NEWITEM,-(SP)
Pop:   Move (SP)+,ITEM
~~~
Uses: subroutine return addresses, parameters, saved registers, expression evaluation.
A **queue** is first in, first out: items enter at one end and leave from the other, so it needs two pointers and is usually a circular buffer. Uses: I/O buffering and scheduling.`],
['Explain subroutines, parameter passing through registers, and the stack frame.',`
Call saves the return address (in a link register or on the stack) and jumps; Return restores it. Nested calls need a stack.
~~~
        Move  N,R1          ; count  (parameter)
        Move  #NUM1,R2      ; address (parameter by reference)
        Call  LISTADD
        Move  R0,SUM        ; result
LISTADD Clear R0
LOOP    Add   (R2)+,R0
        Decrement R1
        Branch>0  LOOP
        Return
~~~
A **stack frame** holds one call’s parameters, return address, old frame pointer, local variables and saved registers. The frame pointer stays fixed during the call, so locals are reached with fixed offsets.`],
['Explain the Condition Register and the Integer Exception Register.',`
These are PowerPC status registers. The **CR** has eight 4-bit fields (less than, greater than, equal, summary overflow) set by comparisons and used by conditional branches. The **XER** holds summary overflow, overflow and carry from integer arithmetic. In the textbook’s general model the same job is done by condition code flags N, Z, V and C.`],
['Explain shift and rotate instructions with examples.',`
Take R0 = 0111 0110 and shift or rotate by 2 (carry C receives the last bit shifted out).
| Instruction | Result | C |
| LShiftL #2 (logical left) | 1101 1000 | 1 |
| LShiftR #2 (logical right) | 0001 1101 | 1 |
| AShiftR #2 on 1011 0100 (keeps sign) | 1110 1101 | 0 |
| RotateL #2 | 1101 1001 | 1 |
| RotateR #2 | 1001 1101 | 1 |
Logical shifts fill with 0; arithmetic right shift copies the sign bit; rotates put the bits back at the other end (RotateLC / RotateRC include C in the loop). A left shift by 1 multiplies by 2.`],
['Explain the logic instructions.',`
| Instruction | Use |
| And | mask (clear) chosen bits: And #$FF,R0 keeps the low byte |
| Or | set chosen bits |
| Xor | toggle chosen bits |
| Not | 1’s complement |
2’s complement: Not R0 then Add #1,R0.`],
['A program runs 2×10^{9} instructions, averaging 1.5 cycles each, at 3 GHz. Find the execution time.',`
T = N × S / R = 2×10^{9} × 1.5 / 3×10^{9} = **1 second**.`]
],
cards:[['EA of X(Ri)','X + [Ri]'],['Relative addressing uses','The program counter'],['Stack order','Last in, first out'],['T = (N × S) / R','Execution time from instruction count, cycles per instruction and clock rate'],['Directive','An order to the assembler, not a machine instruction']],
quiz:[['In Add #5,R1 the source uses','immediate addressing','absolute addressing','indirect addressing','index addressing','The value itself is in the instruction.'],['Logical left shift of 0000 0011 by 1 gives','0000 0110','0000 0001','1000 0001','0000 0111','Shifting left once doubles the value.'],['A subroutine that calls another subroutine needs','a stack to hold return addresses','a second program counter for each level','a separate memory chip per call','no storage for the return address','Return addresses are used in reverse order.']]},

{id:'5A',name:'Basic processing unit',sheet:`
## Datapath
- PC, IR, MAR, MDR, registers R0 to Rn, temporary Y and Z, ALU, MUX (selects Y or the constant 4), instruction decoder and control.
## Signal rules
- Riin loads Ri from the bus; Riout puts Ri on the bus. Only one source may drive the single bus in a step.
- WMFC waits for the memory function completed signal.
## Three-bus organisation
- Two buses feed the ALU and one takes the result, so Y and Z are not needed and an instruction takes fewer steps.
## Control
| Hardwired | Microprogrammed |
| Logic gates, step counter and decoders | Control words read from a control store |
| Fast | Slower |
| Hard to change | Easy to change |
| Typical of RISC | Typical of CISC |`,
questions:[
['Control sequence for the register transfer R4 ← [R1].',`
1. R1out, R4in
Both signals are active in the same clock cycle.`],
['Control sequence for Add R1,R2,R3 (R3 ← [R1] + [R2]).',`
1. R1out, Yin
2. R2out, SelectY, Add, Zin
3. Zout, R3in
Step 3 cannot merge with step 2 because the bus carries one value at a time.`],
['Control sequence for a memory read, Move (R1),R2.',`
1. R1out, MARin, Read
2. MDRinE, WMFC
3. MDRout, R2in`],
['Control sequence for a memory write, Move R2,(R1).',`
1. R1out, MARin
2. R2out, MDRin, Write
3. MDRoutE, WMFC`],
['Control sequence for the complete instruction Add (R3),R1.',`
1. PCout, MARin, Read, Select4, Add, Zin
2. Zout, PCin, Yin, WMFC
3. MDRout, IRin
4. R3out, MARin, Read
5. R1out, Yin, WMFC
6. MDRout, SelectY, Add, Zin
7. Zout, R1in, End
Steps 1 to 3 are the fetch phase and are the same for every instruction.`],
['Control sequence for Add R2,R1 (both operands in registers).',`
1. PCout, MARin, Read, Select4, Add, Zin
2. Zout, PCin, Yin, WMFC
3. MDRout, IRin
4. R1out, Yin
5. R2out, SelectY, Add, Zin
6. Zout, R1in, End`],
['Control sequence for an unconditional branch.',`
1. PCout, MARin, Read, Select4, Add, Zin
2. Zout, PCin, Yin, WMFC
3. MDRout, IRin
4. Offset-field-of-IRout, Add, Zin
5. Zout, PCin, End
For a branch on negative, step 4 also checks N: if N = 0 the sequence ends there.`],
['Explain the three-bus organisation and give Add R4,R5,R6.',`
Registers sit in a multiport register file with two read ports (buses A and B) and one write port (bus C). The PC has its own incrementer.
1. PCout, R=B, MARin, Read, IncPC
2. WMFC
3. MDRoutB, R=B, IRin
4. R4outA, R5outB, SelectA, Add, R6in, End`],
['Explain hardwired control.',`
A step counter is advanced by the clock and decoded into timing signals T1, T2, …. An encoder combines them with the decoded instruction, condition flags and external signals to produce the control signals, for example Zin = T1 + T6·ADD + T4·BR. Run is cleared by WMFC to stall until memory answers, and End resets the counter.`],
['Explain microprogrammed control.',`
Each step is a **control word**, one bit per control signal. The sequence for an instruction is a **microroutine** stored in the **control store**. A microprogram counter reads the words in order; the starting address generator loads it from IR, and conditional branch microinstructions change it.
Horizontal microinstructions have many bits and allow parallel actions; vertical ones are encoded, shorter and need decoders.`]
],
cards:[['First fetch step','PCout, MARin, Read, Select4, Add, Zin'],['Why Y and Z exist','A single bus carries only one value at a time'],['WMFC','Wait for memory function completed'],['Control store holds','Microroutines made of control words']],
quiz:[['In the single-bus datapath, the constant 4 is used to','increment the PC','select register R4','set the word length of the ALU','clear the instruction register','PC ← PC + 4 during fetch.'],['Compared with microprogrammed control, hardwired control is','faster but harder to change','slower but easier to change','identical in speed and flexibility','used only when there is no clock','Signals come directly from logic.']]},

{id:'5B',name:'Memory system and cache',sheet:`
## Speed measures
- Access time: from request to data. Cycle time: minimum time between two requests.
## Building memories
- Chips needed = (words × width wanted) / (words × width of one chip). Rows add address depth, columns add width.
## RAM
| SRAM | DRAM |
| Latch cell (about 6 transistors) | 1 transistor and 1 capacitor |
| No refresh | Needs refresh |
| Fast, costly, less dense | Slower, cheap, dense |
| Used for cache | Used for main memory |
## Cache mapping (address fields)
| Mapping | Fields |
| Direct | Tag, Block, Word; block = memory block mod cache blocks |
| Associative | Tag, Word; any block anywhere |
| k-way set associative | Tag, Set, Word; set = memory block mod sets |
## Performance
- Effective time = h·C + (1 − h)·M.`,
questions:[
['Design an 8M × 32 memory using 512K × 8 chips.',`
- Rows = 8M / 512K = 16. Columns = 32 / 8 = 4. Total **64 chips**.
- Address: 23 bits. 19 bits (A18 to A0) go to every chip; the top 4 bits drive a 4-to-16 decoder that selects one row.`],
['How many 256K × 8 chips make 1M × 8, and how many address bits are needed?',`
4 chips. Each chip needs 18 address bits; the memory needs 20. The top 2 bits go to a 2-to-4 decoder driving the chip selects.`],
['Design a 16K × 8 memory using 2K × 4 chips.',`
- (16K × 8) / (2K × 4) = **16 chips**, arranged as 8 rows of 2 columns.
- 14 address lines: A10 to A0 to every chip, A13 to A11 into a 3-to-8 decoder whose outputs are the row chip selects.
- One column supplies D7 to D4 and the other D3 to D0.`],
['A 128M × 32 memory from 16M × 8 chips: MAR size, MBR size, number of chips.',`
- 128M = 2^{27}, so MAR = **27 bits**.
- MBR = **32 bits**.
- Chips = (128M × 32) / (16M × 8) = 8 × 4 = **32**.`],
['Explain SRAM and DRAM cells.',`
**SRAM:** two cross-coupled inverters form a latch; two transistors connect it to the bit lines when the word line is active. It keeps its value while powered.
**DRAM:** a capacitor stores the bit as charge and one transistor gives access. Charge leaks, and reading disturbs it, so the sense amplifier rewrites it and rows are refreshed periodically. The address is multiplexed: row bits with RAS, then column bits with CAS.`],
['Explain SDRAM and DDR SDRAM.',`
SDRAM is synchronised with a clock and supports **burst mode**: after one row and column address, successive words come out every cycle. DDR transfers on both clock edges, doubling the bandwidth. Bandwidth = width × transfers per second.`],
['Explain the types of ROM.',`
| Type | Programmed by | Erased |
| ROM | manufacturer mask | never |
| PROM | user, once (fuses) | never |
| EPROM | user | ultraviolet light, whole chip |
| EEPROM | user | electrically, byte by byte |
| Flash | user | electrically, in blocks |`],
['Explain the three cache mapping functions.',`
Example: cache of 128 blocks, 16 words per block, 16-bit word address (4096 memory blocks).
| Mapping | Tag | Block or set | Word |
| Direct | 5 | 7 | 4 |
| Associative | 12 | – | 4 |
| 2-way set associative | 6 | 6 | 4 |
Direct mapping is cheapest but two blocks can keep evicting each other. Associative is most flexible but compares every tag. Set associative is the compromise.`],
['8 GB memory, 64-bit words, 16 words per block, 128-block cache, word addressed. Give the address format for direct and 4-way mapping.',`
8 GB / 8 bytes = 2^{30} words, so a 30-bit address. Word field = 4.
| Mapping | Tag | Block / set | Word |
| Direct | 19 | 7 | 4 |
| 4-way (32 sets) | 21 | 5 | 4 |`],
['Cache 8 ns, main memory 100 ns. Effective access time for h = 0.7, 0.9, 0.95, 0.99.',`
T = h × 8 + (1 − h) × 100
| h | T |
| 0.70 | 35.6 ns |
| 0.90 | 17.2 ns |
| 0.95 | 12.6 ns |
| 0.99 | 8.92 ns |`],
['Off-chip cache 2 ns, 98% hits, memory 40 ns. Then add an on-chip cache, 0.5 ns, 94% hits. Find the speedup.',`
- Before: 0.98 × 2 + 0.02 × 40 = **2.76 ns**.
- After: 0.94 × 0.5 + 0.06 × 2.76 = **0.636 ns**.
- Speedup = 2.76 / 0.636 ≈ **4.34**.`],
['Explain write policies and cache coherence.',`
**Write-through:** update cache and memory together; simple and consistent but more traffic. **Write-back:** update only the cache and set a dirty bit; write memory when the block is evicted. With DMA or several processors a stale copy can exist, which needs invalidation (valid bit), flushing or a coherence protocol.`]
],
cards:[['Effective access time','h·C + (1−h)·M'],['DRAM needs','Periodic refresh'],['Direct mapped block','Memory block number mod number of cache blocks'],['Flash erases','In blocks'],['RAS and CAS','Latch row then column address']],
quiz:[['With 64 blocks in a direct mapped cache, memory block 200 goes to cache block','8','64','72','200','200 mod 64 = 8.'],['The number of 1K × 4 chips needed for 4K × 8 is','8','4','16','32','(4K×8)/(1K×4) = 8.']]}
];
export {examB};
