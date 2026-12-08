// @ts-nocheck
// The Louvre Residences location map: a pinned story moved by scroll (no snapping, no auto-scroll), one SVG whose viewBox
// is the camera, HTML labels placed in screen pixels (Solaire's engine, three movements instead of two):
//   1 · the Cultural District, close: Saadiyat's shore draws itself, the streets and buildings arrive, the museums'
//       footprints fill in gold one after another, the residences pinned large; the walk to the Louvre draws; every place
//       with its minutes
//   2 · the view draws back to Abu Dhabi: drives along the real roads to the Corniche, the Grand Mosque, Yas Island and
//       Zayed International; then further back up the coast, the drive to Dubai
//   3 · out to the world: from Zayed International (AUH) the lines bow out to the far airports, hours by air
// Data: map/geo.json (the district, the city and the coast, OpenStreetMap + OSRM) and map/world.json (Natural Earth land,
// OSRM drives, airports), one frame: metres from the plot centroid, x east, y south
// (pipeline/signature/locmap/louvre_geo.py, louvre_world.py). Styling: map.module.css (data-k / data-l / data-side).
const NS = 'http://www.w3.org/2000/svg';
export const T = 5.3;   // admin 2026-12-07: the story ends on the city drives (airport, mosque, Yas, Corniche); no Dubai, no world
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = t => t * t * (3 - 2 * t);
const win = (t, a, b) => smooth(clamp((t - a) / (b - a)));
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

export type Cap = { at: [number, number]; html: string };
export type Copy = {
  home: [string, string, string];                 // the residences' label: small caps over, big name, gold line under
  extra: Record<string, string>;                  // a place's own line under its time (e.g. Mamsha's beach)
  side: Record<string, 'r' | 'l' | 't' | 'b'>;    // where each label sits from its point (ids: places, drives, airport codes)
  sidePhone?: Record<string, 'r' | 'l' | 't' | 'b' | 'bl'>;   // the phone's own, where the desktop's would collide ('bl': below, to the left)
  short?: Record<string, string>;                 // a shorter name for the phone, where the labels carry names only
  off?: Record<string, number>;                   // extra px between a point and its label (to clear a road drawn there)
  abuDhabi: string;                               // the world view's name at AUH
};

export function mountMap(root: HTMLElement, geo: any, world: any, caps: Cap[], copy: Copy, still: boolean): () => void {
  const q = k => root.querySelector(`[data-m="${k}"]`);
  const svg = q('svg'), labels = q('labels'), story = q('story'), bar = q('bar');
  const el = (g, tag, at = {}) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); g.appendChild(e); return e; };
  svg.replaceChildren(); labels.replaceChildren(); story.replaceChildren();
  const P = geo.pin;

  // ---- layers, bottom to top: the world, the coast to Dubai, the city, the district; drives, flights; the pin
  // (every land is a fill without outline plus its coastline apart, so the frames' straight cuts never show)
  const gWorld = el(svg, 'g'); el(gWorld, 'path', { 'data-k': 'land', d: world.land }); el(gWorld, 'path', { 'data-k': 'shore', d: world.coast });
  const gFar = el(svg, 'g'); el(gFar, 'path', { 'data-k': 'land', d: geo.land.far }); el(gFar, 'path', { 'data-k': 'shore', d: geo.coast.far });
  const rFar = el(svg, 'path', { 'data-k': 'rfar', d: geo.roads.far }), rCity = el(svg, 'path', { 'data-k': 'rcity', d: geo.roads.city });
  const gClose = el(svg, 'g');
  el(gClose, 'path', { 'data-k': 'land', d: geo.land.close });
  const coast = el(gClose, 'path', { 'data-k': 'coast', d: geo.coast.close, pathLength: 1 });
  const gDetail = el(gClose, 'g');
  for (const [k, d] of [['green', geo.green], ['beach', geo.beach], ['water', geo.water], ['rfoot', geo.roads.foot], ['rminor', geo.roads.minor], ['rmajor', geo.roads.major], ['bld', geo.buildings]]) el(gDetail, 'path', { 'data-k': k, d });
  const plot = el(gClose, 'path', { 'data-k': 'plot', d: geo.plot });
  const fps = geo.places.map(p => p.fp ? el(gClose, 'path', { 'data-k': 'museum', d: p.fp }) : null);
  const louvre = geo.places.find(p => p.foot);
  const walk = louvre && el(gClose, 'path', { 'data-k': 'walk', d: louvre.foot.d, pathLength: 1 });

  const gDrive = el(svg, 'g');
  const drives = world.drives.map(dr => ({ dr, ln: el(gDrive, 'path', { 'data-k': 'drive', d: dr.d, pathLength: 1 }), hd: el(gDrive, 'circle', { 'data-k': 'head', r: 0 }),
    dot: el(gDrive, 'circle', { 'data-k': 'place', cx: dr.at[0], cy: dr.at[1], r: 0 }) }));
  const city = drives.filter(o => o.dr.id !== 'dubai'), dubai = drives.find(o => o.dr.id === 'dubai');
  const auh = world.airports[0];
  const gFly = el(svg, 'g');
  const flights = world.airports.slice(1).map((a, i) => {
    const [x0, y0] = auh.at, [x1, y1] = a.at, dx = x1 - x0, dy = y1 - y0;
    const k = { LHR: -.16, CDG: .1, SVO: -.1, RUH: -.14, BOM: .16 }[a.code] ?? .12;   // the bow: London's north of Paris's; Riyadh's and Mumbai's north, clear of the name under AUH
    const cx = (x0 + x1) / 2 + dy * k, cy = (y0 + y1) / 2 - dx * k;
    return { a, q: [x0, y0, cx, cy, x1, y1], ln: el(gFly, 'path', { 'data-k': 'flight', d: `M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}`, pathLength: 1 }),
      dot: el(gFly, 'circle', { 'data-k': 'apt', cx: x1, cy: y1, r: 0 }), hd: el(gFly, 'circle', { 'data-k': 'head', r: 0 }) };
  });
  const ring = el(svg, 'circle', { 'data-k': 'ring', cx: P[0], cy: P[1], r: 0 }), pin = el(svg, 'circle', { 'data-k': 'pin', cx: P[0], cy: P[1], r: 0 });

  // ---- labels (HTML over the map): place name large, time small below
  // a label: its place's id picks its side (desktop, or the phone's own), its short name on a phone, its extra offset
  const all = [];
  const mins = (n, how, about = false) => `${about ? 'about ' : ''}<b>${n}</b> min ${how}`;
  const name = (id, full) => `<p><span data-n="full">${esc(full)}</span><span data-n="short">${esc(copy.short?.[id] || full)}</span></p>`;
  const label = (cls, id, html, at, half = null) => { const d = document.createElement('div'); d.setAttribute('data-l', cls); d.innerHTML = html; labels.append(d);
    const o = { d, id, at, half, side: 'r', extra: copy.off?.[id] || 0 }; all.push(o); return o; };
  const home = label('home', 'home', `<p>${esc(copy.home[0])}</p><p>${esc(copy.home[1])}</p><p>${esc(copy.home[2])}</p>`, P);
  const near = geo.places.map(p => {
    const t = p.foot ? `${mins(p.foot.min, 'on foot')} · ${p.car.min} by car` : mins(p.car.min, 'by car');
    const x = copy.extra[p.id] ? `<p>${esc(copy.extra[p.id])}</p>` : '';
    return label('place', p.id, `${name(p.id, p.name)}<p>${t}</p>${x}`, p.at, p.half || null);
  });
  const cityTags = city.map(({ dr }) => label('place', dr.id, `${name(dr.id, dr.name)}<p>${mins(dr.min, 'by car', dr.about)}</p>`, dr.at));
  const dubaiTag = dubai && label('place', 'dubai', `${name('dubai', dubai.dr.name)}<p>${mins(dubai.dr.min, 'by car')}</p>`, dubai.dr.at);
  const auhTag = label('isle', 'AUH', esc(copy.abuDhabi), auh.at);
  const hrs = h => `${Math.floor(h)}${h % 1 ? '½' : ''}`;   // estimated flight time (louvre_world.py), to the half hour
  const aptTags = flights.map(f => label('apt', f.a.code, `${name(f.a.code, f.a.name)}<p>about <b>${hrs(f.a.h)}</b> h flight</p>`, f.a.at));
  const sides = () => all.forEach(o => { o.side = (phone && copy.sidePhone?.[o.id]) || copy.side[o.id] || 'r'; o.d.setAttribute('data-side', o.side);
    if (o.extra) o.d.style.setProperty('--off', `${o.extra}px`); });
  const capsEl = caps.map(c => { const d = document.createElement('div'); d.innerHTML = c.html; story.append(d); return { d, c }; });

  // ---- cameras: boxes [x0, y0, x1, y1] of the world, fitted into the free part of the screen
  const fit = (pts, [l, t, r, b]) => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
    return [Math.min(...xs) - w * l, Math.min(...ys) - h * t, Math.max(...xs) + w * r, Math.max(...ys) + h * b]; };
  const CB = fit([P, ...geo.places.map(p => p.at)], [.14, .12, .14, .12]);
  const AB = fit([P, ...city.map(o => o.dr.at)], [.12, .2, .3, .2]);          // room on the right for the airport's name
  const DB = fit([P, ...drives.map(o => o.dr.at)], [.12, .12, .12, .12]);
  const WB = fit(world.airports.map(a => a.at), [.07, .12, .1, .12]), WBp = fit(world.airports.map(a => a.at), [.2, .12, .2, .12]);   // a phone: room for London's and Mumbai's names
  let CAM = [];
  const cams = () => { const W_ = phone ? WBp : WB; CAM = [[0, CB], [2.5, CB], [3.5, AB], [T, AB]]; void W_; void DB; };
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
  let Wp = 1, Hp = 1, free = [0, 0, 1, 1], phone = false;
  const measure = () => { const r = svg.getBoundingClientRect(); Wp = r.width || 1; Hp = r.height || 1; phone = Wp < 760;
    // a phone: the story text on top, the map under its tallest caption
    const capH = phone ? Math.max(0, ...capsEl.map(({ d }) => d.offsetHeight)) + story.getBoundingClientRect().top - svg.getBoundingClientRect().top : 0;
    free = phone ? [28, Math.max(Hp * .4, capH + 40), Wp - 28, Hp - 80] : [Wp * .42, 110, Wp - Math.max(150, Wp * .1), Hp - 90]; sides(); cams();
    svg.style.setProperty('--fade', `${free[1].toFixed(0)}px`); };   // a phone: the map fades out above its free part (map.module.css)
  const view = t => { const [x, y, w, h] = camAt(t), fw = free[2] - free[0], fh = free[3] - free[1], s = Math.max(w / fw, h / fh);
    return { s, vx: x + w / 2 - (free[0] + free[2]) / 2 * s, vy: y + h / 2 - (free[1] + free[3]) / 2 * s }; };
  const place = (o, V, op) => {
    const x = (o.at[0] - V.vx) / V.s, y = (o.at[1] - V.vy) / V.s;
    if (op > .01 && o.side === 'r') o.d.toggleAttribute("data-flip", x + o.d.offsetWidth + 16 > Wp - 6);
    if (op > .01 && o.side === 'l') o.d.toggleAttribute("data-flip", x - o.d.offsetWidth - 16 < 6);
    if (o.half) o.d.style.setProperty('--off', `${Math.max(phone ? 8 : 14, o.half[o.side === 't' || o.side === 'b' ? 1 : 0] / V.s + (phone ? 5 : 8)).toFixed(1)}px`);   // beside the footprint, not on it
    o.d.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; o.d.style.opacity = op.toFixed(3);
    o.d.style.visibility = op > .01 && x > -400 && x < Wp + 400 && y > -160 && y < Hp + 160 ? 'visible' : 'hidden';
  };
  const draw = (e, p) => { e.style.strokeDashoffset = String(1 - p); e.style.opacity = p > 0 ? '1' : '0'; };
  const fade = (e, v) => { e.style.opacity = v.toFixed(3); e.style.visibility = v > .005 ? 'visible' : 'hidden'; };

  const render = (t, now) => {
    const V = view(t);
    svg.setAttribute('viewBox', `${V.vx} ${V.vy} ${Wp * V.s} ${Hp * V.s}`); svg.style.setProperty('--u', String(V.s));
    const intro = introAt ? clamp((now - introAt) / 1200) : 0, ii = smooth(intro), at = (a, b) => Math.max(smooth(clamp((intro - a) / (b - a))), 0);
    // 1 · the district: the shore draws, the ground and the streets arrive, the museums fill in one after another
    const closeOut = 1 - win(t, 3.0, 3.4), detailOut = 1 - win(t, 2.55, 3.0);
    draw(coast, Math.max(ii, win(t, 0, .3)));
    fade(gClose, closeOut);
    fade(gDetail, Math.max(at(.3, .8), win(t, .05, .3)) * detailOut);
    plot.style.opacity = String(Math.max(at(.5, 1), win(t, .1, .3)) * detailOut);
    fps.forEach((f, i) => f && fade(f, Math.max(at(.55 + i * .07, .8 + i * .07), win(t, .15 + i * .1, .4 + i * .1)) * detailOut));
    if (walk) { const p = Math.max(at(.75, 1), win(t, .3, .9)); draw(walk, p); walk.style.opacity = String(p > 0 ? detailOut : 0); }
    const pv = Math.max(at(.6, 1), win(t, .1, .3)), beat = (now / 1600) % 1;
    pin.setAttribute('r', String(V.s * 9 * pv)); ring.setAttribute('r', String(V.s * (9 + 18 * beat) * pv)); ring.style.opacity = String((1 - beat) * .75 * pv);
    place(home, V, pv);
    near.forEach((o, i) => place(o, V, Math.max(at(.65 + i * .06, .95 + i * .06), win(t, .2 + i * .1, .45 + i * .1)) * (1 - win(t, 2.45, 2.75))));
    // 2 · Abu Dhabi: the city's land under the district, drives along the roads, then the coast up to Dubai
    fade(gFar, win(t, 2.5, 2.9)); fade(gWorld, win(t, 2.5, 2.9));
    fade(rCity, win(t, 2.8, 3.3) * (1 - win(t, 5.2, 5.7))); fade(rFar, 0);
    const cityOut = 1, drivesOut = 1;
    city.forEach(({ ln, hd, dot }, i) => { const p = win(t, 3.4 + i * .18, 4.3 + i * .18); draw(ln, p); ln.style.opacity = String(p > 0 ? drivesOut : 0);
      dot.setAttribute('r', String(V.s * 4.5 * win(t, 4.1 + i * .18, 4.3 + i * .18) * drivesOut));
      const on = p > 0 && p < 1; hd.setAttribute('r', on ? String(V.s * 4) : '0'); if (on) { const L = ln.getTotalLength(), pt = ln.getPointAtLength(L * p); hd.setAttribute('cx', pt.x); hd.setAttribute('cy', pt.y); } });
    cityTags.forEach((o, i) => place(o, V, win(t, 4.15 + i * .18, 4.4 + i * .18) * cityOut));
    if (dubai) { const { ln, hd, dot } = dubai, p = win(t, 5.8, 6.6); draw(ln, p); ln.style.opacity = String(p > 0 ? drivesOut : 0);
      dot.setAttribute('r', String(V.s * 5 * win(t, 6.45, 6.65) * drivesOut));
      const on = p > 0 && p < 1; hd.setAttribute('r', on ? String(V.s * 4) : '0'); if (on) { const L = ln.getTotalLength(), pt = ln.getPointAtLength(L * p); hd.setAttribute('cx', pt.x); hd.setAttribute('cy', pt.y); }
      place(dubaiTag, V, win(t, 6.45, 6.7)); }
    // 3 · the world (flights) is off (admin 2026-12-07); its layers stay unreached past T
    place(auhTag, V, win(t, 7.5, 7.9));
    flights.forEach((f, i) => { const p = win(t, 7.9 + i * .16, 8.7 + i * .16); draw(f.ln, p); f.dot.setAttribute('r', String(V.s * 5 * win(t, 8.55 + i * .16, 8.75 + i * .16)));
      const on = p > 0 && p < 1, [x0, y0, cx, cy, x1, y1] = f.q; f.hd.setAttribute('r', on ? String(V.s * 4) : '0');
      if (on) { const a = (1 - p) ** 2, b = 2 * p * (1 - p), c = p * p; f.hd.setAttribute('cx', a * x0 + b * cx + c * x1); f.hd.setAttribute('cy', a * y0 + b * cy + c * y1); } });
    aptTags.forEach((o, i) => place(o, V, win(t, 8.6 + i * .16, 8.9 + i * .16)));
    capsEl.forEach(({ d, c }) => { const p = win(t, c.at[0], c.at[0] + .3) * (1 - win(t, c.at[1] - .25, c.at[1])), y = (1 - win(t, c.at[0], c.at[0] + .3)) * 22 - win(t, c.at[1] - .25, c.at[1]) * 14;
      d.style.opacity = p.toFixed(3); d.style.transform = `translateY(${y}px)`; d.style.filter = p < .99 ? `blur(${((1 - p) * 8).toFixed(1)}px)` : 'none'; d.style.visibility = p > .01 ? 'visible' : 'hidden'; });
    if (bar) bar.style.transform = `scaleX(${t / T})`;
    root.toggleAttribute('data-end', t > T * .95);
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
