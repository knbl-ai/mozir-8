// A film the scroll plays: any frame, in any order, soon after the page opens. The frames come out of ordinary video data
// (a quarter of the weight of the same frames as pictures), cut into groups of 12 frames that decode on their own. The groups lie in
// small files (parts) that the CDN keeps whole: a byte range of one big file went back to the bucket every time, 0.4 s before its first byte.
// The small copy (lo) of the film on the screen comes first and whole, then the small copies of the films further down, so a fast
// scroll always has a moving picture; the full copy arrives around the visitor and makes it sharp.
// Browsers without WebCodecs get null from openFilm.
// Files + film.json are made by pipeline/signature/web/scroll_film.py in the pipeline repo.
type Stream = { src: string; codec: string; desc?: string; parts: number[]; size: number[]; pts: number[] };   // parts: the first group of each file
type Size = { w: number; h: number; av1: Stream; h264: Stream };
type Index = { frames: number; fps: number; gop: number; sets: Record<string, Size> };
type Tier = { s: Stream; w: number; h: number; data: (Uint8Array | undefined)[]; asked: Uint8Array };   // data: per group; asked: per part
export type Shot = { im: ImageBitmap; i: number; tier: number };

const films: ScrollFilm[] = [];
const LINES = 6, FULL = 3;  // requests at a time, for the whole page; no more than FULL of them when only sharper or later pieces are missing
const KEEP = [6, 4];        // decoded groups held per film: small copy, full copy (a decoded full frame takes 8 MB)
let busy = 0;
let pace = 6e-8;            // seconds this computer takes to decode a group, per pixel of its picture; learned once for all films

// the next file the page needs most (wants() says how much): films near the screen before the others, in the order of the page
function pump() {
 while (busy < LINES) {
  let best: { film: ScrollFilm; t: number; n: number } | undefined, low = Infinity;
  for (const [k, film] of films.entries()) { const w = film.wants(); if (w && w.cost + k * 10 < low) { low = w.cost + k * 10; best = { film, t: w.t, n: w.n }; } }
  if (!best || (low >= 2e4 && busy >= FULL)) return;
  busy++; best.film.load(best.t, best.n).finally(() => { busy--; pump(); });
 }
}

export class ScrollFilm {
 near = false; asleep = true;   // asleep: not on the screen yet and the page is still opening
 private at = 0; private dir = 1; private speed = 0; private when = 0; private wait = .3;   // speed: groups a second; wait: seconds a full group takes to arrive
 private live = true; private working = [false, false]; private fails = 0;
 private dec: VideoDecoder[] = [];
 private shots: Map<number, (ImageBitmap | undefined)[]>[];   // per size: group → its decoded frames
 constructor(private base: string, public ix: Index, private tiers: Tier[]) { this.shots = tiers.map(() => new Map()); films.push(this); }

 get size() { const t = this.tiers[this.tiers.length - 1]; return { w: t.w, h: t.h }; }   // of the full copy
 private get groups() { return Math.ceil(this.ix.frames / this.ix.gop); }
 seek(f: number) { const g = Math.floor(f / this.ix.gop), was = Math.floor(this.at / this.ix.gop); const now = performance.now(), dt = Math.min(.5, (now - this.when) / 1000);
  if (dt > .1) { this.speed += (Math.abs(f - this.from) / this.ix.gop / dt - this.speed) * .4; this.from = f; this.when = now; this.work(); pump(); }
  if (f !== this.at) this.dir = f > this.at ? 1 : -1; this.at = f; if (g !== was) { pump(); this.work(); } }
 start() { if (!this.near) { this.near = true; this.asleep = false; pump(); } this.work(); }

 // far from the screen: the decoded pictures go, the downloaded film stays
 rest() { this.near = false; for (const m of this.shots) { m.forEach(a => a.forEach(b => b?.close())); m.clear(); } }

 // the sharpest picture of this frame that is ready, else the nearest one
 shot(f: number): Shot | null {
  const g = Math.floor(f / this.ix.gop), k = f % this.ix.gop;
  for (let t = this.tiers.length - 1; t >= 0; t--) { const im = this.shots[t].get(g)?.[k]; if (im) return { im, i: f, tier: t }; }
  let best: Shot | null = null, d = Infinity;
  this.shots.forEach((m, tier) => m.forEach((a, h) => a.forEach((im, j) => { const i = h * this.ix.gop + j, e = Math.abs(i - f); if (im && e <= d) { d = e; best = { im, i, tier }; } })));
  return best;
 }

 // steps of 1e4: small copy here · full copy where the visitor stands · the rest of the small copy · full copy around the visitor ·
 // small copy of the other films · the rest of the full copy · the other films in full
 wants() {
  if (this.fails > 8 || this.asleep) return null;
  const now = Math.floor(this.at / this.ix.gop), lead = this.speed < .4 ? 0 : Math.min(16, Math.ceil(this.speed * this.wait * 1.2)); let low = Infinity, w: { t: number; n: number; cost: number } | null = null;
  this.tiers.forEach((tier, t) => tier.s.parts.forEach((a, n) => {
   if (tier.asked[n]) return;
   const z = (tier.s.parts[n + 1] ?? this.groups) - 1, here = now + lead * this.dir * (t ? 1 : 0);
   const d = here < a ? a - here : here > z ? here - z : 0, back = (here < a ? -1 : 1) * this.dir > 0 && d > 0, away = back ? d * 2.5 : d;
   const small = t === 0 && this.tiers.length > 1, still = away === 0 && this.speed < .4;
   const step = this.near ? (small ? (d <= 6 ? 0 : 1.5) : still ? 1 : away <= 8 ? 2 : 4) : small ? 3 : 5;
   const cost = step * 1e4 + away;
   if (cost < low) { low = cost; w = { t, n, cost }; }
  }));
  return w as { t: number; n: number; cost: number } | null;
 }
 async load(t: number, n: number) {
  const { s, data, asked } = this.tiers[t], { gop } = this.ix, a = s.parts[n], z = s.parts[n + 1] ?? this.groups;
  asked[n] = 1; const t0 = performance.now();
  try {
   const r = await fetch(`${this.base}/${s.src}-${n}.mp4`, { priority: t === 0 && this.near ? 'high' : 'low' }); if (!r.ok) throw new Error(String(r.status));
   const b = new Uint8Array(await r.arrayBuffer()), got: Uint8Array[] = []; let at = 0;
   for (let g = a; g < z; g++) { const len = s.size.slice(g * gop, (g + 1) * gop).reduce((x, y) => x + y, 0); got.push(b.subarray(at, at + len)); at += len; }
   if (at !== b.length) throw new Error('length');
   got.forEach((x, i) => { data[a + i] = x; });
   if (t === this.tiers.length - 1) this.wait += ((performance.now() - t0) / 1000 - this.wait) * .3;
   this.fails = Math.max(0, this.fails - 1); this.work();
  } catch { this.fails++; await new Promise(z => setTimeout(z, 600)); asked[n] = 0; }
 }

 // the groups worth holding, most urgent first: here and the way the visitor is going, then one behind
 private around(t: number) {
  const g = Math.floor(this.at / this.ix.gop), k = (this.at % this.ix.gop) / this.ix.gop, d = this.dir, late = d > 0 ? k > .5 : k < .5;
  return [...(late ? [g + d, g, g + 2 * d] : [g, g + d, g + 2 * d]), ...(t === 0 && KEEP[0] > 4 ? [g + 3 * d, g + 4 * d] : []), g - d].filter(x => x >= 0 && x < this.groups);
 }
 // the small copy fills what the full one does not have yet; the full copy waits while this computer cannot decode it at the speed of the scroll
 private next(t: number) {
  const top = this.tiers.length - 1;
  if (t === top && top > 0 && this.next(0) >= 0) return -1;   // the moving picture first, also on the processor
  if (t === top && top > 0 && this.speed * pace * this.tiers[t].w * this.tiers[t].h > .6) return -1;
  for (const h of this.around(t)) if (!this.shots[t].has(h) && this.tiers[t].data[h] && !(t < top && this.shots[top].has(h))) return h;
  return -1;
 }
 // each copy has its own line, so a slow full group never holds up the small one
 private work() { for (let t = 0; t < this.tiers.length; t++) this.run(t); }
 private async run(t: number) {
  if (this.working[t] || !this.near) return; this.working[t] = true;
  try { for (let g = this.next(t); g >= 0 && this.live && this.near; g = this.next(t)) await this.decode(t, g); }
  catch { this.fails++; delete this.dec[t]; }
  this.working[t] = false; if (t === 0 && this.tiers.length > 1 && this.live) this.run(this.tiers.length - 1);
  if (this.live && this.fails && this.fails < 8 && this.next(t) >= 0) setTimeout(() => this.run(t), 100);
 }
 private async decode(t: number, g: number) {
  const { s, w, h, data } = this.tiers[t], { gop, fps } = this.ix, a = g * gop, out: (ImageBitmap | undefined)[] = [], us = 1e6 / fps;
  if (!this.dec[t] || this.dec[t].state === 'closed') {
   this.dec[t] = new VideoDecoder({ output: f => this.take[t]?.(f), error: () => {} });
   this.dec[t].configure({ codec: s.codec, codedWidth: w, codedHeight: h, ...(s.desc ? { description: Uint8Array.from(atob(s.desc), c => c.charCodeAt(0)) } : {}) });
  }
  const turning: Promise<void>[] = []; this.shots[t].set(g, out); const t0 = performance.now();
  this.take[t] = f => { const i = Math.round(f.timestamp / us) - a; turning.push(createImageBitmap(f).then(b => { if (this.live && this.shots[t].get(g) === out) { out[i] = b; } else b.close(); }).finally(() => f.close())); };
  let at = 0;
  for (let i = a; i < Math.min(a + gop, this.ix.frames); i++) { this.dec[t].decode(new EncodedVideoChunk({ type: i === a ? 'key' : 'delta', timestamp: Math.round(s.pts[i] * us), data: data[g]!.subarray(at, at + s.size[i]) })); at += s.size[i]; }
  try { await this.dec[t].flush(); await Promise.all(turning); if (t === this.tiers.length - 1) pace += ((performance.now() - t0) / 1000 / (w * h) - pace) * .3; } catch (e) { this.shots[t].delete(g); throw e; }
  // let go of what is no longer around
  const list = this.around(t), m = this.shots[t], far = (x: number) => (list.includes(x) ? list.indexOf(x) : 100 + Math.abs(x - this.at / gop));
  while (m.size > KEEP[Math.min(1, t)]) { const x = [...m.keys()].sort((q, y) => far(y) - far(q))[0]; m.get(x)!.forEach(b => b?.close()); m.delete(x); }
 }
 private from = 0;
 private take: ((f: VideoFrame) => void)[] = [];

 close() {
  this.live = false; films.splice(films.indexOf(this), 1);
  for (const d of this.dec) if (d && d.state !== 'closed') d.close();
  for (const m of this.shots) { m.forEach(a => a.forEach(b => b?.close())); m.clear(); }
 }
}

// near the screen a film is decoded and comes first in line; elsewhere it only downloads, after the others
export function follow(film: ScrollFilm, el: Element) {
 const io = new IntersectionObserver(es => { if (es[es.length - 1].isIntersecting) film.start(); else film.rest(); }, { rootMargin: '100% 0px' });
 const later = setTimeout(() => { film.asleep = false; pump(); }, 4000);
 io.observe(el); return () => { io.disconnect(); clearTimeout(later); };
}

// does this device play the stream with its video chip? AV1 is the lighter file, but many computers can only decode it on the processor
const chip = async (z: Size, c: 'av1' | 'h264', fps: number) => {
 try { return (await navigator.mediaCapabilities.decodingInfo({ type: 'file', video: { contentType: `video/mp4; codecs="${z[c].codec}"`, width: z.w, height: z.h, bitrate: 6e6, framerate: fps } })).powerEfficient; } catch { return false; }
};
// big: the screen shows more than the middle size has; a slow line or little memory gets the middle size anyway.
export async function openFilm(base: string, big: boolean): Promise<ScrollFilm | null> {
 if (typeof VideoDecoder === 'undefined') return null;
 try {
  const r = await fetch(`${base}/film.json`); if (!r.ok) return null;
  const ix: Index = await r.json(), nav = navigator as Navigator & { connection?: { saveData?: boolean; downlink?: number }; deviceMemory?: number };
  const weak = nav.connection?.saveData || (nav.connection?.downlink ?? 10) < 3 || (nav.deviceMemory ?? 8) < 4;
  const names = ['lo', ((big && !weak) || !ix.sets.md) && ix.sets.hd ? 'hd' : 'md'].filter(n => ix.sets[n]), top = ix.sets[names[names.length - 1]];
  const [a, h] = await Promise.all([chip(top, 'av1', ix.fps), chip(top, 'h264', ix.fps)]);
  for (const c of !a && h ? ['h264', 'av1'] as const : ['av1', 'h264'] as const) {
   const ok = await Promise.all(names.map(n => { const z = ix.sets[n]; return VideoDecoder.isConfigSupported({ codec: z[c].codec, codedWidth: z.w, codedHeight: z.h }).then(q => q.supported, () => false); }));
   if (ok.every(Boolean)) return new ScrollFilm(base, ix, names.map(n => ({ s: ix.sets[n][c], w: ix.sets[n].w, h: ix.sets[n].h, data: [], asked: new Uint8Array(ix.sets[n][c].parts.length) })));
  }
 } catch { /* the pictures take over */ }
 return null;
}
