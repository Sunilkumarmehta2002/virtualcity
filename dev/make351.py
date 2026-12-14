#!/usr/bin/env python3
"""351: 350 plus a slightly stronger cascade in daylight. 349: gate buttons disabled until their handlers exist; loading notice replaces the
early audio prompt; a retry link appears if the module never finishes.

PATCHES are exact, unique replacements applied to the 348 page text. The same table
drives the chunk files (make349.py) and the loader patch (make349loader.py), and the
result must equal the tested page byte for byte.
"""
import base64
from pathlib import Path
import textwrap

CAMERA = (b'w.position.set(30, 25, 30)', b'w.position.set(34, 30, 34)')

CASCADE = [
    (b'(U.opacity = 0.8),', b'(U.opacity = 0.88),'),
    (b'opacity: 0.08,', b'opacity: 0.12,'),
]

PATCHES = [
    CAMERA,
    *CASCADE,
    (b'id="om-gate">', b'id="om-gate" data-entry-loading>'),
    (b'id="enterCity">', b'id="enterCity" disabled>'),
    (b'id="enterMandir">', b'id="enterMandir" disabled>'),
    (b'id="showPanchang">', b'id="showPanchang" disabled>'),
    (b'      <div class="audio-prompt" id="audioPrompt">', '''      <style>
        #om-gate .entry-buttons button:disabled { opacity: .7; cursor: wait; transform: none; }
        #om-gate[data-entry-loading] #audioPrompt { display: none; }
        #entryReadiness, #entryReload { text-align: center; position: relative; z-index: 10; }
        #entryReadiness { margin: 12px 12px 0; color: #ffe5ad; font: 600 13px/1.4 system-ui, sans-serif; }
        #entryReload { display: inline-block; margin: 4px 0 0; padding: 10px 16px; color: #ffe5ad; font: 600 14px/1.4 system-ui, sans-serif; }
      </style>
      <p id="entryReadiness" role="status">देवनगरी लोड हो रही है… · Loading Devnagari…</p>
      <a id="entryReload" href="./" hidden>फिर कोशिश करें · Try again</a>
      <script>
        setTimeout(function () {
          var status = document.getElementById('entryReadiness');
          if (!status.hidden) {
            status.textContent = 'लोड होने में समय लग रहा है · Taking longer than usual';
            document.getElementById('entryReload').hidden = false;
          }
        }, 20000);
      </script>
      <div class="audio-prompt" id="audioPrompt">'''.encode()),
    (b'    </script>\n  \n<script>\n(function(){\n  var PL=', b'''      document.getElementById('om-gate').removeAttribute('data-entry-loading');
      document.getElementById('entryReadiness').hidden = true;
      document.getElementById('entryReload').hidden = true;
      for (const id of ['enterCity', 'enterMandir', 'showPanchang']) {
        document.getElementById(id).disabled = false;
      }
    </script>\n  \n<script>\n(function(){\n  var PL='''),
]

EXPECTED_LEN = None


def load_parts():
    parts = [Path('..') / f'b{348 if i == 2 else 344}-{i}.txt' for i in range(1, 21)]
    if not parts[1].is_file():
        parts[1] = Path('build/base348-2.txt')
    return parts


def patch(blocks):
    changed = set()
    pairs = []
    for old, new in PATCHES:
        matches = [i for i, data in enumerate(blocks) if old in data]
        assert len(matches) == 1 and blocks[matches[0]].count(old) == 1, old
        i = matches[0]
        # Keep every part's base64 padding aligned to the 3-byte group.
        delta = (len(old) - len(new)) % 3
        if new.endswith(b'>'):
            new = new[:-1] + b' ' * delta + b'>'
        else:
            new = b' ' * delta + new
        blocks[i] = blocks[i].replace(old, new)
        pairs.append((old, new))
        assert i == 19 or len(blocks[i]) % 3 == 0
        changed.add(i + 1)
    return changed, pairs


def main():
    out = Path('build')
    out.mkdir(exist_ok=True)
    blocks = [base64.b64decode(p.read_bytes()) for p in load_parts()]
    changed, _ = patch(blocks)
    for i in sorted(changed):
        name = out / f'b351-{i}.txt'
        name.write_text('\n'.join(textwrap.wrap(base64.b64encode(blocks[i-1]).decode(), 100)) + '\n')
    page = b''.join(blocks)
    assert EXPECTED_LEN is None or len(page) == EXPECTED_LEN, len(page)
    (out / 'b351.html').write_bytes(page)
    print('351 changed parts:', sorted(changed))


if __name__ == '__main__':
    main()
