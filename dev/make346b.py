#!/usr/bin/env python3
"""Build 346 = 344 with only the bark texture (298 KB JPEG) moved out of the page.
The leaf texture stays inline: moving it broke the canopies (leaf is a palette PNG with tRNS
alpha; the asset itself is intact, so the break is in the post-hoc image swap).
Usage: python3 make346.py [in344.html] [out346.html]  (run from dev/)"""
import sys, re, os
a=sys.argv[1] if len(sys.argv)>1 else 'build/b344.html'
b=sys.argv[2] if len(sys.argv)>2 else 'build/b346b.html'
s=open(a).read()
shim = '''<script>
window.__deferredTex=function(loader,urls,mime){
  if(typeof urls==="string") urls=[urls];
  var st={img:null,ready:false};
  var t=loader.load("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",function(){
    st.ready=true;
    if(st.img){ t.image=st.img; t.needsUpdate=true; }
  });
  Promise.all(urls.map(function(u){return fetch(u).then(function(r){return r.text()})})).then(function(parts){
    var img=new Image();
    img.onload=function(){
      if(st.ready){ t.image=img; t.needsUpdate=true; } else { st.img=img; }
    };
    img.src="data:"+(mime||"image/png")+";base64,"+parts.join("").replace(/\\s+/g,"");
  }).catch(function(){});
  return t;
};
</script>
'''
m=re.search(r"loader\.load\('data:image/jpeg;base64,([A-Za-z0-9+/=]{200000,})'\)", s)
assert m, 'bark literal not found'
s = s[:m.start()] + "window.__deferredTex(loader,['tex/bark_a.b64','tex/bark_b.b64'],'image/jpeg')" + s[m.end():]
print('bark replaced', len(m.group(1)))
i=s.find('<script'); assert i>0
s = s[:i] + shim + s[i:]
open(b,'w').write(s)
print('wrote',b,'size',os.path.getsize(b))
