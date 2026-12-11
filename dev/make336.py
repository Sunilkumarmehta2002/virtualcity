#!/usr/bin/env python3
"""Build 336 = 335 + speckled stone texture and a little tilt on the plaza edge
stones, so their flat tops stop reading as untextured boxes.
Usage: python3 make336.py [in335.html] [out336.html]  (run from dev/)"""
import sys
a=sys.argv[1] if len(sys.argv)>1 else 'build/b335.html'
b=sys.argv[2] if len(sys.argv)>2 else 'build/b336.html'
s=open(a).read()
pairs=[
("""                  em = new e.InstancedMesh(
                    new e.BoxGeometry(1, 1, 1),
                    new e.MeshStandardMaterial({ color: 16777215, roughness: 0.92 }),""",
"""                  ecv = document.createElement("canvas");
                ecv.width = ecv.height = 128;
                const ex = ecv.getContext("2d");
                ex.fillStyle = "#cfcac2";
                ex.fillRect(0, 0, 128, 128);
                for (let q2 = 0; q2 < 2600; q2++) {
                  const v2 = hs(q2 + 77),
                    g2 = Math.floor(150 + v2 * 90);
                  ((ex.fillStyle =
                    "rgba(" + g2 + "," + (g2 - 6) + "," + (g2 - 14) + "," + (0.25 + v2 * 0.5) + ")"),
                    ex.beginPath(),
                    ex.arc(
                      Math.floor(hs(q2 + 11) * 128),
                      Math.floor(hs(q2 + 23) * 128),
                      1 + hs(q2 + 31) * 2.5,
                      0,
                      6.283,
                    ),
                    ex.fill());
                }
                const etx = new e.CanvasTexture(ecv);
                ((etx.colorSpace = e.SRGBColorSpace),
                  (etx.wrapS = etx.wrapT = e.RepeatWrapping),
                  (etx.repeat.set(1.6, 1.6)));
                const em = new e.InstancedMesh(
                    new e.BoxGeometry(1, 1, 1),
                    new e.MeshStandardMaterial({
                      color: 16777215,
                      roughness: 0.92,
                      map: etx,
                    }),"""),
('eo.rotation.set(0, -an + (j - 0.5) * 0.06, 0)','eo.rotation.set((j - 0.5) * 0.06, -an + (j - 0.5) * 0.06, (hs(q + 900) - 0.5) * 0.05)'),
]
for o,n in pairs:
    assert s.count(o)==1,(o[:40],s.count(o))
    s=s.replace(o,n)
open(b,'w').write(s)
print('wrote',b)
