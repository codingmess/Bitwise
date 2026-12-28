#!/usr/bin/env python3
"""One netlist per circuit drives three things: the blank practice .circ, the wired -solved.circ
and the live diagram in the website (circuits-data.js)."""
import json
from pathlib import Path
C = {}
def add(id, title, note, inputs, gates, outputs, expect):
    C[id] = dict(title=title, note=note, inputs=inputs, gates=gates, outputs=outputs, expect=expect)
add('half-adder','Half adder','SUM is A XOR B; CARRY is A AND B.',['A','B'],
    [('s','XOR','A','B'),('c','AND','A','B')],[('SUM','s'),('CARRY','c')],
    'i: (i["A"]^i["B"], i["A"]&i["B"])')
add('full-adder','Full adder','Two half adders and an OR gate. SUM = A XOR B XOR Cin; Cout = AB + (A XOR B)Cin.',['A','B','Cin'],
    [('x','XOR','A','B'),('g','AND','A','B'),('s','XOR','x','Cin'),('p','AND','x','Cin'),('co','OR','g','p')],[('SUM','s'),('Cout','co')],
    'i: ((i["A"]+i["B"]+i["Cin"])&1, (i["A"]+i["B"]+i["Cin"])>>1)')
add('full-subtractor','Full subtractor','D = A XOR B XOR Bin; Bout = A′B + (A XOR B)′Bin.',['A','B','Bin'],
    [('x','XOR','A','B'),('na','NOT','A'),('b1','AND','na','B'),('d','XOR','x','Bin'),('nx','NOT','x'),('b2','AND','nx','Bin'),('bo','OR','b1','b2')],[('D','d'),('Bout','bo')],
    'i: ((i["A"]-i["B"]-i["Bin"])&1, int(i["A"]-i["B"]-i["Bin"]<0))')
add('mux-4to1','4:1 multiplexer','S1 S0 enable exactly one AND gate, so one D input reaches Y.',['S1','S0','D0','D1','D2','D3'],
    [('n1','NOT','S1'),('n0','NOT','S0'),('a0','AND','n1','n0','D0'),('a1','AND','n1','S0','D1'),('a2','AND','S1','n0','D2'),('a3','AND','S1','S0','D3'),('y','OR','a0','a1','a2','a3')],[('Y','y')],
    'i: (i["D%d"%(2*i["S1"]+i["S0"])],)')
add('decoder-2to4','2-to-4 decoder','Each output is one minterm of A1 A0, gated by EN.',['EN','A1','A0'],
    [('n1','NOT','A1'),('n0','NOT','A0'),('y0','AND','EN','n1','n0'),('y1','AND','EN','n1','A0'),('y2','AND','EN','A1','n0'),('y3','AND','EN','A1','A0')],[('Y0','y0'),('Y1','y1'),('Y2','y2'),('Y3','y3')],
    'i: tuple(int(i["EN"] and 2*i["A1"]+i["A0"]==k) for k in range(4))')
add('comparator-1bit','1-bit comparator','GT = AB′, EQ = A XNOR B, LT = A′B.',['A','B'],
    [('na','NOT','A'),('nb','NOT','B'),('gt','AND','A','nb'),('eq','XNOR','A','B'),('lt','AND','na','B')],[('GT','gt'),('EQ','eq'),('LT','lt')],
    'i: (int(i["A"]>i["B"]), int(i["A"]==i["B"]), int(i["A"]<i["B"]))')
add('comparator-2bit','2-bit comparator','Compare the high bits first; if they match, the low bits decide.',['A1','A0','B1','B0'],
    [('nb1','NOT','B1'),('nb0','NOT','B0'),('na1','NOT','A1'),('na0','NOT','A0'),('e1','XNOR','A1','B1'),('e0','XNOR','A0','B0'),
     ('g1','AND','A1','nb1'),('g0','AND','e1','A0','nb0'),('l1','AND','na1','B1'),('l0','AND','e1','na0','B0'),('gt','OR','g1','g0'),('eq','AND','e1','e0'),('lt','OR','l1','l0')],
    [('GT','gt'),('EQ','eq'),('LT','lt')],
    'i: (int((2*i["A1"]+i["A0"])>(2*i["B1"]+i["B0"])), int((i["A1"],i["A0"])==(i["B1"],i["B0"])), int((2*i["A1"]+i["A0"])<(2*i["B1"]+i["B0"])))')
add('sr-latch','SR latch from NOR gates','S sets Q, R resets Q, both 0 holds. S = R = 1 is not allowed.',['S','R'],
    [('q','NOR','R','qn'),('qn','NOR','S','q')],[('Q','q'),('Qn','qn')],None)
add('d-latch','Gated D latch','While EN is 1, Q follows D. While EN is 0, Q holds.',['D','EN'],
    [('nd','NOT','D'),('s','AND','D','EN'),('r','AND','nd','EN'),('q','NOR','r','qn'),('qn','NOR','s','q')],[('Q','q'),('Qn','qn')],None)

WIDTH = {'NOT':30,'AND':50,'OR':50,'XOR':60,'XNOR':70,'NOR':60,'NAND':60}
OFFSETS = {1:[0],2:[-20,20],3:[-20,0,20],4:[-20,-10,10,20]}

def layout(c):
    ids = {g[0]: n for n, g in enumerate(c['gates'])}
    # Gates are listed source-first, so a signal not seen yet is a feedback input.
    level = {}
    for g in c['gates']:
        level[g[0]] = 1 + max(level.get(x, 0) for x in g[2:])
    order = sorted(c['gates'], key=lambda g: level[g[0]])
    pins = {n: (60, 40 + 30*k) for k, n in enumerate(c['inputs'])}
    y0 = 40 + 30*len(c['inputs']) + 50
    gy = {g[0]: y0 + 60*k for k, g in enumerate(order)}
    nets = list(c['inputs']) + [g[0] for g in order]
    used = lambda s: any(s in g[2:] for g in c['gates'])
    def feedback(sig): return sig in ids and any(sig in g[2:] and level[g[0]] <= level[sig] for g in c['gates'])
    levels = max(level.values())
    gx, trunk, left = {}, {}, {}
    x = 90
    for L in range(levels + 1):
        here = [n for n in nets if (level.get(n, 0) == L) and used(n)]
        if L > 0:
            column = [g for g in order if level[g[0]] == L]
            x += max(WIDTH[g[1]] for g in column) + 20
            for g in column: gx[g[0]] = x
        for n in here:
            x += 20; trunk[n] = x
        # Feedback nets need a second trunk to the left of the gates they return to.
        for n in [n for n in nets if feedback(n) and level[n] > 0]:
            targets = [level[g[0]] for g in c['gates'] if n in g[2:] and level[g[0]] <= level[n]]
            if min(targets) == L + 1:
                x += 20; left[n] = x
    outx = x + 80
    bottom = gy[order[-1][0]] + 50
    wires, joints = {n: [] for n in nets}, {}
    def seg(n, a, b):
        if a != b: wires[n].append((a, b))
    fb_row = 0
    for n in nets:
        src = pins[n] if n in pins else (gx[n], gy[n])
        sinks, back = [], []
        for g in c['gates']:
            for k, s in enumerate(g[2:]):
                if s == n:
                    p = (gx[g[0]] - WIDTH[g[1]], gy[g[0]] + OFFSETS[len(g) - 2][k])
                    (back if n in ids and level[g[0]] <= level[n] else sinks).append(p)
        def run(tx, start, ends):
            ys = sorted({start[1], *[p[1] for p in ends]})
            seg(n, start, (tx, start[1]))
            for a, b in zip(ys, ys[1:]): seg(n, (tx, a), (tx, b))
            for p in ends: seg(n, (tx, p[1]), p)
        if sinks or back:
            ends = list(sinks)
            if back:
                row = bottom + 20*fb_row; fb_row += 1
                ends.append((trunk[n], row))
            run(trunk[n], src, ends)
            if back:
                seg(n, (left[n], row), (trunk[n], row))
                ys = sorted({row, *[p[1] for p in back]})
                for a, b in zip(ys, ys[1:]): seg(n, (left[n], a), (left[n], b))
                for p in back: seg(n, (left[n], p[1]), p)
        for name, s in c['outputs']:
            if s == n: seg(n, (trunk.get(n, src[0]), src[1]) if n in trunk else src, (outx, src[1]))
    outs = {name: (outx, gy[s]) for name, s in c['outputs']}
    for n, segs in wires.items():  # split at T junctions so every join is explicit
        points = {p for s_ in segs for p in s_}
        cut = []
        for a, b in segs:
            inside = sorted(p for p in points if p not in (a, b) and on(p, a, b))
            chain = [min(a, b), *inside, max(a, b)]
            cut += list(zip(chain, chain[1:]))
        wires[n] = sorted(set(cut))
    check(wires)
    return order, pins, gx, gy, outs, wires

def on(p, a, b):
    return min(a[0], b[0]) <= p[0] <= max(a[0], b[0]) and min(a[1], b[1]) <= p[1] <= max(a[1], b[1])

def check(wires):
    for n, segs in wires.items():
        for m, other in wires.items():
            if n == m: continue
            for a, b in segs:
                assert a[0] == b[0] or a[1] == b[1], ('diagonal', n)
                for c_, d in other:
                    assert not (on(a, c_, d) or on(b, c_, d)), ('nets touch', n, m, (a, b), (c_, d))

def attr(name, val): return f'      <a name="{name}" val="{val}"/>\n'
def comp(lib, loc, name, attrs=()):
    return f'    <comp lib="{lib}" loc="({loc[0]},{loc[1]})" name="{name}">\n' + ''.join(attr(*a) for a in attrs) + '    </comp>\n'

def circ(c, order, pins, gx, gy, outs, wires, solved):
    if not solved:
        # The solved circuit's gate-routing lanes have no role in a pin exercise.
        span = max(len(pins),len(outs))
        def row(i,count): return 100 + 30 * (span-count) + 60*i
        pins = {name:(100,row(i,len(pins))) for i,name in enumerate(pins)}
        outs = {name:(580,row(i,len(outs))) for i,name in enumerate(outs)}
    body = comp(2, (340, 20), 'Text', [('text', c['title'] + ': ' + c['note'].replace('′', "'") if solved else c['title'] + ': add the gates and wires')])
    for n, p in pins.items(): body += comp(0, p, 'Pin', [('tristate','false'),('label',n)])
    for n, p in outs.items(): body += comp(0, p, 'Pin', [('facing','west'),('output','true'),('labelloc','east'),('label',n)])
    if solved:
        for g in order:
            kind, loc = g[1], (gx[g[0]], gy[g[0]])
            attrs = [] if kind == 'NOT' else [('inputs', str(len(g) - 2))]
            body += comp(1, loc, kind + ' Gate', attrs + ([] if kind == 'NOT' else [('size','50')]))
        for segs in wires.values():
            for a, b in segs: body += f'    <wire from="({a[0]},{a[1]})" to="({b[0]},{b[1]})"/>\n'
    tools = ''.join(f'    <tool lib="1" name="{t} Gate"/>\n' for t in ['NOT','AND','OR','XOR','NOR','NAND','XNOR'])
    return ('<?xml version="1.0" encoding="UTF-8" standalone="no"?>\n<project source="2.7.1" version="1.0">\n'
      '  <lib desc="#Wiring" name="0"/>\n  <lib desc="#Gates" name="1"/>\n  <lib desc="#Base" name="2">\n    <tool name="Text Tool"/>\n  </lib>\n'
      '  <lib desc="#Plexers" name="3"/>\n  <lib desc="#Arithmetic" name="4"/>\n  <lib desc="#Memory" name="5"/>\n  <lib desc="#I/O" name="6"/>\n  <main name="main"/>\n  <mappings>\n    <tool lib="2" map="Button2" name="Menu Tool"/>\n    <tool lib="2" map="Button3" name="Menu Tool"/>\n  </mappings>\n'
      '  <toolbar>\n    <tool lib="2" name="Poke Tool"/>\n    <tool lib="2" name="Edit Tool"/>\n    <tool lib="2" name="Text Tool"/>\n    <sep/>\n    <tool lib="0" name="Pin"/>\n' + tools +
      '  </toolbar>\n  <circuit name="main">\n    <a name="circuit" val="main"/>\n' + body + '  </circuit>\n</project>\n')

root = Path(__file__).resolve().parent.parent
web, tests = {}, []
for id, c in C.items():
    order, pins, gx, gy, outs, wires = layout(c)
    for solved, suffix in ((False, ''), (True, '-solved')):
        (root / 'public/circuits' / f'{id}{suffix}.circ').write_text(circ(c, order, pins, gx, gy, outs, wires, solved), encoding='utf-8')
    template = circ(c, order, pins, gx, gy, outs, wires, False)
    blank = template[:template.index('    <comp ')] + '  </circuit>\n</project>\n'
    (root / 'public/circuits' / f'{id}-blank.circ').write_text(blank, encoding='utf-8')
    ends = [p for s in wires.values() for seg in s for p in seg]
    web[id] = dict(title=c['title'], note=c['note'],
        w=max(p[0] for p in outs.values()) + 84, h=max(p[1] for p in ends) + 40,
        inputs=[[n, *pins[n]] for n in c['inputs']], outputs=[[n, s, *outs[n]] for n, s in c['outputs']],
        gates=[[g[0], g[1], gx[g[0]], gy[g[0]], list(g[2:])] for g in order],
        wires={n: [[*a, *b] for a, b in s] for n, s in wires.items() if s})
    if c['expect']:
        f = eval('lambda ' + c['expect'])
        rows = []
        for r in range(2 ** len(c['inputs'])):
            i = {n: (r >> k) & 1 for k, n in enumerate(c['inputs'])}
            rows.append([[i[n] for n in c['inputs']], list(f(i))])
    else:
        rows = ([[[1,0],[1,0]],[[0,0],[1,0]],[[0,1],[0,1]],[[0,0],[0,1]],[[1,0],[1,0]]] if id == 'sr-latch'
                else [[[1,1],[1,0]],[[0,0],[1,0]],[[0,1],[0,1]],[[1,0],[0,1]],[[1,1],[1,0]]])
    tests.append((id, c['inputs'], [o[0] for o in c['outputs']], rows))
(root / 'circuits-data.js').write_text('// Generated by scripts/make-circuits.py\nconst circuits=' + json.dumps(web, ensure_ascii=False, separators=(',', ':')) + ';\nexport {circuits};\n', encoding='utf-8')
(root / 'dist').mkdir(exist_ok=True)
(root / 'dist/circuit-tests.txt').write_text(''.join(f'{id}|{",".join(i)}|{",".join(o)}|' + ';'.join(''.join(map(str,a))+':'+''.join(map(str,b)) for a,b in rows) + '\n' for id,i,o,rows in tests))
print('Wrote', len(C), 'circuits')

# Save classic templates separately for the bundled JAR.
import xml.etree.ElementTree as ET
folder = root / 'public/circuits'
(folder / 'classic').mkdir(exist_ok=True)
for path in folder.glob('*.circ'):
    if path.stem.removesuffix('-blank').removesuffix('-solved') not in C: continue
    (folder/'classic'/path.name).write_bytes(path.read_bytes())
    doc = ET.parse(path)
    project = doc.getroot()
    project.set('source','5.0.0')
    for lib in list(project.findall('lib')): project.remove(lib)
    for i,name in enumerate(['Wiring','Gates','Plexers','Arithmetic','FPArithmetic','Memory','I/O','TTL','TCL','Base','BFH-Praktika','Input/Output-Extra','Soc']):
        project.insert(i,ET.Element('lib',desc='#'+name,name=str(i)))
    toolbar=project.find('toolbar')
    for tool in project.iter('tool'): tool.attrib.pop('lib',None)
    toolbar.insert(2,ET.Element('tool',name='Wiring Tool'))
    out=ET.Element('tool',name='Pin')
    ET.SubElement(out,'a',name='type',val='output')
    ET.SubElement(out,'a',name='facing',val='west')
    toolbar.insert(6,out)
    circuit=project.find('circuit')
    circuit.insert(0,ET.Element('a',name='appearance',val='logisim_evolution'))
    for comp in list(circuit.findall('comp')):
        if comp.get('name')=='Text':
            circuit.remove(comp)
        elif comp.get('name')=='Pin':
            for a in list(comp):
                if a.get('name')=='tristate':comp.remove(a)
                if a.get('name')=='output':a.attrib.update(name='type',val='output')
            ET.SubElement(comp,'a',name='appearance',val='NewPins')
    ET.indent(doc)
    doc.write(path,encoding='utf-8',xml_declaration=True)
