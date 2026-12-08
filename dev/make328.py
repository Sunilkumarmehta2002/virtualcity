#!/usr/bin/env python3
"""Build 328 = 327 + meadow near-ground detail: instanced grass tufts and small
pebbles on the flat meadow ring (r 27..38.5), kept off the river and bridges.
Usage: python3 make328.py [in327.html] [out328.html]  (defaults build/b327.html -> build/b328.html)"""
import sys
a=sys.argv[1] if len(sys.argv)>1 else 'build/b327.html'
b=sys.argv[2] if len(sys.argv)>2 else 'build/b328.html'
s=open(a).read()
anchor="""            ((ge.name = "Riverbank reed tufts"),
              (ge.instanceMatrix.needsUpdate = !0),
              (ge.instanceColor.needsUpdate = !0),
              ge.computeBoundingSphere(),
              (ge.receiveShadow = !0),
              n.add(ge));
"""
assert s.count(anchor)==1
add="""            (function () {
              const hs = (q) => {
                  const v = Math.sin(q * 127.1 + 311.7) * 43758.5453;
                  return v - Math.floor(v);
                },
                ok = (x, z) => {
                  const r = Math.hypot(x, z);
                  if (r < 27.3 || r > 38.4) return !1;
                  if (z > -32 && z < 38 && Math.abs(x - Re(z)) < 3.2) return !1;
                  return !0;
                },
                bg = new e.PlaneGeometry(1, 1, 1, 2);
              bg.translate(0, 0.5, 0);
              const bp = bg.attributes.position;
              for (let q = 0; q < bp.count; q++) {
                const y = bp.getY(q);
                (bp.setX(q, bp.getX(q) * (1 - 0.92 * y) * 0.07 + y * y * 0.05),
                  bp.setZ(q, y * y * 0.04));
              }
              ((bp.needsUpdate = !0), bg.computeVertexNormals());
              const N = 1000,
                gm = new e.InstancedMesh(
                  bg,
                  new e.MeshStandardMaterial({
                    color: 16777215,
                    roughness: 1,
                    side: e.DoubleSide,
                  }),
                  N * 5,
                ),
                gc = [5992002, 7310405, 5204787, 8230480, 6849082].map(
                  (q) => new e.Color(q),
                ),
                d = new e.Object3D();
              let c = 0,
                t = 0;
              for (let q = 0; c < N && q < 6000; q++) {
                const x = (hs(q * 2 + 1) * 2 - 1) * 38.4,
                  z = (hs(q * 2 + 2) * 2 - 1) * 38.4;
                if (!ok(x, z)) continue;
                for (let k = 0; k < 5; k++) {
                  const an = 2.399 * k * 1.4 + q,
                    h = 0.16 + hs(q * 7 + k) * 0.3;
                  (d.position.set(
                    x + 0.11 * Math.cos(an),
                    0.03,
                    z + 0.11 * Math.sin(an),
                  ),
                    d.rotation.set(0.25 * Math.sin(an * 1.7), an, 0),
                    d.scale.set(1, h, 1),
                    d.updateMatrix(),
                    gm.setMatrixAt(t, d.matrix),
                    gm.setColorAt(t++, gc[(q + k) % 5]));
                }
                c++;
              }
              ((gm.count = t),
                (gm.name = "Meadow grass tufts"),
                (gm.instanceMatrix.needsUpdate = !0),
                (gm.instanceColor.needsUpdate = !0),
                gm.computeBoundingSphere(),
                (gm.receiveShadow = !0),
                n.add(gm));
              const PN = 150,
                pm = new e.InstancedMesh(
                  new e.DodecahedronGeometry(0.1, 0),
                  new e.MeshStandardMaterial({
                    color: 16777215,
                    roughness: 0.95,
                  }),
                  PN,
                ),
                pcs = [9211020, 10328440, 7960953, 11181201].map(
                  (q) => new e.Color(q),
                );
              let pn = 0;
              for (let q = 0; pn < PN && q < 4000; q++) {
                const x = (hs(q * 3 + 900) * 2 - 1) * 38.4,
                  z = (hs(q * 3 + 901) * 2 - 1) * 38.4;
                if (!ok(x, z)) continue;
                const sc = 0.6 + hs(q * 3 + 902) * 1.1;
                (d.position.set(x, 0.035 * sc, z),
                  d.rotation.set(hs(q) * 3, hs(q + 5) * 6, hs(q + 9) * 3),
                  d.scale.set(sc * 1.2, sc * 0.55, sc),
                  d.updateMatrix(),
                  pm.setMatrixAt(pn, d.matrix),
                  pm.setColorAt(pn++, pcs[q % 4]));
              }
              ((pm.count = pn),
                (pm.name = "Meadow pebbles"),
                (pm.instanceMatrix.needsUpdate = !0),
                (pm.instanceColor.needsUpdate = !0),
                pm.computeBoundingSphere(),
                (pm.receiveShadow = !0),
                n.add(pm));
            })();
"""
open(b,'w').write(s.replace(anchor,anchor+add))
