#!/usr/bin/env python3
"""Build 333 = 330 + soft contact shadows under the plaza edge stones.
Each stone gets a small dark gradient quad on the ground so it reads as
seated on the lawn instead of resting on top of it.
Usage: python3 make333.py [in330.html] [out333.html]  (run from dev/)"""
import sys
a=sys.argv[1] if len(sys.argv)>1 else 'build/b330.html'
b=sys.argv[2] if len(sys.argv)>2 else 'build/b333.html'
s=open(a).read()
anchor="""              ((pm.count = pn),"""
assert s.count(anchor)==1
add="""              (function () {
                const SN = 180,
                  scv = document.createElement("canvas");
                scv.width = scv.height = 64;
                const sx2 = scv.getContext("2d"),
                  sg = sx2.createRadialGradient(32, 32, 3, 32, 32, 31);
                (sg.addColorStop(0, "rgba(0,0,0,0.62)"),
                  sg.addColorStop(0.55, "rgba(0,0,0,0.30)"),
                  sg.addColorStop(1, "rgba(0,0,0,0)"),
                  (sx2.fillStyle = sg),
                  sx2.fillRect(0, 0, 64, 64));
                const stx = new e.CanvasTexture(scv);
                stx.colorSpace = e.SRGBColorSpace;
                const sm = new e.InstancedMesh(
                    new e.PlaneGeometry(1, 1),
                    new e.MeshBasicMaterial({
                      map: stx,
                      transparent: !0,
                      depthWrite: !1,
                      opacity: 0.95,
                    }),
                    SN,
                  ),
                  so = new e.Object3D();
                let sn = 0;
                for (let q = 0; q < SN; q++) {
                  const an = (q / SN) * Math.PI * 2,
                    x = Math.cos(an) * 26.2,
                    z = Math.sin(an) * 26.2;
                  if (z > -32 && z < 38 && Math.abs(x - Re(z)) < 4.6) continue;
                  if (Be.bridges.some((w) => Math.abs(z - w) < 2.2)) continue;
                  const j = hs(q + 1200);
                  (so.position.set(
                    Math.cos(an) * (26.2 + (j - 0.5) * 0.08),
                    0.008,
                    Math.sin(an) * (26.2 + (j - 0.5) * 0.08),
                  ),
                    so.rotation.set(-Math.PI / 2, 0, -an),
                    so.scale.set(0.78, 1.34, 1),
                    so.updateMatrix(),
                    sm.setMatrixAt(sn++, so.matrix));
                }
                ((sm.count = sn),
                  (sm.name = "Plaza edge contact shadows"),
                  (sm.instanceMatrix.needsUpdate = !0),
                  sm.computeBoundingSphere(),
                  (sm.renderOrder = 2),
                  n.add(sm));
              })();
"""
open(b,'w').write(s.replace(anchor,add+anchor))
print('wrote',b)
