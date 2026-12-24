# Solaire Residence — media contract

The page `/solaire` (components/solaire/*) reads media **only** from these paths. Drop files in and the page picks them
up without code changes. Every slot shows a designed empty state while its files are missing. Images/videos are
git-ignored here; production reads the same paths from `gs://knbl-sma/apt3d/site/projects/solaire/` (site rewrite).
JSON files (manifests, geo, selector) are small and committed.

| Slot | Files | Notes |
|---|---|---|
| 1 · Intro scroll | `intro/manifest.json`, `intro/hd/0001.webp …` (1080p), `intro/fr/0001.webp …` (480p drafts), `intro/hero.webp` | 8 fps. Manifest below. The hero still is the last screen (held, slow zoom). |
| 2 · Film | `film/solaire-long.mp4` + `film/solaire-long.webp` (poster), `film/solaire-short.mp4` + `film/solaire-short.webp`, `film/chapters.json` | 16:9, 1080p, web encode. Chapters: `{ "long": [[seconds, "Name"], …], "short": [...] }`. Upload videos with `Cache-Control: private, max-age=86400`. |
| 3 · Dive | `dive/manifest.json`, `dive/hd/0001.webp …` | Façade → level-2 veranda → through the sliding glass into the living room. |
| 4 · Residence | `residence/<id>.webp` (2048 px) + `residence/<id>.sm.webp` (960×540), `plan/top.webp` | ids from `suite/signature/final/final.json` (`g-entry`, `c-marble`, … ). Ready now. |
| 6 · Map | `map/geo.json` | Made by the web agent (pipeline/signature/locmap). |
| 5 · Selector | `selector/building.json` | Made by the web agent from the sheets + `intro/apt/building/building.json`. |
| 7 · Furnishing film | `build/manifest.json`, `build/hd/0001.webp …` | Camera locked; empty → furnished. The first half carries "Why Barbados" in the sky, the enquiry pane arrives from half way. |

## Frame manifests (`intro/`, `dive/`, `build/`)

```json
{ "frames": 265, "fps": 8, "res": "hd", "stages": [0, 0.55] }
```

- `frames`: number of files `0001.webp … NNNN.webp` (4-digit, from 1) in `<res>/`.
- `res`: `"hd"` (1080p, default) or `"fr"` (480p drafts) — which folder the page reads.
- `stages` (dive/build, optional): where each caption begins, as a share of the film (0–1), in the order of the
  captions in `ScrollFilm.tsx`. Leave it out to keep the storyboard's shares.
- Intro only: `"segments": [{ "t": "frames", "a": 0, "b": 55, "w": 7, "beat": "Sunrise on the building" }, …,
  { "t": "hold", "im": "hero.webp", "w": 5 }]` — `a`/`b` frame indexes, `w` seconds of scroll time
  (1 s of scroll = 1 s of picture). The storyboard: 7 beats, ~52 s (7 · 10 · 6 · 6 · 8 · 6 · hold).

Frames: WebP 1920×1080 (hd) or 854×480 (fr), quality ~80, same framing across a joined pair.

## Scroll films (2026-12-24)

The three pinned films play from `/projects/scroll/<page>-<film>[-m916]/` (`film.json` here in git, the small video files in the bucket), through `components/films/scrollFrames.ts`. The WebP frames above are only the fallback for browsers without WebCodecs; frame 1 is also the first picture. A changed film needs a new folder name.
