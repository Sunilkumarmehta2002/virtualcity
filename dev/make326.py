#!/usr/bin/env python3
"""Build 326 generator: layered conifer + round far-hill trees for VirtualCity.

Reads the build 324 page, swaps the far-hill instanced blob spheres for
layered conifers (3 stacked cones) + round-canopy trees with trunks, and
writes the result as build 326.

Usage:
    python3 make326.py [base.html] [out.html]

Defaults (all repo-relative, safe after a workspace reset):
  base: dev/build/base-324.html if present, otherwise fetched from the pinned
        build 324 revision (commit 2c9655d, "Add far hill forest and natural
        near trees") via raw.githubusercontent.com.
  out:  dev/build/b326.html

dev/build/ is gitignored on purpose: outputs are transient and can always be
regenerated with this script.
"""
import os
import sys
import urllib.request

# Exact build 324 base: 2-index.html as committed in 2c9655d (Dec 3 2026).
PINNED_BASE_URL = (
    'https://raw.githubusercontent.com/Sunilkumarmehta2002/virtualcity/'
    '2c9655db5d18e2d33437b052dc7e074ad8bc57a3/2-index.html'
)

DEV_DIR = os.path.dirname(os.path.abspath(__file__))
BUILD_DIR = os.path.join(DEV_DIR, 'build')
DEFAULT_BASE = os.path.join(BUILD_DIR, 'base-324.html')
DEFAULT_OUT = os.path.join(BUILD_DIR, 'b326.html')

START_MARKER = "{const cnt=2200,ig=new e.SphereGeometry(1,7,5)"
END_MARKER = "I2.name='Far hill trees';n.add(I2);}"

NEW_BLOCK = r"""{const cnt=2200;let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const spots=[];for(let tries=0;tries<20000&&spots.length<cnt;tries++){const vi=Math.floor(rnd()*(b.length/3))*3,X=b[vi],Y=b[vi+1],Z=b[vi+2],r0=Math.hypot(X,Z);if(r0<62||r0>118||Y<1.2)continue;spots.push([X,Y,Z]);}
const mg=parts=>{const pos=[],nor=[],idx=[];let off=0;const nm=new e.Matrix3(),v=new e.Vector3();for(const[g,m]of parts){const p=g.attributes.position,n0=g.attributes.normal,ix=g.index;nm.getNormalMatrix(m);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(n0,i).applyMatrix3(nm).normalize();nor.push(v.x,v.y,v.z);}if(ix)for(let i=0;i<ix.count;i++)idx.push(ix.getX(i)+off);else for(let i=0;i<p.count;i++)idx.push(i+off);off+=p.count;}const G=new e.BufferGeometry();G.setAttribute('position',new e.Float32BufferAttribute(pos,3));G.setAttribute('normal',new e.Float32BufferAttribute(nor,3));G.setIndex(idx);return G;};
const MM=(x,y,z,sx,sy,sz)=>{const m=new e.Matrix4();m.makeScale(sx,sy,sz);m.setPosition(x,y,z);return m;};
const trunkG=mg([[new e.CylinderGeometry(.09,.15,1,5),MM(0,.5,0,1,1,1)]]);
const coneG=mg([[new e.ConeGeometry(1.05,1.5,7),MM(0,1.15,0,1,1,1)],[new e.ConeGeometry(.8,1.25,7),MM(0,1.95,0,1,1,1)],[new e.ConeGeometry(.52,1,6),MM(0,2.65,0,1,1,1)]]);
const roundG=mg([[new e.SphereGeometry(1,7,5),MM(0,1.35,0,1,.85,1)],[new e.SphereGeometry(.62,6,5),MM(.5,1.8,.2,1,.9,1)]]);
const trunkM=new e.MeshStandardMaterial({color:4734244,roughness:1}),leafM=new e.MeshStandardMaterial({color:16777215,roughness:1});
const iT=new e.InstancedMesh(trunkG,trunkM,spots.length),iC=new e.InstancedMesh(coneG,leafM,spots.length),iR=new e.InstancedMesh(roundG,leafM.clone(),spots.length);
const o2=new e.Object3D(),cl=new e.Color();let pC=0,pR=0;
for(let i=0;i<spots.length;i++){const sp=spots[i],X=sp[0],Y=sp[1],Z=sp[2];const sc=.9+rnd()*1.3;o2.position.set(X+(rnd()-.5)*3,Y-.15*sc,Z+(rnd()-.5)*3);o2.scale.set(sc*(.85+rnd()*.3),sc*(.9+rnd()*.35),sc*(.85+rnd()*.3));o2.rotation.set(0,rnd()*6.28,0);o2.updateMatrix();iT.setMatrixAt(i,o2.matrix);
if(i%5<2){iR.setMatrixAt(pR,o2.matrix);const g=.18+rnd()*.14;cl.setRGB(g*.55,g*1.1,g*.5);iR.setColorAt(pR,cl);pR++;}
else{iC.setMatrixAt(pC,o2.matrix);const g=.13+rnd()*.12;cl.setRGB(g*.5,g*1.15,g*.6);iC.setColorAt(pC,cl);pC++;}}
iT.count=spots.length;iC.count=pC;iR.count=pR;
iT.instanceMatrix.needsUpdate=true;iC.instanceMatrix.needsUpdate=true;iR.instanceMatrix.needsUpdate=true;
if(iC.instanceColor)iC.instanceColor.needsUpdate=true;if(iR.instanceColor)iR.instanceColor.needsUpdate=true;
iT.frustumCulled=false;iC.frustumCulled=false;iR.frustumCulled=false;
iT.name='Far hill trunks';iC.name='Far hill conifers';iR.name='Far hill round trees';
n.add(iT);n.add(iC);n.add(iR);}"""


def main():
    base_path = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_BASE
    out_path = sys.argv[2] if len(sys.argv) > 2 else DEFAULT_OUT

    if os.path.exists(base_path):
        src = open(base_path, encoding='utf-8').read()
        base_origin = base_path
    elif len(sys.argv) > 1:
        sys.exit('base file not found: %s' % base_path)
    else:
        os.makedirs(BUILD_DIR, exist_ok=True)
        print('base not cached; fetching pinned build 324 revision')
        urllib.request.urlretrieve(PINNED_BASE_URL, DEFAULT_BASE)
        src = open(DEFAULT_BASE, encoding='utf-8').read()
        base_origin = PINNED_BASE_URL

    si = src.find(START_MARKER)
    ei = src.find(END_MARKER)
    if si < 0 or ei < 0:
        sys.exit('markers not found (%d, %d); base does not look like build 324' % (si, ei))
    ei += len(END_MARKER)

    out = src[:si] + NEW_BLOCK + src[ei:]
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    open(out_path, 'w', encoding='utf-8').write(out)
    print('base:', base_origin)
    print('wrote %s (%d bytes)' % (out_path, len(out.encode('utf-8'))))


if __name__ == '__main__':
    main()
