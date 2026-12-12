#!/usr/bin/env python3
"""Build 344 = 343 with progressive textures: 512px versions inlined for the first look,
1k versions fetched on idle only when the connection can take them and Save-Data is off.
Usage: python3 make344.py [in343.html] [out344.html]  (run from dev/, needs ../tex/*.jpg)"""
import sys, base64, os
a=sys.argv[1] if len(sys.argv)>1 else 'build/b343.html'
b=sys.argv[2] if len(sys.argv)>2 else 'build/b344.html'
TEX=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tex')
names={
 'monastery_stone_floor':'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/monastery_stone_floor/monastery_stone_floor_diff_1k.jpg',
 'painted_plaster_wall':'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/painted_plaster_wall/painted_plaster_wall_diff_1k.jpg',
 'gray_rocks':'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/gray_rocks/gray_rocks_diff_1k.jpg',
}
s=open(a).read()
pairs=[]
for n,url in names.items():
    p=os.path.join(TEX, n+'_512.jpg')
    if not os.path.exists(p):
        # the repo carries the base64 text; decode it when the binary is not present
        b64=os.path.join(TEX, n+'_512.jpg.b64')
        raw=base64.b64decode(open(b64).read().strip())
        open(p,'wb').write(raw)
    data='data:image/jpeg;base64,'+base64.b64encode(open(p,'rb').read()).decode()
    cnt=s.count(url)
    assert cnt>=1, (n, cnt)
    s=s.replace(url, data)
    pairs.append((data[:80], url))
    print(n, 'replaced', cnt, 'occurrence(s), 512 bytes', os.path.getsize(p))
patch = '''
<script>
(function(){
  var UP=[%s];
  function connOK(){
    var c=navigator.connection; if(!c) return true;
    if(c.saveData) return false;
    var t=c.effectiveType||''; if(/2g|3g/.test(t)) return false;
    return true;
  }
  function upgrade(){
    if(!connOK()) return;
    var vc=window.__vc; if(!vc||!vc.scene) return;
    var seen={};
    vc.scene.traverse(function(o){
      if(!o.isMesh) return;
      var ms=Array.isArray(o.material)?o.material:[o.material];
      ms.forEach(function(m){
        if(!m||!m.map||!m.map.image) return;
        var src=m.map.image.src||''; if(!src||seen[src]) return;
        for(var i=0;i<UP.length;i++){
          if(src.indexOf(UP[i][0])!==0) continue;
          seen[src]=1;
          var img=new Image(); img.crossOrigin="anonymous";
          img.onload=function(){ m.map.image=img; m.map.needsUpdate=true; };
          img.src=UP[i][1];
          return;
        }
      });
    });
  }
  function idle(){ if(window.requestIdleCallback) requestIdleCallback(function(){ setTimeout(upgrade,0); }, {timeout:4000}); else setTimeout(upgrade,3000); }
  function waitCity(){
    if(!window.__vc||!window.__vc.scene) return setTimeout(waitCity,400);
    setTimeout(idle,1500);
  }
  waitCity();
})();
</script>
''' % (','.join('["%s","%s"]' % (k,v) for k,v in pairs))
s=s.replace('</body>', patch+'</body>') if '</body>' in s else s+patch
open(b,'w').write(s)
print('wrote',b,'size',os.path.getsize(b))
