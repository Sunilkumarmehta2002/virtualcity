#!/usr/bin/env python3
"""Build 342 = 339 with the plaza buildings' small 128x128 surface textures replaced by a
1k plaster texture (same tint colour kept). The buildings' materials use 128px canvas
textures at repeat 2,2, which blur into a smooth sheet a metre from the wall.
Usage: python3 make342.py [in339.html] [out342.html]  (run from dev/)"""
import sys
a=sys.argv[1] if len(sys.argv)>1 else 'build/b339.html'
b=sys.argv[2] if len(sys.argv)>2 else 'build/b342.html'
s=open(a).read()
patch = '''
<script>
(function(){
  var PL="https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/painted_plaster_wall/painted_plaster_wall_diff_1k.jpg";
  var img=null, ready=false;
  function boot(){
    if(!window.__vc||!window.__vc.scene) return setTimeout(boot,300);
    var i=new Image(); i.crossOrigin="anonymous";
    i.onload=function(){ img=i; ready=true; apply(); };
    i.src=PL;
    apply();
  }
  function apply(){
    if(!ready||!img) return;
    var vc=window.__vc, done=0;
    vc.scene.traverse(function(o){
      if(!o.isMesh) return;
      var ms=Array.isArray(o.material)?o.material:[o.material];
      ms.forEach(function(m){
        if(!m||!m.map||!m.map.image||m.__plaster) return;
        var w=m.map.image.width||0;
        if(w!==128) return;
        var rp=m.map.repeat;
        if(!rp||Math.abs(rp.x-2)>0.01||Math.abs(rp.y-2)>0.01) return;
        m.__plaster=1;
        var t=new (m.map.constructor)(img);
        t.wrapS=t.wrapT=1000;
        t.repeat.copy(rp);
        if(m.map.colorSpace) t.colorSpace=m.map.colorSpace;
        t.anisotropy=8;
        t.needsUpdate=true;
        m.map=t;
        m.needsUpdate=true;
        done++;
      });
    });
    window.__plasterSwaps=done;
  }
  boot();
  setTimeout(function(){ if(window.__vc&&window.__vc.scene) apply(); }, 3000);
})();
</script>
'''
s=s.replace('</body>', patch+'</body>') if '</body>' in s else s+patch
open(b,'w').write(s)
print('wrote',b)
