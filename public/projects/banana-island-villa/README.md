# Banana Island Villa — media contract (RESID-51, structure step 2026-12-03)

The page `/banana-island-villa` (components/banana-island/*) reads media only from these paths. Images/videos are
git-ignored; production would read the same paths from `gs://knbl-sma/apt3d/site/projects/banana-island-villa/` (not
uploaded yet). JSON files are small and committed.

| Slot | Files | From (office box, data/projects/Nigeria-Lagoon-Villa) |
|---|---|---|
| 1 · Hero | `hero/hero.webp` (+ `hero-alt`, `aerial`, `lagoon-far` spares) | `exterior/generated/x-s15-drone-cayenne.v3c.png` (alt: `x-hero-drone.v1`, `x-aerial`, `x-lagoon-far`) |
| 2 · Film | `film/nigeria-placeholder-v1.mp4` + `.jpg` poster | PLACEHOLDER cut, `pipeline/signature/film/nigeria/renders/` (105 s). Replace + add `film/chapters.json`. |
| 3 · Scrolling widgets 1–3 | — | placeholders (`ScrollWidget.tsx`) |
| 4 · Floor explorer | `plan/floor0.webp`, `plan/floor1.webp`, `plan/rooms.json`, `plan/map-transform.json`; `rooms/<id>.webp` (2048) + `rooms/<id>.sm.webp` (960) | `villa/map/map-floor0|1.rgb.png`; rooms.json from `pipeline/signature/web/villa_rooms.py`; stills from `s*v2/generated`, `villa/keyframes/generated`, `exterior/generated` |
| 5 · Map | `map/geo.json` | `pipeline/signature/web/villa_geo.py` (OSM Overpass + OSRM demo, 2026-12-03) |

## Scroll films (2026-12-24)

The three pinned films play from `/projects/scroll/<page>-<film>[-m916]/` (`film.json` here in git, the small video files in the bucket), through `components/films/scrollFrames.ts`. The WebP frames above are only the fallback for browsers without WebCodecs; frame 1 is also the first picture. A changed film needs a new folder name.
