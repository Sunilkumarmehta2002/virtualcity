#!/usr/bin/env python3
"""Build 327 = build 326 + wider river-bank keep-out for walking visitors
(stops visitors clipping into bank boulders).
Usage: python3 make327.py [in326.html] [out327.html]  (defaults: build/b326.html -> build/b327.html)"""
import sys
a=sys.argv[1] if len(sys.argv)>1 else 'build/b326.html'
b=sys.argv[2] if len(sys.argv)>2 else 'build/b327.html'
s=open(a).read()
old="""                  if (Pe(e, t)) return !0;
                  for (const n of i.boxes)"""
new="""                  if (Pe(e, t)) return !0;
                  if (t > -32 && t < 38 && Math.abs(e - Re(t)) < 3.4 && !Be.bridges.some((n) => Math.abs(t - n) < 1.85)) return !0;
                  for (const n of i.boxes)"""
assert s.count(old)==1
open(b,'w').write(s.replace(old,new))
