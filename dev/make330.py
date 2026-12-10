#!/usr/bin/env python3
"""Build 330 = 328 + a continuous low stone edging along the plaza boundary
(r 26.2). Replaces the failed 329 curb: stones now touch, follow the paving
colour, and are skipped where the river and the bridges cross the ring.
Usage: python3 make330.py [in328.html] [out330.html]"""
import sys
a=sys.argv[1] if len(sys.argv)>1 else 'build/b328.html'
b=sys.argv[2] if len(sys.argv)>2 else 'build/b330.html'
s=open(a).read()
anchor="""              ((pm.count = pn),
                (pm.name = "Meadow pebbles"),"""
assert s.count(anchor)==1
add="""              (function () {
                const EN = 180,
                  em = new e.InstancedMesh(
                    new e.BoxGeometry(1, 1, 1),
                    new e.MeshStandardMaterial({ color: 16777215, roughness: 0.92 }),
                    EN,
                  ),
                  ec = [10259572, 9412202, 11049594, 8750180].map(
                    (q) => new e.Color(q),
                  ),
                  eo = new e.Object3D();
                let en = 0;
                for (let q = 0; q < EN; q++) {
                  const an = (q / EN) * Math.PI * 2,
                    x = Math.cos(an) * 26.2,
                    z = Math.sin(an) * 26.2;
                  if (z > -32 && z < 38 && Math.abs(x - Re(z)) < 4.6) continue;
                  if (Be.bridges.some((w) => Math.abs(z - w) < 2.2)) continue;
                  const j = hs(q + 1200);
                  (eo.position.set(
                    Math.cos(an) * (26.2 + (j - 0.5) * 0.08),
                    0.055 + j * 0.012,
                    Math.sin(an) * (26.2 + (j - 0.5) * 0.08),
                  ),
                    eo.rotation.set(0, -an + (j - 0.5) * 0.06, 0),
                    eo.scale.set(0.46, 0.11 + j * 0.02, 1.06),
                    eo.updateMatrix(),
                    em.setMatrixAt(en, eo.matrix),
                    em.setColorAt(en++, ec[q % 4]));
                }
                ((em.count = en),
                  (em.name = "Plaza edge stone edging"),
                  (em.instanceMatrix.needsUpdate = !0),
                  (em.instanceColor.needsUpdate = !0),
                  em.computeBoundingSphere(),
                  (em.castShadow = !0),
                  (em.receiveShadow = !0),
                  n.add(em));
              })();
"""
open(b,'w').write(s.replace(anchor,add+anchor))
print('wrote',b)
