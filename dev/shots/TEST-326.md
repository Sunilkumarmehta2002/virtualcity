# Build 326 test summary (Dec 5, 2026)

Change: far-hill instanced blob spheres replaced by layered conifers (3 stacked
cones) mixed with round-canopy trees and thin trunks (~2,200 instances, same
placement and color range). Generator: dev/make326.py (base pinned to build 324,
commit 2c9655d). Regeneration from a fresh clone proven byte-identical.

## Harness results (dev/harness.cjs, software renderer - NOT phone FPS)
- shots: desktop 1280x800 + portrait 390x844, views overview/terrain/bridge,
  no page errors on either build.
- bench: median frame 266.7 ms (326) vs 299.9 ms (324 baseline); p90 916.6 ms
  vs 783.2 ms; triangles 475,562 vs 419,478. Numbers are noisy software
  renders; treat as "no obvious regression", not as proof of phone speed.
- walk: keyboard walk completed through all waypoints, no page errors.

## Screenshots (this folder)
- b324-desktop-terrain.png - live baseline (blob trees)
- b326-desktop-terrain.png - build 326 (layered conifers + round canopies)

## Status
Tested and approved for publish under the ship-first rule. Publish on Dec 5 was
blocked by GitHub upload-commit HTTP 400s; see NOTES.md "Build 326" section.
