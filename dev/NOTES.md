# VirtualCity dev notes (work files live here, not in /tmp)

Everything the hourly dev work needs is in this folder. Nothing secret here. Note: GitHub Pages serves every file in the repo, so dev/ is reachable by URL but not linked from the page.

## Restart in 2 minutes
    git clone --depth 1 https://github.com/Sunilkumarmehta2002/virtualcity.git && cd virtualcity/dev
    npm i puppeteer-core          # Chrome at /usr/bin/google-chrome
    node harness.cjs walk ../2-index.html live   # keyboard walk + collision positions
    node harness.cjs shots ../2-index.html live  # portrait + desktop screenshots in ./out
    node harness.cjs bench ../2-index.html live  # software frame time (NOT phone FPS)
    node harness.cjs live x                      # load the real Pages URL
Work on a copy of 2-index.html (the full build), test it with the harness, then publish.

## What is live (as of Dec 5 2026)
- Build 324, Dec 3. index.html is a 386-byte loader that fetches 2-index.html (1.98 MB, full build). Page URL unchanged: https://sunilkumarmehta2002.github.io/virtualcity/
- 324 = natural-shaped near trees (EZ-Tree geometry, baked), ~2,200 low-poly blob trees on far hills (decoration, no collision), tree shadows, lighter haze.
- Previous live build: commit 5c756f4 (bridge clearance + timber grain). Rollback = restore index.html to that file from git history (index.html at 5c756f4, 248 KB).
- EZ-Tree MIT notice (c) 2024 Daniel Greenheck is a comment in 2-index.html; leaf texture is EZ-Tree project licence, bark ambientCG CC0.

## How to publish (GitHub web editor, cloud browser, signed-in user account)
- Web editor text fields take at most ~256 KB, so a 2 MB build cannot be pasted. Use upload page /upload/main (upload-file tool); the uploaded file name gets a counter prefix (it became 2-index.html), so check the committed name. That is why index.html is a loader.
- After commit: Actions page shows a pages-build-deployment run; compare live bytes with the file; run `harness.cjs live`.
- Free GitHub Pages only. No history rewrite. Do not touch paid or account-wide settings.

## Rules from the user (strict)
- Ship-first: put tested improvements live as soon as they are better, then improve after.
- Protect: Ram, Krishna, Durga, Kali statues; Ganesh geometry and alignment (+0.55); Shiva (accepted).
- No photoreal or "all done" claims. Real phone FPS is unverified; harness numbers are software and noisy.
- Keep ALL test scripts, harness, notes and base files in this dev/ folder, commit after each change, pull when restarting.

## Lessons so far
- Far trees: tall hazy ones (325) looked like crystals, rejected. Sphere blobs (324) were the shipped compromise; next try layered conifer + round shapes.
- Tree wind shader from EZ-Tree ignores instance matrices; use MeshStandardMaterial.
- Hills are a smooth wall without detail; colour changes alone did not help (321, 322). Trees on them did.
- Existing issue (not from trees): a walking pedestrian stood on a bank boulder at night.
- Per-tree meshes (not one InstancedMesh) for near trees helps culling.

## Ideas queue
better far tree shapes (layered conifer, round canopy), near ground detail and contact shadows, horizon haze, real-phone check from the user's screenshot, pedestrian-on-boulder fix.

## What is live (updated Dec 5 ~21:40 IST)
- Build 326 is LIVE: layered conifers + round canopy trees + trunks on far hills (was build 324 blob trees).
- Published via the base64-parts route because upload-commit kept returning HTTP 400: dev/split_parts.py made 18 short-line base64 parts, committed at repo root as b326-1.txt .. b326-18.txt; index.html (tiny loader) fetches all 18, joins, atob + TextDecoder decodes, document.writes the page. Loader logic proven locally with dev/node_modules puppeteer before deploy; live verified after deploy (boot OK, zero page errors, 326 tree code present in live DOM, terrain screenshot matches tested shots).
- Rollback: edit index.html back to the previous loader (fetch 2-index.html); 2-index.html (build 324) is untouched in the repo. For any future build N: python3 dev/split_parts.py build.html out b<N>; commit parts; point the loader at them (update N and the part count in index.html).

## Build 326 details (published Dec 5)
- Change: far hill blob spheres replaced by layered conifers (3 stacked cones) + round canopy trees (2 spheres), with thin trunks, mixed 60/40, in dev/make326.py (regenerates ~/vc/work/b326.html from the live 2-index.html).
- Tested with harness: shots desktop+portrait (forest reads as real trees, clear win over blobs), bench median 266.7ms vs 299.9ms for 324 (software, noisy), walk OK, no page errors.
- PUBLISH BLOCKED Dec 5: GitHub upload page upload-commit POST returned HTTP 400 five times (2MB and 34B test file alike, fresh tab too). New-file EDITOR commits still work fine. The Dec 3 upload worked, so retry the upload flow first.
- Fallback if uploads keep failing: split the build into editor-safe parts. WARNING: the build has ONE 1.58MB minified line - the CodeMirror editor crashes the browser tab on it (tab went to about:blank). Parts must have short lines: base64 the build, wrap at 100 chars, split into <=200KB parts, and make the tiny loader fetch+join+atob+TextDecoder-decode. Untested; prefer upload.
- Upload page adds an incrementing counter prefix to every staged file (1-, 2-, 3-...); check the staged name before committing. Loader must fetch the exact committed name.
- Where things are: b326.html and base324.html in ~/vc/work (workspace box), parts in ~/vc/upload, screenshots in dev/out (not committed).
- Dec 5 evening: make326.py is now repo-relative with the base pinned to commit 2c9655d (fetched from raw.githubusercontent if dev/build/base-324.html is not cached). dev/build/ is gitignored (transient). Fresh-clone regeneration proven byte-identical to the tested build. Test summary: dev/shots/TEST-326.md. The two comparison PNGs are staged locally in dev/shots/ but could not be committed because the upload flow still 400s; commit them when uploads work again.

## Build 327 (live Dec 6 2026, ~08:30 IST)
- 326 plus: walking visitors keep 3.4 units from the river centre except at bridges (stops them clipping into bank boulders). Cause: old keep-out was 2.35, boulders sit 2.05 to 2.5 out.
- Generator: dev/make327.py (reads dev/build/b326.html from make326.py, writes dev/build/b327.html).
- Published via base64 parts b327-1..18.txt at repo root; loader index.html points at them. Rollback: change loader back to b326- parts.
- Tested: harness shots/walk clean on desktop and portrait, live boot zero errors. Not verified: long run of visitors near boulders.
- Still blocked: GitHub upload page HTTP 400 for the two comparison PNGs (dev/shots). Editor commits work.

## Builds 328 and 329 (live Dec 8 2026)
- 328: meadow grass tufts (1000 x 5 blades) and 150 pebbles on the meadow ring r27.3..38.4, off the river (dev/make328.py). 
- 329 (live): plus plaza-edge stone curb ring, 130 low blocks at r26.15, visual only (dev/make329.py).
- Chain: make326 -> make327 -> make328 -> make329, outputs in dev/build/ (gitignored). Publish with split_parts.py then web-editor commits; rollback by pointing the loader back at b328-N.txt.
- Tried and dropped (no visible before/after change): bank-boulder contact shadows, horizon haze ring.
- Still blocked: GitHub upload page HTTP 400 for the two comparison PNGs.

## Build 330 (live Dec 10 2026, 07:31 IST)
- 328 plus a continuous low stone edging along the plaza boundary (r 26.2), paving colours, cut away where the river and bridges cross it (dev/make330.py).
- Build 329 (spaced grey curb blocks) was published Dec 8 and rolled back Dec 10: at walking level the blocks read as loose boxes on the lawn and two floated on the river by the bridge. Its parts b329-*.txt stay in the repo, unused.
- Rule: judge a visual stage from walking-level shots at the spot before publishing. Position the camera with __vc.walk {x,z,yaw,pitch} and look outward from r22.5 at several angles; the overview shot hid the 329 defect.
- Loader edits must be built from origin (git show origin/main:index.html), because the local working copy lags behind web-editor commits.
- Still blocked: GitHub upload page HTTP 400 for the comparison PNGs; editor commits work.

## Rejected near-ground attempts (Dec 10)
- Shrub band on the outer meadow edge (r 38.8..44): two passes, big saturated lobes then small muted ones. Both read as loose green mounds cluttering the lawn, not a natural edge. Not published.
- Denser lawn (grass tufts 1000 -> 2600 over the same ring): the blades turned into a field of prominent spikes, busier than the sparse version. Not published.
- Conclusion: instanced grass-blade cards are at their limit for this look. A real gain needs ground texture detail or a shader change, which is a bigger job than a build.
- Comparison screenshots are reproducible: `node dev/harness.cjs shots <html> <label>` and `node dev/groundshots.cjs <html> <label> [radius] [day,dusk,night]`. GitHub's upload page still returns HTTP 400, so the old PNGs are not in the repo; regenerate instead of hunting for them.

## Build 335 (live Dec 11 2026, 06:50 IST)
- 330 with the plaza edge stones re-toned and re-seated: grey stone palette, slightly taller and narrower, lifted so each stone shows a front face and a shadow under it (dev/make335.py). Before, at close range, 330's stones read as pale green flat planks with no visible face.
- Verified live: all 18 b335 parts serve 200, loader points at b335, live boot has zero page errors, the edging object is in the scene, walking-level screenshot checked.
- Dropped: soft contact-shadow quads under each edge stone (dev/make333.py). No visible difference at 1m or at walking distance, same outcome as the earlier bank-boulder contact shadows.
- Dropped: warm-brown palette variant (dev/make334.py). One stone read mauve/pink under the lawn lighting, patchier than the grey run.
- Known limit, not fixed: the stones are still plain flat-topped boxes, untextured up close. A proper fix is chamfered, textured stone, which is a bigger job than a colour and size pass.
- Comparing two builds: dev/compare.cjs <label> <srcA> <srcB> shoots both with identical camera, viewport, sky and settle time; src is 'live' or a local html path. Use it for any before/after pair. Do not mix sources across scripts: dev/livecheck.cjs does not force the sky, so a live shot taken through it comes out at the real clock's time of day and will not match a local shot.
- Publishing lesson: after filling the editor, click the toolbar "Commit changes..." button, then read-page and click the LAST 'button "Commit changes"' ref, which is the dialog's submit. Using find for that final button clicks the toolbar one instead and nothing commits, with no error shown.

## Dec 12 — walking-level diagnostics (build 339 live, 340 dropped)
- Diagnostic scripts (commit pending): gshot.cjs (one groundshots angle, optional red-tint of
  circle|ring|terrain), tint.cjs, colorprobe.cjs (flat-colour all three layers), cap.cjs (reports
  the floor texture's anisotropy and image size). groundshots.cjs now takes an optional 5th arg
  `which` to tint one layer red for the same diagnosis.
- Finding: the "large blank beige foreground" in s339/s340-day-0.9.png is NOT the ground. It is a
  building wall right beside the camera at r22.5, angle 0.9. The plaza floor tinted red showed the
  paving and joints rendering fine underneath.
- Finding: at (8,6) the camera stands against a large pale smooth wall/column that fills half the
  frame with no texture at all. Flat untextured building walls at walking level are the real
  remaining weakness, not the floor.
- make340.py = 339 with the floor texture at anisotropy 16 (map confirmed 16 at runtime, 1024x1024,
  mipmapped). ab339 vs ab340 at the same camera are visually the same: no clear gain, so 340 is
  NOT published. Kept as a tested-and-dropped script.
- Next candidate: give the plaza buildings' large wall surfaces a subtle plaster/stone texture the
  way the approach paths got one. Check that no protected item (statues, Ganesh geometry/alignment)
  is touched.

## Dec 12 — build 342 live: building surfaces were 128px textures, not untextured
- Live is 342 (published Dec 12 ~09:36 IST). 342 = 339 with the plaza buildings' surface
  textures replaced: they were 128x128 canvas images at repeat 2,2 (mush at a metre), now the
  1k Poly Haven painted_plaster_wall (CC0) with each material's own tint kept. Generator
  dev/make342.py, which appends a small script that swaps maps after boot; it targets
  map.image.width === 128 && repeat === 2,2 only.
- Why it took a detour: the walls are textured, so probe.cjs/wallprobe.cjs (which skip mapped
  meshes) missed them. matsize.cjs is the tool that found it: it lists materials whose map is
  small, with colour, repeat and mesh count. Inventory on 339: b9bcaf 128px x96 repeat 5,3;
  ffffff 256px x78; f1dfba / e8c0a2 / c9d7d0 / eee5cf / d9c5df 128px x2-3 repeat 2,2 (the
  buildings); a few 256px singles.
- geoq.cjs finds a mesh by geometry type + radius and prints its material (that is how the
  tower at (8,8) was identified: CylinderGeometry r2.45/2.5, colour #eee5cf, 128px map).
- Verification: 18 parts md5-identical to the build, loader at b342, live boot zero errors,
  live walking-level screenshot checked (dev/out/live342.png), dusk checked (w342dusk.png).
- Lesson: the first live check after a publish can time out on the CDN cold cache for 18 new
  part files. Warm them with plain curl requests, then test; do not roll back on that alone.
- Next: check whether the paving (b9bcaf 128px x96) and statue bases have the same small-map
  problem; b9bcaf is the biggest single group by mesh count.

## Dec 12 — build 343 live: bank boulders at 128px too
- Live is 343 (published Dec 12 ~10:35 IST). 343 = 342 with the boulder family (colour b9bcaf,
  128px map, repeat 5,3: ~96 dodecahedron rocks plus the big rock face) swapped to the 1k Poly
  Haven gray_rocks texture, tint kept. Generator dev/make343.py (same append-a-swap-script shape
  as 342, only the pixel size, repeat and texture URL differ).
- Tried dark_rock first: multiplied by the b9bcaf tint it turned the rocks nearly black and flat,
  clearly worse. gray_rocks reads as real stone. Dropped dark_rock, kept gray_rocks.
- dev/matwho.cjs lists the meshes using a given base colour with size and world centre; that is
  how b9bcaf was identified as boulders along the pond (x -20..-28) plus one 38x13x33 rock face.
- Verification: 18 parts md5-identical to the build, loader at b343, live boot zero errors,
  live walking-level frame checked (dev/out/live343.png). Rollback: loader back to b342-.
- Publish timing note: right after the loader commit the new parts 404 for 60-90s (Pages build).
  Then they serve. A first live boot test can also fail purely on machine load: the same page
  failed at 100s with loadavg 6.3 and booted in 41s on a retry. Check loadavg before concluding
  a build is broken.

## Dec 12 — 343 dusk/night check, and the first throttled load numbers
- 343 passes dusk and night at the pond camera (v343dusk.png, v343night.png): boulder grain holds,
  lamps light, no artefacts from the new 1k textures.
- dev/perf.cjs measures the live page under CDP throttling: mobile viewport 390x844, Fast 3G
  (1.6 Mbps down, 750 kbps up, 150 ms latency), CPU rate from argv[3] (default 4).
  Result on 343: enter button at 7.5 s, 44 requests, 2051 KB; scene never ready within 60 s after
  tapping enter, with CPU rate 4 AND with rate 1. So the wall is the asset payload, not the CPU.
  Caveat to keep attached to the number: this browser renders in software, so GPU-bound timings are
  pessimistic; the network side is real.
- Open trade-off flagged to parent, not acted on: the two 1k textures added in 342/343 are the
  largest new payload; 512px versions would roughly halve their weight. That trades up-close
  quality for load time, so it needs the user's word.
- Housekeeping: stray chrome processes from timed-out puppeteer runs pile up and push loadavg past
  15, which then makes every render time out. Kill them with `pkill -9 -f 'chrom[e]'` (the bracket
  keeps the pattern from matching the shell's own command line), then check /proc/loadavg.

## Dec 12 — build 344 live: progressive textures (and an honest measurement)
- Live is 344 (published Dec 12 ~12:38 IST). 344 = 343 with the three big textures (monastery
  floor, plaster, rocks) inlined as 512px JPEGs and the 1k versions fetched on idle after the city
  is enterable, skipped entirely on Save-Data or a 2g/3g effectiveType. dev/make344.py inlines from
  ../tex/*_512.jpg (made with `convert -resize 512x512 -quality 82` from the 1k originals).
- Measured on the same profile (390x844, Fast 3G, 4x CPU): 343 enter 7.5s / 44 req / 2051 KB;
  344 enter 8.5s / 46 req / 2235 KB. Pre-enter got WORSE by 184 KB because the 512s travel inside
  the bundle; the win is after enter (three 1k fetches, ~2.4 MB, replaced by ~145 KB inline). The
  test rig cannot show that gain because software rendering dominates the post-enter wait.
- Why inlined: the GitHub web editor cannot create binary files, so tex/*.jpg could not be
  committed; inlining was the only way to make the 512s available without a binary upload path.
- Loader for this build needs `var N=20` (the page grew past 18 chunks). Check N when the build
  size changes, not just the prefix.
- Bundle composition of b344: 2.19 MB HTML, 1.13 MB gzipped; 853 KB of it is base64-embedded
  binary assets, the rest is three.js plus the city's generation code. That is the real pre-enter
  weight, and extracting the assets to separate files is the next real win if parent approves.

## Dec 12 — build 345 (asset extraction) built and REJECTED: trees lose their canopies
- 344 stays live. 345 = 344 with the two big embedded textures moved out: leaf PNG (182 KB) and
  bark JPEG (298 KB), ~640 KB of the 853 KB embedded binary. Page shrank 2.19 MB -> 1.55 MB.
  Assets committed as tex/leaf.png.b64 and tex/bark_a.b64 + tex/bark_b.b64 (bark had to be split:
  the editor file write is capped at 256 KB).
- Result: trees render as bright green skeletal branches, no leaf canopies, and it persists after
  the textures arrive. Suspects: leaf alpha/format lost in the post-hoc image swap, and bark's
  data URL was built with the wrong mime (png for a jpeg). Not shipped.
- Next: narrow version first - keep leaf inline, move bark + the small material table out (~400 KB
  off the shell), measure, ship if clean. Then attack leaf separately.
- Lesson: 256 KB per-file cap on the editor write path; split larger assets.

## Dec 12 — leaf/bark extraction: three variants tried, all rejected, root cause not yet found
- Confirmed the assets are intact: tex/leaf.png is a 1024x1024 palette PNG WITH tRNS alpha,
  byte-identical to what the page carried; tex/bark.jpg is a progressive JPEG. The parent's
  "alpha lost in the base64 round trip" hypothesis is disproved.
- Page code shows no canvas bake: `mats=[new MeshStandardMaterial({map:bark,color:0xcecebe,
  roughness:1}), new MeshStandardMaterial({map:leaf,color:0xffffff,side:DoubleSide,alphaTest:.5})]`
  built straight after `loader.load(dataURI)`. Trees are InstancedMesh with per-instance colours.
- Tried: (a) swap t.image + needsUpdate after fetch (make345), (b) wait for the placeholder's own
  onLoad before swapping (make346/346b, bark only), (c) also set t.source.data + source.needsUpdate
  (make347). All three render identically wrong: canopies gone, trunks bright green. The green
  trunk is a material showing tint with no map, so the textures never reach the material.
- Next step is a code read, not another patch: how the InstancedMesh tree materials and their
  instance colours interact with the map, and whether `alphaTest` + a late image swap is being
  culled. 344 stays live; nothing from this line was published.

## Dec 12 — shell-weight chase closed (builds 345/346/346b/347 rejected)
Read the startup path for the leaf/bark textures in build 344. Exact shape:
`loader=new e.TextureLoader(), leaf=loader.load('data:image/png;base64,...'), bark=loader.load('data:image/jpeg;base64,...');`
then `leaf.colorSpace=bark.colorSpace=SRGBColorSpace; bark.wrapS=bark.wrapT=RepeatWrapping; bark.repeat.set(.5,.2);`
and immediately `const mats=[MeshStandardMaterial({map:bark,...}), MeshStandardMaterial({map:leaf,...,alphaTest:.5})]`.
So both textures are consumed by exactly two materials built at parse time, and everything downstream
(tree instancing) uses those two materials.

What the deferred-swap builds actually showed:
- `window.__deferredTex` is defined and callable; the swap does reach the material — the leaf material in the
  broken build reports `col #ffffff, alphaTest .5, map true, 1024x1024, src data:image/png`.
- Forcing `map.needsUpdate` on all 260 mapped materials does not repair it.
- The InstancedMesh inventory is identical between working 344 and broken 347 (same 1326 trunks / 795 / 531
  canopies, same material colours, `map:false` on the tree meshes in BOTH builds).
=> The break is not "texture never uploaded". Moving the bake out of the page destabilises startup in a way
   this diagnostic set did not isolate, so per the parent's second accepted outcome the leaf and bark stay
   inline in the page. 344 stays live. No measurement was taken for any rejected build.
Remaining embedded binary: ~22 KB `Me` material table + the 512 textures 344 depends on. Extracting ~22 KB is
noise against a 2.19 MB page, so the shell-weight task is closed as not worth chasing further.
Scripts added this round: treedebug.cjs, shimcheck.cjs, matcheck.cjs, forcecheck.cjs.

## Dec 12 — grass decision frames sent
Parent wants a fair swipe row for the 10 Dec grass question. Build 332 alone is not a fair partner for live 344
(it predates 342/343/344), so `dev/make344g.py` builds a COMPARISON-ONLY 344 + the make332 photographed grass
swap (build/b344g.html, never publish). `dev/grassshot.cjs` shoots a matched frame: same camera (x 26.2, z 0,
yaw pi, pitch -0.42), forced day sky, fixed 8 s settle, 1000x640, and prints the meadow ring material state.
Frames: out/grass-live-stylised-lawn.png (procedural lawn map 1024x1024, repeat 10x10) and
out/grass-photo-grass-ground.png (Poly Haven leafy_grass 1024x1024, repeat 26x26, fetched 200). Zero page errors
on both. Note if the photo grass ships: it is fetched from Poly Haven's CDN at runtime, so embed or self-host it.

## Dec 12 (evening) — livecheck intermittency, and a browser-free way to verify the live build
The hourly live check intermittently timed out with no page errors and no differences in the deployed files.
A browser trace showed all 20 parts loading and the Enter button present; the only HTTP error was the root favicon.
In the phase-aware test, the first attempt clicked Enter but did not reach the city scene within 25 s. A fresh tab
then entered, showed plaza edging and 1454 named objects, and reported zero page errors. The cause of the first
stall is unconfirmed. The script now logs the failed phase, retries once in a fresh tab and exits nonzero when both
attempts fail. `HARNESS_FAIL` means boot was not verified, not that the site is up or down.

Browser-free proof that the published build is intact and complete (use this before believing a harness failure):
    cd dev && python3 split_parts.py build/b344.html build/p344 b344
    for i in $(seq 1 20); do a=$(md5sum build/p344/b344-$i.txt|cut -d' ' -f1);
      b=$(curl -s https://sunilkumarmehta2002.github.io/virtualcity/b344-$i.txt|md5sum|cut -d' ' -f1);
      [ "$a" = "$b" ] || echo "PART $i DIFFERS"; done
Dec 12 21:43: all 20 parts identical, index.html 200 with `var N=20`. This checks deployment integrity only;
use a browser test to check entry and walking.
