#!/usr/bin/env python3
"""Split a big build file into editor-safe base64 parts (short lines).

The GitHub web editor crashes on the build's single ~1.6MB minified line, and
the upload page was failing with HTTP 400 (Dec 5 2026). This writes
base64 parts with 100-char lines that the editor accepts, committed as
b326-N.txt at repo root; index.html (the tiny loader) fetches, joins,
atob-decodes and TextDecoder-decodes them (see index.html).

Usage: python3 split_parts.py <build.html> <outdir> <part-prefix> [cap-bytes]
"""
import base64, os, sys

src = open(sys.argv[1], 'rb').read()
outdir, prefix = sys.argv[2], sys.argv[3]
cap = int(sys.argv[4]) if len(sys.argv) > 4 else 150_000
b64 = base64.b64encode(src).decode('ascii')
lines = [b64[i:i+100] for i in range(0, len(b64), 100)]
parts, cur, size = [], [], 0
for ln in lines:
    if size + len(ln) + 1 > cap:
        parts.append('\n'.join(cur) + '\n'); cur, size = [], 0
    cur.append(ln); size += len(ln) + 1
if cur:
    parts.append('\n'.join(cur) + '\n')
os.makedirs(outdir, exist_ok=True)
for i, p in enumerate(parts, 1):
    open(os.path.join(outdir, '%s-%d.txt' % (prefix, i)), 'w').write(p)
print('parts:', len(parts))
