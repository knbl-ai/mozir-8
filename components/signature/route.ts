// The route of Scroll 1: one orange line lying on the water and the quay, drawn ahead of the viewer by scroll, then along the
// waterfront to the building's door. Each frame is projected with the take's own camera, so the line stays put in the scene.
// intro/path.json: cam = [r11…r33, tx, ty, tz] every `step` frames; way = [film second, x, y]; last = [0–1, x, y] on the ground.
// head, lastAt, start = a take's own timing in place of HEAD, LAST, START (the upright take).
// blocks = the island's three parts on the ground; land = where the dive comes down and the line begins.
export type Route = { head?: number[][]; lastAt?: number[][]; start?: number; step: number; f: number; cam: number[][]; way: number[][]; last: number[][]; blocks: number[][][]; land: number[] };
type P = { x: number; y: number; d: number };
const FPS = 24, NEAR = .035, ORANGE = '#ee6a2b', PEARL = '#fffefb';
const START = 8.8;                                  // the way is drawn from the landing point on (film second of `land`)
// film second → how far along the way the line has been drawn: starts once the camera has come down and flies level over the water; never past what would go behind a tower
const HEAD = [[6.7, 8.8], [7.4, 9.8], [9.2, 13.2], [10.5, 13.8], [13, 15], [15, 16.6], [17.5, 18.8], [18.6, 19.6]];
const LAST = [[24.8, .12], [28.8, 1]];
const along = (k: number[][], t: number) => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) { const u = (t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]); return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * u; } return k[k.length - 1][1]; };
const unit = (v: number) => Math.max(0, Math.min(1, v));

const ease = (v: number) => v * v * (3 - 2 * v);
/** draws on the frame just painted: W = picture width on the canvas, ox / oy = its top left corner */
export function drawRoute(g: CanvasRenderingContext2D, r: Route, frame: number, W: number, H: number, ox: number, oy: number) {
 const t = frame / FPS, k = Math.min(r.cam.length - 1, frame / r.step), i = Math.min(r.cam.length - 2, Math.floor(k)), u = k - i, a = r.cam[i], b = r.cam[i + 1];
 const m = a.map((v, n) => v + (b[n] - v) * u), F = r.f * W, px = W / (H > W ? 1080 : 1920);
 const eye = (x: number, y: number, z = 0) => [m[0] * x + m[1] * y + m[2] * z + m[9], m[3] * x + m[4] * y + m[5] * z + m[10], m[6] * x + m[7] * y + m[8] * z + m[11]];
 const put = (e: number[]): P => ({ x: ox + W / 2 + F * e[0] / e[2], y: oy + H / 2 + F * e[1] / e[2], d: e[2] });
 const leg = (pts: number[][], head: number, alpha: number, min = 3.2) => {
  if (alpha <= 0 || head <= pts[0][0]) return;
  const on: number[][] = [];
  for (let n = 0; n < pts.length; n++) {
   if (pts[n][0] <= head) { on.push(pts[n]); continue; }
   const p = pts[n - 1], q = (head - p[0]) / (pts[n][0] - p[0]); on.push([head, p[1] + (pts[n][1] - p[1]) * q, p[2] + (pts[n][2] - p[2]) * q]); break;
  }
  const wide = (d: number) => Math.max(min * px, Math.min(11 * px, .0032 * F / d));
  g.save(); g.globalAlpha = alpha; g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = ORANGE;
  const clear = H > W ? unit((t - 7.7) / .4) * unit((13.7 - t) / .5) : 0;      // upright: the near end of the line fades while a title stands on the water there
  if (clear > 0) { const f = g.createLinearGradient(0, oy + H * .62, 0, oy + H * .705); f.addColorStop(0, ORANGE); f.addColorStop(1, `rgb(238 106 43 / ${1 - clear})`); g.strokeStyle = f; }
  let prev: number[] | null = null;
  for (const p of on) {
   const e = eye(p[1], p[2]);
   if (prev && (e[2] > NEAR || prev[2] > NEAR)) {
    let A = prev, B = e;                                           // cut the piece that runs under the camera
    const cut = (s: number[], o: number[]) => { const q = (NEAR - s[2]) / (o[2] - s[2]); return s.map((v, n) => v + (o[n] - v) * q); };
    if (A[2] < NEAR) A = cut(A, B); if (B[2] < NEAR) B = cut(B, A);
    const s = put(A), f = put(B); g.lineWidth = wide((s.d + f.d) / 2); g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(f.x, f.y); g.stroke();
   }
   prev = e;
  }
  const h = on[on.length - 1], c = eye(h[1], h[2]);
  if (c[2] > NEAR) {                                               // the head: a ring lying flat on the ground
   const R = Math.max(9 * px, Math.min(20 * px, .011 * F / c[2])) * c[2] / F;
   g.beginPath(); for (let n = 0; n <= 32; n++) { const q = put(eye(h[1] + Math.cos(n * Math.PI / 16) * R, h[2] + Math.sin(n * Math.PI / 16) * R)); if (n) g.lineTo(q.x, q.y); else g.moveTo(q.x, q.y); }
   g.fillStyle = PEARL; g.fill(); g.lineWidth = 3.2 * px; g.strokeStyle = ORANGE; g.stroke();
  }
  g.restore();
 };
 const ring = (R: number) => { for (let n = 0; n <= 72; n++) { const q = put(eye(r.land[0] + Math.cos(n * Math.PI / 36) * R, r.land[1] + Math.sin(n * Math.PI / 36) * R)); if (n) g.lineTo(q.x, q.y); else g.moveTo(q.x, q.y); } g.closePath(); };
 // the mark's orange outline stays on the island while it falls towards us
 const mark = (z: number, alpha: number, color: string, fill = 0) => {
  if (alpha <= 0) return; g.save(); g.strokeStyle = color; g.fillStyle = color; g.lineJoin = 'miter';
  for (const b of r.blocks) {
   const q = b.map(p => eye(p[0], p[1], z)); if (q.some(e => e[2] < .12)) continue;
   g.beginPath(); q.forEach((e, n) => { const v = put(e); if (n) g.lineTo(v.x, v.y); else g.moveTo(v.x, v.y); }); g.closePath();
   if (fill) { g.globalAlpha = alpha * fill; g.fill(); } g.globalAlpha = alpha; g.lineWidth = Math.max(3 * px, Math.min(9 * px, .012 * F / q[0][2])); g.stroke();
  }
  g.restore();
 };
 if (t > 0 && t < 6.4) {
  // the mark lifts off the island and comes up to meet us; the camera passes through its open middle. Three times, one after the other
  const high = -(m[2] * m[9] + m[5] * m[10] + m[8] * m[11]);   // the camera's height over the water
  mark(0, 1 - unit((t - 3.2) / 1.2), ORANGE);
  for (const s of [.15, 1.5, 2.85]) { const k = unit((t - s) / 1.75); if (k > 0 && k < 1) mark(high * (1 - (1 - k) ** 1.5) * .985, unit(k * 5) * unit((1 - k) * 5), ORANGE, .13); }
 }
 const at = eye(r.land[0], r.land[1]), dot = unit((t - 6.5) / .25) * unit((19.4 - t) / .7);
 if (dot > 0 && at[2] > NEAR) { g.save(); g.globalAlpha = dot; g.beginPath(); ring(.012); g.fillStyle = ORANGE; g.fill(); g.restore(); }
 leg(r.way.filter(p => p[0] >= (r.start ?? START)), along(r.head ?? HEAD, t), unit((t - 6.6) / .2) * unit((19.4 - t) / .7));
 leg(r.last, along(r.lastAt ?? LAST, t), unit((t - 24.8) / .4) * unit((30.9 - t) / .8), 5.5);
}
