// A film the scroll plays: any frame, in any order, soon after the page opens. The frames come out of ordinary video files
// (a quarter of the weight of the same frames as pictures), cut into groups of half a second that decode on their own. Groups are
// asked for by byte range, the ones where the visitor is first; a small copy of the film (lo) comes before the full one, so the
// scroll never waits, and the picture turns sharp as the full groups arrive. Browsers without WebCodecs get null from openFilm.
// Files + film.json are made by data/projects/Residence-Signature-Site/site/blockout/scripts/scroll_film.py.
type Stream = { src: string; codec: string; desc?: string; at: number[]; size: number[]; pts: number[] };   // at: where each group starts in the file
type Size = { w: number; h: number; av1: Stream; h264: Stream };
type Index = { frames: number; fps: number; gop: number; sets: Record<string, Size> };
type Tier = { s: Stream; w: number; h: number; data: (Uint8Array | undefined)[]; asked: Uint8Array };
export type Shot = { im: ImageBitmap; i: number; tier: number };

const films: ScrollFilm[] = [];
const LINES = 4;            // requests at a time, for the whole page
const KEEP = 4;             // decoded groups held per film and size (a decoded full frame takes 8 MB)
let busy = 0;

// the next piece the page needs most: films near the screen before the others, small copies before full ones
function pump() {
 while (busy < LINES) {
  let best: { film: ScrollFilm; t: number; g: number } | undefined, low = Infinity;
  for (const [n, film] of films.entries()) { const w = film.wants(); if (w && w.cost + (film.near ? 0 : 1e5 * (n + 1)) < low) { low = w.cost + (film.near ? 0 : 1e5 * (n + 1)); best = { film, ...w }; } }
  if (!best) return;
  busy++; best.film.load(best.t, best.g).finally(() => { busy--; pump(); });
 }
}

export class ScrollFilm {
 near = false; asleep = true;   // asleep: not on the screen yet and the page is still opening
 private at = 0; private dir = 1; private speed = 0; private when = 0; private wait = .3; private work1 = .1;   // speed: groups a second; wait, work1: seconds a full group takes to arrive, to decode
 private live = true; private working = false; private fails = 0;
 private dec: VideoDecoder[] = [];
 private shots: Map<number, (ImageBitmap | undefined)[]>[];   // per size: group → its decoded frames
 private turning: Promise<void>[] = [];
 constructor(private base: string, public ix: Index, private tiers: Tier[]) { this.shots = tiers.map(() => new Map()); films.push(this); }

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

 wants() {
  if (this.fails > 8 || this.asleep) return null;
  const now = Math.floor(this.at / this.ix.gop); const lead = this.speed < .4 ? 0 : Math.min(16, Math.ceil(this.speed * this.wait * 1.2)); let low = Infinity, w: { t: number; g: number; cost: number } | null = null;
  this.tiers.forEach((tier, t) => { for (let g = 0; g < this.groups; g++) if (!tier.asked[g]) {
   const d = (g - now) * this.dir, away = d >= 0 ? d : -d * 2.5;
   // the small copy of what is coming; the full copy from where it can still arrive in time; the small copy of all; all in full
   const cost = away + (t === 0 && this.tiers.length > 1 ? (away < 12 ? 0 : 20) : (d === 0 && !lead ? 1.5 : d < lead ? 300 : d < lead + 6 ? 12 - lead : 200));
   if (cost < low) { low = cost; w = { t, g, cost }; }
  } });
  return w as { t: number; g: number; cost: number } | null;
 }
 async load(t: number, g: number) {
  const { s, data, asked } = this.tiers[t], a = g * this.ix.gop, len = s.size.slice(a, a + this.ix.gop).reduce((x, y) => x + y, 0);
  asked[g] = 1; const t0 = performance.now();
  try {
   const r = await fetch(`${this.base}/${s.src}`, { headers: { Range: `bytes=${s.at[g]}-${s.at[g] + len - 1}` } });
   if (!r.ok) throw new Error(String(r.status));
   const b = new Uint8Array(await r.arrayBuffer());
   data[g] = r.status === 206 ? b : b.slice(s.at[g], s.at[g] + len);
   if (data[g]!.length !== len) { data[g] = undefined; throw new Error('short'); }
   if (t === this.tiers.length - 1) this.wait += ((performance.now() - t0) / 1000 - this.wait) * .3;
   this.work();
  } catch { this.fails++; await new Promise(z => setTimeout(z, 600)); asked[g] = 0; }
 }

 // the groups worth holding, most urgent first: here and the way the visitor is going, then one behind
 private around() {
  const g = Math.floor(this.at / this.ix.gop), k = (this.at % this.ix.gop) / this.ix.gop, d = this.dir, late = d > 0 ? k > .5 : k < .5;
  return (late ? [g + d, g, g + 2 * d, g - d] : [g, g + d, g + 2 * d, g - d]).filter(x => x >= 0 && x < this.groups);
 }
 // one group at a time: a small copy where there is nothing yet, then the full ones
 private next() {
  const list = this.around(), top = this.tiers.length - 1, g = Math.floor(this.at / this.ix.gop), has = (t: number, h: number) => this.shots[t].has(h), got = (t: number, h: number) => !!this.tiers[t].data[h];
  for (const h of [g, g + this.dir]) if (top > 0 && list.includes(h) && !has(top, h) && !has(0, h) && got(0, h)) return { t: 0, g: h };
  if (top > 0 && this.speed * this.work1 > .7) return null;   // a computer that cannot decode the full copy at this speed stays on the small one until the scroll slows
  for (const h of list) if (!has(top, h) && got(top, h)) return { t: top, g: h };
  return null;
 }
 private async work() {
  if (this.working || !this.near) return; this.working = true;
  try { for (let n = this.next(); n && this.live && this.near; n = this.next()) await this.decode(n.t, n.g); }
  catch { this.fails++; this.dec = []; }
  this.working = false;
  if (this.live && this.fails && this.fails < 8 && this.next()) setTimeout(() => this.work(), 100);
 }
 private async decode(t: number, g: number) {
  const { s, w, h, data } = this.tiers[t], { gop, fps } = this.ix, a = g * gop, out: (ImageBitmap | undefined)[] = [], us = 1e6 / fps;
  if (!this.dec[t] || this.dec[t].state === 'closed') {
   this.dec[t] = new VideoDecoder({ output: f => this.take[t]?.(f), error: () => {} });
   this.dec[t].configure({ codec: s.codec, codedWidth: w, codedHeight: h, ...(s.desc ? { description: Uint8Array.from(atob(s.desc), c => c.charCodeAt(0)) } : {}) });
  }
  this.turning = []; this.shots[t].set(g, out); const t0 = performance.now();
  this.take[t] = f => { const i = Math.round(f.timestamp / us) - a; this.turning.push(createImageBitmap(f).then(b => { if (this.live && this.shots[t].get(g) === out) { out[i] = b; } else b.close(); }).finally(() => f.close())); };
  let at = 0;
  for (let i = a; i < Math.min(a + gop, this.ix.frames); i++) { this.dec[t].decode(new EncodedVideoChunk({ type: i === a ? 'key' : 'delta', timestamp: Math.round(s.pts[i] * us), data: data[g]!.subarray(at, at + s.size[i]) })); at += s.size[i]; }
  try { await this.dec[t].flush(); await Promise.all(this.turning); if (t === this.tiers.length - 1) this.work1 += ((performance.now() - t0) / 1000 - this.work1) * .3; } catch (e) { this.shots[t].delete(g); throw e; }
  // let go of what is no longer around
  const list = this.around(), m = this.shots[t], far = (x: number) => (list.includes(x) ? list.indexOf(x) : 100 + Math.abs(x - this.at / gop));
  while (m.size > KEEP) { const x = [...m.keys()].sort((q, y) => far(y) - far(q))[0]; m.get(x)!.forEach(b => b?.close()); m.delete(x); }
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

// big: the screen shows more than the middle size has. AV1 where the browser plays it, H.264 elsewhere.
export async function openFilm(base: string, big: boolean): Promise<ScrollFilm | null> {
 if (typeof VideoDecoder === 'undefined') return null;
 try {
  const r = await fetch(`${base}/film.json`); if (!r.ok) return null;
  const ix: Index = await r.json(), names = ['lo', big || !ix.sets.md ? 'hd' : 'md'].filter(n => ix.sets[n]);
  for (const c of ['av1', 'h264'] as const) {
   const ok = await Promise.all(names.map(n => { const z = ix.sets[n]; return VideoDecoder.isConfigSupported({ codec: z[c].codec, codedWidth: z.w, codedHeight: z.h }).then(q => q.supported, () => false); }));
   if (ok.every(Boolean)) return new ScrollFilm(base, ix, names.map(n => ({ s: ix.sets[n][c], w: ix.sets[n].w, h: ix.sets[n].h, data: [], asked: new Uint8Array(Math.ceil(ix.frames / ix.gop)) })));
  }
 } catch { /* the pictures take over */ }
 return null;
}
