# UNIK&PARK cover: each tower's visible outline, the hand-traced outline (hero.json 'points', also the hit area) minus
# what stands in front of it (trees, blossom, bushes) and the sky the rough outline caught around the roofs, written back into hero.json as an SVG path ('outline', the coloured
# highlight). Leaves are told from the facade by colour and by texture (busy everywhere; a facade is flat panels and
# straight lines); plants on the balconies are holes inside the facade and are filled.
# Needs opencv + scipy (the apt3d .venv): .venv/bin/python -I scripts/unik-hero-outlines.py public/projects/unik-park/hero <check dir>
import json, sys, cv2, numpy as np
from scipy import ndimage as ndi
H, OUT = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else None)
data = json.load(open(f'{H}/hero.json'))
res = {}
for view in ('desktop', 'mobile'):
    img = cv2.imread(f'{H}/{view}.webp'); h, w = img.shape[:2]
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV).astype(int); Hh, S, V = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    b, g, r = [img[..., i].astype(int) for i in range(3)]
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32)
    lap = np.abs(cv2.Laplacian(gray, cv2.CV_32F, ksize=3))
    tex = cv2.blur(lap, (9, 9))                                   # leaves: busy everywhere; a facade: flat panels and a few straight lines
    lin = cv2.blur((lap > 40).astype(np.float32), (9, 9))
    leafy = (Hh >= 16) & (Hh <= 95) & (S > 70) & (g > b + 25)     # yellow-green to green, warm light included
    green = (Hh >= 30) & (Hh <= 95) & (S > 50) & (V > 15)
    pink = ((Hh >= 140) | (Hh <= 3)) & (S > 40) & (V > 50) & (b > g)
    sky = (Hh >= 100) & (Hh <= 112) & (S > 18) & (V > 205)         # blue sky around the roofs (a shaded wall is bluish too, but darker)
    sky = cv2.morphologyEx(sky.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8)).astype(bool)
    veg = green | pink | (leafy & (tex > 14)) | ((V < 80) & (g > b + 10) & (tex > 10))
    veg = cv2.morphologyEx(veg.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    veg = cv2.morphologyEx(veg, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)).astype(bool)
    res[view] = {}
    dbg = img.copy()
    for n, t in data[view]['towers'].items():
        pts = np.array([[float(v) for v in p.split(',')] for p in t['points'].split()], np.int32)
        poly = np.zeros((h, w), np.uint8); cv2.fillPoly(poly, [pts], 1)
        bld = poly.astype(bool) & ~veg & ~sky
        bld = ndi.binary_opening(bld, np.ones((3, 3)))
        # plants on balconies inside the facade are holes in it, not trees in front: fill holes that do not reach the outline's edge
        lab, k = ndi.label(~bld & poly.astype(bool))
        edge = poly.astype(bool) & ~ndi.binary_erosion(poly.astype(bool), np.ones((3, 3)))
        touch = set(np.unique(lab[edge])) - {0}
        sizes = ndi.sum(np.ones_like(lab), lab, range(1, k + 1))
        for i in range(1, k + 1):
            if i not in touch or sizes[i - 1] < 60: bld[lab == i] = True
        # keep the main body
        lab, k = ndi.label(bld); sizes = ndi.sum(bld, lab, range(1, k + 1))
        bld = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s > 0.02 * sizes.max()])
        bld = cv2.morphologyEx(bld.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
        cs, _ = cv2.findContours(bld, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
        parts = []
        for c in cs:
            if cv2.contourArea(c) < 40: continue
            a = cv2.approxPolyDP(c, 1.0, True).reshape(-1, 2)
            parts.append('M' + 'L'.join(f'{x},{y}' for x, y in a) + 'Z')
        res[view][n] = ''.join(parts)
        col = (60, 160, 70) if n == '8A' else (40, 120, 230)
        ov = dbg.copy(); ov[bld.astype(bool)] = col
        dbg = cv2.addWeighted(ov, .45, dbg, .55, 0)
        cv2.polylines(dbg, [pts], True, (255, 255, 255), 1)
    if OUT: cv2.imwrite(f'{OUT}/{view}-check.jpg', dbg)
for view, d in res.items():
    for n, path in d.items(): data[view]['towers'][n]['outline'] = path
json.dump(data, open(f'{H}/hero.json', 'w'), separators=(',', ':'))
print({v: {n: len(p) for n, p in d.items()} for v, d in res.items()})
