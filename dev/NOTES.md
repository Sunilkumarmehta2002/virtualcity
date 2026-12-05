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
