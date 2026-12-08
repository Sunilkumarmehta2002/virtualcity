#!/usr/bin/env python3
"""Build 329 = 328 + stone curb ring along the plaza edge (r 26.15): 120 low
irregular stone blocks, gaps left at the six path entrances are NOT cut (blocks
are low, 0.16 high, walkable look only). Visitors/walk are unaffected (no obstacles added).
Usage: python3 make329.py [in328.html] [out329.html]"""
import sys
a=sys.argv[1] if len(sys.argv)>1 else 'build/b328.html'
b=sys.argv[2] if len(sys.argv)>2 else 'build/b329.html'
s=open(a).read()
anchor="""              ((pm.count = pn),
                (pm.name = "Meadow pebbles"),"""
assert s.count(anchor)==1
add="""              (function () {
                const CN = 130,
                  cm = new e.InstancedMesh(
                    new e.BoxGeometry(1, 1, 1),
                    new e.MeshStandardMaterial({ color: 16777215, roughness: 0.95 }),
                    CN,
                  ),
                  cc = [9013641, 10132122, 8355711, 9602441].map((q) => new e.Color(q)),
                  co = new e.Object3D();
                for (let q = 0; q < CN; q++) {
                  const an = (q / CN) * Math.PI * 2,
                    j = hs(q + 400),
                    r = 26.15 + (j - 0.5) * 0.18,
                    len = 0.5 + hs(q + 500) * 0.35;
                  (co.position.set(Math.cos(an) * r, 0.07, Math.sin(an) * r),
                    co.rotation.set(0, -an + Math.PI / 2 + (hs(q + 600) - 0.5) * 0.25, 0),
                    co.scale.set(len, 0.14 + hs(q + 700) * 0.05, 0.3 + hs(q + 800) * 0.08),
                    co.updateMatrix(),
                    cm.setMatrixAt(q, co.matrix),
                    cm.setColorAt(q, cc[q % 4]));
                }
                ((cm.name = "Plaza edge curb stones"),
                  (cm.instanceMatrix.needsUpdate = !0),
                  (cm.instanceColor.needsUpdate = !0),
                  (cm.castShadow = !0),
                  (cm.receiveShadow = !0),
                  n.add(cm));
              })();
"""
open(b,'w').write(s.replace(anchor,add+anchor))
