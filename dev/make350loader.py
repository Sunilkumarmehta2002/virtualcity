#!/usr/bin/env python3
"""Build the 350 loader: the 348 page text, patched in the loader before it is written.

The patch table is the same one make349.py uses, so the served page is the tested
build/b350.html byte for byte. If a patch does not apply exactly once, or the result
is the wrong length, the loader falls back to the unpatched page and says so in
window.__vcPatch.
"""
import base64
import json
from pathlib import Path

import make350 as make349

OUT = Path('build')
OLD_TAIL = ("var t=new TextDecoder('utf-8').decode(bytes);document.open();"
            "document.write(t);document.close();")


def main():
    OUT.mkdir(exist_ok=True)
    blocks = [base64.b64decode(p.read_bytes()) for p in make349.load_parts()]
    base = b''.join(blocks)
    _, pairs = make349.patch(blocks)
    page = b''.join(blocks)
    assert page == (OUT / 'b350.html').read_bytes()
    # JS string length counts UTF-16 code units, and the page has a few emoji.
    chars = len(page.decode('utf-8').encode('utf-16-le')) // 2

    loader = Path('loader348.html').read_text()
    assert loader.count(OLD_TAIL) == 1, 'loader tail moved'
    patched = base
    for old, new in pairs:
        assert patched.count(old) == 1, old
        patched = patched.replace(old, new)
    assert patched == page, 'loader patch does not reproduce the tested page'

    tail = ('var t = new TextDecoder("utf-8").decode(bytes);var p=t;'
            'try{for(var k=0;k<PT.length;k++){var o=PT[k][0],n=PT[k][1],x=p.indexOf(o);'
            'if(x<0||p.indexOf(o,x+1)>=0)throw 0;p=p.slice(0,x)+n+p.slice(x+o.length);}'
            f'if(p.length!=={chars})throw 0;'
            'window.__vcPatch={applied:true,len:p.length};}'
            'catch(e){window.__vcPatch={applied:false};p=t;}'
            'document.open();document.write(p);document.close();')
    table = json.dumps([[o.decode(), n.decode()] for o, n in pairs], ensure_ascii=True, separators=(',', ':'))
    # An inline script ends at a literal </script>; the patch table contains one.
    table = table.replace('</', '<\\/')
    assert '</script' not in table.lower()
    new_loader = loader.replace('<script>var N=20', f'<script>var PT={table};var N=20', 1)
    new_loader = new_loader.replace(OLD_TAIL, tail)
    (OUT / 'index350.html').write_text(new_loader)
    print('loader bytes:', len(new_loader), 'patch pairs:', len(pairs))


if __name__ == '__main__':
    main()
