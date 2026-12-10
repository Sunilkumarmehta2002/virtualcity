#!/usr/bin/env python3
"""Build 332 = 330 + authored CC0 grass texture (Poly Haven leafy_grass, 1k diff)
on the meadow ring, tinted green and tiled finer so it keeps the garden palette (the tuned version of
the make331 experiment; make331 is the raw swap that looked muddy).
Usage: python3 make332.py [in330.html] [out332.html]"""
import sys
a=sys.argv[1] if len(sys.argv)>1 else 'build/b330.html'
b=sys.argv[2] if len(sys.argv)>2 else 'build/b332.html'
s=open(a).read()
old='            const s = new e.Mesh(\n              new e.RingGeometry(26, 40, 64, 1),\n              new e.MeshStandardMaterial({ map: H(), roughness: 1 }),\n            );\n'
new='            const s = new e.Mesh(\n              new e.RingGeometry(26, 40, 64, 1),\n              new e.MeshStandardMaterial({ color: 0x7ba05e, roughness: 1 }),\n            );\n            new e.TextureLoader().load(\n              "https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/leafy_grass/leafy_grass_diff_1k.jpg",\n              (m) => {\n                ((m.wrapS = m.wrapT = e.RepeatWrapping),\n                  m.repeat.set(26, 26),\n                  (m.colorSpace = e.SRGBColorSpace),\n                  (m.anisotropy = 4),\n                  (s.material.map = m),\n                  (s.material.needsUpdate = !0));\n              },\n            );\n'
assert s.count(old)==1, s.count(old)
open(b,'w').write(s.replace(old,new))
print('wrote',b)
