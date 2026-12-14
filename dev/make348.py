#!/usr/bin/env python3
"""Build 348 from the committed 344 chunks; only rewrite the chunk spanning the cascade join.
Run from dev/: python3 make348.py. Outputs preview build/b348.html, changed part(s), and candidate loader.
"""
from pathlib import Path
import base64
import re
import textwrap

root = Path('..')
out = Path('build')
out.mkdir(exist_ok=True)
parts = [root / f'b344-{i}.txt' for i in range(1, 21)]
blocks = [base64.b64decode(p.read_bytes(), validate=False) for p in parts]
original = b''.join(blocks).decode('utf-8')

# Match the river centre and tangent by the start of the river. Smoothstep keeps
# the existing upstream contour. The same d() drives hill carving, water, and foam.
old = '''              return (
                o +
                0.8 * Math.sin(0.22 * (e + 43)) +
                0.4 * Math.sin(0.55 * (e + 40))
              );'''
new = '''              const natural = o + 0.8 * Math.sin(0.22 * (e + 43)) +
                0.4 * Math.sin(0.55 * (e + 40));
              const t = Math.max(0, Math.min(1, (e + 33) / 6));
              const blend = t * t * (3 - 2 * t);
              return natural + (Re(e) - natural) * blend;'''
assert original.count(old) == 1
before = original.index(old)
begin = len(original[:before].encode('utf-8'))
finish = begin + len(old.encode('utf-8'))
start = 0
changed = []
for i, block in enumerate(blocks, 1):
    end = start + len(block)
    if start <= begin and finish <= end:
        insert = new.encode('utf-8')
        # Base64 blocks must concatenate without interior padding.
        insert += b' ' * ((finish - begin - len(insert)) % 3)
        blocks[i - 1] = block[:begin-start] + insert + block[finish-start:]
        assert i == len(blocks) or len(blocks[i-1]) % 3 == 0
        name = f'b348-{i}.txt'
        (out / name).write_text('\n'.join(textwrap.wrap(base64.b64encode(blocks[i-1]).decode(), 100)) + '\n')
        changed.append(i)
        break
    start = end
assert len(changed) == 1, changed
(out / 'b348.html').write_bytes(b''.join(blocks))
base_loader = Path('loader344.html').read_text()
assert "fetch('b344-'+i+'.txt'" in base_loader
loader = base_loader.replace("fetch('b344-'+i+'.txt'", f"fetch((i==={changed[0]}?'b348-':'b344-')+i+'.txt'")
(out / 'index348.html').write_text(loader)
print('changed part:', changed[0])
