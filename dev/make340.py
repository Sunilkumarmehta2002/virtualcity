#!/usr/bin/env python3
"""Build 340 = 339 with the plaza floor texture at 16x anisotropy.
At walking level the floor's stone joints blur into a flat beige sheet at
grazing angles; 4x anisotropy is not enough to keep them.
Usage: python3 make340.py [in339.html] [out340.html]  (run from dev/)"""
import sys
a=sys.argv[1] if len(sys.argv)>1 else 'build/b339.html'
b=sys.argv[2] if len(sys.argv)>2 else 'build/b340.html'
s=open(a).read()
old='''(n.anisotropy = 4),
                    (t.map = n),
                    (t.emissiveMap = n),
                    t.emissive.setHex(9075306),'''
assert s.count(old)==1, s.count(old)
s=s.replace(old, old.replace('anisotropy = 4','anisotropy = 16'))
open(b,'w').write(s)
print('wrote',b)
