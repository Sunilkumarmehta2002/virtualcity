#!/usr/bin/env python3
"""Build 341 = 339 with the plaza buildings' big pale walls given a plaster texture.
They were one flat cream material (#e9d8b6, roughness 0.9), which reads as a smooth
blank sheet at walking level next to a building.
Usage: python3 make341.py [in339.html] [out341.html]  (run from dev/)"""
import sys
a=sys.argv[1] if len(sys.argv)>1 else 'build/b339.html'
b=sys.argv[2] if len(sys.argv)>2 else 'build/b341.html'
s=open(a).read()
old = '                c = new e.MeshStandardMaterial({\n                  color: 15325366,\n                  roughness: 0.9,\n                }),'
assert s.count(old)==1, s.count(old)
new = '''                c = new e.MeshStandardMaterial({
                  color: 16777215,
                  roughness: 0.9,
                  map: new e.TextureLoader().load(
                    "https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/painted_plaster_wall/painted_plaster_wall_diff_1k.jpg",
                    (v) => {
                      ((v.wrapS = v.wrapT = e.RepeatWrapping),
                        v.repeat.set(2, 2),
                        (v.colorSpace = e.SRGBColorSpace),
                        (v.anisotropy = 8),
                        (v.needsUpdate = !0));
                    },
                  ),
                }),'''
s=s.replace(old,new)
open(b,'w').write(s)
print('wrote',b)
