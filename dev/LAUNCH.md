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
