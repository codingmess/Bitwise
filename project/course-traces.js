import {escapeHTML} from './format.js';
const courseCases={
 "4101": [
  "Why two memory reads can belong to one instruction",
  "Suppose the PC holds 1000 and the instruction at that address is ADD (R3), R1. Register R3 contains 2400. The first read retrieves the instruction. Decoding its brackets tells the controller to perform a second read at 2400. Only the second transfer supplies a number for the arithmetic unit.",
  "If R1 starts at 7 and M[2400] = 12, which registers change?",
  "R1 becomes 19. For a four-byte instruction the sequential PC becomes 1004. R3 remains 2400 and the memory operand remains 12. A write to memory would require a separate store operation."
 ],
 "4102": [
  "A weighted CPI calculation",
  "The unit’s 100-instruction example splits execution evenly between four-cycle and three-cycle operations. Count cycles in each group first. The total is 50 × 4 + 50 × 3 = 350 cycles. Dividing by 100 gives an average CPI of 3.5. At 1 MHz each cycle lasts one microsecond.",
  "If the four-cycle group now takes two cycles, does the whole program run twice as fast?",
  "The new count is 100 + 150 = 250 cycles. Execution falls from 350 to 250 microseconds. Speedup is 350/250 = 1.4. Only one group was accelerated. For benchmark ratios, compare equal workloads and put the reference time over the measured time."
 ],
 "4103": [
  "Reading a word from a byte dump",
  "Start at aligned address 100 and store 20406080H. Split from the right into bytes 80, 60, 40 and 20. Little endian places these in that order. Big endian begins with the most significant byte. Both layouts use exactly four consecutive addresses and leave the next word at 104.",
  "What value is obtained if 80 60 40 20 is accidentally read as big endian?",
  "The result is 80604020H. The bytes changed significance, but no individual byte had its bits reversed. On a four-byte aligned machine, a word starting at address 102 may require extra transfers or cause a fault."
 ],
 "4104": [
  "Track the address and the update separately",
  "For a four-byte word with R1 = 3500, pre-increment first makes R1 equal to 3504 and then reads that location. Post-increment instead reads 3500 and updates the pointer afterwards. With displacement 8(R1), the adder produces 3508 without modifying the base register.",
  "Starting afresh at 3500, execute two reads through (R1)+. Which addresses are touched?",
  "The first read uses 3500 and the second uses 3504. R1 ends at 3508. If the operand were a byte rather than a four-byte word, the same two increments would leave 3502."
 ],
 "4105": [
  "Translate a loop into a memory layout",
  "A label represents an address. MOVE N,R1 reads the count held in memory, whereas MOVE #LIST,R0 loads the first address. ORIGIN sets the assembly location, DATAWORD emits an initial value and RESERVE sets space aside. These directives do not take execution cycles as CPU instructions.",
  "How does an array of student records change the pointer arithmetic?",
  "For an ID and three four-byte marks, the record stride is 16. At base 1000 the marks are at 1004, 1008 and 1012. The next ID begins at 1016. Advancing by four would confuse fields with records."
 ],
 "4106": [
  "Separate the container from its pointers",
  "In a full descending stack SP points at the last valid word. Pre-decrement makes room before a write. A circular queue instead keeps separate read and write indices. Advancing either index modulo capacity reuses positions without moving the stored words.",
  "In a four-slot queue, front = 3, next free = 1 and count = 2. Where are the two entries?",
  "The oldest occupies slot 3 and the next occupies slot 0. Removing one changes front to 0 and count to 1. Tracking count distinguishes a full queue from an empty one when front and next free coincide."
 ],
 "4107": [
  "Reconstruct a stack frame from the calling convention",
  "The exercise on page 49 starts with SP = 2000. Three pushes use twelve bytes. If CALL pushes a four-byte return PC, SP becomes 1984. Saving FP takes it to 1980. Copying SP into FP allocates nothing. Pushing R3 then leaves SP at 1976.",
  "Why does reading 8(FP) leave both pointers unchanged?",
  "It reads address 1988, the saved R7 in this trace. Displacement addressing has no side effect. The PDF prints SP = 1876, but reaching that value would require another 100 bytes of allocation absent from the listed instructions. A link-register CALL convention would also give a different layout."
 ],
 "4108": [
  "Read a machine-level question in two passes",
  "First count stored instructions and data words to estimate space. Then count executed instructions, including taken and final untaken branches, to estimate time. A loop can occupy three words yet execute hundreds of operations. Fixed-width instructions make storage easy to measure, but the execution count still depends on the input.",
  "A three-instruction loop runs 20 times at 3 cycles per instruction and 1 MHz. Find storage and time.",
  "With four-byte instructions the loop occupies 12 bytes. It executes 60 instructions for 180 cycles, or 180 microseconds. This excludes setup and exit instructions. Doubling the trip count doubles the loop time while leaving storage unchanged."
 ],
 "5101": [
  "Trace one fetch on a shared bus",
  "The program counter drives the old instruction address onto the bus. MAR captures it while the ALU adds the fixed increment 4 and stores the next address in Z. On the next transfer Z drives PC and Y together. The memory completion signal determines when MDR can supply the instruction to IR.",
  "If PC starts at 800, why does MAR still contain 800 when PC has become 804?",
  "The two registers latched at different times. The original request needs the old address while the next fetch needs the incremented value. Copying the new PC back into MAR too early would change the outstanding request."
 ],
 "5102": [
  "Separate internal transfers from the memory interface",
  "A register output enable connects its stored value to the bus. An input enable captures the current bus value at the clock edge. For a write, load MAR with the target and MDR with the data, assert Write and wait for completion. For a read, memory fills MDR from the external side.",
  "Can R1out and R2out both be enabled when the destination is R3?",
  "A single shared bus requires one driver. Two sources could drive opposite levels on a wire. One driver feeding several destination registers is legal. To add R1 and R2, hold one operand in Y while the other drives the bus."
 ],
 "5103": [
  "Separate fetch, operand access and write-back",
  "Compare ADD R2,R1 with ADD (R3),R1. Both begin with the same three fetch steps. A register source can drive the ALU directly. The indirect form must first use R3 as an address and wait for memory. The free internal bus can transfer R1 into Y during that wait.",
  "With R3 = 400, M[400] = 6 and R1 = 9, what is in Z just before write-back?",
  "Z holds 15. Until the final enable, R1 still holds 9. Adding the address would yield 409, a useful clue that the indirect operand was treated as a register operand."
 ],
 "5104": [
  "Schedule a three-register addition",
  "In the three-bus datapath, two independent read ports select R0 and R1. Their values travel on A and B during the same cycle. The ALU produces the sum, and bus C carries it to the enabled destination R2. The register file must support two reads and one write.",
  "Why does this not mean every instruction is three times faster?",
  "This shortens the register execution phase. Memory latency, fetch and dependencies remain. If only three execution cycles of a six-cycle instruction become one, the speedup is 6/4 = 1.5."
 ],
 "5105": [
  "Decide where the next control signals come from",
  "A hardwired controller combines decoded instruction bits, timing state and flags. A microprogrammed controller reads a word of control fields and selects a following microaddress. On a conditional branch, both implementations must decide whether the computed target may replace the sequential PC.",
  "In the course branch-if-negative sequence, why can the machine calculate the target even if N = 0?",
  "A temporary result in Z does not change the architectural PC. If N is clear, control ends before Zout and PCin are asserted. If N is set, write-back commits the target. This example tests N directly, not a general signed comparison after overflow."
 ],
 "5201": [
  "Distinguish the first word from the rest of a transfer",
  "Memory latency measures the delay before the requested information is available. Bandwidth measures sustained delivery. A cache uses temporal locality when it retains a recently used word and spatial locality when it brings neighbouring words in the same block.",
  "A 64-byte block starts at 0x1000. Which sequential 4-byte reads benefit from the first fill?",
  "The block ends at 0x103F. After the initial read, starts 0x1004 through 0x103C can reuse the same fill, assuming no eviction. The read at 0x1040 crosses into the next block."
 ],
 "5202": [
  "Read and restore a memory cell",
  "A six-transistor SRAM cell contains two inverters and two access transistors. The word line connects the feedback nodes to complementary bit lines. In DRAM the word line opens one access device. Charge sharing produces a small voltage change that the sense amplifier resolves and restores.",
  "Why does DRAM require periodic refresh even when the processor reads frequently?",
  "Each capacitor leaks independently. Reading one row restores that row but does nothing for untouched rows. The controller must schedule refresh across the array. SRAM holds the feedback state while supplied with power, yet it is still volatile."
 ],
 "5203": [
  "From row activation to a burst",
  "A DRAM row is opened into sense amplifiers. Several column accesses to that open row can then avoid another activation. A different row in the same bank requires closing the old row and opening the new one. DDR transfers on both edges of the clock.",
  "A channel is 64 bits wide and rated at 3200 MT/s. How much time would an ideal 64-byte burst occupy?",
  "Each transfer carries eight bytes, so eight transfers are needed. At 3.2 billion transfers per second the transfer time is 2.5 ns. That figure excludes command, row activation, refresh and contention delays."
 ],
 "5204": [
  "Use chip select to expand depth",
  "Build an 8K × 16 array from 2K × 8 devices. The data width requires two parallel chips. The address depth requires four such pairs. Use the low eleven address lines on every chip and decode the top two bits into a one-hot bank enable.",
  "For word address 0x1234, which pair responds and which local address is used?",
  "Each bank spans 0x800 words. Address 0x1234 lies in bank 2 starting at 0x1000. Both chips in that pair see local address 0x234. Their separate byte lanes form one sixteen-bit word."
 ],
 "5205": [
  "Choose memory by its update pattern",
  "A ROM decoder selects one stored word. Mask ROM fixes contents during fabrication. PROM permits a one-time change, EPROM can be erased with ultraviolet light, EEPROM supports electrical updates and flash groups erasure into blocks. Read the required write granularity before choosing a device.",
  "Why can a one-byte configuration change be expensive in flash?",
  "Changing a programmed bit back to its erased state generally requires erasing its block. Preserve other live data, erase and rewrite the block, or use a log of updates. Small frequently edited settings may favour EEPROM."
 ],
 "5206": [
  "Derive the address fields before mapping",
  "Divide the byte address by the block size. The remainder is the byte offset. Divide the block number by the number of sets. The second remainder selects a set and the quotient is the tag. Direct mapping gives one candidate per set. Fully associative placement has only one set.",
  "Where can block 10 go in eight lines with two ways per set?",
  "Eight lines form four sets. Block 10 gives set 2 and tag 2. Either way in set 2 is legal. For a direct-mapped eight-line design the line is still 2 but the tag becomes 1."
 ],
 "5207": [
  "Separate placement, eviction and writes",
  "Placement identifies legal destinations. Replacement chooses a victim only when all candidates are valid. Under write-back, a dirty victim must be preserved before its line is reused. Write-through instead sends each change onward. Coherence addresses which copy another processor may read.",
  "A two-way set receives blocks 2, 6, 2, 10 with four sets in the cache. Which block does LRU discard?",
  "All three blocks map to set 2. The third access refreshes block 2, so block 6 is least recently used. FIFO would discard block 2 because it arrived first. These policies produce different outcomes even with identical placement."
 ],
 "5208": [
  "Derive AMAT without counting a lookup twice",
  "Let h be hit probability, T the lookup time and P the additional miss penalty. A hit costs T. A miss costs T + P. Weighting both gives hT + (1 − h)(T + P) = T + (1 − h)P. If a question gives total miss time, subtract T before using it as the penalty.",
  "A lookup takes 2 ns and a miss takes 52 ns in total. How high must the hit ratio be to average at most 4 ns?",
  "The added penalty is 50 ns. Solve 2 + (1 − h) × 50 ≤ 4. The miss rate must be at most 0.04, so at least 96 percent of requests must hit."
 ]
};
const coursePrograms={
 "4104": [
  [
   "Compare addressing modes",
   "R1 starts at 3500. Each word occupies four bytes.",
   [
    "MOVE #3500,R1",
    "MOVE (R1)+,R2",
    "MOVE 4(R1),R3",
    "MOVE -(R1),R4"
   ],
   [
    [
     1,
     "R1 receives the literal address 3500."
    ],
    [
     2,
     "R2 reads M[3500]. R1 advances to 3504."
    ],
    [
     3,
     "R3 reads M[3508]. R1 stays at 3504."
    ],
    [
     4,
     "R1 first drops to 3500. R4 and R2 now match."
    ]
   ]
  ]
 ],
 "4105": [
  [
   "Sum a list of words",
   "Follow a complete three-element loop. The initial guard also handles an empty list.",
   [
    "        ORIGIN 100",
    "        MOVE N,R1",
    "        MOVE #LIST,R2",
    "        CLEAR R0",
    "        COMPARE #0,R1",
    "        BEQ DONE",
    "LOOP:   ADD (R2),R0",
    "        ADD #4,R2",
    "        DECREMENT R1",
    "        BGT LOOP",
    "DONE:   MOVE R0,SUM",
    "        HALT",
    "        ORIGIN 996",
    "N:      DATAWORD 3",
    "LIST:   DATAWORD 7,-2,5",
    "SUM:    RESERVE 4",
    "        END"
   ],
   [
    [
     2,
     "Load N = 3 from address 996."
    ],
    [
     3,
     "R2 = 1000. The # requests the address of LIST."
    ],
    [
     4,
     "R0 = 0. The guard below skips the loop if N = 0."
    ],
    [
     7,
     "Add 7 from address 1000. R0 = 7."
    ],
    [
     8,
     "Advance R2 to 1004."
    ],
    [
     9,
     "R1 = 2. The positive result makes BGT loop back."
    ],
    [
     7,
     "Add −2 at 1004. R0 = 5."
    ],
    [
     10,
     "R2 = 1008 and R1 = 1. Branch again."
    ],
    [
     7,
     "Add 5 at 1008. R0 = 10."
    ],
    [
     10,
     "R2 = 1012 and R1 = 0. The branch falls through."
    ],
    [
     11,
     "SUM at 1012 receives 10. The list is unchanged."
    ]
   ]
  ],
  [
   "Count negative numbers",
   "Six signed words. Compare computes R3 minus zero without overwriting R3.",
   [
    "        ORIGIN 100",
    "        MOVE #NUMBERS,R0",
    "        MOVE N,R1",
    "        CLEAR R2",
    "        COMPARE #0,R1",
    "        BEQ DONE",
    "LOOP:   MOVE (R0)+,R3",
    "        COMPARE #0,R3",
    "        BGE SKIP",
    "        INCREMENT R2",
    "SKIP:   DECREMENT R1",
    "        BGT LOOP",
    "DONE:   MOVE R2,NEGNUM",
    "        HALT",
    "        ORIGIN 200",
    "N:      DATAWORD 6",
    "NUMBERS: DATAWORD -2,5,0,-1,30,-7",
    "NEGNUM: RESERVE 4",
    "        END"
   ],
   [
    [
     4,
     "R0 = 204, R1 = 6 and R2 = 0."
    ],
    [
     10,
     "−2 is negative. R2 becomes 1 and R0 is now 208."
    ],
    [
     9,
     "5 skips the increment. R2 stays at 1."
    ],
    [
     9,
     "0 is also nonnegative. R2 stays at 1."
    ],
    [
     10,
     "−1 raises R2 to 2."
    ],
    [
     9,
     "30 leaves R2 at 2."
    ],
    [
     10,
     "−7 raises R2 to 3. R0 is now 228."
    ],
    [
     13,
     "R1 has reached zero. Write 3 to NEGNUM at 228."
    ]
   ]
  ],
  [
   "Total three subjects across records",
   "Each record contains an ID followed by three marks. Assume N is positive.",
   [
    "        MOVE #LIST,R0",
    "        MOVE N,R4",
    "        CLEAR R1",
    "        CLEAR R2",
    "        CLEAR R3",
    "LOOP:   ADD 4(R0),R1",
    "        ADD 8(R0),R2",
    "        ADD 12(R0),R3",
    "        ADD #16,R0",
    "        DECREMENT R4",
    "        BGT LOOP",
    "        MOVE R1,SUM1",
    "        MOVE R2,SUM2",
    "        MOVE R3,SUM3",
    "        HALT",
    "N:      DATAWORD 2",
    "LIST:   DATAWORD 11,70,82,65,12,81,77,90",
    "SUM1:   RESERVE 4",
    "SUM2:   RESERVE 4",
    "SUM3:   RESERVE 4",
    "        END"
   ],
   [
    [
     6,
     "Skip ID 11 at offset zero. Add 70 from offset four."
    ],
    [
     8,
     "After the first record R1, R2 and R3 contain 70, 82 and 65."
    ],
    [
     9,
     "R0 advances by 16 bytes to ID 12."
    ],
    [
     8,
     "The new marks give 151, 159 and 155."
    ],
    [
     14,
     "Store the three totals separately after R4 reaches zero."
    ]
   ]
  ],
  [
   "Find the smaller signed value",
   "Use the right operand as the destination and interpret COMPARE B,A as A minus B.",
   [
    "        MOVE NUM1,R0",
    "        MOVE NUM2,R1",
    "        COMPARE R1,R0",
    "        BLE SAVE",
    "        MOVE R1,R0",
    "SAVE:   MOVE R0,RESULT",
    "        HALT",
    "NUM1:   DATAWORD 20",
    "NUM2:   DATAWORD 10",
    "RESULT: RESERVE 4",
    "        END"
   ],
   [
    [
     3,
     "Compare 20 with 10. The first value is larger."
    ],
    [
     4,
     "BLE is false, so execution continues to the next instruction."
    ],
    [
     5,
     "R0 takes the smaller value 10."
    ],
    [
     6,
     "RESULT receives 10. If NUM1 were smaller the branch would skip line 5."
    ]
   ]
  ],
  [
   "Poll a keyboard and echo one character",
   "Assume memory-mapped device registers whose bit zero indicates ready. Reading KDATA consumes the character.",
   [
    "WAITK:  MOVE KSTATUS,R0",
    "        AND #1,R0",
    "        BEQ WAITK",
    "        MOVE KDATA,R1",
    "WAITD:  MOVE DSTATUS,R0",
    "        AND #1,R0",
    "        BEQ WAITD",
    "        MOVE R1,DDATA",
    "        HALT"
   ],
   [
    [
     3,
     "With KSTATUS = 0 the AND yields zero and the CPU polls again."
    ],
    [
     4,
     "When KSTATUS = 1, read character A into R1 as 65."
    ],
    [
     7,
     "Wait while the display is busy. R1 still holds 65."
    ],
    [
     8,
     "When the display is ready, write 65 to its data register exactly once."
    ]
   ]
  ]
 ],
 "4106": [
  [
   "Push and pop in reverse order",
   "Assume a full descending stack, SP = 2000, R1 = 7 and R2 = 9.",
   [
    "MOVE R1,-(SP)",
    "MOVE R2,-(SP)",
    "MOVE (SP)+,R3",
    "MOVE (SP)+,R4"
   ],
   [
    [
     1,
     "SP = 1996. Store 7 at 1996."
    ],
    [
     2,
     "SP = 1992. Store 9 at 1992."
    ],
    [
     3,
     "R3 receives 9. SP returns to 1996."
    ],
    [
     4,
     "R4 receives 7. SP returns to 2000. The old bytes may remain in memory."
    ]
   ]
  ]
 ],
 "4107": [
  [
   "Trace a stack frame",
   "This example uses a CALL that pushes the return PC. The caller later discards its three arguments.",
   [
    "        MOVE #NUM1,-(SP)",
    "        MOVE R0,-(SP)",
    "        MOVE R7,-(SP)",
    "        CALL SUB",
    "        ADD #12,SP",
    "        HALT",
    "SUB:    MOVE FP,-(SP)",
    "        MOVE SP,FP",
    "        MOVE R3,-(SP)",
    "        MOVE 8(FP),R6",
    "        MOVE (SP)+,R3",
    "        MOVE (SP)+,FP",
    "        RETURN"
   ],
   [
    [
     1,
     "SP falls from 2000 to 1996. Store the address of NUM1."
    ],
    [
     2,
     "SP = 1992. Save R0."
    ],
    [
     3,
     "SP = 1988. Save R7."
    ],
    [
     4,
     "CALL pushes the return address. SP = 1984."
    ],
    [
     7,
     "Save the caller’s FP. SP = 1980."
    ],
    [
     8,
     "FP = SP = 1980."
    ],
    [
     9,
     "Push R3. SP = 1976, FP = 1980."
    ],
    [
     10,
     "Read saved R7 from 1988 into R6. Neither pointer changes."
    ],
    [
     12,
     "After restoring R3 and FP, SP is 1984."
    ],
    [
     13,
     "RETURN pops the PC. SP = 1988."
    ],
    [
     5,
     "The caller discards twelve bytes. SP = 2000."
    ]
   ]
  ]
 ],
 "5103": [
  [
   "Execute ADD (R3), R1",
   "Single-bus control signals. Assume PC = 800, R3 = 400, M[400] = 6 and R1 = 9.",
   [
    "PCout, MARin, Read, Select4, Add, Zin",
    "Zout, PCin, Yin, WMFC",
    "MDRout, IRin",
    "R3out, MARin, Read",
    "R1out, Yin, WMFC",
    "MDRout, SelectY, Add, Zin",
    "Zout, R1in, End"
   ],
   [
    [
     1,
     "MAR = 800. Start the fetch while Z receives 804."
    ],
    [
     2,
     "PC and Y receive 804. Wait for memory function complete."
    ],
    [
     3,
     "MDR supplies the instruction to IR."
    ],
    [
     4,
     "MAR receives 400. Request its contents."
    ],
    [
     5,
     "Y receives 9. When the read finishes MDR holds 6."
    ],
    [
     6,
     "Add 9 and 6. Z becomes 15."
    ],
    [
     7,
     "R1 takes 15. End the instruction."
    ]
   ]
  ],
  [
   "Conditional branch on negative",
   "The offset has already been sign-extended and expressed in bytes.",
   [
    "PCout, MARin, Read, Select4, Add, Zin",
    "Zout, PCin, Yin, WMFC",
    "MDRout, IRin",
    "OffsetOut, SelectY, Add, Zin, If N=0 End",
    "Zout, PCin, End"
   ],
   [
    [
     1,
     "With PC = 800 the sequential address becomes 804."
    ],
    [
     2,
     "Both PC and Y take 804."
    ],
    [
     3,
     "Decode the branch with displacement −12."
    ],
    [
     4,
     "Z receives 792. If N is zero, stop with PC = 804."
    ],
    [
     5,
     "Only if N is one, load 792 into PC."
    ]
   ]
  ]
 ],
 "5104": [
  [
   "Three-bus register addition",
   "Use register R0 = 9 and R1 = 6. The third register is the destination.",
   [
    "ADD R0,R1,R2"
   ],
   [
    [
     1,
     "Read port A selects R0 = 9 and port B selects R1 = 6."
    ],
    [
     1,
     "During the same execution cycle the combinational ALU forms 15."
    ],
    [
     1,
     "At the closing edge bus C writes 15 into R2. Fetch cycles are separate."
    ]
   ]
  ]
 ]
};
function traceContent(id){
 const esc=escapeHTML,entry=courseCases[id];if(!entry)return '';
 const [title,body,q,ans]=entry;
 const programs=coursePrograms[id]||[];
 return '<h3>'+esc(title)+'</h3><p>'+esc(body)+'</p><div class="callout"><strong>'+esc(q)+'</strong><details class="answer"><summary>Check your reasoning</summary><p>'+esc(ans)+'</p></details></div>'+
 (programs.length?'<h3>'+(id<5000?'Assembly practice':'Control sequence practice')+'</h3><p class="muted">'+(id<5000?'Course pseudocode · source first, destination last. # means immediate and parentheses mean indirect. Each trace highlights a checkpoint and may group several instructions.':'Step through the register transfers. WMFC waits for the memory operation to complete.')+'</p>':'')+
 programs.map(([name,desc,lines,trace],i)=>'<details class="program-card" '+(i?'':'open')+'><summary>'+esc(name)+'</summary><p>'+esc(desc)+'</p><instruction-trace data-id="'+id+'" data-index="'+i+'"></instruction-trace></details>').join('');
}
class InstructionTrace extends HTMLElement{
 connectedCallback(){
 const [,,lines,steps]=coursePrograms[this.dataset.id][this.dataset.index];
 this.innerHTML='<pre tabindex="0"><code>'+lines.map((l,i)=>'<span><b>'+(i+1)+'</b>'+escapeHTML(l)+'</span>').join('')+'</code></pre><div class="row"><button class="quiet-btn">Restart</button><button class="quiet-btn">Back</button><button class="primary">Next step</button></div><p role="status"></p>';
 const [reset,back,next]=this.querySelectorAll('button');let at=0;
 const show=()=>{const [line,desc]=steps[at];this.querySelectorAll('code span').forEach((s,j)=>s.classList.toggle('current',j+1===line));this.querySelector('p').textContent=(at+1)+' / '+steps.length+' · Line '+line+' — '+desc;back.disabled=reset.disabled=at===0;next.disabled=at===steps.length-1};
 reset.onclick=()=>{at=0;show()};back.onclick=()=>{at--;show()};next.onclick=()=>{at++;show()};show()
 }
}
customElements.define('instruction-trace',InstructionTrace);
export {traceContent};
