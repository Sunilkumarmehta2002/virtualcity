#!/usr/bin/env python3
"""Build 347 = 344 with the two biggest embedded textures (leaf PNG, bark JPEG) moved out of
the page into repo files fetched after the shell parses; the textures resolve in place when the
bytes arrive. Everything else (the small material table, the 512 textures) is unchanged.
Usage: python3 make345.py [in344.html] [out345.html]  (run from dev/)"""
import sys, re, os
a=sys.argv[1] if len(sys.argv)>1 else 'build/b344.html'
b=sys.argv[2] if len(sys.argv)>2 else 'build/b347.html'
s=open(a).read()
shim = '''<script>
window.__deferredTex=function(loader,urls){
  if(typeof urls==="string") urls=[urls];
  var t=loader.load("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==");
  Promise.all(urls.map(function(u){return fetch(u).then(function(r){return r.text()})})).then(function(parts){
    var img=new Image();
    img.onload=function(){
      t.image=img;
      try{ if(t.source){ t.source.data=img; t.source.needsUpdate=true; } }catch(e){}
      t.needsUpdate=true;
    };
    img.src="data:image/png;base64,"+parts.join("").replace(/\\s+/g,"");
  }).catch(function(){});
  return t;
};
</script>
'''
# leaf: a big PNG literal passed straight to loader.load
m=re.search(r"loader\.load\('data:image/png;base64,([A-Za-z0-9+/=]{200000,})'\)", s)
assert m, 'leaf literal not found'
s = s[:m.start()] + "window.__deferredTex(loader,'tex/leaf.png.b64')" + s[m.end():]
print('leaf replaced', len(m.group(1)))
# bark: a big JPEG literal passed straight to loader.load
m2=re.search(r"loader\.load\('data:image/jpeg;base64,([A-Za-z0-9+/=]{200000,})'\)", s)
assert m2, 'bark literal not found'
s = s[:m2.start()] + "window.__deferredTex(loader,['tex/bark_a.b64','tex/bark_b.b64'])" + s[m2.end():]
print('bark replaced', len(m2.group(1)))
# put the shim in before the first script in the body
i=s.find('<script')
assert i>0
s = s[:i] + shim + s[i:]
open(b,'w').write(s)
print('wrote',b,'size',os.path.getsize(b))
