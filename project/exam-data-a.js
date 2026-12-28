// Revision content for the digital logic units. Question numbers refer to question bank 1.
const examA=[
{id:'1A',name:'Numbers and arithmetic',sheet:`
## Signed numbers (n bits)
| System | Negate by | Range | Zeros |
| Sign-magnitude | flip the sign bit | −(2^{n-1}−1) to +(2^{n-1}−1) | two |
| 1’s complement | flip every bit | same as above | two |
| 2’s complement | flip every bit, add 1 | −2^{n-1} to 2^{n-1}−1 | one |
## Overflow
- Unsigned: overflow when there is a carry out of the MSB.
- Signed: overflow when the carry into the MSB differs from the carry out of it, V = C_{n} XOR C_{n-1}.
## Sign extension
- Copy the sign bit into the new left positions: 1011 (−5) becomes 11111011.
## IEEE 754 single precision
- 1 sign bit, 8 exponent bits (bias 127), 23 fraction bits. Value = (−1)^{S} × 1.M × 2^{E−127}.
- E = 0 and M = 0 is zero; E = 255 and M = 0 is infinity; E = 255 and M ≠ 0 is NaN.
## Booth recoding
- Scan the multiplier from the right with an extra 0: bit pair 01 → add M, 10 → subtract M, 00 or 11 → nothing; shift right each time.`,
questions:[
['Represent −13 in 8 bits in all three signed systems.',`
+13 = 00001101.
| System | −13 |
| Sign-magnitude | 10001101 |
| 1’s complement | 11110010 |
| 2’s complement | 11110011 |`],
['Add (+5) and (+4) in 4-bit 2’s complement. What goes wrong?',`
0101 + 0100 = 1001, which reads as −7.
Two positive numbers gave a negative result, so **signed overflow** occurred (carry into MSB 1, carry out 0). There is no unsigned overflow.`],
['Multiply +13 by −6 using Booth’s algorithm.',`
M = 01101, −M = 10011, Q = 11010 (−6 in 5 bits). Start A = 00000, Q₋₁ = 0.
| Cycle | Q0 Q₋₁ | Action | A after shift | Q after shift | Q₋₁ |
| 1 | 00 | shift only | 00000 | 01101 | 0 |
| 2 | 10 | A − M, shift | 11001 | 10110 | 1 |
| 3 | 01 | A + M, shift | 00011 | 01011 | 0 |
| 4 | 10 | A − M, shift | 11011 | 00101 | 1 |
| 5 | 11 | shift only | 11101 | 10010 | 1 |
Product A Q = 11101 10010 = **−78**.`],
['Write −6.75 in IEEE 754 single precision.',`
1. 6.75 = 110.11 = 1.1011 × 2^{2}.
2. Sign = 1. Exponent = 2 + 127 = 129 = 10000001.
3. Fraction = 10110000000000000000000.
Answer: 1 10000001 10110000000000000000000 = C0D80000 (hex).`],
['Explain restoring division.',`
Registers: A (remainder, starts 0), Q (dividend), M (divisor). Repeat n times:
1. Shift A and Q left one bit together.
2. A = A − M.
3. If A is negative, set Q0 = 0 and restore A = A + M; otherwise set Q0 = 1.
At the end Q holds the quotient and A the remainder. Non-restoring division skips the restore step: it adds M in the next cycle when A is negative.`]
],
cards:[['Range of 8-bit 2’s complement','−128 to +127'],['Signed overflow test','Carry into the MSB XOR carry out of the MSB'],['Bias in IEEE single precision','127'],['Why 2’s complement is preferred','One zero, and one adder does both addition and subtraction'],['Booth pair 10','Subtract the multiplicand']],
quiz:[['The 8-bit 2’s complement of −1 is','11111111','10000001','11111110','01111111','Flip 00000001 to get 11111110, then add 1.'],['Which pair can never overflow when added in 2’s complement?','One positive and one negative number','Two positive numbers of any size','Two negative numbers of any size','The largest positive number and one','The result lies between the two operands.']]},

{id:'1B',name:'Boolean algebra, minimisation, combinational blocks',sheet:`
## Laws you will use
- A + A′ = 1, A·A′ = 0, A + AB = A, A + A′B = A + B
- De Morgan: (A + B)′ = A′B′ and (AB)′ = A′ + B′
- Consensus: AB + A′C + BC = AB + A′C
## Terms
- Minterm: product with every variable once; SOP = sum of the minterms where F = 1.
- Maxterm: sum with every variable once; POS = product of the maxterms where F = 0.
- Implicant: a group of 1s. Prime implicant: a group that cannot grow. Essential prime implicant: the only prime implicant covering some 1.
## K-map rules
1. Group 1, 2, 4, 8 or 16 adjacent cells (edges wrap).
2. Make groups as large as possible, then use as few as possible.
3. Use a don’t-care only if it makes a group bigger.
4. For POS, group the 0s and complement each literal.
## Quine–McCluskey
1. List minterms by number of 1s. 2. Combine neighbours that differ in one bit. 3. Unused terms are prime implicants. 4. Build the chart, take essentials, then cover the rest.
## Universal gates
- AND-OR becomes NAND-NAND. OR-AND becomes NOR-NOR.`,
questions:[
['Q1. Using a K-map, simplify Y(A,B,C,D) = Σm(0,1,2,3,5,7,8,9,10,12,13). Show prime implicants and realise it with AOI and NAND gates.',`
@qm ABCD 0,1,2,3,5,7,8,9,10,12,13
**AND-OR-INVERT:** feed the product terms into AND gates, OR them together (that is F); an AOI gate followed by an inverter gives the same output.`],
['Q2. Obtain the same function by Quine–McCluskey, with NAND and NOR implementations.',`
@qm ABCD 0,1,2,3,5,7,8,9,10,12,13`],
['Q3 and Q12. Minimum SOP by Quine–McCluskey, verified by K-map: F = Σm(0,2,4,8,9,10,11,12,13).',`
@qm ABCD 0,2,4,8,9,10,11,12,13`],
['Q4. Prime implicants of F = Σ(3,4,5,7,9,13,14,15), verified by K-map.',`
@qm ABCD 3,4,5,7,9,13,14,15`],
['Q5. Minimum POS of (A′+B′+C+D)(A+B′+C+D)(A+B+C+D′)(A+B+C′+D′)(A′+B+C+D′)(A+B+C′+D).',`
A maxterm is 0 where each plain variable is 0 and each complemented one is 1, so these are M(12, 4, 1, 3, 9, 2). The function is 1 everywhere else.
@qm ABCD 0,5,6,7,8,10,11,13,14,15`],
['Q6. Simplify in SOP and POS: F = Σm(3,4,9,13,14,15) + d(2,5,10,12).',`
@qm ABCD 3,4,9,13,14,15 2,5,10,12`],
['Q7. K-map and tabular method: F = Σm(4,5,6,7,8) + d(11,12,13,14,15), with NAND gates. Compare the methods.',`
@qm ABCD 4,5,6,7,8 11,12,13,14,15
## Comparison
| K-map | Tabulation |
| Visual and fast | Mechanical, step by step |
| Practical up to 4 or 5 variables | Works for any number of variables |
| Easy to miss a group | Finds every prime implicant; easy to program |`],
['Q8. Quine–McCluskey (5 variables): Σm(0,1,2,8,9,15,17,21,24,25,27,31).',`
@qm ABCDE 0,1,2,8,9,15,17,21,24,25,27,31 - sop`],
['Q9. Tabulation: F(w,x,y,z) = Σm(2,3,12,13,14,15).',`
@qm wxyz 2,3,12,13,14,15`],
['Q10 and Q11. Tabulation, prime and essential prime implicants: Σm(1,4,6,7,8,9,10,11,15).',`
@qm wxyz 1,4,6,7,8,9,10,11,15`],
['Q13. Reduce by tabulation: F = Σm(2,3,4,6,7,9,11,13).',`
@qm ABCD 2,3,4,6,7,9,11,13`],
['Q14. All prime implicants and minimum SOP: F(a,b,c,d) = Σm(0,4,5,7,8,11,12,15).',`
@qm abcd 0,4,5,7,8,11,12,15`],
['Q19. Full adder using logic gates and using two half adders.',`
| A | B | Cin | Sum | Cout |
| 0 | 0 | 0 | 0 | 0 |
| 0 | 0 | 1 | 1 | 0 |
| 0 | 1 | 0 | 1 | 0 |
| 0 | 1 | 1 | 0 | 1 |
| 1 | 0 | 0 | 1 | 0 |
| 1 | 0 | 1 | 0 | 1 |
| 1 | 1 | 0 | 0 | 1 |
| 1 | 1 | 1 | 1 | 1 |
Sum = A ⊕ B ⊕ Cin. Cout = AB + BCin + ACin = AB + (A ⊕ B)Cin.
The second form is two half adders plus an OR gate:
@sim full-adder`],
['Q20. What is a decoder? How is it different from an encoder?',`
| Decoder | Encoder |
| n inputs, up to 2^{n} outputs | up to 2^{n} inputs, n outputs |
| One output active for each input code | Output is the code of the active input |
| Built from AND gates (plus inverters) | Built from OR gates |
| Uses: memory address decoding, instruction decoding | Uses: keyboard encoding, interrupt priority |
A **priority encoder** handles several active inputs by coding the highest one and giving a valid flag.
@sim decoder-2to4`],
['Q21. Implement f(a,b,c,d) = Σ(0,1,3,4,8,9,15) with a multiplexer.',`
@mux abcd 3 0,1,3,4,8,9,15`],
['Q22 and Q25. Realise Σm(0,1,2,4,5,7,8,9,12,13) with an 8:1 multiplexer.',`
(Q22 is printed as Σ(1,1,2,…); Q25 gives the list starting at 0, which is used here.)
@mux wxyz 3 0,1,2,4,5,7,8,9,12,13`],
['Q23. Full adder using (a) a decoder, (b) multiplexers.',`
Sum = Σm(1,2,4,7) and Cout = Σm(3,5,6,7).
**Decoder:** a 3-to-8 decoder with inputs A, B, Cin; OR outputs 1,2,4,7 for Sum and outputs 3,5,6,7 for Cout.
**Sum with a 4:1 multiplexer**
@mux ABC 2 1,2,4,7
**Cout with a 4:1 multiplexer**
@mux ABC 2 3,5,6,7`],
['Q24. How can a decoder be converted into a de-multiplexer?',`
Use a decoder that has an enable input. Treat the code inputs as **select lines** and the enable input as the **data input**. The selected output then follows the data, while all other outputs stay inactive. So a 2-to-4 decoder with enable is a 1:4 de-multiplexer: Y_{i} = E · m_{i}.`],
['Q26. Realise Σm(0,1,2,4,5,7,8,9,12,13) using a decoder and external gates.',`
Use a 4-to-16 decoder with inputs w, x, y, z and OR together outputs 0,1,2,4,5,7,8,9,12,13. Since there are only six zeros (3, 6, 10, 11, 14, 15), it is cheaper to NOR outputs 3,6,10,11,14,15.`],
['Q27. Implement Σm(0,1,2,3,5,7,8,9,10,12,13) using a 4:1 multiplexer.',`
@mux ABCD 2 0,1,2,3,5,7,8,9,10,12,13`],
['Q28. Implement Σm(1,4,6,7,8,9,10,11,15) using a 4:1 multiplexer.',`
@mux ABCD 2 1,4,6,7,8,9,10,11,15`],
['Q29. Design and explain a 4×1 multiplexer.',`
A multiplexer copies one of its data inputs to the output, chosen by the select lines.
Y = S1′S0′D0 + S1′S0 D1 + S1 S0′D2 + S1 S0 D3
Each AND gate is enabled by exactly one select code, and the OR gate collects the result.
@sim mux-4to1`],
['Q30. Design F = Σm(0,1,3,5,6,8,10,13,14) using a multiplexer and a decoder.',`
Put a 2-to-4 decoder on C and D (outputs d0 to d3 are the minterms of CD) and a 4:1 multiplexer on A and B. Each data input is the OR of the decoder outputs listed below.
| AB | Minterms | Data input = |
| 00 | 0, 1, 3 | d0 + d1 + d3 |
| 01 | 5, 6 | d1 + d2 |
| 10 | 8, 10 | d0 + d2 |
| 11 | 13, 14 | d1 + d2 |`],
['Q31. Build a 4-to-16 decoder from 2-to-4 decoders.',`
Use five 2-to-4 decoders with enable.
1. The first decoder takes the high bits A3 A2. Its four outputs are the enables of the other four.
2. The other four decoders all take A1 A0.
3. Decoder k (k = 0 to 3) gives outputs 4k to 4k+3.
Exactly one of the 16 outputs is active for each input code.`]
],
cards:[['Essential prime implicant','A prime implicant that is the only one covering some minterm'],['De Morgan','(AB)′ = A′ + B′ and (A+B)′ = A′B′'],['SOP with NAND only','Replace AND-OR by NAND-NAND'],['4:1 MUX equation','S1′S0′D0 + S1′S0D1 + S1S0′D2 + S1S0D3'],['Decoder with enable used as','A de-multiplexer'],['Don’t-care','An input that never occurs or whose output does not matter']],
quiz:[['A + A′B simplifies to','A + B','AB','A′ + B','A','If A is 0 the result is B; if A is 1 it is 1.'],['A group of 8 cells in a 4-variable K-map leaves','1 literal','2 literals','3 literals','8 literals','Each doubling removes one variable.'],['To build a 16:1 function with one 8:1 multiplexer, the data inputs are','0, 1, the last variable or its complement','only 0 or 1','any two variables','the select lines','Three variables select; the fourth appears at the data inputs.']]},

{id:'2A',name:'Adders, subtractors, comparators',sheet:`
## Equations
| Block | Outputs |
| Half adder | S = A⊕B, C = AB |
| Full adder | S = A⊕B⊕Cin, Cout = AB + (A⊕B)Cin |
| Half subtractor | D = A⊕B, Bout = A′B |
| Full subtractor | D = A⊕B⊕Bin, Bout = A′B + (A⊕B)′Bin |
| 1-bit comparator | G = AB′, E = (A⊕B)′, L = A′B |
## Carry lookahead
- Generate Gᵢ = AᵢBᵢ, propagate Pᵢ = Aᵢ ⊕ Bᵢ, Cᵢ₊₁ = Gᵢ + PᵢCᵢ, Sᵢ = Pᵢ ⊕ Cᵢ.
## BCD adder
- Add in binary; if the sum is above 9 or a carry came out, add 0110. Correction = K + Z8Z4 + Z8Z2.`,
questions:[
['Q15. Draw and explain a 4-bit adder–subtractor.',`
Four full adders are cascaded. A control line M feeds one XOR gate on every B bit and also the first carry C0.
~~~
 B3 ⊕M     B2 ⊕M     B1 ⊕M     B0 ⊕M
   |          |          |          |
 [FA3] <C3- [FA2] <C2- [FA1] <C1- [FA0] <- C0 = M
  |  |        |          |          |
 C4  S3       S2         S1         S0       V = C3 ⊕ C4
~~~
- M = 0: B passes unchanged and C0 = 0, so the circuit computes A + B.
- M = 1: B is inverted and C0 = 1, so it computes A + B′ + 1 = A − B.
- V = 1 signals signed overflow.`],
['Q16. Explain the decimal (BCD) adder with a block diagram.',`
It adds two BCD digits (0 to 9) and a carry, giving a BCD digit and a decimal carry. The binary sum can reach 19, and values above 9 are not valid BCD.
~~~
 A(4)  B(4)  Cin
   \\    |    /
   [4-bit binary adder 1] -> K, Z8 Z4 Z2 Z1
              |
   C = K + Z8·Z4 + Z8·Z2  ----> decimal carry out
              |
   [4-bit binary adder 2]  adds 0 C C 0
              |
          S8 S4 S2 S1
~~~
Example: 8 + 5 = 1101 (13, above 9). Add 0110: 1 0011, which is BCD 1 and 3.`],
['Q17. Design a two-bit magnitude comparator.',`
Inputs A1A0 and B1B0. Let E1 = (A1⊕B1)′ and E0 = (A0⊕B0)′.
- A = B: E1·E0
- A > B: A1B1′ + E1·A0B0′
- A < B: A1′B1 + E1·A0′B0
The high bits decide first; the low bits matter only when the high bits are equal.
@sim comparator-2bit`],
['Q18. Explain the working of a carry lookahead generator.',`
In a ripple adder each stage waits for the previous carry, so delay grows with the number of bits. A lookahead unit computes every carry directly from the inputs.
Gᵢ = AᵢBᵢ (this stage creates a carry), Pᵢ = Aᵢ⊕Bᵢ (it passes one on).
- C1 = G0 + P0C0
- C2 = G1 + P1G0 + P1P0C0
- C3 = G2 + P2G1 + P2P1G0 + P2P1P0C0
- C4 = G3 + P3G2 + P3P2G1 + P3P2P1G0 + P3P2P1P0C0
All carries are two gate levels after P and G are ready, so addition is much faster. The cost is more gates and higher fan-in, so long adders use 4-bit groups.`],
['Design a full subtractor and explain it.',`
D = A − B − Bin. D = A⊕B⊕Bin, Bout = A′B + (A⊕B)′Bin.
@sim full-subtractor`]
],
cards:[['Carry generate and propagate','G = AB, P = A⊕B'],['BCD correction condition','K + Z8Z4 + Z8Z2, then add 0110'],['Adder–subtractor control M = 1','B is inverted and C0 = 1, giving A − B'],['Signed overflow in the adder','V = C3 ⊕ C4']],
quiz:[['In a 4-bit adder–subtractor, subtraction is selected by','M = 1, which inverts B and sets C0 to 1','M = 0, which inverts A and sets C0 to 0','M = 1, which inverts A and sets C0 to 0','M = 0, which inverts B and sets C0 to 1','A − B = A + B′ + 1.'],['The main advantage of carry lookahead is','carries do not ripple stage by stage','it uses fewer gates than ripple carry','it needs no XOR gates at all','it removes the possibility of overflow','All carries come from P, G and C0.']]},

{id:'3B',name:'Latches, flip-flops, registers, counters',sheet:`
## Latch or flip-flop
- A latch is level sensitive; a flip-flop changes only on a clock edge (or once per pulse).
## Characteristic equations
| Type | Q(next) |
| SR | S + R′Q, with SR = 0 |
| JK | JQ′ + K′Q |
| D | D |
| T | T ⊕ Q |
## Excitation table (memorise this)
| Q → Q next | S R | J K | D | T |
| 0 → 0 | 0 X | 0 X | 0 | 0 |
| 0 → 1 | 1 0 | 1 X | 1 | 1 |
| 1 → 0 | 0 1 | X 1 | 0 | 1 |
| 1 → 1 | X 0 | X 0 | 1 | 0 |
## Counters
- n flip-flops give at most 2^{n} states; MOD-N needs 2^{n} ≥ N.
- Ring counter: n states. Johnson counter: 2n states.
- Synchronous design: state table → excitation table → K-maps → circuit.`,
questions:[
['Q32. How are NAND gates used to make an RS latch?',`
Cross-couple two NAND gates. The inputs are active low: S̄ and R̄.
| S̄ | R̄ | Q |
| 1 | 1 | holds |
| 0 | 1 | 1 (set) |
| 1 | 0 | 0 (reset) |
| 0 | 0 | not allowed: both outputs become 1 |
Q = (S̄·Qn)′ and Qn = (R̄·Q)′.`],
['Q33. An industrial use of an RS latch.',`
**Motor start/stop control (also alarm latching).** A momentary START button sets the latch, and the motor keeps running after the button is released. STOP, or a safety trip, resets it. The latch supplies the memory, and reset is given priority for safety. Switch debouncing is another common use.`],
['Q34. Difference between a latch and a flip-flop.',`
| Latch | Flip-flop |
| Level sensitive | Edge (or pulse) triggered |
| Transparent while enabled | Samples only at the clock event |
| Fewer gates, faster | More gates |
| Timing is harder to control | Suits synchronous design |`],
['Q35. What is the race-around condition? Which flip-flop has it and why?',`
It happens in a **level-triggered JK** flip-flop when J = K = 1 and the clock pulse is wider than the propagation delay. The output toggles, the new output is fed back while the clock is still high, and it toggles again and again. The final value is unpredictable.
Cures: make the pulse shorter than the delay (hard in practice), use edge triggering, or use a **master–slave** JK.`],
['Q36 and Q56. Master–slave JK flip-flop with NAND gates: working and advantages.',`
~~~
 J,K + Qn',Q ─[NAND steering]─[NAND latch: MASTER]─ Ym,Ym'
 Ym,Ym' + CLK' ─[NAND steering]─[NAND latch: SLAVE]─ Q,Q'
~~~
1. Gate 1 = (J·CLK·Q′)′ and gate 2 = (K·CLK·Q)′ drive a NAND latch (the master).
2. An inverter gives CLK′, which gates the master outputs into a second NAND latch (the slave).
3. While CLK = 1 the master follows J and K and the slave holds.
4. When CLK falls, the master freezes and the slave copies it.
Because master and slave are never open together, Q changes at most once per clock pulse, so there is no race-around.
Advantages: no race-around, a usable toggle mode, predictable timing. Limitation: the master can catch glitches while the clock is high (0s and 1s catching).`],
['Q37. Convert an SR flip-flop into a JK flip-flop.',`
| J | K | Q | Q next | S | R |
| 0 | 0 | 0 | 0 | 0 | X |
| 0 | 0 | 1 | 1 | X | 0 |
| 0 | 1 | 0 | 0 | 0 | X |
| 0 | 1 | 1 | 0 | 0 | 1 |
| 1 | 0 | 0 | 1 | 1 | 0 |
| 1 | 0 | 1 | 1 | X | 0 |
| 1 | 1 | 0 | 1 | 1 | 0 |
| 1 | 1 | 1 | 0 | 0 | 1 |
From K-maps: **S = JQ′** and **R = KQ**. Add these two AND gates in front of the SR flip-flop.`],
['Q38. Make a JK flip-flop from a 2:1 multiplexer, a D flip-flop and an inverter.',`
D = Q next = JQ′ + K′Q. Use Q as the multiplexer select line:
- input I0 (Q = 0) = J
- input I1 (Q = 1) = K′ (through the inverter)
Connect the multiplexer output to D.`],
['Q39. Explain 0’s and 1’s catching with timing.',`
In a master–slave (pulse triggered) flip-flop the master stays open for the whole high phase. A short glitch on J or K during that time can set or reset the master, and the slave copies that wrong value on the falling edge.
~~~
CLK  ___|‾‾‾‾‾‾‾‾|______
J    _____|‾|___________   short glitch while CLK is high
Ym   _____|‾‾‾‾‾‾‾‾‾‾‾‾   master stays set
Q    ______________|‾‾‾‾   wrong 1 appears at the falling edge
~~~
1s catching: a glitch on J sets the flip-flop when Q = 0. 0s catching: a glitch on K clears it when Q = 1. Cure: keep J and K stable while the clock is high, or use an edge-triggered flip-flop.`],
['Q40. Explain a positive edge triggered D flip-flop.',`
It copies D to Q only at the rising edge; at all other times Q holds.
One common form is master–slave: the master latch is open while CLK = 0 and follows D; at the rising edge the master closes and the slave opens, passing the captured value to Q. The other textbook form uses three cross-coupled NAND latches (six gates).
D must be stable for the **setup time** before the edge and the **hold time** after it.`],
['Q41. An industrial use of a FIFO.',`
A FIFO buffer between a fast sensor/ADC and a slower processor or serial link: samples are written at the sensor’s rate and read in the same order when the processor is ready, so none are lost during short bursts. UART receive buffers and network packet queues work the same way.`],
['Q42. State diagrams, excitation and characteristic tables for SR, JK, D, T.',`
| Q → Q next | S R | J K | D | T |
| 0 → 0 | 0 X | 0 X | 0 | 0 |
| 0 → 1 | 1 0 | 1 X | 1 | 1 |
| 1 → 0 | 0 1 | X 1 | 0 | 1 |
| 1 → 1 | X 0 | X 0 | 1 | 0 |
| Flip-flop | Characteristic equation |
| SR | Q⁺ = S + R′Q (SR = 0) |
| JK | Q⁺ = JQ′ + K′Q |
| D | Q⁺ = D |
| T | Q⁺ = TQ′ + T′Q |
State diagram: two circles, 0 and 1. Draw the four arrows 0→0, 0→1, 1→0, 1→1 and label each with the inputs from that row of the excitation table.`],
['Q43. Operation of a bit shift register.',`
D flip-flops in a chain share one clock. Each output feeds the next D input, so every clock moves the data one place.
| Clock | Input | Q3 Q2 Q1 Q0 |
| 0 | – | 0 0 0 0 |
| 1 | 1 | 1 0 0 0 |
| 2 | 0 | 0 1 0 0 |
| 3 | 1 | 1 0 1 0 |
| 4 | 1 | 1 1 0 1 |
Types: SISO, SIPO, PISO, PIPO.`],
['Q44. An industrial use of a bit shift register.',`
**Driving LED signboards or expanding outputs on a controller:** the controller sends bits one at a time on a single data line into serial-in parallel-out registers (such as 74HC595), then latches them all to the outputs. Serial communication (UART) also uses shift registers for parallel-to-serial conversion.`],
['Q45. Bit shift register and word shift register.',`
| Bit shift register | Word shift register |
| One flip-flop per stage | An m-bit register per stage |
| Moves one bit per clock | Moves a whole word per clock |
| Serial data, delays of bits | Pipelines and FIFOs of words |`],
['Q46. An industrial use of a word shift register.',`
**Digital filters in signal processing:** successive sensor or audio samples shift through a chain of registers so the filter can combine the current sample with earlier ones. Pipelines that pass product data from station to station on a production line are similar.`],
['Q47. Operation of a ring counter.',`
A shift register whose last output feeds the first input, loaded with a single 1.
| Clock | Q3 Q2 Q1 Q0 |
| 0 | 1000 |
| 1 | 0100 |
| 2 | 0010 |
| 3 | 0001 |
| 4 | 1000 |
n flip-flops give n states. No decoder is needed; it uses flip-flops wastefully and needs a preset to start.`],
['Q48, Q59 and Q65. Johnson counter, including MOD-8.',`
The **complement** of the last output feeds the first input. n flip-flops give 2n states, so MOD-8 needs four.
| Clock | Q3 Q2 Q1 Q0 | Decode with |
| 0 | 0000 | Q3′Q0′ |
| 1 | 1000 | Q3Q2′ |
| 2 | 1100 | Q2Q1′ |
| 3 | 1110 | Q1Q0′ |
| 4 | 1111 | Q3Q0 |
| 5 | 0111 | Q3′Q2 |
| 6 | 0011 | Q2′Q1 |
| 7 | 0001 | Q1′Q0 |
Every state is decoded by a 2-input AND gate. Unused states can loop, so add correction or clear logic.`],
['Q49. Universal shift register: complement, circular right, shift left, clear.',`
Use a D flip-flop per bit with a 4:1 multiplexer on each D, select lines S1 S0. For bit i of Q3Q2Q1Q0:
| S1 S0 | Operation | MUX input for Dᵢ |
| 00 | Complement | Qᵢ′ |
| 01 | Circular shift right | Qᵢ₊₁ (Q0 goes to D3) |
| 10 | Left shift | Qᵢ₋₁ (serial input to D0) |
| 11 | Clear | 0 |`],
['Q50. MOD-10 synchronous counter using JK flip-flops.',`
@ctr JK 4 0,1,2,3,4,5,6,7,8,9`],
['Q51. SR counter for the sequence 000, 111, 101, 110, 001, 010, 000.',`
@ctr SR 3 0,7,5,6,1,2`],
['Q52. MOD-5 synchronous counter with JK flip-flops, timing and duty cycle of the MSB.',`
@ctr JK 3 0,1,2,3,4
## Timing and duty cycle
| Clock | 0 | 1 | 2 | 3 | 4 |
| Q_A (LSB) | 0 | 1 | 0 | 1 | 0 |
| Q_B | 0 | 0 | 1 | 1 | 0 |
| Q_C (MSB) | 0 | 0 | 0 | 0 | 1 |
The MSB is high for 1 of 5 clock periods: **duty cycle = 20%**.`],
['Q53. JK counter for the sequence 7, 4, 3, 1, 5, 0, 7.',`
@ctr JK 3 7,4,3,1,5,0`],
['Q54. Synchronous decade counter using D flip-flops.',`
@ctr D 4 0,1,2,3,4,5,6,7,8,9`],
['Q55. Make a T flip-flop from a JK flip-flop.',`
Connect J and K together and call the line T. From Q⁺ = JQ′ + K′Q with J = K = T: Q⁺ = TQ′ + T′Q = T ⊕ Q.`],
['Q57. MOD-14 up/down counter using T flip-flops.',`
@ctr T 4 0,1,2,3,4,5,6,7,8,9,10,11,12,13 updown`],
['Q58. MOD-7 counter using JK flip-flops.',`
@ctr JK 3 0,1,2,3,4,5,6`],
['Q60. Counter for the sequence 0, 1, 3, 7, 6, 4, 0.',`
@ctr D 3 0,1,3,7,6,4
This is a 3-bit Johnson counter, so with D flip-flops the wiring is just a shift register with inverted feedback.`],
['Q61. BCD up/down counter using SR flip-flops.',`
@ctr SR 4 0,1,2,3,4,5,6,7,8,9 updown`],
['Q62. Asynchronous (ripple) decade counter with JK flip-flops.',`
~~~
CLK -> [FF A] Q_A -> clock of [FF B] Q_B -> clock of [FF C] Q_C -> clock of [FF D]
all J = K = 1          CLEAR (active low) = (Q_D · Q_B)′
~~~
Four negative-edge JK flip-flops in toggle mode count in binary. When the count reaches 1010 (10), Q_D and Q_B are both 1 and the NAND gate clears all flip-flops, so it counts 0 to 9. State 1010 appears only as a very short glitch. Delay adds up along the chain, which limits the clock speed.`],
['Q63. Level and edge triggering; master–slave JK.',`
| Level triggering | Edge triggering |
| Responds for the whole time the clock is high (or low) | Responds only at the rising or falling edge |
| Latches; risk of race-around | Flip-flops; one change per cycle |
For the master–slave JK see Q36: the master loads while CLK = 1 and the slave copies it when CLK falls.`],
['Q64. Four-state down counter using T flip-flops.',`
@ctr T 2 3,2,1,0`],
['Q66. 4-bit SISO register with timing diagram.',`
Four D flip-flops in series with a common clock; data enters at the first D and leaves from the last Q.
~~~
CLK     1    2    3    4    5    6    7
In      1    0    1    1    0    0    0
Q3      1    0    1    1    0    0    0
Q2      0    1    0    1    1    0    0
Q1      0    0    1    0    1    1    0
Q0      0    0    0    1    0    1    1   <- serial out
~~~
The first bit reaches the output after 4 clocks; all four bits are out after 7.`]
],
cards:[['Race-around needs','Level triggering, J = K = 1, pulse wider than the delay'],['JK characteristic equation','Q⁺ = JQ′ + K′Q'],['Excitation for 1 → 0 in JK','J = X, K = 1'],['SR to JK','S = JQ′, R = KQ'],['Ring vs Johnson states','n versus 2n'],['Setup time','How long data must be stable before the clock edge']],
quiz:[['With J = K = 1 an edge triggered JK flip-flop','toggles once per active edge','toggles continuously','is in a forbidden state','holds its value','Edge triggering allows one change per cycle.'],['A 5-flip-flop Johnson counter has','10 states','5 states','32 states','25 states','2n states.'],['MOD-12 needs at least','4 flip-flops','3 flip-flops','6 flip-flops','12 flip-flops','2^4 = 16 ≥ 12 but 2^3 = 8 is not.']]},

{id:'3A',name:'Sequential design: Mealy, Moore, state reduction',sheet:`
## Definitions
- State table: next state and output for every present state and input.
- State equation: next state of a flip-flop as a Boolean expression.
- State diagram: states as circles, transitions as labelled arrows.
- Input (excitation) equations feed the flip-flops; output equations give the outputs.
## Mealy and Moore
- Moore: output depends on the state only. Mealy: output depends on state and input.
## Design steps
1. State diagram. 2. State table. 3. Reduce states. 4. Assign codes. 5. Choose flip-flops. 6. K-maps. 7. Draw and check unused states.
## Asynchronous circuits
- No clock; a state is stable when next state = present state. In fundamental mode only one input changes at a time.`,
questions:[
['Q67. Define state table, state equation, state diagram, input and output equations.',`
- **State table:** lists next state and outputs for each present state and input.
- **State equation:** Boolean expression for a flip-flop’s next value, for example A(t+1) = Ax + Bx.
- **State diagram:** graph of states (nodes) and transitions (arrows labelled input/output).
- **Input equation:** the logic that drives a flip-flop input, for example J_A = Bx.
- **Output equation:** the logic for an output, for example y = (A + B)x′.`],
['Q68. What is a Mealy machine? Give an example.',`
A sequential machine whose output depends on the present state **and** the present input.
Example: detector for the sequence 11 with overlap. State A (no 1 yet), state B (one 1 seen).
| Present | x=0: next/out | x=1: next/out |
| A | A/0 | B/0 |
| B | A/0 | B/1 |`],
['Q69. Differentiate Moore and Mealy sequential circuits.',`
| Moore | Mealy |
| Output depends on state only | Output depends on state and input |
| Output written inside the state circle | Output written on the arrow (x/z) |
| Changes only with the state | Can change as soon as the input changes |
| Often needs more states | Often needs fewer states |
| Glitch free, one clock later | Faster response, may glitch |`],
['Q70. Edge-triggered SR device without a clock: state diagram and primitive flow table.',`
Rising edge of S sets Q, rising edge of R resets Q; steady levels change nothing. Only one input changes at a time. A primitive flow table has one stable state per row (circled states written in brackets).
| Row | SR=00 | 01 | 11 | 10 | Q |
| a | (a) | b | – | c | 0 |
| b | a | (b) | f | – | 0 |
| c | e | – | d | (c) | 1 |
| d | – | b | (d) | g | 0 |
| e | (e) | b | – | c | 1 |
| f | – | h | (f) | c | 1 |
| g | a | – | d | (g) | 0 |
| h | e | (h) | f | – | 1 |
How to read it: a row is one input pair together with one value of Q. When S rises the next row has Q = 1, when R rises it has Q = 0, and when an input falls Q stays the same. Draw one circle per row and an arrow for every entry.`],
['Q71. Output Z = 1 after the first change of X2 while X1 = 1; stays until X1 = 0.',`
| Row | X2X1=00 | 01 | 11 | 10 | Z |
| a | (a) | b | – | d | 0 |
| b | a | (b) | e | – | 0 |
| c | – | f | (c) | d | 0 |
| d | a | – | c | (d) | 0 |
| e | – | f | (e) | d | 1 |
| f | a | (f) | e | – | 1 |
Rows a and d have X1 = 0. Rows b and c wait with X1 = 1 for X2 to change. Rows e and f have seen the change, so Z = 1.
**Merging** compatible rows gives A = {a, b}, B = {c, d}, C = {e, f}.
| State | 00 | 01 | 11 | 10 | Z |
| A | (A) | (A) | C | B | 0 |
| B | A | C | (B) | (B) | 0 |
| C | A | (C) | (C) | B | 1 |
Give A, B, C two-bit codes (two state variables) and read the Y and Z equations from K-maps of this table.`],
['Q72. Mealy detector for a string of four 4-bit codes C1 C2 C3 C4.',`
Compare each input code with the expected one, giving a signal m (1 = match). Keep two tracks: “all good so far” (G) and “already wrong” (W).
| State | m=1: next / Z1 Z2 | m=0: next / Z1 Z2 |
| S0 | G1 / 00 | W1 / 00 |
| G1 | G2 / 00 | W2 / 00 |
| G2 | G3 / 00 | W3 / 00 |
| G3 | S0 / 10 | S0 / 01 |
| W1 | W2 / 00 | W2 / 00 |
| W2 | W3 / 00 | W3 / 00 |
| W3 | S0 / 01 | S0 / 01 |
Z1 (correct) rises after four matching codes. Z2 (error) rises only after all four codes have arrived, as the question requires.`],
['Q73. Y1 = x1 + x1y2′ + x2y1, Y2 = x2 + x1y1′y2 + x1y1, Z = x2 + y1: logic diagram, transition table, output map, flow table.',`
**Logic diagram:** AND gates for each product, one OR gate per excitation, the outputs Y1, Y2 fed back as y1, y2; an OR gate gives Z. (Note x1 + x1y2′ reduces to x1.)
@async 73`],
['Q74. Y = x1x2′ + (x1 + x2′)y and Z = y: NOR SR latch, transition table and flow table.',`
Compare with the latch equation Y = S + R′y: **S = x1x2′** and R′ = x1 + x2′, so **R = x1′x2**. SR = 0, so the latch is safe. Draw two AND gates for S and R feeding a cross-coupled NOR pair; Z is the latch output.
@async 74`],
['Q75. Getting the state table from the excitation table (asynchronous), and how it differs from synchronous.',`
1. Cut each feedback loop; call the signal before the cut Yᵢ and after it yᵢ.
2. Write Y expressions in terms of inputs and y.
3. Plot a map with rows y and columns for input combinations.
4. Circle stable states where Y = y.
5. Replace codes with letters to get the flow (state) table, then add outputs.
| Asynchronous | Synchronous |
| Changes whenever an input changes | Changes only at a clock edge |
| Memory is feedback delay or latches | Memory is flip-flops |
| Races and hazards matter | Timing is set by the clock |
| Stable and unstable states | Every state lasts a clock period |`],
['Q76 and Q77. Reduce the given state table, then find the output for input 01110010011 from state a.',`
@reduce`],
['Q78. A(t+1) = Ax + Bx, B(t+1) = A′x, y = (A+B)x′: diagram, state table, state diagram.',`
**Logic diagram:** two D flip-flops; D_A = Ax + Bx, D_B = A′x, y = (A+B)x′.
@q78
**State diagram:** circles 00, 01, 10, 11; draw an arrow for every row, labelled X/Y.`]
],
cards:[['Moore output depends on','The present state only'],['Stable state','Next state equals present state'],['Two states are equivalent when','Outputs match and next states are equivalent for every input'],['Fundamental mode','One input changes at a time, after the circuit is stable']],
quiz:[['Which machine can change its output between clock edges?','Mealy','Moore','Both never can','A synchronous counter','Its output depends directly on the input.'],['State reduction is useful because it can','reduce the number of flip-flops','increase the clock period required','remove the need for any gates','turn an asynchronous circuit synchronous','Fewer states may need fewer state bits.']]}
];
export {examA};
