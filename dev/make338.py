#!/usr/bin/env python3
"""Build 338 = 336 with the plaza paving texture repeated more often, so the
stone joints stay visible at walking level instead of washing into a flat sheet.
Usage: python3 make338.py [in336.html] [out338.html]  (run from dev/)"""
import sys
a=sys.argv[1] if len(sys.argv)>1 else 'build/b336.html'
b=sys.argv[2] if len(sys.argv)>2 else 'build/b338.html'
s=open(a).read()
old='"monastery_stone_floor", 18,'
assert s.count(old)==1
s=s.replace(old,'"monastery_stone_floor", 30,')
open(b,'w').write(s)
print('wrote',b)
