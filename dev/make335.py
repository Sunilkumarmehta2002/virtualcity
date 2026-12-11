#!/usr/bin/env python3
"""Build 335 = 330 with the plaza edge stones re-toned (neutral grey stone) and re-seated.
At close range the 330 stones read as pale green planks lying on the paving
edge. This darkens them to the paving's stone browns, makes them a little
taller and narrower, and lifts them slightly so they sit as blocks.
Usage: python3 make334.py [in330.html] [out335.html]  (run from dev/)"""
import sys
a=sys.argv[1] if len(sys.argv)>1 else 'build/b330.html'
b=sys.argv[2] if len(sys.argv)>2 else 'build/b335.html'
s=open(a).read()
pairs=[
 ('ec = [10259572, 9412202, 11049594, 8750180]','ec = [6979690, 8026992, 6183769, 8617834]'),
 ('eo.scale.set(0.46, 0.11 + j * 0.02, 1.06)','eo.scale.set(0.44, 0.16 + j * 0.03, 1.02)'),
 ('0.055 + j * 0.012','0.075 + j * 0.012'),
]
for o,n in pairs:
    assert s.count(o)==1,(o,s.count(o))
    s=s.replace(o,n)
open(b,'w').write(s)
print('wrote',b)
