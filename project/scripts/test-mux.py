from pathlib import Path
from ast import literal_eval
from itertools import product
import xml.etree.ElementTree as ET

folder = Path(__file__).resolve().parents[1] / 'public/circuits'
for path in folder.glob('*-blank.circ'):
    root = ET.parse(path)
    assert root.getroot().get('source')=='5.0.0'
    assert not root.findall('.//comp') and not root.findall('.//wire')
    assert '#Plexers' in [lib.get('desc') for lib in root.findall('lib')]
    starter = ET.parse(str(path).replace('-blank.circ','.circ'))
    assert not starter.findall('.//wire')
    assert {c.get('name') for c in starter.findall('.//comp')} == {'Pin'}

def components(suffix):
    tree = ET.parse(folder / ('mux-4to1'+suffix+'.circ'))
    for c in tree.findall('.//comp'):
        yield c.get('name'), literal_eval(c.get('loc')), {a.get('name'):a.get('val') for a in c}

pins = {a['label']:p for kind,p,a in components('') if kind=='Pin'}
assert set(pins)==set('S1 S0 D0 D1 D2 D3 Y'.split())
assert any(a.get("type")=="output" and a.get("label")=="Y" for _,_,a in components(""))
assert pins['Y'][1]*2 == pins['S1'][1]+pins['D3'][1]
wires = [(literal_eval(w.get('from')),literal_eval(w.get('to'))) for w in ET.parse(folder/'mux-4to1-solved.circ').findall('.//wire')]
for bits in product([0,1],repeat=6):
    inputs=dict(zip('S1 S0 D0 D1 D2 D3'.split(),bits))
    net={}
    for kind,(x,y),attr in components('-solved'):
        if kind=='Text':continue
        if kind=='Pin':
            if attr['label']=='Y':
                output=(x,y)
                continue
            value=inputs[attr['label']]
        elif kind=='NOT Gate':value=not net[x-30,y]
        elif kind=='AND Gate':value=all([net[x-50,y+d] for d in [-20,0,20]])
        elif kind=='OR Gate':value=any([net[x-50,y+d] for d in [-20,-10,10,20]])
        else:raise ValueError(kind)
        net[x,y]=value
        length=-1
        while length!=len(net):
            length=len(net)
            for a,b in wires:
                if a in net and b in net:assert net[a]==net[b]
                if a in net:net[b]=net[a]
                if b in net:net[a]=net[b]
    assert net[output]==bits[2+2*bits[0]+bits[1]]
print('Blank templates, pin layouts and 64 wired MUX combinations passed')
