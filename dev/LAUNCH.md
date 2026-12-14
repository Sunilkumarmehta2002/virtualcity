# Devnagari launch scope, Dec 14, 2026

Target: Dec 31 for Jan 1. The Nov 28 request asks for varied, realistic-looking homes instead of ground-level temples, and a high waterfall that feeds a river. The elevated Darshan Mandir stays. Keep the stylised lawn; the photographed comparison is closed and will not ship. Free GitHub Pages only.

| Item | Evidence and remaining work | Estimate | Risk | Launch |
| --- | --- | --- | --- | --- |
| Waterfall and river | Existing cascade and river; their centrelines diverged by ~2.1 scene units at the foot. Build 348 eases the lower cascade into the river centre without changing collision, bridges, the hill profile or upstream source. | 1–2 hours with testing and release | Medium: rock clipping, foam layering, bridge walk | Required |
| Varied homes | Six styles already replace the ground-level shrine layout. Check each silhouette, doorway and street approach; fix only places that still read as a shrine or look identical. | 0.5–1 day | Medium: collisions, night readability | Required |
| Cold entry on phones | Walking works in desktop checks. Some runs exceed 25 seconds after Enter; older throttled phone check did not enter within 60 seconds. Repeat cold entry checks and add clear recovery if needed. Don't extract the tree textures again. | 1–2 days | High: startup order and slow hardware | Required |
| Launch walkthrough | Check homes, bridge crossings, mobile controls and elevated Darshan, retaining every protected statue and alignment. | 0.5–1 day | Medium: gaps between flows and clipping | Required |
| Dream-city look | Check river approach and skyline in daylight/dusk; adjust only if landmarks or walking paths are hard to read. | 0.5–1 day | Medium: overdone effects or slower rendering | Required for main views |
| Further surface detail and decoration | Existing grass, assets and silhouettes are the baseline; no new decoration unless it fixes a walkthrough finding. | 1+ days, no launch allocation | Medium: render cost | After launch |

## 348 test and release

Run `python3 make348.py` from `dev/`. It reuses 19 published 344 chunks and writes `build/b348-2.txt` plus `build/index348.html`. `node rivercheck.cjs base` and `node rivercheck.cjs candidate` exercised the loader, entered the city, rendered the cascade in forced daylight, and crossed the near bridge with keyboard input, with zero page errors. Matched bridge view shows the foot of the cascade now centred on the river. In this desktop test the scene appeared about 12.5 s after Enter for 348 versus 12.8 s for 344; these are single-run checks, not a performance claim.

Commit the replacement chunk before switching the root loader. Confirm the replacement chunk is served and matches the tested bytes. Rollback is to restore the previous 344 loader; don't remove any chunks or dev files. Run `node rivercheck.cjs live` after deployment.

## Dec 14, post-release walkthrough (live 348)

- All six designs photographed at walking height: courtyard haveli, tiled cottage, townhouse, round cottage, terrace home and timber lodge (14 houses in the scene). All read as homes from the street. Front doors and much of the window trim repeat across styles, but the roof profiles, storeys, massing and materials make them distinguishable. No house geometry changed.
- Desktop: entered the city, used the scenic-view and stair buttons, then walked the whole stair approach with keyboard input in a separate run. The hall opened at the top. The hall's direct-entry button worked as well.
- Portrait browser: the opening screen's direct Sky Mandir button opened Krishna's niche; Ganesh, Shiva, Ram, Krishna, Durga and Kali loaded through the gallery selector. Desktop stair run confirmed the same six. Exit returned outside. No page errors or failed requests in those runs. No statue, geometry or placement changed.
- Repeat with `node launchwalk.cjs street desktop`, `node launchwalk.cjs stairs desktop`, `node launchwalk.cjs darshan desktop`, and `node launchwalk.cjs direct portrait` from `dev/`. A viewport simulation isn't a real phone or a cold network test; still measure cold phone entry and mobile movement.

## 349: entry gate readiness (live)

Live 349 keeps the 348 page and patches six exact strings into it in `index.html` at load time, so the gate cannot take a tap it has no handler for. `python3 make349loader.py` rebuilds `build/index349.html` from `loader348.html` plus the patch table in `make349.py`; it refuses to write unless the patched text equals `build/b349.html` byte for byte. The loader refuses to patch unless every string matches exactly once and the result is the tested length (2186516 UTF-16 units), otherwise it writes the plain 348 page.

- Gate buttons start disabled. A line under them reads "देवनगरी लोड हो रही है… · Loading Devnagari…" and `#audioPrompt` is hidden while `#om-gate[data-entry-loading]` is set. After 20 s the line becomes "लोड होने में समय लग रहा है · Taking longer than usual" and a "फिर कोशिश करें · Try again" link appears.
- When the module finishes binding, it clears `data-entry-loading`, hides the status and retry link, and enables the three buttons.
- Tested with `node entrycheck.cjs early|ready candidate|broken|live city|mandir|calendar` at 390×844 and 1280×800, 1.6 Mbps, 150 ms, 4× CPU, cache off. Early tap is ignored; first ready tap enters City, Sky Mandir and Calendar. With unpkg blocked, buttons stay disabled, the retry line appears, and the retry link is hit-testable (207×40 px). Live 349: patch applied at the tested length, first ready tap entered the city, no page errors.
- Not a speed change: in the throttled run the buttons became ready at about 12 s and the scene was visible at about 28 s. Real-phone timing is still unverified.
- Rollback: restore `dev/loader348.html` as `index.html` (the same bytes as commit 0fafb4a's loader). No chunk files changed.

## Dec 14, main-view check (live 349)

`node mainviews.cjs live day dusk` shoots the entry camera at 1280×800 and 390×844 after the gate is ready. Screenshots: `out/main-desktop-{day,dusk}.png`, `out/main-portrait-{day,dusk}.png`.

- Portrait: the hill, the cascade down the rock face and the river read clearly; the stairs to the Darshan Mandir sit in the lower right; the toast names the mandir above.
- Desktop: the city, the ring path and the central lamp read well, but the cascade is a thin, low-contrast streak in daylight and the hill top with the Darshan Mandir is cropped by the top edge of the frame. Dusk is warmer and the cascade reads better.
- Open: raise the cascade's contrast in daylight, and check whether a slightly wider default framing should bring the hill and mandir into the first view. Both need matched before/after frames before release.

Note for dev scripts: with 349 the gate buttons are disabled until their handlers exist, so a script must wait for `#enterCity` to be enabled before clicking it. `peek.cjs`, `compare.cjs`, `rivercheck.cjs`, `launchwalk.cjs`, `mainviews.cjs` and the other `*.cjs` probes now do this locally; they still need committing.

## 350: desktop entry framing (live)

Main-view check on 349 showed the hill top with the Darshan Mandir cropped on desktop and the cascade faint in daylight. 350 adds one more patch pair to the same table: the desktop entry camera moves from (30, 25, 30) to (34, 30, 34), the same distance back but higher, so the hill, the cascade, the river and the stairs to the mandir all sit in the first frame. Field of view and the phone camera are unchanged.

- Candidates compared on the same camera and sky at 1280×800: baseline, camera-only (`build/v1.html`), wider field of view (`v2`), both (`v3`). The field-of-view variants distorted the edges and still cropped the hill; the camera-only frame won. `node framecheck.cjs build/v1.html build/v2.html build/v3.html` reproduces them.
- `python3 make350.py` then `python3 make350loader.py` build `build/b350.html` and `build/index350.html`; the loader refuses to patch unless all seven pairs match once and the text is the tested length (2186516).
- Live check after release: patch applied at that length, first ready tap entered the city, no page errors; the live desktop frame matches the tested candidate and the phone view is unchanged.
- Rollback: `dev/loader348.html` as `index.html` returns to 348; the 349 loader is commit 7a53fbe.

## 351: cascade contrast in daylight (live)

The 350 main view still showed the cascade as a thin, low-contrast streak in daylight. `wfprobe.cjs` listed the meshes in the "Dream hill, waterfall and river" group and found the water sheet (`MeshStandardMaterial`, colour 0xF0F5EE) plus three spray layers. 351 adds two patch pairs: the water sheet's opacity 0.8 → 0.88 and the first spray layer 0.08 → 0.12.

- Matched frames at 1280×800, same camera: `out/frame-b350-day.png` vs `out/frame-b351-day.png`, and `out/frame-b350-night.png` vs `out/frame-b351-night.png`. Daylight: the ribbon down the rock reads as a continuous white fall instead of a faint streak. Night: slightly brighter, no glare and no change to the city, statues or lawn.
- `python3 make351.py` then `python3 make351loader.py` build `build/b351.html` and `build/index351.html` (nine patch pairs, tested length 2186519).
- Live check after release: patch applied at that length, cold entry still enters on the first ready tap, no page errors.
- Rollback: `dev/loader348.html` as `index.html`; 350's loader is commit 182a639.

## Dec 15, launch walkthrough re-check on 351

`node launchwalk.cjs street desktop`, `node launchwalk.cjs stairs desktop` and `node launchwalk.cjs direct portrait` on the live site.

- Street walk: 14 houses in the same six styles at their usual positions, no page errors and no failed requests.
- Desktop stair route reached the elevated Darshan hall; the hall showed its 14 shrine bays, the deity selector and the exit control.
- Portrait direct entry opened Kali's niche; all six protected niches (Ganesh, Shiva, Ram, Krishna, Durga, Kali) loaded with their labels.
- No statue, geometry, alignment or lawn change, and no visual change was made in this pass.

## Dec 15, phone controls on live 351

`node mobilewalk.cjs` enters the city at 390×844 with touch, taps the walk button, then pushes the on-screen joystick (`#walkJoy` / `#walkKnob`) with real touch events.

- Walking mode turns on (the walk button goes active) and the joystick appears bottom-left.
- Three joystick pushes moved the walker from (-2.8, 28.9) to (0.8, 19.0), so touch walking works on a phone-width viewport.
- Keyboard arrows also move the walker when walk mode is on, which is what the desktop stair and street checks rely on.
- No page errors.

Note: after a workspace reset the local probe scripts were re-patched to wait for `#enterCity` to be enabled (33 `*.cjs` files) and are pending commit; `mobilewalk.cjs` is committed with this note.
