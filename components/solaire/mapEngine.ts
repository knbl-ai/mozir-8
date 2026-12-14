// @ts-nocheck
// The Solaire location map: a pinned story moved by scroll (no snapping, no auto-scroll), one SVG whose viewBox is the
// camera, HTML labels placed in screen pixels. Two movements (admin 2026-11-30):
//   1 · Barbados, drawn as before (the coast draws itself, the land fills); straight away the places arrive: Solaire marked
//       large on the west coast, the drives to Holetown, Bridgetown, Speightstown and the airport drawing along the real
//       roads, each place with its minutes; Paynes Bay Beach two minutes on foot
//   2 · the view draws back over the Caribbean and the Atlantic; from Grantley Adams the lines bow out to Miami, New York,
//       São Paulo and London, each with an estimated flight time (from the great-circle distance, see solaire_world.py)
// Data: map/geo.json (the island, OpenStreetMap) and map/world.json (Natural Earth land, OSRM drives, airports), one frame:
// metres from the building origin, x east, y south (pipeline/signature/locmap/solaire_geo.py, solaire_world.py).
const NS = 'http://www.w3.org/2000/svg';
const T = 6;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = t => t * t * (3 - 2 * t);
const win = (t, a, b) => smooth(clamp((t - a) / (b - a)));
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

export type Cap = { at: [number, number]; html: string };

export function mountMap(root: HTMLElement, geo: any, world: any, caps: Cap[], still: boolean): () => void {
  const q = k => root.querySelector(`[data-m="${k}"]`);
  const svg = q('svg'), labels = q('labels'), story = q('story'), bar = q('bar');
  const el = (g, tag, at = {}) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); g.appendChild(e); return e; };
  svg.replaceChildren(); labels.replaceChildren(); story.replaceChildren();

  // ---- layers: the world's land (for the wide view), the island, the drives, the flights, Solaire's pin
  const gWorld = el(svg, 'g'); el(gWorld, 'path', { 'data-k': 'world', d: world.land });
  const island = el(svg, 'path', { 'data-k': 'island', d: geo.island }), coast = el(svg, 'path', { 'data-k': 'coast', d: geo.island, pathLength: 1 });
  const roads = el(svg, 'path', { 'data-k': 'rfar', d: geo.roads.far });
  const gDrive = el(svg, 'g');
  const drives = world.drives.map(dr => ({ dr, ln: el(gDrive, 'path', { 'data-k': 'drive', d: dr.d, pathLength: 1 }), hd: el(gDrive, 'circle', { 'data-k': 'head', r: 0 }),
    dot: el(gDrive, 'circle', { 'data-k': 'place', cx: dr.at[0], cy: dr.at[1], r: 0 }) }));
  const P = world.pin, bgi = world.airports[0];
  const gFly = el(svg, 'g');
  const flights = world.airports.slice(1).map((a, i) => {
    const [x0, y0] = bgi.at, [x1, y1] = a.at, dx = x1 - x0, dy = y1 - y0, k = [.16, -.12, .1, -.1][i] ?? .12;
    const cx = (x0 + x1) / 2 + dy * k, cy = (y0 + y1) / 2 - dx * k;
    return { a, q: [x0, y0, cx, cy, x1, y1], ln: el(gFly, 'path', { 'data-k': 'flight', d: `M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}`, pathLength: 1 }),
      dot: el(gFly, 'circle', { 'data-k': 'apt', cx: x1, cy: y1, r: 0 }), hd: el(gFly, 'circle', { 'data-k': 'head', r: 0 }) };
  });
  const ring = el(svg, 'circle', { 'data-k': 'ring', cx: P[0], cy: P[1], r: 0 }), pin = el(svg, 'circle', { 'data-k': 'pin', cx: P[0], cy: P[1], r: 0 });

  // ---- labels (HTML over the map)
  const label = (cls, html, at) => { const d = document.createElement('div'); d.setAttribute('data-l', cls); d.innerHTML = html; labels.append(d); return { d, at }; };
  const home = label('home', '<p>Solaire</p><p>Residence</p><p>St. James · the west coast</p>', P);   // the hero's wordmark (opening.module.css .heroWord)
  const placeTags = drives.map(({ dr }) => label('place', `<p>${esc(dr.name)}</p><p>about <b>${dr.min}</b> min by car</p>`, dr.at));
  placeTags.forEach((o, i) => { if (drives[i].dr.id === 'bridgetown') o.left = true; });   // its label on the sea side: the airport road runs east from it
  const beach = (geo.walks || []).find(w => w.kind === 'beach');
  const beachTag = beach && label('place', `<p>${esc(beach.name)}</p><p><b>${beach.min}</b> min on foot</p>`, beach.at);
  if (beachTag) beachTag.left = true;
  const isleTag = label('isle', 'Barbados', [P[0] + 14000, P[1] + 6000]);
  const hrs = h => `${Math.floor(h)}${h % 1 ? '½' : ''}`;   // estimated flight time (solaire_world.py), to the half hour
  const aptTags = flights.map(f => label('apt', `<p>${esc(f.a.name)}</p><p>about <b>${hrs(f.a.h)}</b> h flight</p>`, f.a.at));
  aptTags.forEach((o, i) => { if (flights[i].a.code === 'MIA') { o.left = true; o.phoneRight = true; } });   // Miami's label goes left, clear of the Bahamas line
  const capsEl = caps.map((c, i) => { const d = document.createElement('div'); d.dataset.cap = String(i); d.innerHTML = c.html; story.append(d); return { d, c }; });

  // ---- cameras: boxes [x0, y0, x1, y1] of the world, fitted into the free part of the screen
  const ib = geo.islandBox, xs = world.airports.map(a => a.at[0]), ys = world.airports.map(a => a.at[1]);
  const span = Math.max(...xs) - Math.min(...xs), WB = [Math.min(...xs) - span * .05, Math.min(...ys) - span * .06, Math.max(...xs) + span * .05, Math.max(...ys) + span * .12];
  const CAM = [[0, ib], [2.5, ib], [4.1, WB], [T, WB]];
  const camAt = t => {
    let i = 0; while (i < CAM.length - 2 && t > CAM[i + 1][0]) i++;
    const [ta, A] = CAM[i], [tb, B] = CAM[i + 1], u = smooth(clamp((t - ta) / (tb - ta || 1)));
    const la = Math.log(Math.max(A[2] - A[0], A[3] - A[1])), lb = Math.log(Math.max(B[2] - B[0], B[3] - B[1]));
    const k = la === lb ? u : (Math.exp(la + (lb - la) * u) - Math.exp(la)) / (Math.exp(lb) - Math.exp(la));
    const ca = [(A[0] + A[2]) / 2, (A[1] + A[3]) / 2], cb = [(B[0] + B[2]) / 2, (B[1] + B[3]) / 2];
    const sa = (A[2] - A[0]) / (A[3] - A[1]), sb = (B[2] - B[0]) / (B[3] - B[1]), size = Math.exp(la + (lb - la) * u), asp = sa + (sb - sa) * u;
    const w = asp >= 1 ? size : size * asp, h = asp >= 1 ? size / asp : size;
    return [ca[0] + (cb[0] - ca[0]) * k - w / 2, ca[1] + (cb[1] - ca[1]) * k - h / 2, w, h];
  };
  let Wp = 1, Hp = 1, free = [0, 0, 1, 1];
  const measure = () => { const r = svg.getBoundingClientRect(); Wp = r.width || 1; Hp = r.height || 1;
    const base = Wp < 760 ? [16, Hp * .42, Wp - 16, Hp - 50] : [Wp * .4, 60, Wp - Math.max(40, Wp * .05), Hp - 60];
    // 12-14 phones upright: the Atlantic view lives between the header block and the flight-time strip (heights set in CSS)
    const cs = getComputedStyle(root), ft = parseFloat(cs.getPropertyValue('--free-t')), fb = parseFloat(cs.getPropertyValue('--free-b'));
    free0 = base; free1 = Wp < 760 && ft > 0 && fb > 0 ? [24, ft, Wp - 20, Hp - fb] : base; };
  let free0 = free, free1 = free;
  const view = t => { const [x, y, w, h] = camAt(t), u = smooth(clamp((t - 2.5) / 1.6)); free = free0.map((v, i) => v + (free1[i] - v) * u);
    const fw = free[2] - free[0], fh = free[3] - free[1], s = Math.max(w / fw, h / fh);
    return { s, vx: x + w / 2 - (free[0] + free[2]) / 2 * s, vy: y + h / 2 - (free[1] + free[3]) / 2 * s }; };
  const place = (o, V, op) => {
    const x = (o.at[0] - V.vx) / V.s, y = (o.at[1] - V.vy) / V.s;
    if (op > .01) o.d.toggleAttribute('data-left', (!!o.left && !(o.phoneRight && Wp < 760)) || x + o.d.offsetWidth + (Wp < 760 ? 10 : 30) > Wp - (Wp < 760 ? 4 : 12));
    o.d.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; o.d.style.opacity = op.toFixed(3);
    o.d.style.visibility = op > .01 && x > -400 && x < Wp + 400 && y > -120 && y < Hp + 120 ? 'visible' : 'hidden';
  };
  const draw = (e, p) => { e.style.strokeDashoffset = String(1 - p); e.style.opacity = p > 0 ? '1' : '0'; };

  const render = (t, now) => {
    const V = view(t);
    svg.setAttribute('viewBox', `${V.vx} ${V.vy} ${Wp * V.s} ${Hp * V.s}`); svg.style.setProperty('--u', String(V.s));
    // 1 · the island draws itself; Solaire and the places arrive straight away
    const intro = introAt ? clamp((now - introAt) / 1100) : 0, ii = smooth(intro);
    draw(coast, Math.max(ii, win(t, 0, .3))); island.style.opacity = String(Math.max(smooth(clamp((intro - .35) / .65)), win(t, .1, .35))); roads.style.opacity = String(Math.max(smooth(clamp((intro - .6) / .4)), win(t, .2, .45)) * (1 - win(t, 2.5, 2.9)) * .9);
    gWorld.style.opacity = String(win(t, 2.5, 3.5));
    const pv = Math.max(smooth(clamp((intro - .7) / .3)), win(t, .15, .35)), beat = (now / 1600) % 1;
    pin.setAttribute('r', String(V.s * 9 * pv)); ring.setAttribute('r', String(V.s * (9 + 18 * beat) * pv)); ring.style.opacity = String((1 - beat) * .75 * pv);
    const out = 1 - win(t, 2.6, 3.0);
    drives.forEach(({ ln, hd, dot }, i) => { const p = win(t, .3 + i * .1, 1.0 + i * .12); draw(ln, p); ln.style.opacity = String(p > 0 ? out : 0);
      dot.setAttribute('r', String(V.s * 4.5 * win(t, .9 + i * .12, 1.1 + i * .12) * out));
      const on = p > 0 && p < 1; hd.setAttribute('r', on ? String(V.s * 4) : '0'); if (on) { const L = ln.getTotalLength(), pt = ln.getPointAtLength(L * p); hd.setAttribute('cx', pt.x); hd.setAttribute('cy', pt.y); } });
    place(home, V, pv * (1 - win(t, 3.2, 3.6)));
    placeTags.forEach((o, i) => place(o, V, win(t, .9 + i * .12, 1.2 + i * .12) * out));
    if (beachTag) place(beachTag, V, Math.max(smooth(clamp((intro - .8) / .2)), win(t, .4, .6)) * out);
    place(isleTag, V, win(t, 3.3, 3.7));
    // 2 · out over the Atlantic: the lines bow out from the airport; each place arrives with its distance
    flights.forEach((f, i) => { const p = win(t, 3.9 + i * .18, 4.7 + i * .18); draw(f.ln, p); f.dot.setAttribute('r', String(V.s * 5 * win(t, 4.55 + i * .18, 4.75 + i * .18)));
      const on = p > 0 && p < 1, [x0, y0, cx, cy, x1, y1] = f.q; f.hd.setAttribute('r', on ? String(V.s * 4) : '0');
      if (on) { const a = (1 - p) ** 2, b = 2 * p * (1 - p), c = p * p; f.hd.setAttribute('cx', a * x0 + b * cx + c * x1); f.hd.setAttribute('cy', a * y0 + b * cy + c * y1); } });
    aptTags.forEach((o, i) => place(o, V, win(t, 4.6 + i * .18, 4.9 + i * .18)));
    capsEl.forEach(({ d, c }) => { const p = win(t, c.at[0], c.at[0] + .3) * (1 - win(t, c.at[1] - .25, c.at[1])), y = (1 - win(t, c.at[0], c.at[0] + .3)) * 22 - win(t, c.at[1] - .25, c.at[1]) * 14;
      d.style.opacity = p.toFixed(3); d.style.transform = `translateY(${y}px)`; d.style.filter = p < .99 ? `blur(${((1 - p) * 8).toFixed(1)}px)` : 'none'; d.style.visibility = p > .01 ? 'visible' : 'hidden'; });
    if (bar) bar.style.transform = `scaleX(${t / T})`;
    root.toggleAttribute('data-end', t > T * .93);
  };

  // scroll → story time with a short glide; the pin's ring keeps breathing while the section is on screen
  let cur = still ? T : 0, target = cur, raf = 0, seen = true, introAt = still ? -1e9 : 0;
  const read = () => { const r = root.getBoundingClientRect(); seen = r.bottom > 0 && r.top < innerHeight; if (seen && !introAt && r.top < innerHeight * .7) introAt = performance.now(); target = still ? T : clamp(-r.top / Math.max(1, r.height - innerHeight)) * T; };
  const tick = now => { raf = requestAnimationFrame(tick); if (!seen) return; if (introAt < 0) introAt = 1; cur += (target - cur) * .12; if (Math.abs(target - cur) < .0005) cur = target; render(cur, now); };
  const resize = () => { measure(); read(); };
  measure(); read(); render(cur, 0);
  addEventListener('scroll', read, { passive: true }); addEventListener('resize', resize);
  raf = requestAnimationFrame(tick);
  return () => { cancelAnimationFrame(raf); removeEventListener('scroll', read); removeEventListener('resize', resize); };
}
