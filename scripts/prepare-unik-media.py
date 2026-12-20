#!/usr/bin/env python3
"""UNIK&PARK (Yehud): copy the project's media from the office box into public/projects/unik-park.

Local only: the files are git-ignored (binary media lives in the bucket) and nothing is uploaded here.
  python3 scripts/prepare-unik-media.py [--src <UNIK-PARK-Yehud folder>]
Needs Pillow and poppler (pdftoppm).
"""
import argparse, json, shutil, subprocess, tempfile
from pathlib import Path
from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public/projects/unik-park'
ap = argparse.ArgumentParser()
ap.add_argument('--src', default='/home/knbl-office/Reposatories/apt3d/data/projects/UNIK-PARK-Yehud')
SRC = Path(ap.parse_args().src)

# apartment stills in walkthrough order: source file -> site name
STILLS = {
    'a': ['k-entry:01-entry', 'k-kitchen:02-kitchen', 'k-corridor:03-corridor', 'k-corridor-e:04-corridor-b', 'k-bed2:05-bedroom',
          'k-bed3:06-bedroom-b', 'k-safe:07-safe-room', 'k-art:08-art', 'k-master:09-main-bedroom'],
    'b': ['g-entry:01-entry', 'g-living:02-living', 'v-living-s2:03-living-b', 'g-kitchen:04-kitchen', 'v-loggia:05-loggia', 'g-hall:06-hall',
          'v-bed2:07-bedroom', 'v-bed3:08-bedroom-b', 'v-safe:09-safe-room', 'v-bath:10-bathroom', 'g-master:11-main-bedroom', 'v-master:12-main-bedroom-b'],
    # added 2026-12-20 (A's balcony, then D, MP1, MP2 and PH1 of tower 8A): the views on the box that day
    'a+': ['k-loggia:10-balcony'],
    'd': ['g-entry:01-living', 'g-kitchen:02-kitchen', 'g-living:03-lounge', 'v-loggia:04-balcony', 'v-bed2:05-bedroom', 'v-bed4:06-bedroom-b',
          'v-safe:07-safe-room', 'v-bath1:08-bathroom', 'v-master:09-main-bedroom', 'g-master:10-main-bedroom-b'],
    'mp1-8a': ['g-living:01-living', 'v-kitchen:02-kitchen', 'v-terrace:03-terrace', 'v-master:04-main-bedroom', 'v-bed2:05-bedroom',
               'v-safe:06-safe-room', 'v-bath:07-bathroom'],
    'mp2-8a': ['k-entry:01-living', 'k-living-w:02-living-b', 'k-loggia:03-terrace', 'k-bed1:04-main-bedroom', 'k-bed2:05-bedroom', 'k-safe:06-safe-room'],
    'ph1-8a': ['g-kitchen:01-kitchen', 'k-master:02-main-bedroom', 'k-bed2:03-bedroom', 'k-bed3:04-bedroom-b', 'k-safe:05-safe-room'],
}
SITE_DIR = {'a+': 'a', 'mp1-8a': 'mp1', 'mp2-8a': 'mp2'}   # box folder -> site folder (default: the same name)
PLANS = {'A': 'A TYP', 'A00': 'A 00', 'A01': 'A 01', 'B': 'B TYP', 'B00': 'B 00', 'C': 'C', 'D': 'D', 'E': 'E', 'F': 'F', 'G8A': 'G 8A', 'G8B': 'G 8B',
         'MP1': 'MP1', 'MP2': 'MP2', 'PH1-8A': 'PH1 8A', 'PH1-8B': 'PH1 8B', 'PH2': 'PH2'}


def webp(im: Image.Image, dst: Path, size=None, q=86):
    dst.parent.mkdir(parents=True, exist_ok=True)
    im = im.convert('RGB')
    if size and im.size != size:
        im = im.resize(size, Image.LANCZOS)
    im.save(dst, 'WEBP', quality=q, method=6)


def trim(im: Image.Image, pad=24) -> Image.Image:
    bg = Image.new('RGB', im.size, 'white')
    box = ImageChops.difference(im.convert('RGB'), bg).point(lambda v: 255 if v > 24 else 0).getbbox()
    if not box:
        return im
    return im.crop((max(0, box[0] - pad), max(0, box[1] - pad), min(im.width, box[2] + pad), min(im.height, box[3] + pad)))


def main():
    # cover: the approved option A
    for n in ('desktop', 'mobile'):
        (OUT / 'hero').mkdir(parents=True, exist_ok=True)
        shutil.copy2(SRC / f'building/hero-v01/option-a/{n}.webp', OUT / f'hero/{n}.webp')
    # the two towers' rotations (stills, video, outlines); the transparent set is not used on the page
    for t in ('8A', '8B'):
        src, dst = SRC / f'building/orbit-v08/web/{t}', OUT / f'ring/{t}'
        dst.mkdir(parents=True, exist_ok=True)
        for f in src.iterdir():
            if f.is_file() and f.suffix in ('.webp', '.mp4', '.json'):
                shutil.copy2(f, dst / f.name)
    # the developer's sales plans
    with tempfile.TemporaryDirectory() as tmp:
        for key, name in PLANS.items():
            pdf = Path(tmp) / f'{key}.pdf'
            shutil.copy2(SRC / f'source/Apartment Plans/UNIK MCR-APT {name}.pdf', pdf)
            subprocess.run(['pdftoppm', '-r', '150', '-png', '-singlefile', str(pdf), str(Path(tmp) / key)], check=True, stderr=subprocess.DEVNULL)
            im = trim(Image.open(Path(tmp) / f'{key}.png'))
            im.thumbnail((2600, 2600), Image.LANCZOS)
            webp(im, OUT / f'media/plans/{key}.webp', q=88)
    # the same sheets with the furniture drawn (what the page shows since 2026-12-20; rendered at 300 dpi on the box)
    for key, name in PLANS.items():
        im = trim(Image.open(SRC / f'source/Clean plans with furniture/APT {name}.png'))
        im.thumbnail((2600, 2600), Image.LANCZOS)
        webp(im, OUT / f'media/plans/f1/{key}.webp', q=88)
    # apartment stills (work in progress on the box: the current generated views)
    for key, items in STILLS.items():
        apt, site = key.rstrip('+'), SITE_DIR.get(key, key)
        for item in items:
            src, name = item.split(':')
            webp(Image.open(SRC / f'{apt}/keyframes/generated/{src}.png'), OUT / f'media/{site}/w1/{name}.webp', (2048, 1152))
        top = SRC / f'{apt}/keyframes/generated/top.png'
        if top.exists() and not key.endswith('+'):
            webp(Image.open(top), OUT / f'media/{site}/w1/top.webp')
    # the buildings in pictures: the client's own renders, and our daytime close-ups (building/hero-v03/review).
    # No aerial (source/New/Drone Day): the neighbourhood in it is imagined, not the real one.
    for src, name in (('source/New/Camera 1.png', 'park'), ('source/New/Camera 2.png', 'evening'),
                      ('building/hero-v03/review/01-garden.png', 'garden-path'), ('building/hero-v03/review/02-portal.png', 'entrance'),
                      ('building/hero-v03/review/03-balconies.png', 'balconies'), ('building/hero-v03/review/04-pergola.png', 'pergola')):
        im = Image.open(SRC / src).convert('RGB')
        im.thumbnail((2200, 2200), Image.LANCZOS)
        webp(im, OUT / f'stills/{name}.webp')
    # logos
    (OUT / 'brand').mkdir(parents=True, exist_ok=True)
    logo = Image.open(SRC / 'source/UNIK MCR FLOORS - Format2010/לוגו יזם/image004.png').convert('RGBA')
    logo.save(OUT / 'brand/luzon.png')
    n = sum(1 for _ in OUT.rglob('*') if _.is_file())
    print(json.dumps({'out': str(OUT), 'files': n}))


if __name__ == '__main__':
    main()
