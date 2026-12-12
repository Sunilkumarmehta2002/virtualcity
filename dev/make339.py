#!/usr/bin/env python3
"""Build 339 = 336 with the eight plaza approach paths textured.
They were flat #c8a870 planes, which read as blank beige strips at walking level.
Now they use the same Poly Haven monastery_stone_floor texture as the plaza floor.
Usage: python3 make339.py [in336.html] [out339.html]  (run from dev/)"""
import sys
a=sys.argv[1] if len(sys.argv)>1 else 'build/b336.html'
b=sys.argv[2] if len(sys.argv)>2 else 'build/b339.html'
s=open(a).read()
old = '                o = new e.MeshStandardMaterial({\n                  color: 13150320,\n                  roughness: 0.8,\n                }),'
assert s.count(old)==1, s.count(old)
new = '                o = new e.MeshStandardMaterial({\n                  color: 16777215,\n                  roughness: 0.85,\n                  map: new e.TextureLoader().load(\n                    "https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/monastery_stone_floor/monastery_stone_floor_diff_1k.jpg",\n                    (v) => {\n                      ((v.wrapS = v.wrapT = e.RepeatWrapping),\n                        v.repeat.set(1, 15),\n                        (v.colorSpace = e.SRGBColorSpace),\n                        (v.anisotropy = 4),\n                        (v.needsUpdate = !0));\n                    },\n                  ),\n                }),'
s=s.replace(old,new)
open(b,'w').write(s)
print('wrote',b)
