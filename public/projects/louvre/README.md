# Louvre Abu Dhabi Residences — media contract

The page `/louvre-residences` (components/louvre/*) reads media **only** from these paths. Drop files in and the page
picks them up without code changes. Every slot shows a designed empty state while its files are missing. Images/videos
are git-ignored here; production reads the same paths from `gs://knbl-sma/apt3d/site/projects/louvre/` (site rewrite).
JSON files (manifests, geo, selector) are small and committed. Box folder for the sources and takes:
`~/Reposatories/apt3d/data/projects/Louvre-Abu-Dhabi-Residences/` (source/, louvre/).

| Slot | Files | Notes |
|---|---|---|
| 1 · Intro scroll "rain of light" | `intro/manifest.json`, `intro/hd/0001.webp …`, `intro/fr/…` (480p drafts), `intro/hero.webp`, `intro/lines.json` | Dome lattice → out under the rim → the residences → terraces → sunset deck → held hero. Captions `terraces`, `deck` (Opening.tsx). |
| 2 · Film | `film/louvre.mp4` + `film/louvre.webp` (poster), `film/chapters.json` | ~70 s, 16:9. `{ "long": [[seconds, "Name"], …] }`. Videos: `Cache-Control: private, max-age=86400`. |
| 3 · Jump | `dive/manifest.json`, `dive/hd/0001.webp …` | Façade → the corner balcony of the home on show (level 6) → through the glass into the living room. |
| 4 · Choose a home | `selector/r15.json` | Traced from AG03 (R-15 levels 4–6, unit boundaries, areas from the tables). |
| 4 · The home on show | `residence/<id>.webp` (2048 px) + `residence/<id>.sm.webp` (960×540), `plan/top-v.webp` | ids in content.ts ROOMS: `g-living`, `c-marble`, `g-kitchen`, `g-balcony`, `g-bed1`, `g-bed2`, `g-bath`. Room zones on the top-down go into ROOMS `zone` when it exists. |
| 5 · Map | `map/geo.json`, `map/world.json` | pipeline/signature/locmap/louvre_geo.py, louvre_world.py (OSM, OSRM, Natural Earth). |
| 6 · Furnishing film | `build/manifest.json`, `build/hd/0001.webp …` | Camera locked; empty → furnished (Light Premium). "Why Saadiyat" in the window's sky in the first half; the enquiry from half way. |

## Frame manifests (`intro/`, `dive/`, `build/`)

```json
{ "frames": 265, "fps": 8, "res": "hd", "stages": [0, 0.55] }
```

- `frames`: number of files `0001.webp … NNNN.webp` (4-digit, from 1) in `<res>/`.
- `res`: `"hd"` (1080p, default) or `"fr"` (480p drafts): which folder the page reads.
- `stages` (dive/build, optional): where each caption begins, as a share of the film (0–1).
- Intro only: `"segments": [{ "t": "frames", "a": 0, "b": 55, "w": 7, "beat": "…" }, …, { "t": "hold", "im": "hero.webp", "w": 5 }]`
  and `"captions": [{ "from": s, "to": s, "id": "terraces" | "deck" }]` in seconds of film time.
- `sharpness` (optional): one number per frame, for the stop on a sharp frame.

Frames: WebP 1920×1080 (hd) or 854×480 (fr), quality ~80.

## Scroll films (2026-12-24)

The three pinned films play from `/projects/scroll/<page>-<film>[-m916]/` (`film.json` here in git, the small video files in the bucket), through `components/films/scrollFrames.ts`. The WebP frames above are only the fallback for browsers without WebCodecs; frame 1 is also the first picture. A changed film needs a new folder name.
