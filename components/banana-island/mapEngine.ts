// @ts-nocheck
// The villa's location map, after Solaire's mapEngine.ts: a pinned story moved by scroll (no snapping), one SVG whose viewBox
// is the camera, HTML labels placed in screen pixels. Two movements:
//   1 · Banana Island close: the lagoon around it, the villa pinned on the island, the waters named
//   2 · the view draws back over Lagos; the drives to Ikoyi, Victoria Island, Lekki, Lagos Island and the airport draw along
//       the real roads, each place with its minutes
// Data: map/geo.json (pipeline/signature/web/villa_geo.py: OpenStreetMap water + main roads, OSRM drives), metres from the
// villa pin, x east, y south.
const NS = 'http://www.w3.org/2000/svg';
const T = 6;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = t => t * t * (3 - 2 * t);
const win = (t, a, b) => smooth(clamp((t - a) / (b - a)));
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

export type Cap = { at: [number, number]; html: string };

export function mountMap(root: HTMLElement, geo: any, caps: Cap[], still: boolean): () => void {
  const q = k => root.querySelector(`[data-m="${k}"]`);
  const svg = q('svg'), labels = q('labels'), story = q('story'), bar = q('bar');
  const el = (g, tag, at = {}) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); g.appendChild(e); return e; };
  svg.replaceChildren(); labels.replaceChildren(); story.replaceChildren();

  const water = el(svg, 'path', { 'data-k': 'water', d: geo.water });
  const roads = el(svg, 'path', { 'data-k': 'roads', d: geo.roads });
  const gDrive = el(svg, 'g');
  const drives = geo.drives.map(dr => ({ dr, ln: el(gDrive, 'path', { 'data-k': 'drive', d: dr.d, pathLength: 1 }), hd: el(gDrive, 'circle', { 'data-k': 'head', r: 0 }),
    dot: el(gDrive, 'circle', { 'data-k': 'place', cx: dr.at[0], cy: dr.at[1], r: 0 }) }));
  const P = geo.pin;
  const ring = el(svg, 'circle', { 'data-k': 'ring', cx: P[0], cy: P[1], r: 0 }), pin = el(svg, 'circle', { 'data-k': 'pin', cx: P[0], cy: P[1], r: 0 });

  const label = (cls, html, at, left = false) => { const d = document.createElement('div'); d.setAttribute('data-l', cls); d.innerHTML = html; labels.append(d); return { d, at, left }; };
  const home = label('home', '<p>Banana Island Villa</p><p>On the lagoon</p>', P);
  const waters = geo.labels.map(l => label('water', esc(l.name), l.at));
  const places = drives.map(({ dr }) => label('place', `<p>${esc(dr.name)}</p><p>about <b>${dr.min}</b> min by car</p>`, dr.at, dr.id === 'ikoyi' || dr.id === 'marina'));
  const capsEl = caps.map(c => { const d = document.createElement('div'); d.innerHTML = c.html; story.append(d); return { d, c }; });

  const CAM = [[0, geo.near], [2.4, geo.near], [4.0, geo.wide], [T, geo.wide]];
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
    free = Wp < 760 ? [16, Hp * .5, Wp - 16, Hp - 50] : [Wp * .38, 50, Wp - Math.max(40, Wp * .05), Hp - 50]; };
  const view = t => { const [x, y, w, h] = camAt(t), fw = free[2] - free[0], fh = free[3] - free[1], s = Math.max(w / fw, h / fh);
    return { s, vx: x + w / 2 - (free[0] + free[2]) / 2 * s, vy: y + h / 2 - (free[1] + free[3]) / 2 * s }; };
  const place = (o, V, op) => {
    const x = (o.at[0] - V.vx) / V.s, y = (o.at[1] - V.vy) / V.s;
    if (op > .01) o.d.toggleAttribute('data-left', !!o.left || x + o.d.offsetWidth + 30 > Wp - 12);
    o.d.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; o.d.style.opacity = op.toFixed(3);
    o.d.style.visibility = op > .01 && x > -400 && x < Wp + 400 && y > -120 && y < Hp + 120 ? 'visible' : 'hidden';
  };
  const draw = (e, p) => { e.style.strokeDashoffset = String(1 - p); e.style.opacity = p > 0 ? '1' : '0'; };

  const render = (t, now) => {
    const V = view(t);
    svg.setAttribute('viewBox', `${V.vx} ${V.vy} ${Wp * V.s} ${Hp * V.s}`); svg.style.setProperty('--u', String(V.s));
    const intro = introAt ? clamp((now - introAt) / 1100) : 0;
    water.style.opacity = String(Math.max(smooth(intro), win(t, 0, .3)));
    roads.style.opacity = String(Math.max(smooth(clamp((intro - .4) / .6)), win(t, .1, .4)) * .9);
    const pv = Math.max(smooth(clamp((intro - .6) / .4)), win(t, .1, .3)), beat = (now / 1600) % 1;
    pin.setAttribute('r', String(V.s * 9 * pv)); ring.setAttribute('r', String(V.s * (9 + 18 * beat) * pv)); ring.style.opacity = String((1 - beat) * .75 * pv);
    place(home, V, pv * (1 - win(t, 2.6, 3.2)));
    waters.forEach((o, i) => place(o, V, i === 2 ? win(t, .3, .6) * (1 - win(t, 2.8, 3.3)) : Math.max(win(t, .3, .6), 0)));
    drives.forEach(({ dr, ln, hd, dot }, i) => { const a = 3.6 + i * .2, p = win(t, a, a + .9); draw(ln, p);
      dot.setAttribute('r', String(V.s * 4.5 * win(t, a + .8, a + .95)));
      const on = p > 0 && p < 1; hd.setAttribute('r', on ? String(V.s * 4) : '0'); if (on) { const L = ln.getTotalLength(), pt = ln.getPointAtLength(L * p); hd.setAttribute('cx', pt.x); hd.setAttribute('cy', pt.y); } });
    places.forEach((o, i) => place(o, V, win(t, 4.3 + i * .15, 4.6 + i * .15)));
    capsEl.forEach(({ d, c }) => { const p = win(t, c.at[0], c.at[0] + .3) * (1 - win(t, c.at[1] - .25, c.at[1])), y = (1 - win(t, c.at[0], c.at[0] + .3)) * 22 - win(t, c.at[1] - .25, c.at[1]) * 14;
      d.style.opacity = p.toFixed(3); d.style.transform = `translateY(${y}px)`; d.style.filter = p < .99 ? `blur(${((1 - p) * 8).toFixed(1)}px)` : 'none'; d.style.visibility = p > .01 ? 'visible' : 'hidden'; });
    if (bar) bar.style.transform = `scaleX(${t / T})`;
    root.toggleAttribute('data-end', t > T * .93);
  };

  let cur = still ? T : 0, target = cur, raf = 0, seen = true, introAt = still ? -1e9 : 0;
  const read = () => { const r = root.getBoundingClientRect(); seen = r.bottom > 0 && r.top < innerHeight; if (seen && !introAt && r.top < innerHeight * .7) introAt = performance.now(); target = still ? T : clamp(-r.top / Math.max(1, r.height - innerHeight)) * T; };
  const tick = now => { raf = requestAnimationFrame(tick); if (!seen) return; if (introAt < 0) introAt = 1; cur += (target - cur) * .12; if (Math.abs(target - cur) < .0005) cur = target; render(cur, now); };
  const resize = () => { measure(); read(); };
  measure(); read(); render(cur, 0);
  addEventListener('scroll', read, { passive: true }); addEventListener('resize', resize);
  raf = requestAnimationFrame(tick);
  return () => { cancelAnimationFrame(raf); removeEventListener('scroll', read); removeEventListener('resize', resize); };
}
