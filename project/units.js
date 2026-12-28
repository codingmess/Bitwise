export const syllabusTitles = ["Number representation and combinational logic","Arithmetic circuits and comparators","Sequential logic and state machines","Computer structure and instruction set architecture","Processing unit and memory system"];
export const syllabus = [
  {
    "id": -1101,
    "part": "1A",
    "label": "Signed numbers and computer arithmetic",
    "title": "Signed representations and arithmetic",
    "goal": "Represent −5 in sign-and-magnitude, one’s complement and two’s complement. Add and subtract fixed-width operands and distinguish signed overflow from carry-out.",
    "concept": "The same bit pattern can mean different numbers. In n-bit two’s complement the leftmost bit has weight −2^(n−1); the other positions keep their positive weights. To subtract, invert the subtrahend, add one, then add normally. Signed overflow occurs when equal-sign operands produce an opposite-sign sum.",
    "example": "In four bits +5 is 0101. For −5, sign-and-magnitude gives 1101, one’s complement gives 1010, and two’s complement gives 1011. Add 0111 + 0001 = 1000: the signed answer +8 lies outside −8…+7 despite no carry-out.",
    "question": "Does 1111 + 0001 overflow as signed four-bit arithmetic?",
    "answer": "No. It represents −1 + 1 = 0. The carry-out records unsigned overflow only.",
    "head": "Choosing the interpretation",
    "explain": "Begin with the width and the representation. Four unsigned bits cover 0 through 15. Reserving one sign bit for sign-and-magnitude leaves three magnitude bits, so the range is −7 through +7 with two encodings of zero. One’s complement also has two zeros because complementing 0000 gives 1111. Two’s complement has one zero and one extra negative number. Its most negative value cannot be negated at the same width.",
    "method": "To decode a negative two’s-complement pattern, either sum its signed positional weights or complement the bits and add one to recover its magnitude. Widen a signed two’s-complement number by copying the sign bit into all the new positions. Widen an unsigned number by adding zeros. An adder can use the same gates in both cases because both operations are addition modulo a power of two. Interpretation changes which flag signals an error.",
    "problem": "Subtract 6 from −3 using five bits. Why is the answer valid even though the adder produces a carry?",
    "solution": "Encode −3 as 11101 and +6 as 00110. Negating 00110 gives 11010. Add 11101 + 11010 = 1 10111. Keep 10111, whose weights sum to −16+4+2+1 = −9. The carry is discarded. Both adder operands are negative and the retained result is negative, so there is no signed overflow. As a second check, −9 fits the interval −16 to +15.",
    "table": {
      "title": "Reading the same four bits",
      "rows": [
        [
          "Pattern",
          "Unsigned",
          "Sign–magnitude",
          "One’s complement",
          "Two’s complement"
        ],
        [
          "0111",
          "7",
          "+7",
          "+7",
          "+7"
        ],
        [
          "1000",
          "8",
          "−0",
          "−7",
          "−8"
        ],
        [
          "1111",
          "15",
          "−7",
          "−0",
          "−1"
        ]
      ]
    }
  },
  {
    "id": -1102,
    "part": "1A",
    "label": "Signed numbers and computer arithmetic",
    "title": "Binary multiplication",
    "goal": "Trace an unsigned sequential multiplier using the accumulator and multiplier registers. Compare Booth multiplication with bit-pair recoding of signed operands.",
    "concept": "Each set bit of an unsigned multiplier selects a shifted copy of the multiplicand. A sequential multiplier reuses one adder across several clock cycles. Booth encoding handles signed operands by detecting transitions between consecutive multiplier bits: 01 adds, 10 subtracts, and 00 or 11 does no arithmetic before an arithmetic right shift. Radix-4 bit-pair recoding groups overlapping triples to select 0, ±M or ±2M.",
    "example": "For 6 × 7, unsigned shift-and-add uses 6 + 12 + 24 = 42. The run of three ones in 0111 also represents 8 − 1, so the same product is 48 − 6. This is why recoding can reduce the number of partial products.",
    "question": "Use a run of ones to calculate 9 × 15.",
    "answer": "15 = 16 − 1. Shift 9 left four places to get 144, then subtract 9 to get 135.",
    "head": "Building a product one bit at a time",
    "explain": "Write the multiplier as a sum of powers of two. Every 1 selects a shifted copy of the multiplicand, while every 0 selects zero. The lowest column has weight one. A product of two n-bit unsigned operands fits in 2n bits. Allocate that width before shifting or a perfectly valid high partial product may disappear. A sequential multiplier reuses an adder over several clocks instead of laying out a separate adder for every row.",
    "method": "In a common implementation A holds the upper partial product, Q the multiplier and M the multiplicand. Inspect Q₀. If it is one, add M to A, retaining any carry. Right shift the combined carry:A:Q and repeat n times. For signed Booth multiplication, inspect Q₀ and a saved previous bit initially zero. Pattern 01 adds M, 10 subtracts M, and 00 or 11 leaves the accumulator unchanged. Use an arithmetic right shift to preserve sign. Radix-4 Booth recoding processes overlapping triples and selects 0, ±M or ±2M.",
    "problem": "The course multiplier example uses 001110. How can a run of three ones reduce the work when the multiplicand is 5?",
    "solution": "Ordinary partial products give 5×2 + 5×4 + 5×8 = 70. The run starts at position 1 and ends before position 4, so 2+4+8 = 16−2. Shift 5 left four places to get 80, then subtract 5 shifted left once, or 10. Both paths return 70. Isolated ones rarely benefit as much from this recoding.",
    "table": {
      "title": "Modified Booth radix-4 digits",
      "rows": [
        [
          "Three-bit window",
          "Signed digit",
          "Partial product"
        ],
        [
          "000 or 111",
          "0",
          "0"
        ],
        [
          "001 or 010",
          "+1",
          "+M"
        ],
        [
          "011",
          "+2",
          "+2M"
        ],
        [
          "100",
          "−2",
          "−2M"
        ],
        [
          "101 or 110",
          "−1",
          "−M"
        ]
      ]
    }
  },
  {
    "id": -1103,
    "part": "1A",
    "label": "Signed numbers and computer arithmetic",
    "title": "Integer division",
    "goal": "Trace quotient and partial remainder registers for non-restoring and restoring division. Identify when the remainder must be corrected.",
    "concept": "Binary long division builds the quotient one bit at a time. In restoring division, shift the next dividend bit into the partial remainder and try subtracting the divisor. If negative, restore the remainder and write quotient bit 0; otherwise keep the difference and write 1. Non-restoring division keeps a negative partial remainder and compensates by adding on the next iteration, with a final correction if needed.",
    "example": "Divide 1101 by 0011. The running remainders after each incoming bit are 1, 0, 0, 1. The quotient decisions are 0, 1, 0, 0. Thus 13 ÷ 3 gives quotient 4 and remainder 1.",
    "question": "How can you detect an incorrect final remainder?",
    "answer": "Check dividend = divisor × quotient + remainder and, for positive operands, 0 ≤ remainder < divisor.",
    "head": "Choosing each quotient bit",
    "explain": "Long division in base two makes one decision per incoming dividend bit. Begin with remainder zero and take the bits from most significant to least significant. Doubling the old remainder and bringing down the next bit gives the trial value. Compare it with the divisor. If it is large enough, subtract the divisor and emit a one. Otherwise leave it unchanged and emit a zero. After each accepted step the remainder is nonnegative and smaller than the divisor.",
    "method": "A restoring divider implements the comparison through subtraction. A negative trial result means the hardware must add the divisor back before the next step. A non-restoring divider leaves that negative intermediate in place. After shifting, it adds the divisor if the preceding partial remainder was negative, or subtracts it if it was nonnegative. In the common binary-quotient version the new sign determines the quotient bit and a final negative remainder needs correction. Division by zero has no defined quotient.",
    "problem": "Divide 10111₂ by 101₂. Show how a leading zero in the quotient affects the trace.",
    "solution": "Bring down 1, 0, 1, 1, 1. The trial values in decimal are 1, 2, 5, 1, 3. Only the third reaches 5, so the quotient bits are 00100 and the remainders are 1, 2, 0, 1, 3. Read 00100 as 4. Verify 5×4+3=23 and 3<5. Dropping leading zeros after the calculation is safe. Dropping a zero decision in the middle changes the place value of later bits.",
    "table": {
      "title": "Restoring division of 13 by 3",
      "rows": [
        [
          "Incoming bit",
          "Trial before subtract",
          "Quotient bit",
          "Retained remainder"
        ],
        [
          "1",
          "1",
          "0",
          "1"
        ],
        [
          "1",
          "3",
          "1",
          "0"
        ],
        [
          "0",
          "0",
          "0",
          "0"
        ],
        [
          "1",
          "1",
          "0",
          "1"
        ]
      ]
    }
  },
  {
    "id": -1104,
    "part": "1A",
    "label": "Signed numbers and computer arithmetic",
    "title": "IEEE floating point",
    "goal": "Separate sign, biased exponent and fraction. Normalize a binary value and distinguish ordinary encodings from special values.",
    "concept": "A normal IEEE 754 single-precision value uses one sign bit, an eight-bit exponent biased by 127 and 23 stored fraction bits. Its value is (−1)^s × 1.f × 2^(e−127). Exponent zero represents zero or a subnormal; exponent 255 represents infinity or NaN. For addition, align exponents before adding significands, then normalize and round.",
    "example": "5.75 = 101.11₂ = 1.0111₂ × 2². The sign is 0, the stored exponent is 129 (10000001₂), and the fraction begins 0111 followed by zeros.",
    "question": "Which field changes when 5.75 becomes −5.75?",
    "answer": "Only the sign bit changes, from 0 to 1.",
    "head": "Encoding a real number",
    "explain": "Binary32 splits a word into one sign bit, eight exponent bits and twenty-three fraction bits. An ordinary normalized value is (−1)ˢ × (1+fraction) × 2^(stored exponent−127). The leading one is implicit because every normalized nonzero binary significand starts with one. Moving the binary point left increases the exponent by the number of places moved. Binary64 uses eleven exponent bits, a bias of 1023 and fifty-two fraction bits.",
    "method": "An all-zero exponent identifies zero when the fraction is zero. With a nonzero fraction it gives a subnormal value, using an implicit zero and exponent −126 in binary32. An all-one exponent identifies infinity when the fraction is zero and NaN otherwise. To add ordinary floating-point values, align exponents, add signed significands, normalize, then round. Multiplication combines the signs, adds the unbiased exponents and multiplies significands. Division subtracts the unbiased exponents and divides significands.",
    "problem": "Encode −0.15625 in binary32 and check the encoding by reversing the process.",
    "solution": "The magnitude is 1/8 + 1/32 = 0.00101₂. Move the point right three places to get 1.01₂ × 2⁻³. Store sign 1 and exponent 124, or 01111100. Store 01000000000000000000000 as the fraction. Decoding gives −(1+1/4)/8 = −0.15625. This value is exact because its denominator is a power of two. Decimal fractions such as 0.1 generally require rounding.",
    "table": {
      "title": "Reading binary32 fields",
      "rows": [
        [
          "Exponent field",
          "Fraction",
          "Meaning"
        ],
        [
          "0",
          "0",
          "Signed zero"
        ],
        [
          "0",
          "Nonzero",
          "Subnormal"
        ],
        [
          "1 to 254",
          "Any",
          "Normalized finite value"
        ],
        [
          "255",
          "0",
          "Signed infinity"
        ],
        [
          "255",
          "Nonzero",
          "NaN"
        ]
      ]
    }
  },
  {
    "id": -1105,
    "part": "1A",
    "label": "Signed numbers and computer arithmetic",
    "title": "Arithmetic problem set",
    "goal": "Solve conversion, signed multiplication and division problems; check the product or reconstruct the dividend from quotient and remainder.",
    "concept": "Choose a width and interpretation before doing arithmetic. Keep intermediate products wide enough to check the result. Verify division by reversing it and verify signed sums against the representable range.",
    "example": "In five-bit two’s complement, −7 = 11001 and +3 = 00011. Adding gives 11100, or −4. Their product is −21, which needs more than five signed bits; in ten bits it is 1111101011.",
    "question": "Can five bits store the quotient and remainder of unsigned 23 ÷ 5?",
    "answer": "Yes. The quotient is 00100 and the remainder 00011. Check 5 × 4 + 3 = 23.",
    "head": "Checking an arithmetic solution",
    "explain": "A reliable solution records the width and interpretation before doing any bit manipulation. Convert the operands separately and write a decimal estimate to predict the result sign and approximate magnitude. Decide which intermediate results need additional bits. An n-bit adder usually returns n result bits plus flags, whereas a full product can occupy 2n bits. For signed division state the quotient rounding rule and the convention for the remainder.",
    "method": "Use an independent check for each operation. Decode an addition by summing positional weights, verify multiplication using a decomposition different from the one used to form the partial products, and reconstruct a dividend as divisor times quotient plus remainder. For a truncation-toward-zero signed division, a nonzero remainder has the dividend’s sign and its magnitude is smaller than the divisor magnitude. These checks catch a wrong sign even when every binary column looks plausible.",
    "problem": "A sensor reports 11010 in five-bit two’s complement. Multiply the reading by 3 and divide the product by 4, truncating toward zero.",
    "solution": "Decode 11010 as −16+8+2=−6. Multiply its magnitude by 3 to get 18 and restore the minus sign. Five bits cannot hold −18. At six bits +18 is 010010, so −18 is 101110. Dividing −18 by 4 gives quotient −4 and remainder −2. Check 4×(−4)+(−2)=−18. Simply shifting right twice with sign extension would give −5, revealing the difference between arithmetic shift and truncation toward zero."
  },
  {
    "id": -1201,
    "part": "1B",
    "label": "Combinational logic and simplification",
    "title": "Circuit specifications and truth tables",
    "goal": "Translate an input/output specification into one Boolean function per output, including unspecified combinations.",
    "concept": "A combinational circuit maps the current inputs to an output. List the input combinations first, then decide each output independently. If the specification leaves a combination unused, mark that output X only if either result is acceptable.",
    "example": "A lamp should turn on when exactly one of two switches is high. For inputs 00, 01, 10, 11 the outputs are 0, 1, 1, 0. This specification describes XOR.",
    "question": "What changes if the wording is “at least one switch”?",
    "answer": "The 11 row changes to 1. The resulting gate is OR.",
    "head": "From a requirement to a circuit",
    "explain": "Name each input and say what a high level means. Identify the outputs separately because a single input combination may drive several independent decisions. With n binary inputs there are 2ⁿ possible rows. Enumerate them in binary order and evaluate the requirement in words for each row before choosing gates. Two descriptions such as “at least one” and “exactly one” differ only on certain rows, so choose tests that exercise the difference.",
    "method": "AND requires every listed condition, OR requires at least one, and NOT reverses a condition. XOR gives odd parity. NAND and NOR invert AND and OR respectively. A dash in a design table may indicate a genuinely unspecified output, but only when system constraints allow either value. If an alarm is required to stay on under an invalid input, its output on that row is specified. A combinational specification assigns outputs from current inputs alone. A request to remember an earlier event requires state.",
    "problem": "An alarm should sound when armed and either door is open. Derive the function and identify a test that distinguishes OR from XOR.",
    "solution": "Let A mean armed and L,R mean left and right doors open. For A=0 all four door combinations produce zero. For A=1 the door pairs 00,01,10,11 produce 0,1,1,1. Factor out the common enable to obtain Y=A(L+R). Test A,L,R=1,1,1. An XOR-based implementation incorrectly silences the alarm with both doors open.",
    "table": {
      "title": "Two-input gate outputs",
      "rows": [
        [
          "AB",
          "AND",
          "OR",
          "XOR",
          "NAND",
          "NOR"
        ],
        [
          "00",
          "0",
          "0",
          "0",
          "1",
          "1"
        ],
        [
          "01",
          "0",
          "1",
          "1",
          "1",
          "0"
        ],
        [
          "10",
          "0",
          "1",
          "1",
          "1",
          "0"
        ],
        [
          "11",
          "1",
          "1",
          "0",
          "0",
          "0"
        ]
      ]
    }
  },
  {
    "id": -1202,
    "part": "1B",
    "label": "Combinational logic and simplification",
    "title": "Canonical forms and Boolean algebra",
    "goal": "Write minterms and maxterms from a truth table. Convert between canonical SOP and POS and simplify algebraically.",
    "concept": "A minterm is an AND term true on exactly one row. OR the minterms of the 1-rows to obtain canonical sum of products. A maxterm is an OR term false on one row; AND the maxterms of the 0-rows for canonical product of sums. Use Boolean identities to remove redundant literals.",
    "example": "For rows 01 and 11, F = !A·B + A·B = B(!A + A) = B. Its zero rows are 00 and 10, giving F = (A + B)(!A + B).",
    "question": "For variables A,B, which minterm represents row 10?",
    "answer": "A·!B, because A must be 1 and B must be 0.",
    "head": "Deriving and reducing canonical forms",
    "explain": "A minterm is a product containing each variable once. To make it true on just one row, complement the variables that are zero there. OR the minterms of all one rows for canonical sum of products. A maxterm is a sum containing each variable once. It must be false on its selected row, so complement the variables that are one there. AND the maxterms of all zero rows for canonical product of sums. Always specify the bit order used to number rows.",
    "method": "Simplification preserves the output on every specified input. Apply identities such as X+XY=X, X+X′=1 and XY+XY′=X. To take a complement, De Morgan’s laws exchange AND with OR and complement each input. Parentheses matter when complementing an entire expression. A shorter expression can often be implemented with fewer gates or levels, although the actual cost depends on the allowed gate library.",
    "problem": "Convert F=xy+x′z to canonical POS with variable order xyz.",
    "solution": "Split on x. For x=0 the function follows z, so zero rows are 000 and 010. For x=1 it follows y, so zero rows are 100 and 101. Thus F=ΠM(0,2,4,5)=(x+y+z)(x+y′+z)(x′+y+z)(x′+y+z′). Check row 101: the final factor becomes zero. On row 111 each factor has a one and the original xy term is true."
  },
  {
    "id": -1203,
    "part": "1B",
    "label": "Combinational logic and simplification",
    "title": "Karnaugh maps and don’t-cares",
    "goal": "Use Gray-code adjacency, prime implicants and essential groups to minimize a function. Use an X only when it improves a group.",
    "concept": "Arrange K-map columns and rows in Gray order so adjacent cells differ in one bit. Group rectangular powers of two, including across opposite edges. Keep variables fixed throughout a group and drop the ones that change. An essential prime implicant covers a required 1 that no other prime implicant covers.",
    "example": "In a four-variable map, cells 0, 2, 8 and 10 form the four corners. A and C vary while B and D stay zero, so one group gives !B·!D.",
    "question": "Can a group include X? Can it include a required 0?",
    "answer": "An X can enlarge a group. A required 0 cannot enter a group of ones.",
    "head": "Constructing a minimum cover",
    "explain": "Label each axis in Gray order, for example 00,01,11,10. Walking horizontally or vertically changes one bit, including across either outer boundary. A group is an axis-aligned rectangle of 1,2,4,8 or more cells in powers of two. Diagonals do not form a group. A variable that changes inside the rectangle disappears by the identity XY+XY′=X. A variable fixed at zero becomes a complemented literal when grouping ones.",
    "method": "Mark the required ones and optional X cells. Enlarge groups without covering zeros. An unexpandable group is a prime implicant. A prime covering a required one that no other prime covers is essential. Select the essentials first and then cover the remaining ones with a low-cost combination. Overlap is allowed. An X can be left unused and a rectangle containing only X cells contributes nothing to the required cover. Group zeros instead when a product-of-sums answer is desired.",
    "problem": "Minimize F(A,B,C)=Σm(1,3,7) with d(5). What changes if row 5 must be zero?",
    "solution": "The four odd-numbered cells 1,3,5,7 all have C=1. Using row 5 as one forms a four-cell group, giving F=C. If row 5 must be zero, group 1 with 3 to get A′C and 3 with 7 to get BC. Both groups are needed because 1 and 7 differ in two bits. The overlap at 3 is legal. The stricter function is C(A′+B).",
    "table": {
      "title": "Map for Σm(1,3,7), d(5)",
      "rows": [
        [
          "A ∖ BC",
          "00",
          "01",
          "11",
          "10"
        ],
        [
          "0",
          "0",
          "1",
          "1",
          "0"
        ],
        [
          "1",
          "0",
          "X",
          "1",
          "0"
        ]
      ]
    }
  },
  {
    "id": -1204,
    "part": "1B",
    "label": "Combinational logic and simplification",
    "title": "Variable-entered maps",
    "goal": "Represent a function using the remaining input variable inside map cells. Compare the cofactors when that input is 0 and 1.",
    "concept": "A variable-entered map uses fewer axes by writing a residual function in each cell. Fix the axis variables and evaluate the function twice, with the remaining variable D at 0 and at 1. Output pairs 00, 01, 10, 11 correspond to entries 0, D, !D, 1.",
    "example": "For F = A XOR D, make A the axis. In the A=0 cell, outputs follow D; in the A=1 cell, they invert D. The two entries are D and !D.",
    "question": "If a cell has F(D=0)=1 and F(D=1)=1, what goes in the cell?",
    "answer": "The constant 1. The output is independent of D there.",
    "head": "Reading a variable inside a map cell",
    "explain": "A variable-entered map keeps one input off the axes. Each visible cell represents two ordinary truth-table rows, one for the hidden variable at zero and one at one. For hidden D, the ordered pair 00 becomes constant 0, 11 becomes constant 1, 01 becomes D and 10 becomes D′. The order of the pair is crucial. Write the two rows next to each other before replacing them with a symbol.",
    "method": "A systematic way to simplify the map is to read it twice. Set D=0 and minimize the resulting ordinary map to find F₀. Then set D=1 and find F₁. Recombine as F=D′F₀+DF₁. This is Shannon expansion and directly describes a 2:1 multiplexer selected by D. Constant-one cells participate in both slices. A variable entry cannot simply be treated as a don't-care, because its response to D is specified.",
    "problem": "A map indexed by AB has entries 00→0, 01→D, 10→D′, 11→1. Recover the expression and test it.",
    "solution": "For D=0 the entries in binary AB order are 0,0,1,1, so F₀=A. For D=1 they are 0,1,0,1, so F₁=B. Combining the slices gives F=D′A+DB. With AB=10 the circuit must follow D′, which the expression does. Treating that cell as a permanent one would fail the input A=1,B=0,D=1.",
    "table": {
      "title": "Translating the hidden variable",
      "rows": [
        [
          "F at D=0",
          "F at D=1",
          "Entry"
        ],
        [
          "0",
          "0",
          "0"
        ],
        [
          "0",
          "1",
          "D"
        ],
        [
          "1",
          "0",
          "D′"
        ],
        [
          "1",
          "1",
          "1"
        ]
      ]
    }
  },
  {
    "id": -1205,
    "part": "1B",
    "label": "Combinational logic and simplification",
    "title": "Adders and subtractors",
    "goal": "Derive half- and full-adder sum/carry and subtractor difference/borrow. Express a carry term using NAND gates.",
    "concept": "A half adder uses XOR for sum and AND for carry. A full adder includes carry-in. A subtractor must instead borrow when the minuend bit cannot cover the subtrahend and incoming borrow. NAND can implement all these functions because tying its inputs together produces NOT and a second inversion recovers AND.",
    "example": "For a full subtractor with A=0, B=1 and borrow-in=1, the bit calculation is 0−1−1=−2. Borrow one unit from the next position (worth 2); the difference bit is 0 and borrow-out is 1.",
    "question": "What are sum and carry for a full adder receiving 1, 0, 1?",
    "answer": "The total is 2, so sum is 0 and carry-out is 1.",
    "head": "Accounting for carry and borrow",
    "explain": "A half adder has two inputs and no incoming carry. Its sum is A⊕B and its carry is AB. A full adder accepts a third bit C. Its sum is odd parity and its outgoing carry is one whenever at least two inputs are one. Thus S=A⊕B⊕C and C_out=AB+C(A⊕B). The arithmetic identity A+B+C=S+2C_out explains why a carry connects to the next more significant column.",
    "method": "For subtraction the roles of the operands matter. A half subtractor computes A−B with difference A⊕B and borrow A′B. For incoming borrow I the difference is A⊕B⊕I and borrow-out is A′B+I(A⊕B)′. Check it through A−B−I=D−2B_out. NAND implementations exploit the fact that NAND(X,X)=X′ and that a NAND of inverted products realizes their OR.",
    "problem": "Derive a NAND carry circuit for a full adder with available signal P=A⊕B. Test A=1,B=0,C=1.",
    "solution": "Form U=NAND(A,B) and V=NAND(P,C). Then NAND(U,V)=(A·B)+(P·C) by De Morgan’s law. On the test inputs P=1, U=1 and V=0. Carry-out is one and the sum P⊕C is zero. This agrees with 1+0+1=2. The carry path uses three NAND gates beyond the existing propagate signal.",
    "table": {
      "title": "Full subtractor for A−B−I",
      "rows": [
        [
          "ABI",
          "Difference",
          "Borrow-out"
        ],
        [
          "000",
          "0",
          "0"
        ],
        [
          "001",
          "1",
          "1"
        ],
        [
          "010",
          "1",
          "1"
        ],
        [
          "011",
          "0",
          "1"
        ],
        [
          "100",
          "1",
          "0"
        ],
        [
          "101",
          "0",
          "0"
        ],
        [
          "110",
          "0",
          "0"
        ],
        [
          "111",
          "1",
          "1"
        ]
      ]
    }
  },
  {
    "id": -1206,
    "part": "1B",
    "label": "Combinational logic and simplification",
    "title": "Multi-bit arithmetic and comparison",
    "goal": "Trace ripple carry, BCD correction and carry lookahead. Derive equality and magnitude comparison outputs.",
    "concept": "Connect adjacent full adders through carry. Ripple addition waits for earlier carry decisions. Carry lookahead computes them from generate and propagate signals. Decimal addition adds a correction when a binary nibble exceeds 9 or produces a carry. To compare unsigned words, the highest unequal bit determines the result.",
    "example": "Adding BCD 8 and 5 gives 1101. Add 0110 to obtain 1 0011, which encodes decimal 13 as two BCD digits.",
    "question": "Compare 1000 and 0111 as unsigned numbers.",
    "answer": "1000 is larger. Its leading 1 outweighs every lower bit of 0111 combined.",
    "head": "Extending one-bit decisions across a word",
    "explain": "Different multi-bit circuits combine local decisions in different directions. In addition, a carry from a less significant bit can affect every higher bit. A local stage generates carry when both bits are one and propagates an incoming carry when exactly one is one. In magnitude comparison, start at the most significant position. A difference there decides the result even if every lower bit points the other way.",
    "method": "Digit encoding also determines what the output means. Four-bit unsigned addition allows 0000 through 1111. A BCD digit allows only 0000 through 1001. When a digit sum reaches ten, add six to skip the unused six encodings. A decimal carry moves into the next decimal digit. Signed comparison requires extra care: if sign bits differ, a negative operand is smaller even though its top bit would win an unsigned comparison.",
    "problem": "Two instruments add the bit strings 1001 and 0111. One uses unsigned binary and the other uses BCD. Explain their displays.",
    "solution": "The raw sum is 1 0000. The binary instrument reads this as sixteen. In the BCD unit the leading carry triggers correction of the low nibble: 0000+0110=0110 with decimal carry one. The displayed pair is 0001 0110, also sixteen in decimal. If interpreted as one eight-bit binary integer that final pattern would be twenty-two. Correct interpretation therefore depends on both the arithmetic and its output encoding."
  },
  {
    "id": -1207,
    "part": "1B",
    "label": "Combinational logic and simplification",
    "title": "Data selection and coding circuits",
    "goal": "Trace a multiplexer and demultiplexer, then compare decoder, encoder and priority encoder behavior. Explain which inputs determine the output.",
    "concept": "A multiplexer selects one data input; a demultiplexer routes one data input to a selected output. A decoder turns a binary index into an active output line. An encoder performs the reverse for one active input. A priority encoder defines which index wins when several inputs are active.",
    "example": "For a 4:1 MUX with S1S0=10 the output is I2. A 2-to-4 active-high decoder driven by the same select word asserts line 2. A demultiplexer can gate those decoder lines with its data input.",
    "question": "If inputs 1 and 3 of a highest-index-priority encoder are active, what is the encoded index?",
    "answer": "Index 3, encoded as 11.",
    "head": "Routing data and encoding positions",
    "explain": "A multiplexer routes one of many inputs to a single output. With k select bits, up to 2ᵏ data inputs can be addressed. A demultiplexer performs the reverse routing operation on one data input. A decoder asserts one output corresponding to its binary input. An enabled decoder behaves like a demultiplexer when its enable is used as the data input, provided the active levels are accounted for.",
    "method": "An encoder compresses a one-hot request pattern into a binary index. If several requests may occur together, a priority encoder specifies which request wins. Include a valid output so that a request at position zero can be distinguished from no requests. A MUX can also implement a truth table by using variables as select lines and connecting each data input to the required constant or remaining variable.",
    "problem": "Construct a 32:1 multiplexer from smaller multiplexers. Which input reaches the output when the five-bit selector is 10110?",
    "solution": "Use four 8:1 MUXes for consecutive groups 0–7, 8–15, 16–23 and 24–31. Connect S₂S₁S₀ to every first-level device. Route the four outputs to a 4:1 MUX controlled by S₄S₃. For 10110 the upper pair 10 selects group 2 and the lower bits 110 select offset 6. The selected input is 2×8+6=22. This construction uses five devices and puts two selection stages on the data path."
  },
  {
    "id": -2101,
    "part": "2A",
    "label": "Arithmetic circuit design",
    "title": "Half adders, full adders and cascading",
    "goal": "Derive sum and carry using truth tables and maps, then follow the carry through four cascaded stages.",
    "concept": "Build a full adder from two half adders. First add A and B, then add the first sum to Cin. OR the two carry outputs. Cascading four stages makes a four-bit adder; carry moves toward the most significant bit.",
    "example": "0011 + 0001: stage 0 produces sum 0, carry 1. Stage 1 also produces 0 and 1. Stage 2 consumes the carry and produces 1. Result: 0100.",
    "question": "Why does a half adder alone fail at stage 1?",
    "answer": "That stage must accept the carry from stage 0 as a third input.",
    "head": "Constructing a word adder from cells",
    "explain": "List the inputs to a binary column. At bit zero an addition with no incoming carry needs only a half adder. Higher columns require a full adder because the previous column may produce a one. Two half adders and an OR gate implement a full adder: first add A and B to obtain an intermediate sum P and carry G. Then add P and the incoming carry. OR the two carry outputs. Both partial carries cannot be one simultaneously because G=1 implies P=0.",
    "method": "When cascading cells, label the carry entering bit i as Cᵢ and the outgoing carry as Cᵢ₊₁. Do not write the outgoing carry into the sum word at the same position. A four-bit addition yields four sum bits plus C₄. For unsigned operands C₄ supplies a fifth significant bit. For signed operands check overflow separately by comparing the carry into and out of the sign position.",
    "problem": "Work the four-bit addition 1000+1100. Interpret the inputs as unsigned, then as two’s complement.",
    "solution": "From the right, columns zero and one each give sum 0 and carry 0. Column two gives 0+1=1, with no carry. Column three adds 1+1=10₂, recording sum 0 and carry 1. The complete result is 1 0100, or 20=8+12. The same input patterns also represent −8 and −4. Their mathematical sum −12 cannot fit in four signed bits. Retaining 0100 would incorrectly read as +4, so signed overflow must be flagged.",
    "table": {
      "title": "Full-adder truth table",
      "rows": [
        [
          "AB Cᵢ",
          "Sᵢ",
          "Cᵢ₊₁"
        ],
        [
          "00 0",
          "0",
          "0"
        ],
        [
          "00 1",
          "1",
          "0"
        ],
        [
          "01 0",
          "1",
          "0"
        ],
        [
          "01 1",
          "0",
          "1"
        ],
        [
          "10 0",
          "1",
          "0"
        ],
        [
          "10 1",
          "0",
          "1"
        ],
        [
          "11 0",
          "0",
          "1"
        ],
        [
          "11 1",
          "1",
          "1"
        ]
      ]
    }
  },
  {
    "id": -2102,
    "part": "2A",
    "label": "Arithmetic circuit design",
    "title": "Adder/subtractor and code conversion",
    "goal": "Use mode-controlled operand inversion for subtraction. Apply a four-bit adder to BCD and Excess-3 conversion.",
    "concept": "An adder/subtractor uses a mode bit M. XOR each B input with M and use M as the initial carry. With M=0 the circuit computes A+B; with M=1 it computes A+!B+1. A fixed operand also makes an adder a code converter.",
    "example": "For 6−3 use 0110 + 1100 + 1 = 1 0011. Discard the carry for the four-bit result. To encode decimal digit 6 in Excess-3, add 0011 to BCD 0110, giving 1001.",
    "question": "Convert Excess-3 code 1010 back to a BCD digit.",
    "answer": "Subtract 0011. The result is 0111, decimal 7.",
    "head": "One datapath, two arithmetic operations",
    "explain": "A word adder can perform subtraction by using the identity A−B=A+B′+1. Put an XOR gate between each B bit and its full-adder input. Tie the other input of every XOR to a shared mode M and connect M to the initial carry. When M=0, B passes directly and the initial carry is zero. When M=1, every B bit flips and the initial carry adds one. A common mistake is complementing B and forgetting the initial carry, which subtracts one too many.",
    "method": "For unsigned subtraction with this construction, a final carry of one means no borrow. Signed overflow still needs a sign test. The same adder can support code conversion by changing its second operand to a constant. Excess-3 encodes each decimal digit as that digit plus three. Convert one digit at a time. A multi-digit BCD word is a sequence of decimal digits rather than an ordinary binary integer.",
    "problem": "Compute 3−6 on a four-bit adder and convert decimal 39 to Excess-3.",
    "solution": "Set M=1. With A=0011 and B=0110 the transformed input is 1001, so 0011+1001+1=1101. No final carry appears, indicating unsigned borrow. As a signed result 1101 represents −3. For Excess-3, process digits separately: 3+3=6 gives 0110 and 9+3=12 gives 1100. Join them to get 0110 1100. Subtracting three from each four-bit group recovers 3 and 9."
  },
  {
    "id": -2103,
    "part": "2A",
    "label": "Arithmetic circuit design",
    "title": "Ripple delay and carry lookahead",
    "goal": "Derive carry generate and propagate signals. Expand the carry equations and compare the critical paths of ripple and lookahead adders.",
    "concept": "For each stage define Gi=Ai·Bi and Pi=Ai XOR Bi. Then Ci+1=Gi+Pi·Ci. Substitution exposes carry dependence directly on operand bits; a lookahead network evaluates product terms in parallel. Ripple delay instead accumulates along the carry chain.",
    "example": "C2=G1+P1G0+P1P0C0. If bit 0 generates and bit 1 propagates, C2=1 regardless of C0.",
    "question": "When every bit propagates and no bit generates, what determines the final carry?",
    "answer": "The input carry passes through the entire word.",
    "head": "Finding the carry critical path",
    "explain": "Carry-lookahead starts from Cᵢ₊₁=Gᵢ+PᵢCᵢ, with Gᵢ=AᵢBᵢ and Pᵢ=Aᵢ⊕Bᵢ. Generate means this bit creates a carry regardless of its input. Propagate means it passes the incoming carry through. When both operands are zero the bit kills any incoming carry. A ripple adder waits for Cᵢ before its carry chain can settle. In lookahead logic the P and G values can be prepared in parallel directly from the operands.",
    "method": "Substitute the expression for C₁ into C₂, then substitute C₂ into C₃. The resulting products describe every way a carry can reach its destination. A carry generated at bit zero reaches bit three only if bits one and two both propagate. The sum Sᵢ=Pᵢ⊕Cᵢ still depends on the resolved carry. Lookahead trades extra gates and wiring for fewer levels of serial dependency.",
    "problem": "For A=1011 and B=0101 with C₀=0, determine every carry without adding the decimal values first.",
    "solution": "From bit zero upward, (G,P) is (1,0),(0,1),(0,1),(0,1). Bit zero generates C₁=1. Each higher bit propagates it, giving C₂=C₃=C₄=1. XORing the propagate vector 1110 with the incoming carry vector 1110 gives sum 0000. Append carry one to obtain 10000. The decimal check is 11+5=16. This pair illustrates a long ripple path because a disturbance at the low bit can affect the top carry.",
    "table": {
      "title": "Carry decisions",
      "rows": [
        [
          "AᵢBᵢ",
          "Gᵢ",
          "Pᵢ",
          "Cᵢ₊₁"
        ],
        [
          "00",
          "0",
          "0",
          "0"
        ],
        [
          "01",
          "0",
          "1",
          "Cᵢ"
        ],
        [
          "10",
          "0",
          "1",
          "Cᵢ"
        ],
        [
          "11",
          "1",
          "0",
          "1"
        ]
      ]
    }
  },
  {
    "id": -2104,
    "part": "2A",
    "label": "Arithmetic circuit design",
    "title": "Optional extension: grouped carry lookahead",
    "goal": "Explore how four-bit groups combine into a wider adder.",
    "concept": "Optional extension. Treat a four-bit block as one carry stage with group propagate P and group generate G. P is the AND of all four bit propagates; G is true when the group creates an output carry independently of its input. Blocks can then be combined hierarchically.",
    "example": "For adjacent groups L and H, Cout=GH+PH·GL+PH·PL·Cin. A generated carry in L reaches the output only if H propagates it.",
    "question": "If PH=0 and GH=1, can the lower group change Cout?",
    "answer": "No. The upper group forces Cout to 1.",
    "head": "Combining carry-lookahead groups",
    "explain": "Expanding every carry of a large word into one level of enormous gates is impractical. Divide the word into groups. A group propagates a carry from its input only if every bit propagates. Its generate signal is the carry the group produces when its input carry is zero. For bits 3 down to 0, Pgroup=P₃P₂P₁P₀ and Ggroup=G₃+P₃G₂+P₃P₂G₁+P₃P₂P₁G₀. The group boundary carry is therefore Ggroup+Pgroup·Cin.",
    "method": "Treat each group as a large carry stage. A second-level lookahead network can combine group signals while local groups compute internal products. Keep group order explicit: a generated carry in the high group reaches the output directly, while a carry generated in the low group must pass through the high group. Increasing group size reduces the number of groups but makes local terms wider.",
    "problem": "An eight-bit adder is built from two four-bit groups. Add 00101111 and 00010001. Identify where the carry is generated and where it stops.",
    "solution": "The low groups are 1111 and 0001. Bit zero generates and the three higher low-group bits propagate, so the low sum is 0000 and the boundary carry is one. The upper nibbles are 0010 and 0001. With the incoming one they sum to 0100. The upper group does not propagate across all four positions and produces no final carry. Join the nibbles to obtain 01000000, or 64=47+17. A group carry-out of zero does not imply its internal carries were all zero."
  },
  {
    "id": -2105,
    "part": "2A",
    "label": "Arithmetic circuit design",
    "title": "Decimal adder and correction logic",
    "goal": "Find the condition for adding 0110 after binary addition of two BCD digits, then trace the corrected result and decimal carry.",
    "concept": "A valid BCD digit uses codes 0000 through 1001. Add the two digits and carry-in in binary. Correct the low nibble by adding 6 when Cout=1 or when S3·(S2+S1)=1. The correction skips the six invalid nibble codes.",
    "example": "9+9+1=19 gives binary 1 0011. Although 0011 is below 10, the carry triggers correction. 0011+0110=1001, producing decimal tens 1 and units 9.",
    "question": "Should the nibble 1001 with Cout=0 be corrected?",
    "answer": "No. It already represents decimal 9.",
    "head": "Detecting and correcting invalid digit sums",
    "explain": "A BCD adder receives two digits from zero to nine and an optional carry-in. Their arithmetic sum ranges from zero to nineteen. First add the digits as four-bit binary numbers. Let C be the carry and S₃S₂S₁S₀ the retained nibble. Correction is required if C=1 or the low nibble exceeds nine. For the no-carry case, invalid results 1010 through 1111 have S₃=1 and at least one of S₂ or S₁ equal to one. Thus K=C+S₃(S₂+S₁).",
    "method": "Feed 0110 to a second four-bit adder when K=1, and 0000 otherwise. Forward K as the decimal carry to the next digit. For raw sums sixteen through nineteen, the second addition to the low nibble may have no carry at all. Using only that second carry would lose the decimal tens digit. The derivation assumes both input nibbles are valid BCD digits.",
    "problem": "Add decimal 58 and 67 using cascaded BCD stages and show both correction decisions.",
    "solution": "At the units position, 8+7=15 gives 1111. C=0 but the nibble exceeds nine, so adding 0110 leaves 0101 and sends decimal carry one. At the tens position, 5+6+1=12 gives 1100. Correction again applies, leaving 0010 and passing a carry to the hundreds position. The three BCD digits are 0001 0010 0101, or 125. Checking each digit independently reveals exactly where each decimal carry originated.",
    "table": {
      "title": "Reason for each correction",
      "rows": [
        [
          "Raw decimal sum",
          "Binary carry",
          "Low nibble",
          "Decimal carry"
        ],
        [
          "0–9",
          "0",
          "0000–1001",
          "0"
        ],
        [
          "10–15",
          "0",
          "1010–1111",
          "1"
        ],
        [
          "16–19",
          "1",
          "0000–0011",
          "1"
        ]
      ]
    }
  },
  {
    "id": -2106,
    "part": "2A",
    "label": "Arithmetic circuit design",
    "title": "Cascaded magnitude comparators",
    "goal": "Derive greater-than, equal and less-than signals and propagate the comparison to a higher-order bit.",
    "concept": "A magnitude comparator maintains three mutually exclusive outcomes: greater, equal and less. A new higher bit overrides the lower comparison when the higher bits differ. Equal higher bits pass the previous result through.",
    "example": "Compare 1010 and 1001. The two leading bits match; at bit 1 the first word has 1 and the second has 0. Thus 1010 is greater regardless of bit 0.",
    "question": "What initial G,E,L values represent two empty prefixes?",
    "answer": "G=0, E=1, L=0. Equal prefixes allow the next bit comparison to decide.",
    "head": "Giving priority to the highest unequal bit",
    "explain": "A one-bit comparator produces greater G=AB′, less L=A′B and equal E=A XNOR B. For a multi-bit unsigned comparison, all more significant equality signals must be true before a lower bit can decide the result. In a two-bit word, greater is G₁+E₁G₀. Less is L₁+E₁L₀ and equal is E₁E₀. These expressions make the precedence rule explicit and can be extended to word-sized groups.",
    "method": "To cascade two comparators, compute outcomes for the upper and lower groups. If the upper group is unequal, ignore the lower decision. Otherwise accept it. For standalone comparison initialize a cascade’s incoming equality to one and its incoming less/greater decisions to zero where those inputs represent a less significant group. For signed two’s-complement comparison, compare the signs first. For equal signs ordinary lexicographic comparison of the remaining bits works.",
    "problem": "Compare 10010111 against 10011000 using two four-bit comparators. Then interpret the first word against 01111111 as signed.",
    "solution": "The upper nibbles of the first pair are both 1001, so equality passes the decision downward. The low nibbles are 0111 and 1000. Their first differing bit is the top low-nibble bit: 0 versus 1. The first word is smaller. In the second pair the first word has sign one and the second sign zero, so the first is again smaller as signed data. An ordinary unsigned comparator would give the opposite answer in that second comparison."
  },
  {
    "id": -3101,
    "part": "3A",
    "label": "Clocked sequential networks",
    "title": "Mealy and Moore models",
    "goal": "Identify state memory, next-state logic and output logic. Determine whether a change on an input can directly change the output.",
    "concept": "A clocked machine stores its present state in flip-flops. Combinational logic computes the next state from the present state and input. A Moore output depends on state alone. A Mealy output can also change when the input changes between clock edges.",
    "example": "A detector remembers whether the previous bit was 1. With Q holding that bit and x the new bit, z=Q·x detects a pair of ones as a Mealy output. A Moore design needs a state whose output explicitly means “pair detected.”",
    "question": "Where do output labels belong in the two state diagrams?",
    "answer": "On transitions for Mealy; inside states for Moore.",
    "head": "Deciding what an output depends on",
    "explain": "A synchronous machine samples its inputs at active clock edges and stores a finite state in flip-flops. State is the information about the past needed to make future decisions. Draw a box for the state register and separate the functions Q⁺=f(Q,x) and z=g(…). A Moore machine uses g(Q). Label each state with its output. A Mealy machine uses g(Q,x). Label each directed transition with input/output. Neither model determines how the states must be encoded.",
    "method": "A trace needs a timing convention. Write present state and input before the edge, evaluate the Mealy output, then update state at the edge. For a Moore machine report the output of the specified pre-edge or post-edge state. A Mealy output can respond to an input between edges and may glitch if that input is noisy. A Moore output reflects stored state, although physical decoding of several changing state bits can also glitch. Register an output if a clean sampled interface is required.",
    "problem": "Design both models for a lamp that recognizes consecutive ones on the stream 01110, allowing overlapping pairs.",
    "solution": "For Mealy, store the previous bit in Q, initialize Q=0 and use z=Qx. Before successive edges z reads 0,0,1,1,0. For Moore use states N (no preceding one), O (one preceding one) and H (pair recognized). On zero go to N from anywhere. On one go N→O, O→H, H→H. The post-edge states are N,O,H,H,N. Only H lights the lamp. Both recognize the same pairs, but their output transitions occur at different points relative to the clock."
  },
  {
    "id": -3102,
    "part": "3A",
    "label": "Clocked sequential networks",
    "title": "From circuit to state diagram",
    "goal": "Obtain excitation and transition equations for D and JK circuits. Build the state table and diagram, then trace an input sequence on a timing diagram.",
    "concept": "To analyze an existing circuit, write the equation at every flip-flop input, substitute its characteristic equation, then enumerate present states and external inputs. Draw an arrow for each resulting transition. A timing trace begins at the specified reset state.",
    "example": "A D flip-flop has D=Q XOR x and output z=Q. Starting at 0 with x=1,1,0, the successive states are 1,0,0. With JK hardware the same behavior follows from J=K=x.",
    "question": "Starting at 1, what does the circuit do for x=0,1?",
    "answer": "It holds at 1 on the first edge, then toggles to 0.",
    "head": "Recovering behavior from a schematic",
    "explain": "Start at the flip-flop inputs rather than trying to name the machine’s purpose. Assign a state variable to every stored bit. Read each excitation expression from the gates, then substitute it into the flip-flop’s characteristic equation. For D, Q⁺=D. For T, Q⁺=T⊕Q. For JK, Q⁺=JQ′+K′Q. The excitation value is what reaches the pin; the characteristic equation tells you whether that pin value changes the existing state.",
    "method": "Enumerate every present state and external input, record next state and output, and draw one arrow for each row. Every state of a deterministic machine must have a destination for every allowed input. A self-loop is a meaningful entry. For a timing trace initialize the machine and reuse the previous row’s next state as the next row’s present state. Substituting the initial state on every cycle turns a sequential calculation into an incorrect combinational one.",
    "problem": "A JK circuit has J=x, K=1 and z=Q. Trace x=1,1,0,1 from reset and explain the self-loop.",
    "solution": "Substitution gives Q⁺=xQ′. From state 0, x=0 holds at 0 and x=1 moves to 1. From state 1 either input moves to 0. The four post-edge states are 1,0,0,1. The pre-edge output sequence is 0,1,0,0. During the third interval both present and next states are zero, hence a self-loop labeled 0. The same diagram can be implemented with a D flip-flop wired to xQ′."
  },
  {
    "id": -3103,
    "part": "3A",
    "label": "Clocked sequential networks",
    "title": "Serial adders and network design",
    "goal": "Use carry as stored state in a serial adder. Work from a specified state diagram back to a transition table and flip-flop inputs.",
    "concept": "A serial adder processes one bit from each operand per clock, least significant bit first. Its state stores the carry into the next position. In a Mealy implementation the sum uses the present input bits and stored carry. A Moore implementation must encode the produced sum in state as well.",
    "example": "Add 11₂ and 01₂ starting with carry 0. First process 1+1+0: sum 0, carry 1. Next process 1+0+1: sum 0, carry 1. Append the final carry for result 100₂.",
    "question": "Why must the carry be initialized before a new addition?",
    "answer": "Otherwise a carry from the previous word changes the least significant sum.",
    "head": "Designing a serial arithmetic network",
    "explain": "A serial adder processes the least significant bit first because a carry travels toward higher positions. Put one operand bit on each input per clock. A single flip-flop stores the carry from the preceding column. Its reset value must be zero for ordinary addition. The input bits and stored carry feed a full adder. The sum is emitted for that cycle and the next carry is stored at the edge. Processing n bits takes n arithmetic steps, plus any step used to emit a final carry.",
    "method": "Let the state be C. The Mealy sum function is x⊕y⊕C and the transition function is xy+C(x⊕y). In the carry-zero state only input pair 11 sets carry. In the carry-one state only 00 clears it. A Moore implementation that must expose a registered sum stores enough state to distinguish sums as well as pending carries. Match the input protocol when comparing these designs.",
    "problem": "Add 1011 and 0111 serially. Show the pair, incoming carry and sum at every step.",
    "solution": "Read from the right. Step 1 takes (1,1), carry 0, giving sum 0 and carry 1. Step 2 takes (1,1), carry 1, giving sum 1 and carry 1. Step 3 takes (0,1), carry 1, giving sum 0 and carry 1. Step 4 takes (1,0), carry 1, giving sum 0 and carry 1. The emitted bits are 0,1,0,0 and final carry 1. Reverse their time order to write 10010₂=18. Reading the printed operands from the left would propagate the carry in the wrong direction.",
    "table": {
      "title": "Serial adder state table",
      "rows": [
        [
          "Old carry",
          "Input pair",
          "Sum",
          "New carry"
        ],
        [
          "0",
          "00",
          "0",
          "0"
        ],
        [
          "0",
          "01 or 10",
          "1",
          "0"
        ],
        [
          "0",
          "11",
          "0",
          "1"
        ],
        [
          "1",
          "00",
          "1",
          "0"
        ],
        [
          "1",
          "01 or 10",
          "0",
          "1"
        ],
        [
          "1",
          "11",
          "1",
          "1"
        ]
      ]
    }
  },
  {
    "id": -3104,
    "part": "3A",
    "label": "Clocked sequential networks",
    "title": "Sequence recognizers",
    "goal": "Track partial matches to construct a recognizer, including the dual 0110/1001 example. Trace outputs on a test stream.",
    "concept": "A recognizer state represents the longest suffix already read that is also a useful pattern prefix. On a mismatch, retain any suffix that can start another match. For a dual recognizer, track prefixes of either target, such as 0110 and 1001.",
    "example": "For pattern 101, states remember nothing, 1, or 10. From 10, input 1 signals a match and leaves suffix 1. Reading 10101 therefore gives detections at positions 3 and 5.",
    "question": "In a recognizer for 0110 or 1001, what useful suffix survives after 0110?",
    "answer": "The suffix 10 is a prefix of 1001, so the machine can continue from that partial match.",
    "head": "Remembering the longest useful suffix",
    "explain": "A recognizer state names the longest suffix of the input so far that is also a prefix of a target pattern. This rule tells you exactly where to go after a mismatch. For a single target, list its proper prefixes including the empty prefix. Append each possible input to each state label. If a full pattern appears, report detection. For an overlapping recognizer retain the longest viable suffix even after a match, since it may begin the next occurrence.",
    "method": "For the dual target 0110 or 1001, the proper prefixes are ε,0,01,011,1,10,100. These seven labels suffice for a Mealy implementation. For example, from 011, a zero completes 0110. The longest remaining suffix among those labels is 10, so detection goes to state 10. Another one instead forms 0111, with longest useful suffix 1. The other half of the design follows by interchanging zeros and ones.",
    "problem": "Trace 011001 on that dual recognizer. Why would returning to reset after each match lose information?",
    "solution": "Starting empty, the first three bits take the machine to 0,01,011. The fourth bit completes 0110 and leaves state 10. The fifth bit is 0, extending the suffix to 100. The sixth is 1, completing 1001 and leaving suffix 01. Outputs are 0,0,0,1,0,1. Resetting after the fourth bit discards the 10 already present, so two remaining inputs would be insufficient to rebuild the four-bit second match.",
    "table": {
      "title": "Dual recognizer transitions (destination / output)",
      "rows": [
        [
          "Present prefix",
          "Input 0",
          "Input 1"
        ],
        [
          "ε",
          "0 / 0",
          "1 / 0"
        ],
        [
          "0",
          "0 / 0",
          "01 / 0"
        ],
        [
          "01",
          "10 / 0",
          "011 / 0"
        ],
        [
          "011",
          "10 / 1",
          "1 / 0"
        ],
        [
          "1",
          "10 / 0",
          "1 / 0"
        ],
        [
          "10",
          "100 / 0",
          "01 / 0"
        ],
        [
          "100",
          "0 / 0",
          "01 / 1"
        ]
      ]
    }
  },
  {
    "id": -3105,
    "part": "3A",
    "label": "Clocked sequential networks",
    "title": "State equivalence and reduction",
    "goal": "Use an implication table to eliminate distinguishable pairs and merge equivalent states.",
    "concept": "Two states are equivalent if every possible future input sequence produces identical output sequences. In an implication table first rule out pairs with incompatible immediate outputs. Then rule out pairs whose same-input successors are already distinguishable. Repeat until no pair changes.",
    "example": "Moore states A and B both output 0. On input 0 both go to C, but on input 1 A goes to C (output 1) while B goes to D (output 0). The single input 1 distinguishes them, so they cannot merge.",
    "question": "If both states have equal outputs and identical successors for every input, can they merge?",
    "answer": "Yes. Every continuation produces the same output behavior.",
    "head": "Testing whether states can really merge",
    "explain": "Two states are equivalent if every allowed future input sequence produces the same observed output sequence from either starting state. Equal current outputs are necessary for Moore states but do not by themselves prove equivalence. A partition method begins by grouping states with equal outputs. Compare, input by input, which current groups their successors enter. Split a group whenever its states have different successor-group signatures. Repeat until another pass produces no split.",
    "method": "An implication table performs the same reasoning on state pairs. Mark obvious output conflicts. For each remaining pair record successor pairs whose equivalence would be required. If any implied pair is later marked incompatible, mark the original pair too. For a completely specified Mealy machine compare immediate outputs on every input before examining successors. Remove unreachable states relative to the given reset before counting the hardware needed.",
    "problem": "Moore states A and B output zero, C and D output one. For inputs 0,1 respectively their successor pairs are A:(B,C), B:(A,D), C:(C,A), D:(D,B). Minimize.",
    "solution": "Start with groups X={A,B} and Y={C,D}. For both A and B the successor groups are X,Y. For both C and D they are Y,X. No split is necessary. Implement two states: X outputs zero, stays X on 0 and goes Y on 1. Y outputs one, stays Y on 0 and goes X on 1. The original four labels can therefore be implemented with a single state bit. A and C cannot merge because they already give different outputs without waiting for a transition."
  },
  {
    "id": -3106,
    "part": "3A",
    "label": "Clocked sequential networks",
    "title": "State assignment and next-state maps",
    "goal": "Apply adjacency guidelines to encode symbolic states. Compare assignments using the resulting next-state and output K-maps.",
    "concept": "After minimization, assign each symbolic state a binary code. The codes affect the size of the next-state logic. Favor adjacent codes for states sharing successors or reached from the same state, then verify the actual K-maps because assignment rules are heuristics.",
    "example": "A four-state cycle encoded 00→01→11→10→00 changes one bit per edge. With D flip-flops the map gives D1=Q0 and D0=!Q1. Substitute each present state to verify the loop.",
    "question": "How many state bits are needed for six distinct states?",
    "answer": "Three. Two bits encode only four states; three encode eight.",
    "head": "Turning state labels into equations",
    "explain": "A machine with N reachable states needs at least ceiling(log₂N) binary state bits. One-hot encoding instead uses one bit per state, often simplifying decoding at the cost of additional storage. A symbolic transition table remains valid under many different assignments, but the resulting gate equations can be very different. Placing frequently adjacent states one bit apart can simplify logic. It is a heuristic, not a guarantee of minimum cost.",
    "method": "After assigning codes, replace every symbolic destination with its bit vector. Create one next-state map per state bit. For D flip-flops directly enter the corresponding destination bit. For other flip-flops first translate desired transitions into excitation values; for T use T=Q⊕Q⁺. Keep external input variables on the map axes when the transitions depend on them. Verify the final equations by reconstructing all transitions and checking the outputs with the same encoding.",
    "problem": "Implement the four-state Gray cycle 00→01→11→10→00 using T flip-flops. What changes compared with D hardware?",
    "solution": "List the XOR of present and next state in cycle order. The T₁T₀ pairs are 01,10,01,10. T₁ is high on 01 and 10, so it equals Q₁⊕Q₀. T₀ is its complement. At 11, for example, only the low bit toggles, giving 10. D inputs would instead be the desired next bits themselves. Both realizations generate identical external state behavior even though their excitation maps contain different values."
  },
  {
    "id": -3107,
    "part": "3A",
    "label": "Clocked sequential networks",
    "title": "Unused states and circuit realization",
    "goal": "Compare choices for unused codes and derive excitation logic. Follow the completed Moore serial-adder implementation.",
    "concept": "Unused state codes can be treated as don’t-cares only when their behavior is unimportant. If recovery matters, assign them an explicit next state. Use the desired transition and excitation table of the available flip-flop to derive each input function.",
    "example": "For the cycle 00→01→10→00, direct unused state 11 to 00. With D hardware the next-state functions are D1=!Q1·Q0 and D0=!Q1·!Q0. At 11 both are zero, so the circuit recovers.",
    "question": "How would you finish a Moore serial-adder design after assigning states?",
    "answer": "Build next-state and state-output maps separately, wire the minimized inputs and outputs, then trace a complete addition from reset.",
    "head": "Designing recovery before minimization",
    "explain": "A binary encoding often has more codes than named states. For each unused code decide whether the specification requires a defined recovery. If a code is marked X in a simplification map, the resulting circuit still has an actual transition there. Determine it by evaluating the final logic. A loop containing only unused states is a lockout condition. Reset brings a machine to a known starting state, but self-recovery describes its behavior if it later enters an unused code.",
    "method": "A safe design method explicitly sends invalid codes to a chosen legal state, then minimizes. Another method temporarily allows don’t-cares, minimizes, and checks every resulting off-cycle path. If any path fails the requirement, constrain a next-state entry and repeat. For a Moore machine also assign outputs during recovery when actuator or enable behavior matters. Recovery of state alone does not specify the output in that interval.",
    "problem": "Design a two-bit machine that cycles 01→11→10→01 and immediately recovers from 00 to 01. Use D flip-flops.",
    "solution": "In present-state binary order 00,01,10,11 the required destinations are 01,11,01,10. The high destination bit is one exactly when Q₀=1, so D₁=Q₀. The low destination bit is one except at 11, giving D₀=(Q₁Q₀)′. Evaluate at 00: the inputs become 01, restoring the cycle at the next edge. The completed table is also a direct test checklist for the circuit."
  },
  {
    "id": -3201,
    "part": "3B",
    "label": "Storage elements, registers and counters",
    "title": "Bistability and latches",
    "goal": "Compare active-high and active-low SR latches, switch debouncing, gated SR and gated D behavior.",
    "concept": "Cross-coupled gates can hold either of two stable outputs. In an active-high NOR SR latch, 10 sets, 01 resets and 00 holds. An active-low NAND latch holds at 11. A gated D latch uses complementary data inputs so its output follows D only while enabled.",
    "example": "Pulse S on a NOR latch, then return S,R to 00. Q stays 1 because feedback maintains it. In a changeover-switch debouncer, repeated contact with the same side reasserts the same state.",
    "question": "A gated D latch is enabled with D=1. The enable falls, then D falls. What is Q?",
    "answer": "It holds 1 until the latch opens again.",
    "head": "How feedback stores a bit",
    "explain": "In a cross-coupled pair, each output feeds the other gate. Two stable configurations represent one bit. A NOR latch uses active-high S and R: 00 holds, 10 sets, 01 resets and 11 forces both outputs low, an invalid complementary-output condition. Releasing both asserted inputs together can leave the final state dependent on tiny path-delay differences. The cross-coupled NAND latch uses active-low inputs: 11 holds, 01 sets, 10 resets and 00 is forbidden, in S̅,R̅ order.",
    "method": "A gated SR latch passes requests only when enabled. Derive a gated D latch by driving its internal set and reset requests from complementary versions of D. For active-high enable E, requests are ED and ED′. Thus in the ideal logic model both requests cannot be asserted together. While enabled, Q follows D after a delay. When E closes, feedback stores the last accepted value. Mechanical switch debouncing uses the hold state to ride through repeated breaks in contact.",
    "problem": "Trace an active-low NAND latch initially at Q=0 with successive S̅R̅ inputs 01,11,01,11,10,11.",
    "solution": "The first 01 drives set low and Q becomes one. Returning to 11 holds that one. Repeating 01 only reasserts the same state, so Q remains one through the next hold. Input 10 drives reset low and clears Q. The last 11 retains zero. The stable Q trace is 1,1,1,1,0,0. Treating 11 as the active-high forbidden case would misread every hold interval.",
    "table": {
      "title": "Active-high NOR latch",
      "rows": [
        [
          "S",
          "R",
          "Q⁺"
        ],
        [
          "0",
          "0",
          "Q (hold)"
        ],
        [
          "0",
          "1",
          "0 (reset)"
        ],
        [
          "1",
          "0",
          "1 (set)"
        ],
        [
          "1",
          "1",
          "Forbidden"
        ]
      ]
    }
  },
  {
    "id": -3202,
    "part": "3B",
    "label": "Storage elements, registers and counters",
    "title": "Latch timing",
    "goal": "Read propagation delays and minimum pulse width from waveforms. Explain when a gated D latch gives an unpredictable response.",
    "concept": "Gate outputs take time to propagate. A pulse must last long enough for the storage loop to settle. For data capture, setup time specifies how early D must be stable; hold time specifies how long it must stay stable afterward. A violation makes the captured result unreliable.",
    "example": "If a latch closes at 20 ns with setup 3 ns and hold 2 ns, keep D stable from 17 ns through 22 ns. A change at 19 ns violates setup even if D is stable afterward.",
    "question": "With a 4 ns minimum set pulse, is a 2 ns pulse guaranteed to set the latch?",
    "answer": "No. It might appear to work in one trial, but violates the specified pulse width.",
    "head": "Reading timing constraints on a waveform",
    "explain": "Propagation delay measures how long an accepted input or clock event may take to produce a valid output. Setup time measures how early data must become stable before the sampling event. Hold time measures how long it must stay stable afterward. A level-sensitive latch is transparent during its active enable level and stores at its closing boundary. Changes well inside the transparent interval may appear at Q. An edge-triggered device instead samples around the designated edge.",
    "method": "Draw the closing edge first and shade the setup-and-hold interval around it. Examine each input transition against that interval. Then delay accepted output transitions by the specified propagation delay. A timing violation can cause an unpredictable sampled value or delayed resolution; it does not guarantee that the output becomes a particular wrong bit. A minimum pulse width is a separate constraint ensuring enable or clock stays active long enough for internal operation.",
    "problem": "A positive-level D latch is open from 10 to 30 ns. Data rises at 14 ns and falls at 24 ns. Assume 2 ns data-to-Q delay, 3 ns setup and 1 ns hold. What is captured?",
    "solution": "The two transparent transitions appear at Q near 16 and 26 ns under the stated delay model. Around the closing edge the protected interval is 27–31 ns. D remains low throughout, so the latched value is zero. A fall at 29 ns instead would violate setup. A transition at 35 ns while closed cannot change Q until the next transparent interval."
  },
  {
    "id": -3203,
    "part": "3B",
    "label": "Storage elements, registers and counters",
    "title": "Master–slave flip-flops",
    "goal": "Trace master and slave outputs through opposite clock phases for SR, JK, D and T designs.",
    "concept": "A master–slave element uses two latches enabled on opposite clock phases. In a high-enabled-master implementation, the slave holds the external Q while the master accepts input. When the clock falls, the master closes and the slave copies the stored value. SR, JK, D and T behavior comes from how the master inputs are driven.",
    "example": "With J=K=1 and Q=0, the master prepares 1 during the high phase. Q stays 0 until the slave opens. Q then changes to 1 once. The closed master isolates its stored value from the new slave output.",
    "question": "How do you obtain T behavior from a JK flip-flop?",
    "answer": "Connect J and K to T. T=0 holds; T=1 toggles.",
    "head": "Separating capture from feedback",
    "explain": "A level-sensitive JK stage with J=K=1 requests a toggle. If the feedback path remains active longer than its round-trip delay, the changed Q can trigger another toggle during the same clock pulse. Its final state may depend on the pulse width and gate delays. This race-around problem is especially easy to spot if a proposed timing diagram shows repeated changes while the toggle request remains constant.",
    "method": "In a master–slave construction the master and slave use opposite clock phases. For a high-active master, while clock is high the master prepares the next value using the held slave output. When the clock falls, the master closes and the slave opens, transferring that prepared value to Q. The new external Q cannot travel through both transparent stages in the same phase under the intended nonoverlap conditions. Data must still obey the device’s timing requirements. Some pulse-triggered JK designs can capture an assertion during the master phase even if it disappears before transfer.",
    "problem": "Start with Q=1 and apply J=K=1 over three complete clock pulses. Trace just before and just after each falling transfer.",
    "solution": "During the first high phase the old slave output is one, so the prepared master value is zero. The first falling transfer makes Q zero. The next high phase prepares one and the next falling transfer makes Q one. The third prepares and transfers zero. Thus the visible post-transfer sequence is 0,1,0. Extending a valid high phase does not add a second slave transfer."
  },
  {
    "id": -3204,
    "part": "3B",
    "label": "Storage elements, registers and counters",
    "title": "Edge triggering and characteristic equations",
    "goal": "Compare positive and negative edges, asynchronous controls and JK data lockout. Derive next-state equations from the tables.",
    "concept": "An edge-triggered flip-flop samples at the marked edge. Asynchronous preset or clear can override the clock. Characteristic equations predict Q+: D gives D, T gives Q XOR T, and JK gives J·!Q + !K·Q. For active-high SR on valid inputs, Q+=S + !R·Q. Data-lockout designs restrict further input capture during the active interval.",
    "example": "With Q=1, J=0 and K=1, the JK equation gives Q+=0. The output changes after the active edge and propagation delay. If asynchronous clear is asserted first, the output clears without waiting for that edge.",
    "question": "For a negative-edge D flip-flop, when is D copied to Q?",
    "answer": "At the falling edge, subject to setup and hold requirements and inactive asynchronous controls.",
    "head": "Choosing data inputs to produce a transition",
    "explain": "The characteristic table predicts the next state from the available inputs and Q. The excitation table works backward from a desired Q→Q⁺ change. D must equal the target Q⁺. T must be one if and only if the bit should change. JK offers freedom: for 0→0 use J=0,K=X; for 0→1 use J=1,K=X; for 1→0 use J=X,K=1; for 1→1 use J=X,K=0. X means either level yields the specified transition at that present state.",
    "method": "For an active-high SR device use set for 0→1 and reset for 1→0, keeping the opposing request inactive. To retain zero, S must be zero and R may vary. To retain one, R must be zero and S may vary. An asynchronous preset or clear, when asserted, overrides the normal edge-controlled behavior according to the device specification. Check its polarity and release timing.",
    "problem": "A D flip-flop must imitate a JK flip-flop. Derive its input using a 2:1 MUX and test a toggle.",
    "solution": "When Q=0 the target JK output is J. When Q=1 it is K′. Select on Q, connect MUX input 0 to J and input 1 to K′, and connect its output to D. This realizes D=Q′J+QK′. For J=K=1 and present Q=1 the selected input is zero, so Q becomes zero at the edge. At the following edge, unchanged external inputs select J and restore one.",
    "table": {
      "title": "Excitation table, active-high SR",
      "rows": [
        [
          "Q→Q⁺",
          "D",
          "T",
          "JK",
          "SR"
        ],
        [
          "0→0",
          "0",
          "0",
          "0X",
          "0X"
        ],
        [
          "0→1",
          "1",
          "1",
          "1X",
          "10"
        ],
        [
          "1→0",
          "0",
          "1",
          "X1",
          "01"
        ],
        [
          "1→1",
          "1",
          "0",
          "X0",
          "X0"
        ]
      ]
    }
  },
  {
    "id": -3205,
    "part": "3B",
    "label": "Storage elements, registers and counters",
    "title": "Shift registers",
    "goal": "Trace serial input, parallel input and output, and the mode controls for a universal shift register.",
    "concept": "A shift register connects each stage’s Q to the next stage’s D. All stages sample simultaneously, so each pulse moves a bit one position. Serial or parallel ports determine how a word enters and leaves. A universal register uses mode controls to select hold, shift left, shift right or parallel load.",
    "example": "Starting at 0000, insert serial bits 1,0,1 at Q3 while shifting right. Successive words are 1000, 0100 and 1010. Parallel outputs expose all four bits after each edge.",
    "question": "How many pulses load a four-bit word serially versus in parallel?",
    "answer": "Four serial pulses or one parallel-load pulse.",
    "head": "Moving information through a register",
    "explain": "A register groups flip-flops under common timing. For a right shift of Q₃Q₂Q₁Q₀, connect the serial input to D₃, Q₃ to D₂, Q₂ to D₁ and Q₁ to D₀. All stages sample their old inputs at the same edge, so a bit advances exactly one position per pulse. In SISO it emerges from the serial output after passing through the chain. SIPO exposes all stored stages in parallel. PISO loads a full word and shifts it out; PIPO loads and reads a complete word.",
    "method": "A universal register places a multiplexer before each D input. Shared mode selects hold, shift right, shift left or parallel load. In hold mode each stage feeds itself. In the two shift modes choose the appropriate neighbor and supply a defined serial input to the newly vacated end. The numerical meaning depends on direction and fill. A logical right shift inserts zero, whereas a signed arithmetic right shift replicates the sign bit.",
    "problem": "A four-bit PISO register loads 1101. Shift right with zero fill and sample Q₀ immediately before each of four shift edges.",
    "solution": "Initially Q₀ is one. After the first shift the register is 0110, then 0011, then 0001 and finally 0000. The sampled bits are 1,0,1,1, the original word from least significant to most significant. Sampling after each shift instead loses the initially available first bit and adds a trailing zero. State the sampling convention whenever reporting a serial stream.",
    "table": {
      "title": "A universal register’s input selection (example encoding)",
      "rows": [
        [
          "Mode",
          "Operation",
          "Source for an interior stage i"
        ],
        [
          "00",
          "Hold",
          "Qᵢ"
        ],
        [
          "01",
          "Shift right",
          "Qᵢ₊₁"
        ],
        [
          "10",
          "Shift left",
          "Qᵢ₋₁"
        ],
        [
          "11",
          "Parallel load",
          "External Pᵢ"
        ]
      ]
    }
  },
  {
    "id": -3206,
    "part": "3B",
    "label": "Storage elements, registers and counters",
    "title": "Binary ripple and synchronous counters",
    "goal": "Compare ripple delays against a shared clock. Trace parallel loading, MOD-10 counting and cascaded counters.",
    "concept": "In a ripple counter one stage clocks the next, so changes arrive at different times. In a synchronous up-counter all stages share the clock: bit i toggles when every lower bit is 1. A load control selects external data for the next edge. A decade counter wraps after 9; cascaded blocks use a terminal-count enable.",
    "example": "At 0111 an up pulse produces 1000. In a ripple circuit intermediate codes may be visible before settling. In a synchronous design all four stages sample their enables at the same edge, though real output delays still vary.",
    "question": "For a synchronous binary down-counter, when does bit 2 toggle?",
    "answer": "When lower bits Q1Q0 are 00 before the edge.",
    "head": "Building counters with the right modulus",
    "explain": "A ripple counter clocks a later stage from an earlier stage’s transition. For a chain of negative-edge toggle flip-flops, clocking each next stage from the previous Q implements a binary up count under the usual convention. Each stage divides the preceding toggle frequency by two. A synchronous counter uses the same clock for every stage and computes which bits must toggle before the edge. For an up counter T₀=1 and Tᵢ is the AND of all less significant bits. For a down counter toggle a higher bit when every lower bit is zero.",
    "method": "A MOD-N counter visits N states before repeating. Choose at least ceiling(log₂N) state bits and define the terminal transition. A synchronous terminal transition loads the next value at the edge. An asynchronously decoded clear can shorten a physical state and can glitch during ripple transitions. Cascading counters requires a properly timed enable or carry so the higher digit advances exactly when the lower digit wraps.",
    "problem": "Design a synchronous decade up counter with a four-bit register, incrementer and synchronous load, starting at zero.",
    "solution": "Decode 1001 as nine. For states zero through eight feed Q+1 to the register. At nine select 0000 instead. Ten active edges return a reset counter to zero. To make it self-correcting, also select zero for 1010–1111. To cascade tens, assert a tens-enable when the lower digit is nine and counting is enabled. At the shared edge the units digit wraps while tens increments exactly once."
  },
  {
    "id": -3207,
    "part": "3B",
    "label": "Storage elements, registers and counters",
    "title": "Ring counters and MOD-6 synthesis",
    "goal": "Trace ring and twisted-ring sequences. Derive excitation maps for the synchronous MOD-6 examples and check unused states in the complete diagram.",
    "concept": "A ring counter circulates a seed bit; a twisted-ring or Johnson counter feeds back the complement of the last stage. For an arbitrary MOD-N sequence, write the state transitions, derive excitation maps and evaluate all unused codes to check for lockout.",
    "example": "A three-bit Johnson counter can follow 000→100→110→111→011→001→000. A binary MOD-6 counter instead follows 000 through 101 then returns to 000. They have the same modulus but different state encodings.",
    "question": "Why test 110 and 111 in the binary MOD-6 implementation?",
    "answer": "A disturbance may put the circuit there. Check that both states eventually rejoin the legal cycle.",
    "head": "Distinguishing a sequence from its modulus",
    "explain": "A ring counter circulates a bit pattern through a shift register. With a one-hot seed an n-stage ring visits n states and provides easy decoding. The all-zero state remains zero, so initialization matters. A Johnson or twisted-ring counter feeds the inverted exiting bit back to the input. From the all-zero seed an n-stage Johnson counter visits 2n states. It may still have other cycles outside the intended sequence.",
    "method": "For an arbitrary binary MOD-6 design, three flip-flops provide eight possible encodings. Write transitions 0→1→2→3→4→5→0 and choose destinations for 6 and 7. Derive D inputs from the destination bits, T inputs by XORing present and next state, or JK inputs from the excitation table. Make one map per input. Evaluate the minimized equations on every legal and unused code before claiming self-correction.",
    "problem": "Derive the D inputs of a synchronous binary MOD-6 counter that sends both illegal states directly to zero. Let A,B,C run from most to least significant.",
    "solution": "In binary present-state order 0…7, destinations are 1,2,3,4,5,0,0,0. D_A is one on rows 3 and 4, giving A′BC+AB′C′. D_B is one on rows 1 and 2, giving A′(B⊕C). D_C is one on rows 0,2,4, giving C′(A′+B′). At 101 all three expressions are zero, so five wraps. At both 110 and 111 they are also zero, proving one-edge recovery.",
    "table": {
      "title": "Binary MOD-6 synthesis with recovery",
      "rows": [
        [
          "Q",
          "Q⁺ or D",
          "T=Q⊕Q⁺"
        ],
        [
          "000",
          "001",
          "001"
        ],
        [
          "001",
          "010",
          "011"
        ],
        [
          "010",
          "011",
          "001"
        ],
        [
          "011",
          "100",
          "111"
        ],
        [
          "100",
          "101",
          "001"
        ],
        [
          "101",
          "000",
          "101"
        ],
        [
          "110",
          "000",
          "110"
        ],
        [
          "111",
          "000",
          "111"
        ]
      ]
    }
  },
  {
    "id": -4101,
    "part": "4",
    "label": "Computer structure and instruction set architecture",
    "title": "Functional units and instruction execution",
    "goal": "Trace data between memory, registers, ALU and control as the processor fetches and executes an instruction.",
    "concept": "Input brings data into a computer, memory stores instructions and data, the ALU computes, output delivers results, and control coordinates transfers. PC names the next instruction; IR holds the fetched instruction. A load transfers an operand from memory into a processor register.",
    "example": "For LOAD R1,[100], the CPU fetches and decodes the instruction, puts 100 on the address interface, requests a read, and writes the returned word to R1. The memory word stays intact.",
    "question": "For STORE R1,[100], which way does data travel?",
    "answer": "From R1 to memory location 100.",
    "head": "Following an instruction through the machine",
    "explain": "The processor contains a register file for short-lived operands, an ALU for arithmetic and logical operations, and a control unit that sequences transfers. Main memory holds encoded instructions and data. Input and output interfaces connect devices whose timing may differ from the processor clock. A bus or interconnect carries addresses, data and control information. The program counter identifies the next instruction. The instruction register holds the instruction being decoded and executed.",
    "method": "Separate instruction fetch from operand access. An instruction such as register ADD requires an instruction fetch, but its operands can come directly from registers. A load needs an additional data-memory read. A store needs a data-memory write and does not fetch the old destination value simply to replace it. The instruction set specifies the programmer-visible effect. A particular datapath determines how many internal transfers achieve that effect.",
    "problem": "A processor with four-byte instructions starts at PC=200. Execute LOAD R2,[600], ADD R4,R2,R3 and STORE R4,[604], with memory[600]=11 and R3=7. Trace the observable changes.",
    "solution": "The fetches read instructions starting at 200,204 and 208. The load reads the data word at 600 and writes 11 to R2. The ADD reads 11 and 7 from registers and writes 18 to R4. The store writes 18 to address 604. Sequential execution leaves PC=212. Across the three instructions there are three instruction fetches, one data read and one data write. Their physical timing may overlap on hardware with separate instruction and data paths."
  },
  {
    "id": -4102,
    "part": "4",
    "label": "Computer structure and instruction set architecture",
    "title": "Performance, parallelism and benchmarks",
    "goal": "Use instruction count, average cycles per instruction and clock frequency to calculate CPU time. Interpret benchmark ratios.",
    "concept": "CPU time equals instruction count × average cycles per instruction ÷ clock frequency. Average CPI is weighted by the frequency of each instruction class. Parallel hardware or a faster clock helps only insofar as it reduces elapsed time for the same work. A benchmark ratio compares a reference time to the measured time.",
    "example": "A program runs two million instructions at CPI 1.5 on a 1 GHz processor. It takes three million cycles, or 3 ms. Reducing CPI to 1.2 gives 2.4 ms and a speedup of 3/2.4 = 1.25.",
    "question": "If the instruction count doubles while CPI halves and the clock is unchanged, what happens to CPU time?",
    "answer": "It stays the same because total cycles stay the same.",
    "head": "Measuring useful work per second",
    "explain": "Execution time equals instruction count times average cycles per instruction divided by clock frequency. The average CPI must be weighted by dynamic instruction counts: an instruction inside a loop is counted every time it executes. Clock period is the reciprocal of frequency. Convert units before dividing, remembering that one gigahertz means one billion cycles per second. Clock speed by itself cannot rank processors that need different instruction counts or different numbers of cycles.",
    "method": "Pipelining overlaps stages of successive instructions. It can improve steady-state throughput while leaving the latency of one instruction similar or even higher. Data dependencies, structural conflicts and control changes may introduce stalls. Multiple execution units expose further parallelism if the instruction stream contains independent work. Compare machines on the same workload and report speedup as old time divided by new time. Benchmarks require a representative program mix and consistent measurement conditions.",
    "problem": "A workload executes 60 million ALU instructions at one cycle, 30 million loads at three and 10 million branches at two. Would a 20% clock increase beat reducing load CPI to two?",
    "solution": "The baseline takes 60+90+20=170 million cycles, averaging 1.7 CPI. At 1 GHz time is 170 ms. At 1.2 GHz the unchanged workload takes 141.67 ms. Reducing load CPI instead gives 60+60+20=140 million cycles or 140 ms at 1 GHz. The load improvement narrowly wins. An unweighted average of the three instruction costs would give a different and incorrect comparison."
  },
  {
    "id": -4103,
    "part": "4",
    "label": "Computer structure and instruction set architecture",
    "title": "Memory locations, addresses and operations",
    "goal": "Relate word length to byte addresses. Lay out a multi-byte value in both endian orders and check alignment.",
    "concept": "A byte-addressed memory assigns a distinct address to each byte. A 32-bit word occupies four consecutive bytes. Endianness determines which byte occupies the lowest address. Natural alignment places a word at an address divisible by its size in bytes.",
    "example": "Store 0x12345678 starting at address 0x100. In little-endian order, bytes at 0x100…0x103 are 78, 56, 34, 12. In big-endian order they are 12, 34, 56, 78.",
    "question": "Is 0x102 naturally aligned for a 32-bit word?",
    "answer": "No. It is divisible by two but not four.",
    "head": "Distinguishing an address from its contents",
    "explain": "An address identifies a storage location, and a word is a natural group of bits processed together. In byte-addressable memory, adjacent addresses differ by one byte even if load and store instructions normally operate on whole words. A 32-bit word occupies four consecutive byte locations. In a word-addressable design, incrementing an address by one instead selects the next word. State the addressing unit before calculating capacity or pointer steps.",
    "method": "Endianness specifies where the most and least significant bytes of a multi-byte object are stored. It does not reverse the bits within a byte. Little-endian places the least significant byte at the lowest address. Big-endian places the most significant byte there. A naturally aligned k-byte object normally begins at an address divisible by k. Support and cost for unaligned access depend on the architecture and memory interface.",
    "problem": "Memory contains bytes 34,12,CD,AB in hexadecimal at consecutive addresses 0x200 through 0x203. Read a 16-bit word at 0x200 and a 32-bit word at 0x200 in each endian order.",
    "solution": "Little-endian weights the first byte by 1 and the next by 256, giving 0x1234 for the halfword and 0xABCD1234 for the word. Big-endian gives 0x3412 for the halfword and 0x3412CDAB for the word. Both reads begin at aligned addresses. A byte read at 0x201 returns 0x12 under either convention because byte order only affects interpretation across multiple bytes."
  },
  {
    "id": -4104,
    "part": "4",
    "label": "Computer structure and instruction set architecture",
    "title": "Instructions, sequencing and addressing modes",
    "goal": "Translate assembly notation into operand accesses. Trace the program counter, branches and condition flags; calculate effective addresses.",
    "concept": "An instruction specifies an operation and where its operands come from. Immediate mode embeds a value; register mode names a register; indirect mode follows an address; indexed addressing adds an offset. A conditional branch tests a condition or flags and changes the PC if true.",
    "example": "Let R2=1000 and memory[1012]=27. LOAD R1,12(R2) uses effective address 1012 and loads 27. ADD R1,#1 increments the value to 28. An immediate 12 would mean the number 12 itself.",
    "question": "In an 8-bit addition 0x7F + 1, what are the sign and overflow flags?",
    "answer": "The result is 0x80. Sign is 1 and signed overflow is 1; the positive mathematical result exceeded +127.",
    "head": "Calculating effective addresses",
    "explain": "The opcode selects an operation and the addressing mode tells the processor how to obtain an operand. An immediate field supplies the value itself. Register mode names a register containing the value. Direct mode gives a memory address. Register indirect mode uses a register’s contents as that address. Base-plus-displacement forms an effective address by adding a signed constant to a base register. An indexed mode can also add an index register, sometimes scaled by the element size.",
    "method": "Predecrement updates the register before memory access, while postincrement uses the old address then updates. The update is often the operand size in byte-addressable memory. PC-relative addressing adds a displacement to the architecture-defined PC base. A conditional branch selects a new PC according to a comparison or flags such as Z, N, C and V. Keep the effective address distinct from the value retrieved there.",
    "problem": "Using the addressing exercise with R1=3500 and R2=2800, find the address for displacement 50 plus both registers. Separately find the address for a predecrement word access through R1.",
    "solution": "The indexed address is 50+3500+2800=6350. A store writes at that location; without further data the stored value cannot be inferred from the address alone. For the separate predecrement case assume a four-byte word. Decrement R1 from 3500 to 3496 first, then access memory at 3496. With postincrement the access would instead use 3500 and leave R1=3504. The update changes a register even if the loaded data happens to be zero.",
    "table": {
      "title": "Addressing examples with R=100, M[100]=500, M[104]=9",
      "rows": [
        [
          "Mode",
          "Operand description",
          "Result"
        ],
        [
          "Immediate #100",
          "Literal",
          "100"
        ],
        [
          "Register R",
          "Contents of register",
          "100"
        ],
        [
          "Indirect [R]",
          "Read M[100]",
          "500"
        ],
        [
          "Displacement 4(R)",
          "Read M[104]",
          "9"
        ]
      ]
    }
  },
  {
    "id": -4105,
    "part": "4",
    "label": "Computer structure and instruction set architecture",
    "title": "Assembly, directives and I/O",
    "goal": "Follow assembly and execution of the sum-of-N program. Distinguish assembler directives from executable instructions and trace polling for I/O.",
    "concept": "An assembler translates mnemonics, resolves symbolic labels and places instructions and data according to directives. A loop needs initialization, a body, an update and a termination test. Polled I/O repeatedly reads a device status register before transferring data.",
    "example": "To sum N 32-bit words, clear SUM, load a pointer and count, and check for zero. Each iteration loads the pointed-to word, adds it, advances the pointer by 4 and decrements count. Branch back while count is nonzero.",
    "question": "What happens if N=0 and the loop checks only after its first load?",
    "answer": "It reads an unwanted word. Test the initial count before entering the loop.",
    "head": "Writing and tracing a counted loop",
    "explain": "Assembly instructions are operations the processor executes. Directives tell the assembler how to place or define program data, reserve storage or name constants. A label names an address and can serve as a branch target or data reference. In a counted loop keep separate registers for remaining count, current address and partial result. Test an initial zero count before the first load, especially if decrementing an unsigned count would otherwise wrap.",
    "method": "For polling I/O, repeatedly read a device status register, mask the relevant ready bit and branch back while it is clear. Read or write the data register only when the protocol permits. On a memory-mapped interface these registers occupy addresses in the processor’s address space, although their behavior may differ from ordinary RAM. An interrupt-driven interface reduces repeated testing by notifying the processor on an event.",
    "problem": "Trace a three-word sum at byte addresses 400,404,408 containing 7,−2,5. Translate the loop into instruction-level actions.",
    "solution": "Initialize P=400, N=3, S=0. At loop entry branch to DONE if N=0. Otherwise load T from [P], add T to S, add four to P, subtract one from N and branch back. After successive iterations (S,P,N) is (7,404,2), (5,408,1), (10,412,0). The next test exits without reading address 412. Defining the three words with a data directive reserves the values but contributes no executed ADD or LOAD instruction."
  },
  {
    "id": -4106,
    "part": "4",
    "label": "Computer structure and instruction set architecture",
    "title": "Stacks and queues",
    "goal": "Trace pushes and pops using the stack pointer, then compare how a queue inserts and removes data.",
    "concept": "A stack removes the most recently inserted item. A queue removes the oldest item. For a descending full stack, SP points to the current top; a push decrements SP then writes. A pop reads at SP then increments it. A queue normally maintains separate front and rear positions.",
    "example": "With a four-byte descending stack and SP=1000, pushing A then B writes A at 996 and B at 992. The first pop returns B and restores SP to 996.",
    "question": "If A then B enter an empty queue, which is removed first?",
    "answer": "A, because the queue preserves arrival order.",
    "head": "Maintaining stack and queue invariants",
    "explain": "A stack returns the most recently pushed item first. Its pointer convention must be specified before writing an address trace. In a full descending stack, SP points to the occupied top item, push decrements before storing, and pop reads before incrementing. A different convention may point at the next free location. Underflow is a pop from an empty stack; overflow exceeds the reserved storage. A stale bit pattern left in memory after a pop is no longer logically in the stack.",
    "method": "A queue removes the oldest item first. An array implementation can reuse freed slots by wrapping head and tail indices modulo capacity. One common convention uses head for the next removal, tail for the next insertion and a separate count. This distinguishes full from empty even when head equals tail. If no count or full flag exists, another implementation may reserve one unused position. Do not mix the capacity rules of the two conventions.",
    "problem": "In a circular queue of capacity four with head=tail=0 and count=0, enqueue A,B,C, remove two items, then enqueue D,E. Which item comes out next?",
    "solution": "The first enqueues write indices 0,1,2, leaving tail=3. Two removals return A then B, giving head=2 and count=1. D goes to index 3 and E wraps to index 0. Tail becomes 1 and count becomes 3. The logical order is C,D,E, so the next removal reads index 2. Scanning the physical array from index zero would incorrectly put E first."
  },
  {
    "id": -4107,
    "part": "4",
    "label": "Computer structure and instruction set architecture",
    "title": "Subroutines and stack frames",
    "goal": "Follow nested calls, saved return addresses, parameter passing and local variables through the stack frame.",
    "concept": "A subroutine call saves a return address and transfers control. A nested call requires preserving the caller’s return address before another call overwrites it. A stack frame keeps the return information, saved registers, local data and sometimes arguments. A frame pointer gives fixed offsets even if SP moves.",
    "example": "Main calls F, then F calls G. F saves its return address to Main in its frame before calling G. G returns to F, which restores the saved address and returns to Main. Separate frames let recursive calls have distinct locals.",
    "question": "Why must caller and callee agree on argument locations and saved registers?",
    "answer": "That calling convention tells each side where to find values and which values must survive the call.",
    "head": "Preserving a return path across nested calls",
    "explain": "A call saves enough information to resume the caller and redirects the PC to the callee. Depending on the instruction set, the return address may go in a link register or onto a stack. A nested call can overwrite a link register. A routine that still needs the old value must save it. Parameters can be passed through registers or a stack according to a calling convention, and return values often occupy designated registers.",
    "method": "A stack frame is storage for a particular invocation’s saved registers, return information, locals and sometimes arguments. A prologue reserves space and saves required values. An epilogue restores them in the matching order and releases the frame. A stable frame pointer can simplify access to locals when SP changes. Recursion works because each active invocation owns separate saved state. Unbounded recursion can exhaust the reserved stack.",
    "problem": "Main calls F with return address 104. F calls G with return address 208. Trace a descending four-byte stack starting at SP=1000 if F saves its link and one local word.",
    "solution": "On entry F’s link is 104. F pushes it at 996, then reserves its local at 992. Calling G puts 208 in the link register. G, as a leaf here, returns to 208. F releases the local, bringing SP to 996, reloads 104 and advances SP to 1000. Its final return resumes Main at 104. Returning directly through the unrecovered link would branch back into F."
  },
  {
    "id": -4108,
    "part": "4",
    "label": "Computer structure and instruction set architecture",
    "title": "Processor design challenge",
    "goal": "Apply the unit to timing calculations, endianness, flags, addressing modes, instruction encoding, assembly loops and subroutine linkage.",
    "concept": "Combine instruction tracing and performance analysis by tracking the state explicitly: record PC, effective address, transferred value and flags, then count how many times each instruction executes. Distinguish a loop iteration from a single instruction when computing time.",
    "example": "A loop executes 100 loads at 3 cycles each, 100 adds at 1 cycle each and 100 branch operations at 2 cycles each. Total = 600 cycles. At 2 MHz the time is 300 microseconds, excluding setup.",
    "question": "With four-byte words and an initial address of 0x200, where does the tenth load read?",
    "answer": "The tenth word is nine strides from the first: 0x200 + 9×4 = 0x224.",
    "head": "Combining timing, addresses and control flow",
    "explain": "For a processor word problem separate dynamic work from program layout. List instructions executed once, instructions repeated once per iteration and any final test. Calculate addresses independently of execution counts. A loop over four-byte elements walks through A,A+4,A+8 even if the instruction sequence itself is longer. Endianness matters when reconstructing a word from bytes but does not alter this stride. Finally convert the dynamic instruction mix to cycles and divide by frequency.",
    "method": "Branch placement affects counts. A bottom-tested loop on N positive items executes its conditional branch N times, including the final fall-through. A top-tested loop may evaluate the controlling condition N+1 times. If branch costs differ between taken and untaken paths, separate them. When designing instruction fields, k bits distinguish up to 2ᵏ choices; reserve fields for opcode, register numbers and remaining immediate or displacement bits before deciding what can fit.",
    "problem": "An initialized loop processes four words starting at 800. Each iteration uses one three-cycle load, two one-cycle adds and one branch costing two cycles when taken or one on exit. Find the last address, time at 100 MHz and opcode space in a separate 16-bit format with two 3-bit register fields and four immediate bits.",
    "solution": "The fourth word begins at 800+3×4=812. Four loads cost 12 cycles and eight adds cost 8. Three taken branches and one exit cost 7 more, totaling 27 cycles. At 10 ns per cycle this is 270 ns, excluding initialization. In the instruction format, 16−6−4=6 bits remain for the opcode, permitting at most 64 opcodes under this fixed layout."
  },
  {
    "id": -5101,
    "part": "5A",
    "label": "Basic processing unit",
    "title": "Fetch and the single-bus datapath",
    "goal": "Follow PC, MAR, MDR and IR during instruction fetch. Identify which registers and ALU connections share the internal bus.",
    "concept": "The datapath is the hardware that moves and transforms operands. On a single internal bus, only one source drives a value at a time, while enabled destinations capture it. PC holds an instruction address, MAR holds the address for a memory request, MDR buffers transferred data, and IR holds the instruction for decoding.",
    "example": "For a four-byte fixed-length instruction at address 400, copy PC to MAR and request a read. Compute the sequential PC value 404. When memory returns the instruction into MDR, transfer MDR to IR.",
    "question": "Why keep both PC and MAR?",
    "answer": "PC tracks instruction sequencing. MAR must retain the particular address involved in a memory operation, which could also be a data address.",
    "head": "Following an instruction fetch on one bus",
    "explain": "An internal bus transfers one selected source value to one or more destinations at a time. The program counter holds the next instruction address; MAR supplies an address to memory; MDR buffers data moving between memory and the processor; IR holds the instruction for decoding. Distinguish the internal bus from the memory interface. Once MAR has captured the address, memory can use it while the internal bus is doing another permitted transfer.",
    "method": "A typical single-bus datapath also has temporary registers Y and Z. Y holds an earlier operand and Z captures an ALU result until the bus can carry it. During fetch a design may feed the PC to MAR and simultaneously compute PC plus the instruction length through an ALU constant input. Write the incremented PC back from Z. Wait for memory completion, then transfer MDR to IR. The exact packing into cycles depends on which paths the hardware actually provides.",
    "problem": "An instruction starts at 0x180 and occupies four bytes. Memory takes three cycles after accepting a read. Can the PC be advanced before the instruction reaches IR?",
    "solution": "Yes, once MAR captures 0x180 the memory address is stable independently of the PC. Compute 0x184 and write it to PC while the read is pending if the internal datapath allows it. On memory completion MDR receives the instruction word; in a later bus transfer IR captures MDR. PC is now 0x184, MAR still identifies the fetched address and IR contains instruction bits. Loading IR from PC would place an address where an opcode is required."
  },
  {
    "id": -5102,
    "part": "5A",
    "label": "Basic processing unit",
    "title": "Register transfers, ALU and memory cycles",
    "goal": "Sequence register gating, ALU operations, reads and writes. Explain why a control sequence waits for memory completion.",
    "concept": "A single-bus ALU often uses a temporary Y register for one operand and Z for its result. Control gates select which register drives the bus and which captures it. Memory reads and writes may take multiple processor cycles, so the control sequence waits for completion before consuming the data or reusing the interface.",
    "example": "To compute R3←R1+R2, transfer R1 to Y. Next drive R2 onto the bus, select ADD and latch the result into Z. Finally drive Z onto the bus and load R3. Each line describes one transfer interval.",
    "question": "Why can’t R1 and R2 independently put different operand values on one bus during the same interval?",
    "answer": "The bus carries one value at a time. Store one operand in Y or use another bus.",
    "head": "Scheduling register transfers safely",
    "explain": "A register transfer R4←R1 means that R4 samples the value held by R1. On a shared bus assert R1out and R4in together for the transfer interval. The source retains its old value. Several destination inputs may sample one driven value, but two independent sources cannot drive different values on the same bus at once. Control signals describe enabled paths, and the clock edge determines when the destination’s stored value actually changes.",
    "method": "A memory read first establishes the address in MAR and starts the request. The processor must wait for the completion indication before using the returned data in MDR. A write additionally needs the new word in the appropriate data buffer and must satisfy the memory handshake. For binary ALU operations on one bus, hold one operand in Y while the other arrives over the bus. Store the result in Z before driving it back to a register.",
    "problem": "R1=9 and R4=5. Schedule R4←R1 followed by R2←R4−R3 with R3=2. Name the driver and destination at each step.",
    "solution": "First assert R1out and R4in; after the edge R4=9. Second drive R4 and load Y. Third drive R3, choose Y minus bus at the ALU and enable Zin, giving Z=7. Fourth drive Z and enable R2in. R2 now holds 7. Trying to drive R4 and R3 together during the third step would not supply two independent ALU ports on this bus. A different legal schedule could broadcast R1 to both R4 and Y in the first step.",
    "table": {
      "title": "Single-bus subtraction",
      "rows": [
        [
          "Step",
          "Bus driver",
          "Destination",
          "Operation"
        ],
        [
          "1",
          "R4",
          "Y",
          "Save first operand"
        ],
        [
          "2",
          "R3",
          "Z",
          "Latch Y−bus"
        ],
        [
          "3",
          "Z",
          "R2",
          "Write result"
        ]
      ]
    }
  },
  {
    "id": -5103,
    "part": "5A",
    "label": "Basic processing unit",
    "title": "Complete instruction control sequences",
    "goal": "Write successive control steps for arithmetic and branch instructions, including fetch, operand access and result storage.",
    "concept": "A complete instruction consists of fetch, decode and execution transfers. A register operand is already in the datapath; an indirect memory operand requires a separate read. A branch replaces the sequential PC with a computed target when its condition permits.",
    "example": "For R1←R1+M[R3], fetch the instruction, transfer R3 to MAR and request a read. Save R1 in Y, wait for MDR, add Y and MDR into Z, then copy Z to R1. Independent operations may share a cycle when their bus and control requirements permit.",
    "question": "For a PC-relative branch with sequential PC=104 and signed byte displacement −12, what is the target?",
    "answer": "92. Add the displacement to the specified reference PC.",
    "head": "Writing a complete control sequence",
    "explain": "Translate the instruction’s visible effect into data dependencies. A memory operand requires an effective address, a read request and a returned word before the ALU may consume it. A destination register must keep its old value if that old value is an operand. Schedule each necessary transfer and check the source bus, destination enables, ALU operation and memory status in each interval. Only merge operations that use compatible resources.",
    "method": "A branch has a different last step from arithmetic. For a PC-relative branch the target adder must use the ISA-defined base and the appropriately extended displacement, scaled if the ISA specifies instruction units. Test the required flags before overwriting PC. The sequential PC calculated during fetch remains correct for an untaken branch. Some microarchitectures precompute the target while evaluating the condition, while a simple shared-bus design may need more cycles.",
    "problem": "After fetch PC=204, R3=500, R1=7 and memory[500]=12. Execute ADD R1,[R3], then decide the next PC for a separate taken branch with base 208 and signed byte displacement −12.",
    "solution": "For ADD, send R3 to MAR and start a read. Move R1 to Y while memory works. Wait for completion, drive MDR=12 onto the bus and add it to Y=7 into Z. Drive Z into R1, giving 19. Neither memory[500] nor R3 changes. For the independent branch the target is 208−12=196. If the condition were false, sequential PC 208 would stand. Subtracting 12 from the address of an earlier instruction would use the wrong base."
  },
  {
    "id": -5104,
    "part": "5A",
    "label": "Basic processing unit",
    "title": "Multiple-bus organization",
    "goal": "Compare simultaneous operand transfers on a multiple-bus datapath with the single-bus sequence.",
    "concept": "A multiple-bus datapath can send two register operands to the ALU at once and return one result on a third bus. A register file with two read ports and one write port supports this pattern. The control word selects the read addresses, ALU function, write address and write enable.",
    "example": "For R4←R2−R3, select R2 on bus A, R3 on bus B and SUB at the ALU. Route the result to the write port for R4 and enable writing at the edge. The operand order matters for subtraction.",
    "question": "What part of a load can still take extra cycles with three internal buses?",
    "answer": "Access to the external memory system can still require a wait.",
    "head": "Trading extra paths for parallel transfers",
    "explain": "In a three-bus organization the register file typically has two read ports feeding operand buses A and B and a write port fed by a result bus. Each read selector chooses a register independently. An ALU combines the two values and a destination decoder selects which register will sample the result. This allows a register-register operation in a single execution interval when the timing budget covers read, ALU and write setup. Fetch and memory operations may still take additional cycles.",
    "method": "Compare this with a single-bus design that must store one operand, receive the other, latch the result and then write it back. More ports and buses consume wiring, area and selection logic. The larger network can change propagation delay and clock period. Counting fewer intervals is only part of the performance comparison. A memory latency or a true data dependency can still dominate even if the operand buses are available.",
    "problem": "R2=14 and R3=5. Execute R4←R2−R3 and then R5←R4+R3. Can both use R4’s old read-port value in the same interval?",
    "solution": "The first operation selects R2 on A and R3 on B, chooses subtraction A−B and writes 9 to R4 at the edge. In a following interval the second selects the updated R4 and R3, adds and writes 14 to R5. Reading old R4 during the first interval would not supply the needed result. Simultaneous execution would require extra execution resources and an explicit forwarding path with suitable timing; having two read buses alone does not remove the dependency."
  },
  {
    "id": -5105,
    "part": "5A",
    "label": "Basic processing unit",
    "title": "Hardwired and microprogrammed control",
    "goal": "Compare generating control signals with fixed logic versus reading microinstructions from a control store.",
    "concept": "Hardwired control generates signals from the opcode, current timing state and status conditions using logic. Microprogrammed control reads a microinstruction containing datapath controls and sequencing information from a control store. Both must respect the same data dependencies.",
    "example": "A hardwired memory-wait state can repeat until a completion signal arrives. A microprogram can implement the same behavior with a conditional next-microaddress, then advance to a microinstruction that loads IR.",
    "question": "How does a microprogram counter differ from the program counter?",
    "answer": "It selects the next control-store microinstruction. The architectural PC selects the next program instruction in memory.",
    "head": "Generating the control signals",
    "explain": "A hardwired controller combines decoded opcode, timing state and condition inputs with logic to produce control outputs and next timing state. A fetch sequence can be shared across opcodes; decoding then selects different execution paths. Memory readiness and condition codes influence transitions. Hardware can be fast for a regular instruction set, but changing sequencing may require changes to the controller’s logic.",
    "method": "A microprogrammed controller stores control words in a control memory. A microprogram counter or sequencer selects a word, its fields activate datapath signals, and next-address logic chooses the next microinstruction. Horizontal control assigns many signals their own bits, allowing parallel enables at the cost of wider words. Encoded fields reduce width but need decoding and may constrain some combinations. A machine instruction can require several microinstructions. Microcode is distinct from the ordinary program in main memory.",
    "problem": "Implement a fetch wait for a memory whose completion can arrive after an unknown number of cycles. What must the controller avoid?",
    "solution": "Start the request once with a stable address, then enter WAIT. While the completion input is false, remain in WAIT. When true, accept the returned word and advance to the MDR-to-IR transfer. A hardwired realization uses a conditional next-state circuit; a microprogram uses a conditional microbranch to WAIT. Do not issue a new independent request on each repeat unless that is explicitly the memory interface convention. Otherwise one fetch can be misinterpreted as multiple operations."
  },
  {
    "id": -5201,
    "part": "5B",
    "label": "Memory system",
    "title": "Memory interface and speed",
    "goal": "Relate address space and data transfers to access time, cycle time and memory performance.",
    "concept": "Address lines select a location, data lines carry the value, and control signals specify operations such as read or write. Access time measures the delay to usable data. Cycle time measures how soon another operation can begin. Addressable location size matters when calculating capacity.",
    "example": "A memory with 16 address lines and eight data bits per address holds 2¹⁶ bytes = 64 KiB. If each address instead selects a 16-bit word, capacity doubles in bytes.",
    "question": "A device has a 70 ns access time and a 100 ns cycle time. How soon can the next non-overlapping cycle start?",
    "answer": "After 100 ns from the start of the previous cycle.",
    "head": "Separating capacity, latency and transfer rate",
    "explain": "An address bus of n bits can distinguish 2ⁿ locations. To obtain capacity multiply the location count by addressable units per location. A device described as 4K×16 stores 4096 sixteen-bit words and therefore 8192 bytes. The data pins determine bits transferred in parallel per transfer, while the address pins identify the selected location. A wide transfer bus and a large address space are separate design choices.",
    "method": "Read access time is measured from a valid request or address to valid returned data under specified conditions. Cycle time is the minimum interval between the starts of successive compatible operations. Some devices need recovery time after a read and therefore have a longer cycle time. In burst or pipelined interfaces many requests may overlap. Bandwidth is completed useful data per unit time, so distinguish first-word latency from sustained transfer rate. Always specify whether K means 1024 and whether the answer uses bits or bytes.",
    "problem": "A non-pipelined device holds 32K×16. A read returns in 60 ns, but a new read may begin only every 80 ns. Find address bits, byte capacity and peak repeated-read bandwidth.",
    "solution": "32K=2¹⁵ words, so fifteen word-address inputs select the locations. Each holds two bytes, giving 65,536 bytes or 64 KiB. One completed word per 80 ns corresponds to 12.5 million words per second, or 25 MB/s in decimal units. Using 60 ns as the repeat interval would overestimate sustained bandwidth. A single isolated request can nevertheless have the stated 60 ns access latency."
  },
  {
    "id": -5202,
    "part": "5B",
    "label": "Memory system",
    "title": "Semiconductor RAM",
    "goal": "Decode row and column addresses in a memory array. Compare SRAM cells with DRAM cells and explain the need for refresh.",
    "concept": "A memory array uses address decoding to select cells. SRAM uses a bistable storage cell and retains data while powered without refresh. DRAM stores charge, requires refresh and restores the sensed contents after a read. Matrix organization reduces the size of individual decoders.",
    "example": "A 16K × 1 array has 16,384 cells. Organize it as 128 rows × 128 columns: seven bits choose a row and seven choose a column. A multiplexed address interface can present these groups successively.",
    "question": "Does SRAM keep data when power is removed?",
    "answer": "No. Both SRAM and DRAM are volatile.",
    "head": "Connecting a cell array to the interface",
    "explain": "A memory array arranges cells into rows selected by word lines and columns coupled to bit lines. A row decoder activates the selected row. Column selection and sense amplifiers connect the desired bit or word to the interface. On a write the input circuitry drives the new value into the selected cells. Organizing into rows and columns avoids a separate long select connection per cell and makes larger arrays practical.",
    "method": "A typical SRAM cell holds its state in a transistor feedback network while powered. It needs no periodic refresh. A typical DRAM cell stores charge on a capacitor controlled by an access transistor. Its small signal must be sensed and restored after reading. Charge leakage also requires periodic refresh of rows. DRAM’s compact cell supports high density, whereas SRAM is often suitable for low-latency caches. Volatile describes loss on power removal and applies to both technologies.",
    "problem": "A 1M×1 DRAM array is organized as 1024 rows by 1024 columns. How can it select one bit with ten multiplexed address pins?",
    "solution": "A location requires twenty logical address bits because 1M=2²⁰. Present the ten row bits first and latch them in the row circuitry. Reuse the same ten pins to present the ten column bits and latch or decode the column. The row activation exposes a row to the sense amplifiers and the column selection chooses its output. The design still distinguishes twenty logical bits; the two time-separated transfers reduce package pin count."
  },
  {
    "id": -5203,
    "part": "5B",
    "label": "Memory system",
    "title": "SDRAM, DDR and bandwidth",
    "goal": "Distinguish latency from sustained bandwidth and relate synchronous and double-data-rate transfers to the clock.",
    "concept": "SDRAM coordinates commands and bursts with a clock. Once a row is available, a burst can deliver several successive words efficiently. DDR transfers on both rising and falling edges, increasing peak transfers per second without implying that the first word arrives twice as fast.",
    "example": "A 64-bit interface transfers eight bytes per transfer. At 200 million transfers/s its peak bandwidth is 1.6 billion bytes/s. Initial access latency and gaps between bursts reduce sustained throughput.",
    "question": "At 100 MHz, how many transfers per second can an ideal double-data-rate channel provide?",
    "answer": "200 million, because it uses both clock edges.",
    "head": "Calculating burst bandwidth",
    "explain": "Synchronous DRAM aligns commands and data transfers with a clock. Activating a row makes its contents available internally, and a column read from that row initiates a burst. A row miss may require closing a previous row and opening a new one. CAS latency, row activation and precharge contribute to the first returned word. Once a burst is underway successive transfers can occur much closer together. Refresh and bus turnaround can reduce observed throughput.",
    "method": "DDR transfers data on both clock edges. A clock frequency in MHz and a transfer rate in MT/s are different quantities. If the specification already gives transfers per second, do not multiply by two again. Peak byte bandwidth equals transfers per second times payload bytes per transfer, summed across independent channels where applicable. An isolated small read generally achieves less because its fixed startup latency is spread over fewer bytes.",
    "problem": "A 64-bit DDR channel runs with an 800 MHz data clock. How many bytes are moved in an eight-transfer burst and what is the peak bandwidth?",
    "solution": "Two transfers per clock give 1600 MT/s. The channel carries eight bytes per transfer, so peak throughput is 12.8 billion bytes/s. Eight transfers contain 64 bytes and occupy four clock periods of data slots, or 5 ns at 800 MHz. A request does not necessarily complete 5 ns after it was issued: command scheduling and initial read latency occur before those burst slots. At a quoted rate of 1600 MT/s the calculation starts directly from 1600."
  },
  {
    "id": -5204,
    "part": "5B",
    "label": "Memory system",
    "title": "Building larger memories",
    "goal": "Choose chips and decoders to expand word width and depth. Trace chip-select signals and the memory controller.",
    "concept": "Expand word width by connecting chips to different slices of the data bus while sharing address and select signals. Expand depth by arranging banks: low address bits select a location inside each chip and high bits select one bank. A controller sequences commands and, for DRAM, refresh.",
    "example": "Build 1K × 16 from 256 × 8 chips. Two chips in parallel make 256 × 16; four such banks make 1K × 16. Eight chips total. A7…A0 address a chip, while A9…A8 feed a 2-to-4 bank decoder.",
    "question": "How many 2K × 4 chips implement 16K × 8?",
    "answer": "Eight banks for depth times two chips per bank for width = 16 chips.",
    "head": "Expanding width and depth independently",
    "explain": "Compare the desired memory geometry with the chip geometry. Width expansion puts chips in parallel for the same address: connect their address and control inputs together and give each chip a different slice of the data bus. Depth expansion creates banks and uses high address bits to select one bank. Lower bits select the same local address within each chip. For exact power-of-two geometries, multiply the width ratio by the depth ratio for chip count.",
    "method": "In the 1024×8 construction from 256×8 chips, width already matches. Four banks provide the required depth. A₇…A₀ run to every chip; A₉A₈ run to a 2-to-4 decoder. Only the selected chip drives the eight-bit output. A failed chip-select design could connect multiple output drivers simultaneously. Decoder polarity and chip enable polarity must agree in the final wiring.",
    "problem": "Build an 8M×32 memory from 512K×8 chips. Specify which address lines perform each function, assuming a word-addressed interface.",
    "solution": "Each bank needs 32/8=4 chips. The depth ratio is 2²³/2¹⁹=16 banks, for 64 chips total. Connect the low nineteen address lines A₁₈…A₀ to all chips. Decode A₂₂…A₁₉ with a 4-to-16 decoder; each selected output enables four chips together. Their data slices are bits 7–0, 15–8, 23–16 and 31–24. Capacity is 8M words × four bytes = 32 MiB. A byte-addressed processor interface would need additional byte-position handling."
  },
  {
    "id": -5205,
    "part": "5B",
    "label": "Memory system",
    "title": "ROM families",
    "goal": "Compare ROM, PROM, EPROM and EEPROM by how they are programmed, erased and used.",
    "concept": "Nonvolatile memory preserves data without power. Mask ROM is fixed during manufacture. PROM can be programmed once. EPROM can be erased with ultraviolet light; EEPROM is electrically erasable. Flash is electrically erasable with block-oriented erase operations.",
    "example": "A product needs calibration constants that change occasionally in service. An electrically erasable device allows updates without replacing a one-time-programmable chip. Its write endurance and erase granularity matter when choosing the device.",
    "question": "Which family suits a fixed table produced in very high volume with no field updates?",
    "answer": "Mask ROM is a candidate because the pattern is set during fabrication.",
    "head": "Selecting nonvolatile storage",
    "explain": "Nonvolatile storage retains its programmed contents when power is removed. Mask ROM fixes its contents in fabrication. PROM is programmed after manufacture, ordinarily once. EPROM can be erased by ultraviolet exposure and reprogrammed, generally requiring whole-device erasure and physical access. EEPROM supports electrical erasure and reprogramming, often at byte or small-page granularity depending on the device. Flash also uses electrical programming but commonly erases larger blocks and programs pages.",
    "method": "Read speed alone does not determine the choice. Consider who can update the data, how frequently, how much data must be erased per update, write endurance and retention requirements. A boot program updated a few times over a product’s life and a changing measurement log present different demands. A ROM can implement combinational logic by treating inputs as address lines and storing the desired output bits as a truth table.",
    "problem": "Use a ROM to implement the sum and carry of a one-bit full adder. Determine its dimensions and contents.",
    "solution": "Three inputs A,B,Cin require eight addresses. Two outputs require a width of two bits. In address order 000 through 111 store (carry,sum) as 00,01,01,10,01,10,10,11. For address 110 the three input values sum to two, so the stored word is 10. Total data storage is sixteen bits. Changing a function means changing the stored table in a reprogrammable implementation; the address decoder can remain the same."
  },
  {
    "id": -5206,
    "part": "5B",
    "label": "Memory system",
    "title": "Cache and mapping functions",
    "goal": "Split an address into the fields required by direct, fully associative and set-associative mapping. Determine where a block can be placed.",
    "concept": "A cache transfers blocks to exploit temporal and spatial locality. Direct mapping selects one line by block number modulo line count. Fully associative placement allows any line. Set-associative placement selects a set, then compares tags in its ways. Offset bits locate bytes within the chosen block.",
    "example": "For 32-bit byte addresses, a 1 KiB direct-mapped data cache with 16-byte blocks has 64 lines. Offset = 4 bits, index = 6, tag = 22. Changing to two ways gives 32 sets: index = 5 and tag = 23.",
    "question": "Can blocks numbered 3 and 67 coexist in that direct-mapped cache?",
    "answer": "No. Both map to line 3 because 67 mod 64 = 3.",
    "head": "Finding a block and checking its identity",
    "explain": "A cache moves fixed-size blocks between levels. The byte offset selects a position within a block. Divide the byte address by the block size to obtain a memory block number. In direct mapping the cache line is block number modulo line count. The remaining address identity is stored as a tag and compared along with a valid bit. An index match alone cannot establish a hit because many memory blocks share the same index.",
    "method": "A fully associative cache permits any block in any line and compares against all valid tags. A set-associative cache restricts placement to a set but allows several ways within it. Divide the data capacity by block size and ways to get the number of sets. For a power-of-two design, offset bits are log₂(block bytes), index bits are log₂(sets), and tag bits are the remaining address bits. Replacement is needed among a set’s ways when all are valid.",
    "problem": "Use 16-bit byte addresses, a 256-byte data cache, 16-byte blocks and two ways. Locate 0x12B7.",
    "solution": "There are sixteen lines and eight sets. Four bits give offset 7. Remove the offset to get block number 0x12B, decimal 299. Its remainder modulo eight is 3, so look in set 3. The tag is floor(299/8)=37, or 0x25, stored in nine bits. Compare this tag with both valid ways in set 3. If neither matches, fetch the block spanning 0x12B0 through 0x12BF.",
    "table": {
      "title": "Placement of memory block b",
      "rows": [
        [
          "Mapping",
          "Candidate locations",
          "Where to compare tags"
        ],
        [
          "Direct",
          "Line b mod L",
          "One line"
        ],
        [
          "Fully associative",
          "Any of L lines",
          "All lines"
        ],
        [
          "k-way",
          "Set b mod (L/k)",
          "All k ways of that set"
        ]
      ]
    }
  },
  {
    "id": -5207,
    "part": "5B",
    "label": "Memory system",
    "title": "Hits, misses and coherence",
    "goal": "Trace read and write hits and misses, examine write policies and distinguish valid data from stale cache contents.",
    "concept": "A hit requires a valid line with a matching tag. On a miss, fetch the required block and, if necessary, replace a resident line. Write-through also updates the next level on a write; write-back marks modified lines dirty and writes them back before replacement. Coherence keeps copies of shared data consistent across agents.",
    "example": "Two cores cache the same word, initially 4. Core A writes 9. If B can still read its old copy, coherence has failed. An invalidation protocol makes B obtain an up-to-date value on a later read.",
    "question": "Why are valid and dirty bits separate?",
    "answer": "Valid means the line contains usable data for its tag. Dirty means the cached copy has modifications the next level has not yet received.",
    "head": "Tracing hits, misses and writes",
    "explain": "For every access first find the set and compare tags of valid entries. A first-time block access is compulsory. A conflict miss can occur when frequently used blocks compete for too few ways. A capacity miss persists even in a fully associative cache of the same capacity under the relevant comparison model. On a miss choose an empty way if available, otherwise apply the stated replacement policy. A write-back victim with a dirty bit must be written to the lower level before its changes can be lost.",
    "method": "Write-through propagates each write to the next level, possibly through a buffer. Write-back updates the cache and delays the lower-level write until eviction or another required action. Write-allocate brings a block into cache on a write miss; no-write-allocate forwards the write without filling that cache. Coherence adds rules across copies so a core cannot indefinitely use stale data after another core writes. A valid bit and dirty bit alone do not coordinate independent cores.",
    "problem": "An initially empty two-line direct-mapped write-back, write-allocate cache accesses blocks R0,W0,R2,R0. Trace it and count dirty write-backs.",
    "solution": "Block 0 maps to line 0. R0 misses and fills it clean. W0 hits and marks it dirty. Block 2 also maps to line 0, so R2 misses, writes back modified block 0 once and installs block 2 clean. The final R0 misses and evicts clean block 2. The trace has one hit, three misses and one dirty write-back; line 1 remains unused throughout. This is a placement conflict despite the second physical line being available."
  },
  {
    "id": -5208,
    "part": "5B",
    "label": "Memory system",
    "title": "Memory design and performance problems",
    "goal": "Calculate tag/index/offset sizes, effective access time and chip counts for a proposed memory system.",
    "concept": "Average memory access time is hit time plus miss rate times additional miss penalty. For mapping questions, derive block count and set count before assigning address bits. For chip layouts, independently check width and depth and multiply the two expansion factors.",
    "example": "A cache with 2 ns hit time, 5% misses and 60 ns additional miss penalty has AMAT = 2 + 0.05×60 = 5 ns. If a problem gives total miss access time instead, use the weighted hit/miss average to avoid counting lookup time twice.",
    "question": "A 4 KiB two-way cache has 32-byte blocks and 32-bit byte addresses. How many tag bits?",
    "answer": "128 lines give 64 sets. Offset = 5 bits, index = 6 bits and tag = 32−5−6 = 21 bits.",
    "head": "Combining organization with average access time",
    "explain": "Begin a cache design problem by defining address width, addressing unit, block size, data capacity and associativity. Derive the sets and fields before estimating hardware overhead. Each line needs at least a tag and valid bit; a write-back design also needs a dirty bit. Replacement state and error protection may add further storage. A quoted cache data capacity usually excludes these metadata bits unless the specification says otherwise.",
    "method": "For one cache level with an additional miss penalty, average memory access time is hit time plus miss rate times miss penalty. If the stated miss time already includes the lookup, use the weighted average of complete hit and miss times. For multiple levels distinguish the local miss rate among requests reaching that level from the global fraction of original requests. Conditional probabilities are what turn the hierarchy into a correct weighted time.",
    "problem": "A first-level lookup takes 1 ns and misses 10%. An L2 lookup on those misses costs 5 ns and misses 20% locally. Main memory then adds 60 ns. Calculate the average and the global memory-access fraction.",
    "solution": "For an L1 miss, average additional time is 5+0.20×60=17 ns. Overall AMAT is 1+0.10×17=2.7 ns. Only 0.10×0.20=0.02, or 2%, of original requests reach memory. Check by paths: 90% take 1 ns, 8% take 6 ns and 2% take 66 ns. The weighted sum is 0.9+0.48+1.32=2.7 ns. Multiplying the full sixty-nanosecond penalty by the local 20% at the top level would charge memory for requests L1 already satisfied."
  }
];
export const unitReviews = {
  "1": [
    {
      "q": "A four-bit ALU reports 1000 after 0101+0011. Give the signed and unsigned interpretations and both overflow decisions.",
      "a": "5+3=8 fits unsigned 0…15; carry-out is zero. In signed four-bit two’s complement the retained word represents −8, outside the intended positive result. Two positive operands produced a negative sign, so signed overflow is one."
    },
    {
      "q": "Find F=Σm(0,2,5,7) using variables A,B,C. Implement it with one 2:1 MUX and an inverter.",
      "a": "Pair 0 with 2 to get A′C′; pair 5 with 7 to get AC. B varies within each pair. Select on A, use C′ for input zero and C for input one. Checking 010 and 101 gives one in both cases."
    },
    {
      "q": "Represent 13.25 in normalized binary and identify the binary32 fields.",
      "a": "13.25=1101.01₂=1.10101₂×2³. The sign is 0, the biased exponent is 130 or 10000010, and the stored fraction is 10101 followed by eighteen zeros. The hidden leading one is recovered on decoding."
    },
    {
      "q": "A divider emits quotient 101 and remainder 10 when dividing by 11₂. Recover its unsigned dividend and verify the constraint.",
      "a": "The quotient is 5, remainder 2 and divisor 3. The dividend is 3×5+2=17 or 10001₂. The remainder is less than 3 and nonnegative, so the output satisfies both division checks."
    },
    {
      "q": "Build a 3-to-8 active-high decoder from two enabled 2-to-4 decoders. Which output asserts on 101?",
      "a": "Connect the two low bits to both decoders. Enable the low bank with the complement of the high bit and the upper bank with the high bit. For 101 only the upper bank runs and local output 01 asserts, giving global output 5."
    }
  ],
  "2": [
    {
      "q": "Use one four-bit adder/subtractor for 0101−0111. Compute every transformed operand and interpret the final carry.",
      "a": "XOR 0111 with mode 1 to get 1000. Carry-in is one, so add 0101+1000+1=1110. No carry-out indicates borrow for unsigned subtraction. Signed 1110 is −2, matching 5−7."
    },
    {
      "q": "Explain the carry path in 0111+0001 and decide whether signed overflow occurs.",
      "a": "Bit zero generates a carry; bits one and two propagate it. The carry into bit three is one, but both sign inputs are zero, so carry out is zero. The sum 1000 and unequal carries into/out of the sign position indicate overflow."
    },
    {
      "q": "Perform BCD 79+48, identifying both correction signals.",
      "a": "Units 9+8=17 gives carry and raw nibble 0001, so correct to 0111 and forward one. Tens 7+4+1=12 gives 1100, corrected to 0010 with decimal carry. Result is 0001 0010 0111, or 127."
    },
    {
      "q": "A two-group comparator reports upper equal, lower less. Give the full result, then change upper to greater.",
      "a": "Greater=Ghigh+Ehigh·Glow and less=Lhigh+Ehigh·Llow. Upper equal passes lower less, so the first word is smaller. Upper greater overrides the low group regardless of its result."
    },
    {
      "q": "For a two-bit group with P₁=1,G₁=0,P₀=0,G₀=1 find group G and P and both possible outputs.",
      "a": "Pgroup=P₁P₀=0 and Ggroup=G₁+P₁G₀=1. The low bit generates a carry which the high bit propagates. For both incoming values the group carry-out is one."
    }
  ],
  "3": [
    {
      "q": "Design an overlapping Mealy recognizer for 11 and trace 1110 from reset.",
      "a": "Use states A for no previous 1 and B for previous 1. A: 0→A/0, 1→B/0. B: 0→A/0, 1→B/1. Pre-edge outputs are 0,1,1,0. The B self-loop preserves the second one as the possible start of the next pair."
    },
    {
      "q": "Using JK flip-flops, build a two-bit synchronous up counter. Show what happens at 01.",
      "a": "Set J₀=K₀=1 so the low bit toggles each edge. Set J₁=K₁=Q₀ so the upper bit toggles only when the old lower bit is one. From 01 both toggle, producing 10. The full cycle is 00,01,10,11,00."
    },
    {
      "q": "A latch closes at 45 ns with setup 4 ns and hold 2 ns. Can a transition at 46 ns be accepted reliably?",
      "a": "The no-change interval is 41–47 ns. A change at 46 ns violates hold. The observed value on one test does not establish reliable behavior over timing and device variations."
    },
    {
      "q": "Choose a Johnson counter size for eight states and give its sequence from zero using inverted Q₀ fed into Q₃.",
      "a": "A four-stage Johnson counter yields 2×4=8 states from reset. The sequence is 0000,1000,1100,1110,1111,0111,0011,0001, then 0000. Four bits allow sixteen total codes, so behavior on the others requires separate investigation."
    },
    {
      "q": "A Moore state emits 1 on code 11. An unused code 10 is marked X in the maps. Can you claim self-correction?",
      "a": "Evaluate every next-state equation at 10 for each permitted input and follow the resulting paths. If 10 loops forever under an allowed condition, recovery is not guaranteed. Specify a recovery destination and recompute maps if needed. Also check the output emitted while recovering."
    }
  ],
  "4": [
    {
      "q": "A load uses displacement 12 and base 0x100. The addressed bytes are 78,56,34,12 in increasing order. Find the address and little-endian word.",
      "a": "Twelve decimal is 0xC, so the address is 0x10C. The lowest-addressed byte is least significant, giving 0x12345678. The address is divisible by four."
    },
    {
      "q": "Two million instructions at average CPI 2 run at 800 MHz. A change reduces total cycles by 25% but clock rate to 750 MHz. Find speedup.",
      "a": "Originally four million cycles take 5 ms. The new three million cycles take 4 ms. Speedup is 5/4=1.25. The cycle reduction alone would overestimate the gain."
    },
    {
      "q": "Trace two pushes and a pop on a full descending four-byte stack initially at 0x400. Push 12 then 21.",
      "a": "Store 12 at 0x3FC and 21 at 0x3F8. Pop reads 21 then restores SP to 0x3FC. The next logical top is 12 even if the old bytes at 0x3F8 remain."
    },
    {
      "q": "A polling loop reads STATUS until bit 2 is one, then reads DATA. Why does comparing the whole status word with 4 fail?",
      "a": "Other status bits may also be set. For status 0x0C, bit 2 is one but the word differs from 4. Mask with 0x04 then test the result for nonzero, and access DATA according to the device protocol."
    },
    {
      "q": "A loop traverses 16 words of four bytes starting at 0x80. Find the final load address and pointer after the last increment.",
      "a": "The first word is at offset zero, so the last is at 15×4=60 or 0x3C. Last address is 0xBC. One further increment leaves the pointer at 0xC0, just past the array."
    }
  ],
  "5": [
    {
      "q": "Build 4K×16 from 1K×4 chips and name the decoder.",
      "a": "Four chips in parallel give 1K×16. Four banks give 4K×16, requiring sixteen chips. A₉…A₀ select locations inside chips and A₁₁A₁₀ drive a 2-to-4 bank decoder."
    },
    {
      "q": "A 4 KiB two-way cache uses 32-byte blocks and 32-bit byte addresses. Find the address fields.",
      "a": "4096/32=128 lines and 128/2=64 sets. Offset uses five bits, set uses six and tag uses 32−5−6=21. Compare the requested tag against both valid ways in the selected set."
    },
    {
      "q": "Write a single-bus sequence for R6←R2 XOR R5. Explain why both source registers are needed.",
      "a": "Drive R2 into Y, drive R5 onto the bus while selecting XOR and latching the result into Z, then drive Z into R6. The first operand persists in Y so the bus can carry the second without contention."
    },
    {
      "q": "A cache has 3 ns hit time and 43 ns complete miss time. Miss rate is 4%. Compute the mean.",
      "a": "Weight complete outcomes: 0.96×3+0.04×43=4.6 ns. Equivalently add 4% of the additional 40 ns penalty to 3 ns. Adding 4% of 43 to 3 would count the lookup twice on misses."
    },
    {
      "q": "A DDR interface delivers 2400 MT/s over 32 bits. Find peak bandwidth and the minimum data slots for 64 bytes.",
      "a": "Each transfer carries four bytes, giving 9.6 GB/s decimal. A 64-byte block requires sixteen transfers. This ignores command latency and turnaround, so it describes the data phase at peak rate."
    }
  ],
  "6": [
    {
      "q": "Design a four-sensor alarm that asserts for at least three active sensors. Build the Boolean function and explain a one-row validation.",
      "a": "For inputs A,B,C,D, OR all products of three distinct inputs: ABC+ABD+ACD+BCD. Any three active sensors satisfy one product, and all four satisfy every product. Input 1011 activates ACD. Every two-active combination makes all four products zero."
    },
    {
      "q": "A synchronous controller should pulse on every third enabled edge. Reset starts at zero; disabled edges must hold. Specify states, transitions and pulse timing.",
      "a": "Use states 0,1,2 for completed enabled edges modulo three. On enable advance 0→1→2→0; otherwise hold. A Mealy output is one when present state 2 and enable are both true. For a full-cycle pulse following that edge, register this expression and clear the pulse on the next edge unless another qualifying wrap occurs."
    },
    {
      "q": "Compare fetching four consecutive words from a cold cache against fetching four words in four blocks. Assume a 16-byte block, aligned four-byte words, 2 ns hit time and 40 ns additional penalty.",
      "a": "Four words within one aligned block incur one miss and three hits: 4×2+40=48 ns. Four distinct cold blocks incur four misses: 4×2+4×40=168 ns. Spatial locality changes the number of fills even though the instruction count and access width match."
    },
    {
      "q": "A byte-addressed processor sums 20 four-byte words from 0x200. It takes 5 cycles per word at 500 MHz, excluding setup. Find last address and time. If every fifth access adds ten stall cycles, find the new time.",
      "a": "The final address is 0x200+19×4=0x24C. The initial 100 cycles at 2 ns each take 200 ns. Four stalls add 40 cycles, giving 280 ns. Endianness determines the byte arrangement of each word, while the address stride stays four."
    },
    {
      "q": "A battery-powered controller needs startup code, working registers and a large volatile buffer. Choose storage for each and explain a tradeoff.",
      "a": "Use nonvolatile flash or ROM for startup code so reset can fetch it after power loss. Use processor registers or SRAM for fast working state. DRAM provides a dense large buffer but requires refresh and a controller; sufficiently small buffers may favor SRAM to avoid that overhead. The choice depends on capacity, update frequency and energy budget."
    }
  ]
};
export const units = syllabus.map(l=>[l.title,"Unit "+l.part+" · "+l.label,l.goal]);
