'use client';
// BARON Tel Aviv (HaBaron Hirsh 1-3-5): the three buildings as they stand → one building that turns → its homes.
// Hero: the three buildings in the real drone photos of the site, 4 views a quarter turn apart (drag or arrows; hero.json:
// per view a box and a roof anchor per building, 2560×1440 space).
// Building: a ring of 360 frames (1° each) of one building (all three are identical; frames.json: per frame the outline of every
// unit slot and the building's box, 1600×900 space). Frame 0 looks from the hero's direction, so the zoom from the hero
// lands on the same view of the chosen building. Beside the building, the home panel is the shared apartment widget
// (components/building: facts, Film / Images / Plan / 3D tabs, MediaPanel), laid out like the apartment pages (apt-package).
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Box, Check, ChevronLeft, ChevronRight, Images, LayoutPanelLeft, List, MoveHorizontal, Pin, Play, Share2, X } from 'lucide-react';
import MediaPanel, { type MediaTab } from '@/components/building/MediaPanel';
import PlanLightbox from '@/components/building/PlanLightbox';
import SegmentedControl from '@/components/building/SegmentedControl';
import { explorerText } from '@/components/building/strings';
import es from '@/components/building/explorer.module.css';
import BaronLogo from './BaronLogo';
import { LANGUAGES, LANG_PARAM, setLang, useLang, usePageLangs } from '@/lib/i18n';
import { useFrameSequence } from '@/components/building/useFrameSequence';
import { film } from '@/components/landing/media';
import type { ResolvedMedia, Residence } from '@/content/projects';
import ApartmentPage from '@/components/apartment/ApartmentPage';
import type { ApartmentPageData } from '@/content/apartment-page';
import { ARTICLE, aboutOf, BUILDINGS, EASE, HERO_TURN, PROJECT, RING, STILLS, family, hasVisuals, mediaOf, offered, unitAt, unitById, unitsOf, type BuildingNo, type L, type Unit } from '@/content/projects/habaron-hirsh-1-3-5';
import { baronText, type BaronText } from './strings';
import s from './baron.module.css';

type MapData = { w: number; h: number; major: string; minor: string; green: string; site: [number, number] };
type HeroData = { width: number; height: number; buildings: Record<string, { box: number[]; anchor: number[]; outline?: string }> };
type HeroTurn = { width: number; height: number; views: { dir: string; az: number; buildings: HeroData['buildings'] }[] };
type RingFrame = { src: string; angle: number; box: number[]; spots: { id: string; points: string }[] };
type RingData = { count: number; width: number; height: number; frames: RingFrame[] };
type View = 'site' | BuildingNo;
type Tab = MediaTab;

const RW = 1600, RH = 900;
const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const area = (pts: string) => {
 const p = pts.split(' ').map(q => q.split(',').map(Number));
 let a = 0;
 for (let i = 0; i < p.length; i++) { const [x0, y0] = p[i], [x1, y1] = p[(i + 1) % p.length]; a += x0 * y1 - x1 * y0; }
 return Math.abs(a / 2);
};
// Films play straight from the bucket on the live site (behind the Vercel rewrite a small video's range response gets cached whole).
const playable = (src: string) => (src.startsWith('/') && process.env.NODE_ENV !== 'development' ? film(src) : src);
const ringMode = (): { video?: string; stride: number } => {
 const ua = navigator.userAgent;
 const ios = /iP(hone|ad|od)/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
 const safari = /Safari/.test(ua) && !/Chrome|Chromium|CriOS|Edg|FxiOS|Android/.test(ua);
 const force = new URLSearchParams(window.location.search).get('ring');
 const video = force ? force === 'video' : !(ios || safari);
 return video ? { video: playable(RING.video), stride: 12 } : { stride: 3 }; // 360 views: 30 previews until the video is in; 120 pictures without it
};
const readParams = () => {
 try {
  const q = new URLSearchParams(window.location.search), b = Number(q.get('b'));
  return { b: ([1, 3, 5] as number[]).includes(b) ? b as BuildingNo : null, u: q.get('u'), inside: q.get('in') === '1' };
 } catch { return { b: null, u: null, inside: false }; }
};
// the page under the building view stays put
const lockPage = (on: boolean) => { document.documentElement.style.overflow = on ? 'hidden' : ''; };
const nextFrame = () => new Promise<void>(r => requestAnimationFrame(() => r()));
// The home a building opens on: the apartment that was produced in it, else its first home with a film, else with images.
const FEATURED: Record<number, string> = { 1: '1-28', 3: '3-40', 5: '5-27' };   // the type E home of each building, with its film (admin 2026-12-17: only E is offered; 3-28 is not E, client 12-20)
const featured = (b: BuildingNo): Unit => {
 const us = unitsOf(b);
 return unitById(FEATURED[b]) ?? us.find(offered) ?? us[0];
};
const roomsMix = (units: Unit[]) => { const r = units.map(u => u.rooms); return `${Math.min(...r)}–${Math.max(...r)}`; };

export default function BaronSite() {
 const lang = useLang();
 const t = baronText[lang];
 const T = useCallback((l: L) => (lang === 'he' ? l.he : l.en), [lang]);

 // the hero turns between 4 real drone views of the site (a quarter turn each); every view has its own hover data
 const [turn, setTurn] = useState<HeroTurn | null>(null);
 const [turned, setTurned] = useState(false);
 // RESID-81: the hero is the same frame engine as the single-building page (components/building/useFrameSequence): one sharp frame
 // on a canvas, the position eased from a rAF loop, inertia after a flick, trackpad swipe built in. 66 frames = one full turn of
 // the drone orbit. `ang` is the frame on screen: the labels, hover masks and hit-testing follow it.
 const heroSources = useMemo(() => (turn ? turn.views.map(v => HERO_TURN.image(v.dir)) : []), [turn]);
 const spin = useFrameSequence(heroSources, HERO_TURN.start, 1, { aspect: 1440 / 2560, maxWidth: 2560, turnPerWidth: 240, inertia: 420 });
 const spinRef = useRef(spin);
 spinRef.current = spin;
 const ang = turn ? Math.min(spin.displayed, turn.views.length - 1) : HERO_TURN.start;
 const hero = useMemo<HeroData | null>(() => (turn ? { width: turn.width, height: turn.height, buildings: turn.views[ang].buildings } : null), [turn, ang]);
 const quarter = turn ? Math.round(turn.views.length / 4) : 1;
 const rotate = (d: number) => { if (!turn) return; setTurned(true); spin.step(d); };
 const [ring, setRing] = useState<RingData | null>(null);
 useEffect(() => {
  fetch(HERO_TURN.data).then(r => r.json()).then(setTurn).catch(() => {});
  fetch(RING.data).then(r => r.json()).then(setRing).catch(() => {});
 }, []);

 // ---- the ring engine is mounted from the start (hidden) so the frames are in when a building is chosen
 const [mode, setMode] = useState<{ video?: string; stride: number } | null>(null);
 useEffect(() => { if (ring?.count) setMode(ringMode()); }, [ring?.count]);
 const frames = useMemo(() => ring?.frames ?? [], [ring]);
 const sources = useMemo(() => (mode ? frames.map(f => `${RING.dir}/${f.src}`) : []), [frames, mode]);
 const engine = useFrameSequence(sources, 0, 1, { aspect: RH / RW, maxWidth: RW, turnPerWidth: 240, inertia: 420, video: mode?.video, stride: mode?.stride ?? 1, onVideoFail: () => setMode({ stride: 3 }) });
 const engineRef = useRef(engine);
 engineRef.current = engine;
 const frame = frames[engine.displayed];

 // the frame where each slot shows best (its outline is largest), to turn the building toward a home chosen in the list
 const best = useMemo(() => {
  const m = new Map<string, { frame: number; area: number }>();
  frames.forEach((f, i) => f.spots.forEach(sp => {
   const a = area(sp.points), cur = m.get(sp.id);
   if (!cur || a > cur.area) m.set(sp.id, { frame: i, area: a });
  }));
  return m;
 }, [frames]);

 // ---- view state, kept in the address (?b=3&u=3-27)
 const [view, setView] = useState<View>('site');
 const [hoverB, setHoverB] = useState<BuildingNo | null>(null);
 const [hoverU, setHoverU] = useState<string | null>(null);
 const [pinned, setPinned] = useState<string | null>(null);
 const [listOpen, setListOpen] = useState(false);
 const [showAvail, setShowAvail] = useState(false);   // the 'Available' toggle: every home with images or film lit on the building
 const heroTitle = useRef<HTMLHeadingElement>(null);   // the hover figures keep above it
 const [full, setFull] = useState(false);   // "Step inside": the home's widget over the whole screen
 // Step inside = the home panel itself widens over the building (it follows the grip as it is pulled, then runs out to
 // the full width on its own) and the full home page takes over once it fills the screen. Back runs it in reverse.
 const sideRef = useRef<HTMLElement>(null);
 const [grown, setGrown] = useState(false);   // the page came in from a widened panel (quick fade instead of a rise)
 const GROW = 'cubic-bezier(.76, 0, .24, 1)';
 const widen = (px: number, ms = 0) => {
  const el = sideRef.current; if (!el) return;
  el.style.transition = ms ? `margin-inline-start ${ms}ms ${GROW}` : 'none';
  el.style.marginInlineStart = px > 0 ? `${-px}px` : '';
 };
 const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const stepIn = (u: Unit) => {
  pick(u);
  const el = sideRef.current, row = el?.parentElement;
  if (!el || !row || calm() || getComputedStyle(row).gridTemplateColumns.split(' ').length < 2) { setFull(true); return; }
  const base = row.clientWidth - (el.getBoundingClientRect().width + (parseFloat(el.style.marginInlineStart) || 0));
  widen(base, 560);
  window.setTimeout(() => { setGrown(true); setFull(true); }, 560);
 };
 const stepOut = () => {
  const el = sideRef.current, row = el?.parentElement;
  setFull(false);
  if (!el || !row || calm() || getComputedStyle(row).gridTemplateColumns.split(' ').length < 2) { widen(0); return; }
  const base = row.clientWidth - el.getBoundingClientRect().width;
  widen(base); requestAnimationFrame(() => requestAnimationFrame(() => widen(0, 520)));
 };
 const [busy, setBusy] = useState(false);
 const building = view === 'site' ? null : view;
 // a clicked home stays in the panel: pointing at others then only highlights them on the building
 const active = unitById(pinned ?? hoverU);
 const linked = useRef<ReturnType<typeof readParams> | null>(null);
 const deep = useRef(false);
 useEffect(() => { linked.current = readParams(); }, []);
 useEffect(() => {
  if (typeof window === 'undefined' || !deep.current) return;
  const url = new URL(window.location.href);
  if (building) url.searchParams.set('b', String(building)); else url.searchParams.delete('b');
  if (building && pinned) url.searchParams.set('u', pinned); else url.searchParams.delete('u');
  // ?in=1: the home is open on its own page ("Step inside"), so a shared link lands inside it
  if (building && pinned && full) url.searchParams.set('in', '1'); else url.searchParams.delete('in');
  window.history.replaceState(window.history.state, '', url);
 }, [building, pinned, full]);

 // ---- the zoom from the hero into a building, and back
 const heroRef = useRef<HTMLDivElement>(null);
 const heroBoxes = useRef(new Map<BuildingNo, SVGRectElement>());
 const heroSvg = useRef<SVGSVGElement>(null);
 // which building is under the pointer: the building outlines of the frame on screen (hero.json, taken from the 3D model) are
 // real SVG shapes, so the browser's own hit-test answers. No mask or ID pictures: nothing to load per angle.
 const turnPress = useRef<{ x: number; y: number; moved: boolean } | null>(null);
 const lastPointer = useRef<{ x: number; y: number } | null>(null);
 const buildingAt = (cx: number, cy: number): BuildingNo | null => {
  const svg = heroSvg.current; if (!svg) return null;
  for (const el of document.elementsFromPoint(cx, cy)) {
   if (!svg.contains(el)) { if ((el as HTMLElement).closest?.('[data-ui], button, a')) return null; continue; }
   const n = (el as SVGElement).dataset?.b; if (n) return Number(n) as BuildingNo;
  }
  return null;
 };
 const overlayRef = useRef<HTMLDivElement>(null);
 const frameBoxRef = useRef<HTMLDivElement>(null);

 const zoomFor = (n: BuildingNo) => {
  const poly = heroBoxes.current.get(n), fb = frameBoxRef.current?.getBoundingClientRect(), box = frames[0]?.box;
  if (!poly || !fb || !box) return null;
  const src = poly.getBoundingClientRect();
  const tgt = { x0: fb.left + box[0] / RW * fb.width, y0: fb.top + box[1] / RH * fb.height, x1: fb.left + box[2] / RW * fb.width, y1: fb.top + box[3] / RH * fb.height };
  const k = src.height / Math.max(1, tgt.y1 - tgt.y0);
  const sc = { x: (src.left + src.right) / 2, y: (src.top + src.bottom) / 2 }, tc = { x: (tgt.x0 + tgt.x1) / 2, y: (tgt.y0 + tgt.y1) / 2 };
  return { k, tx: sc.x - fb.left - k * (tc.x - fb.left), ty: sc.y - fb.top - k * (tc.y - fb.top), sc };
 };
 const open = async (n: BuildingNo) => {
  if (busy) return;
  setBusy(true); setHoverB(null);
  try {
   if (engine.displayed !== 0 && view === 'site') engine.rotateTo(0);
   const f = featured(n);
   setView(n); setPinned(f.id); setHoverU(null); setListOpen(false);
   lockPage(true);
   await nextFrame();
   const z = !reducedMotion() ? zoomFor(n) : null;
   const fb = frameBoxRef.current, ov = overlayRef.current, hr = heroRef.current;
   if (z && fb && ov && hr) {
    const opts: KeyframeAnimationOptions = { duration: 1150, easing: 'cubic-bezier(.22,1,.36,1)' };
    const hb = hr.getBoundingClientRect();
    const origin = `${z.sc.x - hb.left}px ${z.sc.y - hb.top}px`;
    await Promise.all([
     fb.animate([{ transform: `translate(${z.tx}px, ${z.ty}px) scale(${z.k})`, opacity: 0 }, { opacity: 1, offset: .4 }, { transform: 'none', opacity: 1 }], { ...opts, fill: 'backwards' }).finished,
     ov.animate([{ opacity: 0 }, { opacity: 1, offset: .35 }, { opacity: 1 }], opts).finished,
     hr.animate([{ transform: 'none', transformOrigin: origin }, { transform: `scale(${1 / z.k})`, transformOrigin: origin }], opts).finished,
    ].map(p => p.catch(() => {})));
   }
   const bf = best.get(f.slot); if (bf) engineRef.current.rotateTo(bf.frame);
  } finally { setBusy(false); }
 };
 const close = async () => {
  if (busy) return;
  setBusy(true);
  try {
   const ov = overlayRef.current;
   if (ov && !reducedMotion()) await ov.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease-out', fill: 'forwards' }).finished.catch(() => {});
   setView('site'); setPinned(null); setHoverU(null); setFull(false);
   lockPage(false);
   await nextFrame();
   ov?.getAnimations().forEach(a => a.cancel());
   engine.rotateTo(0);
  } finally { setBusy(false); }
 };
 const switchTo = (n: BuildingNo) => { if (n !== building) { const f = featured(n); setView(n); setPinned(f.id); setHoverU(null); setFull(false); const bf = best.get(f.slot); if (bf) engine.rotateTo(bf.frame); } };
 const fromBelow = (n: BuildingNo) => { window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' }); window.setTimeout(() => open(n), reducedMotion() ? 0 : 650); };

 // a deep link opens its building (no zoom) once the ring is known
 useEffect(() => {
  if (deep.current || !frames.length) return;
  deep.current = true;
  const { b, u, inside } = linked.current ?? { b: null, u: null, inside: false };
  if (b) { setView(b); lockPage(true); const f = u && unitById(u)?.building === b ? unitById(u)! : featured(b); setPinned(f.id); if (inside && hasVisuals(f)) setFull(true); const bf = best.get(f.slot); if (bf) engine.rotateTo(bf.frame); }
 }, [frames.length, best, engine]);
 useEffect(() => () => { lockPage(false); }, []);
 useEffect(() => {
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && building) { if (full) setFull(false); else if (listOpen) setListOpen(false); else if (pinned) setPinned(null); else close(); } };
  window.addEventListener('keydown', onKey);
  return () => window.removeEventListener('keydown', onKey);
 });

 // ---- homes: pointing at one (on the building or in the list) shows it in the panel; a click keeps it there
 const leaveTimer = useRef(0);
 const turnTimer = useRef(0);
 const hoverUnit = (id: string | null) => {
  window.clearTimeout(leaveTimer.current);
  if (id) setHoverU(id); else leaveTimer.current = window.setTimeout(() => setHoverU(null), 220);
 };
 const pick = (u: Unit | undefined) => { setHoverU(null); setPinned(u ? u.id : null); if (!u) setFull(false); };
 const reveal = (u: Unit) => {
  window.clearTimeout(turnTimer.current);
  turnTimer.current = window.setTimeout(() => {
   const bf = best.get(u.slot); if (!bf) return;
   const here = frames[engineRef.current.displayed]?.spots.find(sp => sp.id === u.slot);
   if (!here || area(here.points) < bf.area * .35) engineRef.current.rotateTo(bf.frame);
  }, 180);
 };
 const press = useRef<{ x: number; moved: boolean } | null>(null);
 const slotAt = (x: number, y: number) => (document.elementFromPoint(x, y)?.closest('[data-slot]') as HTMLElement | null)?.dataset.slot ?? null;
 const [hint, setHint] = useState(true);
 useEffect(() => { if (!building) setHint(true); }, [building]);

 const bInfo = (n: BuildingNo) => BUILDINGS.find(b => b.n === n)!;
 // a phone shows the whole picture (the three buildings side by side) instead of a crop of its middle
 const [narrow, setNarrow] = useState(false);
 useEffect(() => {
  const mq = window.matchMedia('(max-width: 760px)');
  const on = () => setNarrow(mq.matches); on();
  mq.addEventListener('change', on); return () => mq.removeEventListener('change', on);
 }, []);
 const fit = narrow ? 'xMidYMid meet' : 'xMidYMid slice';
 // the building tags: HTML over the photo, placed from the photo's own coordinates, so their type keeps its size
 const heroSec = useRef<HTMLElement>(null);
 const [tagPos, setTagPos] = useState<{ n: BuildingNo; x: number; y: number; bx: number; by: number; bh: number; w: number }[]>([]);
 useEffect(() => {
  if (!hero) return;
  const place = () => {
   const svg = heroSvg.current, sec = heroSec.current, ctm = svg?.getScreenCTM(); if (!svg || !sec || !ctm) return;
   const r = sec.getBoundingClientRect();
   setTagPos(BUILDINGS.flatMap(b => { const h = hero.buildings[`B${b.n}`]; if (!h) return []; const q = new DOMPoint(h.anchor[0], h.anchor[1] + 20).matrixTransform(ctm), c0 = new DOMPoint(h.box[2], h.box[1]).matrixTransform(ctm), c1 = new DOMPoint(h.box[2], h.box[3]).matrixTransform(ctm); return [{ n: b.n, x: q.x - r.left, y: q.y - r.top, bx: c0.x - r.left, by: c0.y - r.top, bh: c1.y - c0.y, w: r.width }]; }));
  };
  place();
  const ro = new ResizeObserver(place); if (heroSec.current) ro.observe(heroSec.current);
  return () => ro.disconnect();
 }, [hero, narrow]);
 const tagTop = tagPos.length ? Math.max(narrow ? 82 : 108, Math.min(...tagPos.map(q => q.y)) - (narrow ? 56 : 112)) : 0;
 // the header is white on the photo and turns to paper below it
 const [solid, setSolid] = useState(false);
 useEffect(() => {
  const on = () => setSolid(window.scrollY > (heroSec.current?.offsetHeight ?? 600) - 84);
  on(); window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on);
  return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); };
 }, []);
 // an invitation: until the pointer is on the photo, each building takes the light in turn (the hover effect, played for the visitor)
 // two-finger swipe on a trackpad (horizontal wheel events) turns the building without a click, with the engine's glide; vertical wheel still scrolls the page
 useEffect(() => {
  const el = heroSec.current; if (!el || !turn) return;
  const onWheel = (e: WheelEvent) => {
   if (building || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
   e.preventDefault(); setHoverB(null); setTurned(true);
   spinRef.current.nudgePixels(e.deltaX * (e.deltaMode === 1 ? 16 : 1));
  };
  el.addEventListener('wheel', onWheel, { passive: false });
  return () => el.removeEventListener('wheel', onWheel);
 }, [turn, building]);
 // the opening: once the photo is in, the hero's parts arrive in one sequence (the CSS under [data-ready]);
 // the spotlight tour waits until it has played
 const [ready, setReady] = useState(false);
 const [introDone, setIntroDone] = useState(false);
 useEffect(() => {
  if (!turn) return;
  const img = new Image(); const go = () => setReady(true);
  img.onload = go; img.onerror = go; img.src = HERO_TURN.image(turn.views[Math.min(HERO_TURN.start, turn.views.length - 1)].dir);
  const t0 = window.setTimeout(go, 2500);
  return () => window.clearTimeout(t0);
 }, [turn]);
 useEffect(() => { if (!ready) return; const id = window.setTimeout(() => setIntroDone(true), 2600); return () => window.clearTimeout(id); }, [ready]);
 const [inside, setInside] = useState(false);
 const [demo, setDemo] = useState<BuildingNo | null>(null);
 useEffect(() => {
  if (!introDone || building || inside || solid || reducedMotion()) { setDemo(null); return; }
  const order: (BuildingNo | null)[] = [1, 3, 5, null]; let i = -1;
  const step = () => { i = (i + 1) % order.length; setDemo(order[i]); };
  const first = window.setTimeout(step, 1200), id = window.setInterval(step, 2400);
  return () => { window.clearTimeout(first); window.clearInterval(id); };
 }, [introDone, building, inside, solid]);
 // the highlight rests while the photo turns and comes back on the frame it stops at
 const lit = spin.moving ? null : hoverB ?? demo;
 // the frame changed under a still pointer (trackpad swipe, arrows, the glide after a flick): ask again what is under it
 useEffect(() => {
  const q = lastPointer.current; if (!q || spin.moving || turnPress.current?.moved) return;
  setHoverB(buildingAt(q.x, q.y));
 }, [ang, spin.moving]);
 // on a building the cursor is a small marker that keeps "clicking"; the building's facts open beside it
 const badge = useRef<HTMLDivElement>(null);
 const moveBadge = (x: number, y: number) => { const el = badge.current, r = heroSec.current?.getBoundingClientRect(); if (el && r) { el.style.left = `${x - r.left}px`; el.style.top = `${y - r.top}px`; } };
 const [map, setMap] = useState<MapData | null>(null);
 useEffect(() => { fetch(PROJECT.map).then(r => r.json()).then(setMap).catch(() => {}); }, []);
 const wipe = { initial: { clipPath: 'inset(10% 6% 10% 6%)', opacity: 0 }, whileInView: { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }, viewport: { once: true, margin: '-80px' }, transition: { duration: 1.3, ease: EASE } } as const;
 const reveal1 = { initial: { opacity: 0, y: 22 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-70px' }, transition: { duration: .9, ease: EASE } } as const;

 return <MotionConfig reducedMotion="user">
  <div className={s.page} data-view={building ? 'building' : 'site'} data-ready={ready || undefined}>
   <header className={s.header} data-solid={solid || undefined}>
    <div className={`${s.wrap} ${s.headerIn}`}>
     <a className={s.wordmark} href="#top" aria-label={`${PROJECT.brand} ${T(PROJECT.city)}`}>
      {/* on the photo: the developer's whole lockup (1/3/5 · BARON · HIRSH over TEL AVIV); in the compact bar and on a phone: the word */}
      {solid || narrow ? <><BaronLogo className={s.mark} /><span className={s.city}>{T(PROJECT.city)}</span></> : <BaronLogo variant="full" className={s.markFull} />}
     </a>
     <div className={s.headerEnd}>
      <div className={s.logos}>{PROJECT.logos.map(l => <img key={l.alt} src={l.src} alt={l.alt} width={l.w} height={l.h} />)}</div>
      <Lang label={t.lang} />
     </div>
    </div>
   </header>

   {/* ---------------- the three buildings */}
   <section id="top" ref={heroSec} className={s.hero} aria-label={T(PROJECT.title)} onPointerEnter={e => { if (e.pointerType === 'mouse') setInside(true); }} onPointerLeave={() => setInside(false)}>
    <div ref={heroRef} className={s.heroStage}>
     <canvas ref={spin.canvasRef} className={s.heroCanvas} style={{ objectFit: narrow ? 'contain' : 'cover' }} aria-hidden />
     {hero && <svg ref={heroSvg} style={{ direction: 'ltr' }} className={s.heroSvg} data-on={hoverB || undefined} data-lit={lit || undefined} viewBox={`0 0 ${hero.width} ${hero.height}`} preserveAspectRatio={fit} role="group" aria-label={t.choose}
      onPointerDown={e => { turnPress.current = { x: e.clientX, y: e.clientY, moved: false }; }}
      onPointerMove={e => {
       const p = turnPress.current;
       if (p && e.buttons) {
        if (!p.moved && Math.abs(e.clientX - p.x) > 5) { p.moved = true; setHoverB(null); setTurned(true); try { e.currentTarget.setPointerCapture(e.pointerId); } catch {} spin.beginDrag(p.x); }
        if (p.moved) { spin.dragTo(e.clientX); return; }
       }
       lastPointer.current = e.pointerType === 'mouse' ? { x: e.clientX, y: e.clientY } : null;
       setHoverB(buildingAt(e.clientX, e.clientY)); moveBadge(e.clientX, e.clientY);
      }}
      onPointerUp={e => {
       // a press that did not travel is a click on what is under it; a drag ends the turn (no flag kept for a later click)
       const p = turnPress.current; turnPress.current = null; if (!p) return;
       if (p.moved) { spin.endDrag(); return; }
       if (e.button !== 0 || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 5) return;
       const n = buildingAt(e.clientX, e.clientY); if (n) open(n);
      }}
      onPointerCancel={() => { if (turnPress.current?.moved) spin.endDrag(); turnPress.current = null; }}
      onPointerLeave={() => { lastPointer.current = null; setHoverB(null); }}>
      {/* at rest the surroundings are a little quieter than the three buildings (the frame minus all three outlines), so the type reads */}
      <path className={s.heroCalm} d={`M0 0H${hero.width}V${hero.height}H0Z${BUILDINGS.map(b => hero.buildings[`B${b.n}`]?.outline ?? '').join('')}`} fillRule="evenodd" aria-hidden />
      {/* pointing at a building: the rest of the photo dims (the frame minus the building's outline), the building keeps its
          light and takes a warm tone. The outline is the model's own edge in this frame, so it is exact at every angle. */}
      {BUILDINGS.map(b => { const h = hero.buildings[`B${b.n}`]; return h?.outline ? <path key={b.n} className={s.heroDim} d={`M0 0H${hero.width}V${hero.height}H0Z${h.outline}`} fillRule="evenodd" data-on={lit === b.n || undefined} aria-hidden /> : null; })}
      {/* hit areas: a wide invisible edge first (a thin, end-on building is still easy to point at), the exact shapes above it */}
      {BUILDINGS.map(b => { const h = hero.buildings[`B${b.n}`]; return h?.outline ? <path key={b.n} className={s.heroEdge} d={h.outline} data-b={b.n} aria-hidden /> : null; })}
      {BUILDINGS.map(b => {
       const h = hero.buildings[`B${b.n}`]; if (!h) return null;
       return <g key={b.n}>
        {h.outline && <path className={s.heroHit} d={h.outline} fillRule="evenodd" data-b={b.n} data-on={lit === b.n || undefined} aria-hidden />}
        <rect ref={el => { if (el) heroBoxes.current.set(b.n, el); }} x={h.box[0]} y={h.box[1]} width={h.box[2] - h.box[0]} height={h.box[3] - h.box[1]} className={s.heroBox}
         tabIndex={0} role="button" aria-label={`${T(b.name)}, ${T(b.address)}, ${t.homes(unitsOf(b.n).length)}`}
         onFocus={() => setHoverB(b.n)} onBlur={() => setHoverB(null)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(b.n); } }} />
       </g>;
      })}
     </svg>}
     {turn && <>
      <button type="button" className={s.turnBtn} data-side="l" aria-label={t.turnLeft} onClick={() => rotate(-quarter)}><ChevronLeft size={22} strokeWidth={1.5} /></button>
      <button type="button" className={s.turnBtn} data-side="r" aria-label={t.turnRight} onClick={() => rotate(quarter)}><ChevronRight size={22} strokeWidth={1.5} /></button>
      <div className={s.turnHint} data-off={turned || undefined} aria-hidden><MoveHorizontal size={16} strokeWidth={1.5} />{t.rotate}</div>
     </>}
    </div>
    <div className={s.tags} data-on={lit || undefined} aria-hidden>
     {tagPos.map((q, i) => <div key={q.n} className={s.tag} data-on={lit === q.n || undefined} style={{ left: q.x, top: tagTop, height: Math.max(40, q.y - tagTop), '--i': i } as React.CSSProperties}>
      <span className={`${s.num} ${s.tagNo}`}>{q.n}</span>
      <span className={s.tagName}>{T(bInfo(q.n).address)}</span>
      <i className={s.tagLine} /><i className={s.tagDot} />
     </div>)}
    </div>
    <div ref={badge} className={s.cur} data-on={hoverB || undefined} aria-hidden><i /><i /><b /></div>
    {tagPos.filter(q => q.n === hoverB).map(q => {
     const us = unitsOf(q.n), rooms = [...new Set(us.filter(u => u.floor < 7).map(u => u.rooms))].sort((a, b) => a - b);
     // beside the building, but always above the headline (the front building would push it down over the title)
     const want = q.by + q.bh * .3;
     const fit = (el: HTMLDivElement | null) => {
      const sec = heroSec.current; if (!el || !sec) return;
      const title = heroTitle.current?.getBoundingClientRect().top, room = (title ? title - sec.getBoundingClientRect().top : sec.offsetHeight - 150) - el.offsetHeight - 28;
      el.style.top = `${Math.max(tagTop + 24, Math.min(want, room))}px`;
     };
     return <div key={q.n} ref={fit} className={s.callout} style={{ left: Math.max(16, Math.min(q.bx + 20, q.w - 372)), top: want }} aria-hidden>
      <i className={s.calloutLine} />
      <p className={s.calloutHead}><b className={s.num}>{us.length}</b><span>{t.homesWord}<br />{T(bInfo(q.n).address)}</span></p>
      <dl className={s.calloutRows}>
       {rooms.map(r => <div key={r}><dt>{t.rooms(r)}</dt><dd>{us.filter(u => u.floor < 7 && u.rooms === r).length}</dd></div>)}
       <div><dt>{t.penthouses}</dt><dd>{us.filter(u => u.floor === 7).length}</dd></div>
      </dl>
      <p className={s.calloutGo}>{t.clickView}<ArrowRight className={s.flipRtl} size={14} strokeWidth={1.6} /></p>
     </div>;
    })}
    <div className={s.heroFoot}>
     <div className={s.wrap}>
      {/* one line under the buildings: nothing is written over them */}
      <h1 ref={heroTitle} className={s.heroLine}><i aria-hidden />{T(PROJECT.title)}</h1>
      <div className={s.index}>
       {BUILDINGS.map((b, i) => <button key={b.n} type="button" className={s.idx} style={{ '--i': i } as React.CSSProperties} data-on={lit === b.n || undefined} onClick={() => open(b.n)}
        onPointerEnter={() => setHoverB(b.n)} onPointerLeave={() => setHoverB(null)} onFocus={() => setHoverB(b.n)} onBlur={() => setHoverB(null)}>
        <span className={`${s.num} ${s.idxNo}`}>{b.n}</span>
        <span className={s.idxName}>{T(b.address)}</span>
        <span className={s.idxMeta}>{t.homes(unitsOf(b.n).length)}</span>
       </button>)}
       <a className={s.cue} href="#project">{t.scroll}<i aria-hidden /></a>
      </div>
     </div>
    </div>
   </section>

   {/* ---------------- the buildings: an article (as on the Rua da Lapa page) */}
   <section id="project" className={`${s.wrap} ${s.section}`}>
    <motion.header className={s.head} {...reveal1}>
     <div><h2 className={s.display}>{T(ARTICLE.title)}</h2></div>
     <p className={s.headLead}>{T(ARTICLE.lead)}</p>
    </motion.header>
    <dl className={s.figures}>
     {ARTICLE.figures.map((f, i) => <motion.div key={f.k.en} className={s.figure} {...reveal1} transition={{ ...reveal1.transition, delay: i * .07 }}><dt>{T(f.k)}</dt><dd className={s.num}>{f.v}</dd></motion.div>)}
    </dl>
    <div className={s.blocks}>
     {ARTICLE.blocks.map((b, i) => <article key={b.title.en} className={s.block} data-flip={i % 2 ? '' : undefined}>
      <figure className={s.blockImg}>
       <motion.div {...wipe}><img src={STILLS[b.img].src} alt={T(STILLS[b.img].label)} loading="lazy" /></motion.div>
             </figure>
      <motion.div className={s.blockText} {...reveal1}><h3>{T(b.title)}</h3><p>{T(b.body)}</p></motion.div>
     </article>)}
    </div>
    <p className={s.note}>{t.modelNote}</p>
   </section>

   {/* ---------------- the place */}
   <section className={`${s.wrap} ${s.section}`}>
    <motion.header className={s.placeHead} {...reveal1}><h2 className={s.display}>{T(PROJECT.place)}</h2><p className={s.placeLead}>{T(PROJECT.placeLead)}</p></motion.header>
    <div className={s.placeGrid}>
     <SitePlan t={t} hover={hoverB} onHover={setHoverB} onPick={fromBelow} />
     <figure className={s.mapBox}>
      <div className={s.drawing}>{map && <AreaMap map={map} t={t} T={T} />}</div>
      <figcaption className={s.planCap}><span>{t.map}</span>
       <a className={s.link} href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(PROJECT.mapQuery)}`} target="_blank" rel="noreferrer">{t.openMap}<ArrowUpRight size={14} strokeWidth={1.6} aria-hidden /></a>
      </figcaption>
     </figure>
    </div>
    <dl className={s.near} aria-label={t.near}>{PROJECT.near.map(n => <div key={n.en}><dt>{T(n)}</dt><dd className={s.num}>{n.d}<span>{n.u === 'm' ? t.metres : t.km}</span></dd></div>)}</dl>
    <p className={s.nearNote}>{t.nearNote} {t.mapNote}.</p>
   </section>

   <footer className={s.footer}>
    <div className={s.wrap}>
     <div className={s.footTop}>
      <BaronLogo variant="full" className={s.markSmall} title={`${PROJECT.brand} ${T(PROJECT.city)}`} />
      <div className={s.footLogos}>{PROJECT.logos.map(l => <img key={l.alt} src={l.src} alt={l.alt} width={l.w} height={l.h} />)}</div>
     </div>
     <div className={s.footBody}>
      <dl className={s.credits}>{PROJECT.people.map(f => <div key={f.k.en}><dt>{T(f.k)}</dt><dd>{T(f.v)}</dd></div>)}</dl>
      <p className={s.disclaimer}>{T(PROJECT.disclaimer)}</p>
     </div>
    </div>
   </footer>

   {/* ---------------- one building: the building beside the home panel */}
   <div ref={overlayRef} className={s.overlay} data-open={building ? '' : undefined} aria-hidden={!building} role="dialog" aria-modal={!!building} aria-label={building ? T(bInfo(building).name) : undefined}>
    <div className={s.bar}>
     <button type="button" className={s.back} onClick={close}><ArrowLeft className={s.flipRtl} size={16} strokeWidth={1.6} aria-hidden /><span>{t.back}</span></button>
     <div className={s.switch} role="tablist">
      {BUILDINGS.map(b => <button key={b.n} type="button" role="tab" aria-selected={building === b.n} className={s.switchBtn} data-on={building === b.n || undefined} aria-label={T(b.address)} onClick={() => switchTo(b.n)}><b>{b.n}</b></button>)}
     </div>
     <div className={s.barEnd}><Lang label={t.lang} /></div>
    </div>

    <div className={s.stageCol}>
     <div className={s.stage} tabIndex={building ? 0 : -1} aria-label={t.stage}
      onKeyDown={e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); setHint(false); engine.step(e.key === 'ArrowRight' ? -6 : 6); } }}
      onPointerDown={e => { if (e.button !== 0 || (e.target as HTMLElement).closest('[data-ui]')) return; press.current = { x: e.clientX, moved: false }; engine.beginDrag(e.clientX); e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={e => {
       if (!press.current) { if (!engine.moving && !(e.target as HTMLElement).closest('[data-ui]')) { const sl = slotAt(e.clientX, e.clientY); const u = building && sl ? unitAt(building, sl) : undefined; hoverUnit(u?.id ?? null); } return; }
       if (Math.abs(e.clientX - press.current.x) > 5) { press.current.moved = true; setHint(false); hoverUnit(null); }
       engine.dragTo(e.clientX);
      }}
      onPointerUp={e => {
       const moved = press.current?.moved, pressed = !!press.current;
       press.current = null; engine.endDrag();
       if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
       if (pressed && !moved && building) { const sl = slotAt(e.clientX, e.clientY); pick(sl ? unitAt(building, sl) : undefined); }
      }}
      onPointerCancel={() => { press.current = null; engine.endDrag(); }}
      onPointerLeave={() => { if (!press.current) hoverUnit(null); }}
      onWheel={e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { setHint(false); engine.nudgePixels(e.deltaX); } }}>
      <div ref={frameBoxRef} className={s.frameBox}>
       {frames[0] && !engine.firstReady && <img className={s.poster} src={`${RING.dir}/${frames[0].src}`} alt="" draggable={false} />}
       <canvas ref={engine.canvasRef} className={s.canvas} role="img" aria-label={t.stage} />
       {frame && building && !engine.failed && <svg viewBox={`0 0 ${RW} ${RH}`} className={s.spots} data-moving={engine.moving || undefined} aria-hidden>
        {(() => {   // the locked home stands out: the rest of the building is dimmed a little (one group, so overlaps don't add up)
         const u = unitById(pinned); if (showAvail || !u || !frame.spots.some(x => x.id === u.slot)) return null;
         return <g className={s.dim}>{frame.spots.filter(x => x.id !== u.slot).map(x => <polygon key={x.id} points={x.points} />)}</g>;
        })()}
        {frame.spots.map(sp => {
         // a home that is not offered (content: offered) is not on the building: no outline, no hover, no click (unless opened by its direct link)
         const u = unitAt(building, sp.id); if (!u || (!offered(u) && pinned !== u.id)) return null;
         return <polygon key={sp.id} data-slot={sp.id} points={sp.points} className={s.spot} data-on={(hoverU === u.id || active?.id === u.id) || undefined} data-pinned={pinned === u.id || undefined} data-avail={(showAvail && offered(u)) || undefined} vectorEffect="non-scaling-stroke" />;
        })}
        {(() => {   // the pin on the locked home
         const u = unitById(pinned); const sp = u && frame.spots.find(x => x.id === u.slot); if (!sp) return null;
         const pts = sp.points.split(' ').map(q => q.split(',').map(Number));
         const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, top = Math.min(...pts.map(p => p[1]));
         return <g className={s.pin} transform={`translate(${cx} ${top})`}><line x1="0" y1="0" x2="0" y2="-26" /><circle cx="0" cy="-30" r="6" /></g>;
        })()}
       </svg>}
      </div>
      <div className={s.stageTitle} aria-hidden={!building}>
       {building && <><span className={`${s.num} ${s.stageNo}`}>{building}</span><span className={s.stageName}><b>{T(bInfo(building).address)}</b><span>{t.homes(unitsOf(building).length)}</span></span></>}
      </div>
      <AnimatePresence>{hint && building && !busy && !active && <motion.p key="hint" className={s.hint} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .5, delay: .6, ease: EASE }}><MoveHorizontal size={16} strokeWidth={1.4} aria-hidden />{t.drag}</motion.p>}</AnimatePresence>
      <div className={s.turns} data-ui>
       <button type="button" className={s.sq} aria-label={t.turnLeft} onClick={() => { setHint(false); engine.step(30); }}><ChevronLeft size={18} strokeWidth={1.4} aria-hidden /></button>
       <button type="button" className={s.sq} aria-label={t.turnRight} onClick={() => { setHint(false); engine.step(-30); }}><ChevronRight size={18} strokeWidth={1.4} aria-hidden /></button>
      </div>

      {/* the homes by floor: a drawer on the building's side, closed until asked for */}
      {building && <div className={s.drawer} data-open={listOpen || undefined} data-ui>
       <div className={s.drawerTabs}>
        <button type="button" className={s.drawerTab} data-avail aria-pressed={showAvail} aria-label={t.availableShow} onClick={() => setShowAvail(v => !v)}>
         <i className={s.availDot} aria-hidden /><span>{t.available}</span><b>{unitsOf(building).filter(offered).length}</b>
        </button>
        <button type="button" className={s.drawerTab} aria-expanded={listOpen} onClick={() => setListOpen(o => !o)}>
         {listOpen ? <X size={15} strokeWidth={1.6} aria-hidden /> : <List size={15} strokeWidth={1.6} aria-hidden />}
         <span>{t.floors}</span><b>{unitsOf(building).length}</b>
        </button>
       </div>
       <AnimatePresence>{listOpen && <motion.div key="list" className={s.drawerBody} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: .35, ease: EASE }}>
        <FloorList b={building} t={t} active={active?.id ?? null} pinned={pinned} onHover={u => { hoverUnit(u?.id ?? null); if (u) reveal(u); }}
         onPick={u => { pick(u); const bf = best.get(u.slot); if (bf) engine.rotateTo(bf.frame); }} />
       </motion.div>}</AnimatePresence>
      </div>}
     </div>
    </div>

    <aside ref={sideRef} className={s.side} aria-live="polite" onPointerEnter={() => { window.clearTimeout(leaveTimer.current); if (hoverU && !pinned) pick(unitById(hoverU)); }}>
     {building && active && mediaOf(active) && (hasVisuals(active) || !!mediaOf(active).plan) && <DragIn label={t.walk} onPull={d => widen(d)} onCancel={() => widen(0, 300)} onEnter={() => stepIn(active)} />}
     {building && (active
      ? <HomePanel key={active.id} u={active} pinned={pinned === active.id} t={t} T={T} onClose={() => pick(undefined)}
        onFull={on => { if (on) stepIn(active); else stepOut(); }} onPick={o => { pick(o); const bf = best.get(o.slot); if (bf) engine.rotateTo(bf.frame); }} />
      : <BuildingPanel b={building} t={t} T={T} onList={() => setListOpen(true)} />)}
    </aside>
   </div>

   {/* "Step inside": the home on the approved apartment page (components/apartment, as on every pipeline page) */}
   <AnimatePresence>{full && active && <motion.div key="apt" className={s.aptPage}
    initial={grown ? { opacity: 0 } : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: .2 } }}
    transition={{ duration: grown ? .25 : .45, ease: EASE }} onAnimationComplete={() => { if (grown) { setGrown(false); widen(0); } }}>
    <div className={s.aptBar}>
     <button type="button" className={s.back} onClick={stepOut}><ArrowLeft className={s.flipRtl} size={16} strokeWidth={1.6} aria-hidden /><span>{t.stepOut}</span></button>
     <BaronLogo className={s.aptBarMark} />
     <div className={s.aptBarEnd}><ShareHome u={active} t={t} /><Lang label={t.lang} /></div>
    </div>
    <ApartmentPage data={pageData(active, t, T)} />
   </motion.div>}</AnimatePresence>
  </div>
 </MotionConfig>;
}

// One home as the apartment page's data (content/apartment-page.ts, what `cli finish` writes as page.json).
function pageData(u: Unit, t: BaronText, T: (l: L) => string): ApartmentPageData {
 const m = mediaOf(u), fam = family(u.type), b = BUILDINGS.find(x => x.n === u.building)!;
 const both = (f: (tt: BaronText) => string) => ({ en: f(baronText.en), he: f(baronText.he) });
 const about = aboutOf(u);
 const imgs = m.stills.map(x => ({ src: x.src, label: x.label, desc: x.desc }));
 return {
  v: 1, slug: `habaron-hirsh-1-3-5-${u.id}`, langs: ['en', 'he'], theme: 'habaron', published: '2026-11-30', downloads: false,
  building: { name: b.address, address: b.address, developer: T(PROJECT.people[0].v), architects: T(PROJECT.people[1].v), logos: PROJECT.logos, disclaimer: PROJECT.disclaimer },
  home: {
   id: u.id, rooms: m.rooms ?? u.rooms, area: m.area ?? 0, outdoorArea: m.outdoorArea ?? 0, floor: both(tt => tt.floorLong(u.floor)),
   title: both(tt => `${tt.apt(u.no)} · ${tt.rooms(m.rooms ?? u.rooms)}`), shortTitle: both(tt => tt.apt(u.no)),
   tagline: both(tt => tt.typeIn(tt === baronText.he ? b.name.he : b.name.en, fam)),
   outdoor: m.outdoor ?? { en: '', he: '' }, exposure: { en: '' }, label: both(tt => tt.typeIn(tt === baronText.he ? b.name.he : b.name.en, fam)),
   description: { en: '' }, about: about ?? { en: [] },
  },
  media: {
   film: m.film ? { src: playable(m.film.src), poster: m.film.poster, res: m.film.res ?? '480p' } : undefined,
   images: imgs, plan: m.plan ?? '', model: m.model, modelPoster: m.modelPoster, modelOrbit: m.modelOrbit, modelOutdoorOrbit: m.modelOutdoorOrbit,
   aboutImages: imgs.slice(1, 4),
  },
 };
}

// ---------------------------------------------------------------- the building, before a home is chosen
function BuildingPanel({ b, t, T, onList }: { b: BuildingNo; t: BaronText; T: (l: L) => string; onList: () => void }) {
 const info = BUILDINGS.find(x => x.n === b)!, units = unitsOf(b);
 const withImages = units.filter(offered).length;
 return <motion.div className={s.bPanel} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .4 }}>
  <span className={`${s.num} ${s.bPanelNo}`}>{b}</span>
  <h2 className={s.bPanelName}>{T(info.address)}</h2>
  <p className={s.bPanelNote}>{T(info.note)}</p>
  <dl className={s.bPanelFacts}>
   <div><dd>{units.length}</dd><dt>{t.homesWord}</dt></div>
   <div><dd>{roomsMix(units)}</dd><dt>{t.roomsWord}</dt></div>
   <div><dd>8</dd><dt>{t.floorsWord}</dt></div>
   <div><dd>{withImages}</dd><dt>{t.withImages}</dt></div>
  </dl>
  <figure className={s.bPanelImg}><img src={STILLS[b === 1 ? 1 : b === 3 ? 2 : 3].src} alt="" /></figure>
  <p className={s.bPanelHow}>{t.how}</p>
  <button type="button" className={s.btn} onClick={onList}>{t.openList}<ArrowRight className={s.flipRtl} size={16} strokeWidth={1.6} aria-hidden /></button>
 </motion.div>;
}

// ---------------------------------------------------------------- the home: the shared apartment widget
function HomePanel({ u, pinned, t, T, onClose, onFull, onPick }: { u: Unit; pinned: boolean; t: BaronText; T: (l: L) => string; onClose: () => void; onFull: (on: boolean) => void; onPick: (u: Unit) => void }) {
 const lang = useLang();
 const et = explorerText[lang];
 const m = useMemo(() => mediaOf(u), [u]); // stable, so the gallery keeps its place when the panel re-renders
 const fam = family(u.type);
 const media: ResolvedMedia = useMemo(() => ({
  film: m.film ? { src: playable(m.film.src), poster: m.film.poster, ...(m.film.res ? {} : { note: t.wip, noteHe: t.wip }) } : { src: '', poster: '' },
  images: m.stills.map(x => ({ src: x.src, label: T(x.label) })),
  model: m.model ?? '', modelPoster: m.modelPoster, modelOrbit: m.modelOrbit, modelOutdoorOrbit: m.modelOutdoorOrbit, modelStage: 'paper',
  placeholder: { film: false, images: false, model: false },
 }), [m, T, t.wip]);
 const residence: Residence = {
  id: u.id, title: t.apt(u.no), shortTitle: t.apt(u.no), tagline: '', rooms: m.rooms ?? u.rooms, outdoor: m.outdoor ? T(m.outdoor) : '', area: m.area ?? 0,
  outdoorArea: m.outdoorArea ?? 0, exposure: '', label: '', plan: m.plan ?? '', description: '', sourceUnits: '', about: [],
 };
 const [tab, setTab] = useState<Tab>(m.film ? 'film' : m.stills.length ? 'images' : m.plan ? 'plan' : 'images');
 const [img, setImg] = useState(0);
 const desc = tab === 'images' ? m.stills[img]?.desc : undefined;
 const [planOpen, setPlanOpen] = useState(false);
 const tabs: { value: Tab; icon: typeof Play; label: string }[] = [
  { value: 'film', icon: Play, label: et.tabs.film }, { value: 'images', icon: Images, label: et.tabs.images },
  { value: 'plan', icon: LayoutPanelLeft, label: et.tabs.plan }, { value: 'model', icon: Box, label: et.tabs.model },
 ];
 return <motion.div className={`${es.shell} ${s.aptShell}`} data-theme="habaron" data-single initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .4, ease: EASE }}>
  <section className={es.panel} aria-label={t.apt(u.no)}>
   <div className={es.head}>
    <div className={es.headText}><h2 className={es.title}>{t.apt(u.no)}</h2></div>
    <div className={es.headAside}>
     <span className={es.aptTag}>{t.typeIn(T(BUILDINGS.find(b => b.n === u.building)!.name), fam)}</span>
     {(m.stills.length > 0 || m.film || m.plan) && <button type="button" className={s.btn} data-small onClick={() => onFull(true)}>
      {t.walk}<ArrowUpRight size={15} strokeWidth={1.6} aria-hidden />
     </button>}
     {pinned && <span className={s.pinned}><Pin size={14} strokeWidth={1.8} aria-hidden />{t.pinned}</span>}
     {pinned && <button type="button" className={`${s.sq} ${s.close}`} onClick={onClose} aria-label={t.unpin}><X size={17} strokeWidth={1.5} aria-hidden /></button>}
    </div>
   </div>
   <dl className={es.facts}>
    <div><dt>{et.rooms}</dt><dd className={es.factNumber}>{m.rooms ?? u.rooms}</dd></div>
    <div><dt>{et.floor}</dt><dd className={es.factWord}>{t.floorShort(u.floor)}</dd></div>
    <div><dt>{et.interior}</dt><dd className={es.factNumber}>{m.area ? <>≈{m.area}<span className={es.factUnit}>{et.sqm}</span></> : '—'}</dd></div>
    <div><dt>{et.outdoor}</dt><dd className={es.factWord}>{m.outdoorArea ? <>{m.outdoorArea}<span className={es.factUnit}>{et.sqm}</span></> : '—'}</dd></div>
    <div className={es.factPrice}><dt>{et.price}</dt><dd className={es.factWord}>{et.onRequest}</dd></div>
   </dl>
   <div className={es.tabs}>
    <SegmentedControl id={`home-${u.id}`} label={et.homePreview} role="tablist" controls="apartment-preview" fill value={tab} onChange={setTab} options={tabs} />
   </div>
   <div className={es.mediaWrap} data-tab={tab}>
    {tab === 'plan' && !m.plan
     ? <div className={es.mediaPanel}><div className={es.comingSoon}><span className={es.sampleTag}>{et.comingSoonTag}</span><p>{t.planSoon}</p></div></div>
     : <MediaPanel tab={tab} residence={residence} media={media} specs={[]} onExpandPlan={() => setPlanOpen(true)} onImage={setImg} />}
   </div>
   <div className={s.homeFoot}>
    <KeyPlan u={u} t={t} onPick={onPick} />
    <div className={s.homeNotes}>
     {desc && <p className={s.imgDesc} aria-live="polite">{T(desc)}</p>}
     {u.floor === 7 && <p className={s.muted}>{t.penthouse}</p>}
    </div>
   </div>
  </section>
  {m.plan && <PlanLightbox open={planOpen} onOpenChange={setPlanOpen} src={m.plan} title={t.apt(u.no)} />}
 </motion.div>;
}

// ---------------------------------------------------------------- the floor list (floor 7 on top, as the building stands)
function FloorList({ b, t, active, pinned, onHover, onPick }: { b: BuildingNo; t: BaronText; active: string | null; pinned: string | null; onHover: (u: Unit | null) => void; onPick: (u: Unit) => void }) {
 const units = unitsOf(b);
 return <div className={s.floors} onPointerLeave={() => onHover(null)}>
  <p className={s.legend}><i aria-hidden />{t.withImages}</p>
  {[7, 6, 5, 4, 3, 2, 1, 0].map(f => {
   const row = units.filter(u => u.floor === f);
   const cells = f === 7 ? [2, 1, 0].map(i => row.find(u => u.slot === `f7-p${i}`)) : [5, 4, 3, 2, 1, 0].map(i => row.find(u => u.slot === `f${f}-s${i}`));
   return <div key={f} className={s.floorRow} data-ph={f === 7 || undefined}>
    <span className={s.floorLabel}>{t.floor(f)}</span>
    <div className={s.cells}>
     {cells.map((u, i) => u ? <button key={u.id} type="button" className={s.cell} data-on={active === u.id || undefined} data-pinned={pinned === u.id || undefined} data-media={offered(u) ? '' : undefined} disabled={!offered(u) && pinned !== u.id}
      aria-label={`${t.apt(u.no)}, ${t.floorLong(u.floor)}, ${t.rooms(u.rooms)}`} aria-pressed={pinned === u.id}
      onPointerEnter={() => onHover(u)} onFocus={() => onHover(u)} onClick={() => onPick(u)}>
      <span className={s.cellNo}>{u.no}</span><span className={s.cellRooms}>{u.rooms}</span>
     </button> : <span key={`e${i}`} className={s.cellEmpty} aria-hidden />)}
    </div>
   </div>;
  })}
 </div>;
}

// The grip on the panel's inner edge: pull it toward the building and the panel widens under the finger; a little pull is
// enough, then it runs out to the whole screen on its own and the home opens (as 'Step inside'). A click or Enter does the same.
function DragIn({ label, onPull, onCancel, onEnter }: { label: string; onPull: (px: number) => void; onCancel: () => void; onEnter: () => void }) {
 const start = useRef<{ x: number; id: number; moved: boolean; done: boolean } | null>(null);
 const [held, setHeld] = useState(false);
 const sign = () => (document.documentElement.dir === 'rtl' ? 1 : -1);   // toward the building: left, or right in Hebrew
 const THRESH = 24;
 const go = () => { const st = start.current; if (st) st.done = true; setHeld(false); onEnter(); };
 return <button type="button" className={s.dragIn} data-ready={held || undefined} aria-label={label} title={label}
  onPointerDown={e => { start.current = { x: e.clientX, id: e.pointerId, moved: false, done: false }; setHeld(true); e.currentTarget.setPointerCapture(e.pointerId); }}
  onPointerMove={e => {
   const st = start.current; if (!st || st.id !== e.pointerId || st.done) return;
   const d = Math.max(0, (e.clientX - st.x) * sign()); if (d > 3) st.moved = true;
   onPull(d); if (d >= THRESH) go();
  }}
  onPointerUp={() => { const st = start.current; start.current = null; setHeld(false); if (!st || st.done) return; if (!st.moved) go(); else onCancel(); }}
  onPointerCancel={() => { start.current = null; setHeld(false); onCancel(); }}>
  <span className={s.dragGrip} aria-hidden><i /><i /><i /></span>
  <span className={s.dragLabel} aria-hidden>{label}</span>
 </button>;
}

// The home's place in its building: the floors as rows, the street end on the right, as the floor plans are drawn.
function KeyPlan({ u, t, onPick }: { u: Unit; t: BaronText; onPick: (u: Unit) => void }) {
 const W = 240, H = 112, cw = W / 6, ch = H / 8;
 // this home orange, the building's other available homes (with images or film) green, as the 'Available' toggle shows them
 const cls = (slot: string) => { if (u.slot === slot) return s.keyOn; const o = unitAt(u.building, slot); return o && offered(o) ? s.keyAvail : s.keyCell; };
 // an available home is a button: click (or Enter) opens it, as in the floor list
 const cell = (slot: string, x: number, y: number, w: number, h: number) => {
  const o = u.slot === slot ? undefined : unitAt(u.building, slot);
  if (!o || !offered(o)) return <rect key={slot} x={x} y={y} width={w} height={h} className={cls(slot)} />;
  const label = `${t.apt(o.no)}, ${t.floorLong(o.floor)}`;
  return <rect key={slot} x={x} y={y} width={w} height={h} className={cls(slot)} role="button" tabIndex={0} aria-label={label}
   onClick={() => onPick(o)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(o); } }}><title>{label}</title></rect>;
 };
 return <figure className={s.key}>
  <svg viewBox={`-2 -2 ${W + 4} ${H + 4}`} role="group" aria-label={`${t.apt(u.no)}, ${t.floorLong(u.floor)}`}>
   {Array.from({ length: 8 }, (_, f) => {
    const y = H - (f + 1) * ch;
    if (f === 7) return [0, 1, 2].map(p => cell(`f7-p${p}`, W - (p + 1) * cw * 2 + 3, y + 1, cw * 2 - 6, ch - 2));
    return Array.from({ length: 6 }, (_, si) => cell(`f${f}-s${si}`, W - (si + 1) * cw + 1, y + 1, cw - 2, ch - 2));
   })}
  </svg>
  <figcaption>{t.floorLong(u.floor)}<span className={s.keyLegend}><i aria-hidden />{t.available}</span></figcaption>
 </figure>;
}

// ---------------------------------------------------------------- the language: two words, the chosen one underlined
// The home's own link (?b=&u=&in=1&lang=): the phone's share sheet where there is one, else copied to the clipboard.
function ShareHome({ u, t }: { u: Unit; t: BaronText }) {
 const lang = useLang();
 const [copied, setCopied] = useState(false);
 const share = async () => {
  const url = new URL(window.location.origin + window.location.pathname);
  url.searchParams.set('b', String(u.building)); url.searchParams.set('u', u.id); url.searchParams.set('in', '1'); url.searchParams.set(LANG_PARAM, lang);
  const link = url.toString(), title = `BARON · ${t.apt(u.no)}`;
  if (navigator.share && window.matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ title, url: link }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(link); } catch { window.prompt(t.shareCopy, link); return; }
  setCopied(true); window.setTimeout(() => setCopied(false), 2200);
 };
 return <button type="button" className={s.back} onClick={share} aria-live="polite">
  {copied ? <Check size={16} strokeWidth={1.6} aria-hidden /> : <Share2 size={16} strokeWidth={1.6} aria-hidden />}<span>{copied ? t.shareDone : t.share}</span>
 </button>;
}

function Lang({ label }: { label: string }) {
 const lang = useLang(), offered = usePageLangs();
 return <div className={s.lang} role="radiogroup" aria-label={label}>
  {LANGUAGES.filter(l => offered.includes(l.value)).map(l => <button key={l.value} type="button" role="radio" aria-checked={lang === l.value} lang={l.value} aria-label={l.label} data-on={lang === l.value || undefined} onClick={() => setLang(l.value)}>{l.short}</button>)}
 </div>;
}

// ---------------------------------------------------------------- site plan, in metres (the developer's key plan, sheet MC-105):
// three blocks of 47 × 16 m, 19 m garden courts between them, Reading St along building 1, HaBaron Hirsh St at the east ends.
const BW = 47, BD = 16, COURT = 19, PITCH = BD + COURT;
// a block with its two stair recesses on the north side
const blockPath = (y: number) => `M0 ${y}H14.8V${y + 5.4}H17.6V${y}H29.8V${y + 5.4}H32.6V${y}H${BW}V${y + BD}H0Z`;
function SitePlan({ t, hover, onHover, onPick }: { t: BaronText; hover: BuildingNo | null; onHover: (n: BuildingNo | null) => void; onPick: (n: BuildingNo) => void }) {
 const blocks: [BuildingNo, number][] = [[5, 0], [3, PITCH], [1, PITCH * 2]];
 const south = PITCH * 2 + BD;   // 86
 return <figure className={s.sitePlan}>
  <div className={s.drawing}>
   <svg className={s.sp} viewBox="-24 -26 110 142" preserveAspectRatio="xMidYMid meet" role="group" aria-label={t.sitePlan}>
    <defs><pattern id="baron-hatch" width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line className={s.spHatch} x1="0" y1="0" x2="0" y2="1.6" /></pattern></defs>
    {/* the streets: kerb lines, the corner rounded as on the sheet */}
    <path className={s.spRoad} d={`M-22 ${south + 6}H${BW + 2}A6 6 0 0 0 ${BW + 8} ${south}V-24H${BW + 19}V${south + 17}H-22Z`} />
    <path className={s.spStreet} d={`M-22 ${south + 6}H${BW + 2}A6 6 0 0 0 ${BW + 8} ${south}V-24M${BW + 19} -24V${south + 17}H-22`} />
    <text className={s.spText} x={BW / 2} y={south + 12.4} textAnchor="middle">{t.streetB}</text>
    <text className={s.spText} x={BW + 14.2} y={south / 2} textAnchor="middle" transform={`rotate(-90 ${BW + 14.2} ${south / 2})`}>{t.streetA}</text>
    {/* the plot and the two garden courts */}
    <rect className={s.spLot} x={-5} y={-5} width={BW + 10} height={south + 8.5} />
    {[BD, PITCH + BD].map(y => <g key={y}>
     <rect className={s.spGarden} x={0} y={y + 1.2} width={BW} height={COURT - 2.4} fill="url(#baron-hatch)" />
     <rect x={BW / 2 - 9} y={y + COURT / 2 - 2.2} width={18} height={4.4} fill="#fff" />
     <text className={s.spText} data-green x={BW / 2} y={y + COURT / 2 + .75} textAnchor="middle">{t.garden}</text>
    </g>)}
    {blocks.map(([n, y]) => <g key={n} className={s.spBlock} data-on={hover === n || undefined} tabIndex={0} role="button" aria-label={`${t.building} ${n}`}
     onPointerEnter={() => onHover(n)} onPointerLeave={() => onHover(null)} onClick={() => onPick(n)} onKeyDown={e => { if (e.key === 'Enter') onPick(n); }}>
     <path d={blockPath(y)} />
     <text x={BW / 2} y={y + 13.2} textAnchor="middle">{n}</text>
    </g>)}
    {/* dimensions: the length of a block, the width of a court */}
    <path className={s.spDim} d={`M0 -9.5H${BW}M0 -11V-8M${BW} -11V-8`} />
    <text className={s.spText} x={BW / 2} y={-11.6} textAnchor="middle">47 {t.metres}</text>
    <path className={s.spDim} d={`M-10 ${BD}V${PITCH}M-11.5 ${BD}H-8.5M-11.5 ${PITCH}H-8.5`} />
    <text className={s.spText} x={-12.4} y={BD + COURT / 2} textAnchor="middle" transform={`rotate(-90 -12.4 ${BD + COURT / 2})`}>19 {t.metres}</text>
    {/* north (10° east of the sheet's vertical) and a scale bar */}
    <g transform={`translate(${BW + 26} -14) rotate(10)`}>
     <circle className={s.spNorth} r="4.6" /><path className={s.spNorthFill} d="M0 -4.6L1.5 0H-1.5Z" /><path className={s.spNorth} d="M0 4.6V0" />
     <text className={s.spText} y={-6} textAnchor="middle">N</text>
    </g>
    <g transform={`translate(0 ${south + 25})`}>
     <path className={s.spDim} d="M0 0H20M0 -1.2V1.2M10 -1.2V1.2M20 -1.2V1.2" />
     <rect className={s.spNorthFill} x="0" y="-.6" width="10" height="1.2" />
     <text className={s.spText} x="0" y="-2.6" textAnchor="middle">0</text><text className={s.spText} x="10" y="-2.6" textAnchor="middle">10</text><text className={s.spText} x="20" y="-2.6" textAnchor="middle">20 {t.metres}</text>
    </g>
   </svg>
  </div>
  <figcaption className={s.planCap}><span>{t.sitePlan}</span><span>{t.sitePlanNote}</span></figcaption>
 </figure>;
}

// ---------------------------------------------------------------- the neighbourhood, drawn from OpenStreetMap streets (1 unit = 1 m)
function AreaMap({ map, t, T }: { map: MapData; t: BaronText; T: (l: L) => string }) {
 const [sx, sy] = map.site;
 return <svg className={s.mp} viewBox={`270 0 1400 ${map.h - 170}`} preserveAspectRatio="xMidYMid slice" role="img" aria-label={t.map}>
  <rect className={s.mapBg} x="-200" y="-200" width={map.w + 400} height={map.h + 400} />
  <path className={s.mapGreen} d={map.green} fillRule="evenodd" />
  <path className={s.mapMinor} d={map.minor} />
  <path className={s.mapMajor} d={map.major} />
  {PROJECT.streets.map(st => <text key={st.en} className={s.mapStreet} x={st.at[0]} y={st.at[1]} textAnchor="middle" transform={`rotate(${st.r} ${st.at[0]} ${st.at[1]})`}>{T(st)}</text>)}
  {[250, 500, 1000].map(r => <g key={r}><circle className={s.mapRing} cx={sx} cy={sy} r={r} /><text className={s.mapRingText} x={sx + r * .7071 + 10} y={sy + r * .7071 + 22}>{r < 1000 ? `${r} ${t.metres}` : `1 ${t.km}`}</text></g>)}
  {PROJECT.near.filter(n => n.at).map(n => <g key={n.en} className={s.mapMark}><circle cx={n.at![0]} cy={n.at![1]} r="7" /><text x={n.at![0] + (n.at![0] > 1200 ? 0 : 18)} y={n.at![1] + (n.at![0] > 1200 ? 40 : 8)} textAnchor={n.at![0] > 1200 ? 'end' : 'start'}>{T(n)}</text></g>)}
  <circle className={s.mapSiteHalo} cx={sx} cy={sy} r="46" /><circle className={s.mapSite} cx={sx} cy={sy} r="13" />
  <text className={s.mapSiteText} x={sx - 34} y={sy - 24} textAnchor="end">BARON</text>
 </svg>;
}
