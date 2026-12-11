#!/usr/bin/env python3
"""Build 337 = 336 with the ground's self-illumination turned down, so the
paving texture's joints and grain are not washed out into a flat beige sheet.
Usage: python3 make337.py [in336.html] [out337.html]  (run from dev/)"""
import sys
a=sys.argv[1] if len(sys.argv)>1 else 'build/b336.html'
b=sys.argv[2] if len(sys.argv)>2 else 'build/b337.html'
s=open(a).read()
old='t.emissive.setHex(9075306)'
assert s.count(old)==1
s=s.replace(old, old+', (t.emissiveIntensity = 0.3)')
open(b,'w').write(s)
print('wrote',b)
