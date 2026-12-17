'use client';
// UNIK&PARK (Yehud): the two towers in one picture → one tower that turns → its homes.
// Cover: the approved still (desktop and phone versions), each tower's outline a hit area (hero.json).
// Tower: a ring of 360 views (1° each) per tower (frames.json: per view the outline of every home, 1600×900 space),
// shown tall in a narrow column so the home beside it gets the larger part of the screen. The home panel is the shared
// apartment widget (components/building: figures, Images / Plan / Film / 3D tabs, MediaPanel); pulling its grip toward
// the tower opens the home over the whole screen (components/apartment, as on every pipeline page).
// Layout after the BARON page (components/baron); the look is UNIK&PARK's own (unik.module.css, UnikLogo).
import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Box, Check, ChevronLeft, ChevronRight, Images, LayoutPanelLeft, List, MoveHorizontal, Play, Share2, X } from 'lucide-react';
import MediaPanel, { type MediaTab } from '@/components/building/MediaPanel';
import PlanLightbox from '@/components/building/PlanLightbox';
import SegmentedControl from '@/components/building/SegmentedControl';
import { explorerText } from '@/components/building/strings';
import es from '@/components/building/explorer.module.css';
import { useFrameSequence } from '@/components/building/useFrameSequence';
import { film } from '@/components/landing/media';
import { LANGUAGES, LANG_PARAM, setLang, useLang, usePageLangs } from '@/lib/i18n';
import type { ResolvedMedia, Residence } from '@/content/projects';
import ApartmentPage from '@/components/apartment/ApartmentPage';
import type { ApartmentPageData } from '@/content/apartment-page';
import { ARTICLE, aboutOf, BUILDINGS, EASE, FLOORS, HERO, PROJECT, STILLS, TOP, TOWERS, hasImages, hasVisuals, mediaOf, ring, unitAt, unitById, unitsOf, type L, type Pos, type Tower, type Unit } from '@/content/projects/unik-park';
import UnikLogo from './UnikLogo';
import { unikText, type UnikText } from './strings';
import s from './unik.module.css';

type MapData = { w: number; h: number; major: string; minor: string; green: string; site: [number, number] };
type HeroShape = { width: number; height: number; towers: Record<string, { points: string; anchor: [number, number] }> };
type HeroData = { desktop: HeroShape; mobile: HeroShape };
type RingFrame = { src: string; angle: number; box: number[]; spots: { id: string; points: string }[] };
type RingData = { count: number; width: number; height: number; frames: RingFrame[] };
type Tab = MediaTab;
type StageApi = { show: (slot: string, always?: boolean) => void };

const RW = 1600, RH = 900;
const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pointsOf = (pts: string) => pts.split(' ').map(q => q.split(',').map(Number));
const area = (pts: string) => {
 const p = pointsOf(pts);
 let a = 0;
 for (let i = 0; i < p.length; i++) { const [x0, y0] = p[i], [x1, y1] = p[(i + 1) % p.length]; a += x0 * y1 - x1 * y0; }
 return Math.abs(a / 2);
};
const pathOf = (pts: string) => `M${pts.split(' ').join('L')}Z`;
// Films play straight from the bucket on the live site (behind the Vercel rewrite a small video's range response gets cached whole).
const playable = (src: string) => (src.startsWith('/') && process.env.NODE_ENV !== 'development' ? film(src) : src);
const ringMode = (video: string): { video?: string; stride: number } => {
 const ua = navigator.userAgent;
 const ios = /iP(hone|ad|od)/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
 const safari = /Safari/.test(ua) && !/Chrome|Chromium|CriOS|Edg|FxiOS|Android/.test(ua);
 const force = new URLSearchParams(window.location.search).get('ring');
 const useVideo = force ? force === 'video' : !(ios || safari);
 return useVideo ? { video: playable(video), stride: 12 } : { stride: 3 };   // 360 views: 30 previews until the video is in; 120 pictures without it
};
const isTower = (v: string | null): v is Tower => v === '8A' || v === '8B';
const readParams = () => {
 try {
  const q = new URLSearchParams(window.location.search), b = q.get('b');
  return { b: isTower(b) ? b : null, u: q.get('u'), inside: q.get('in') === '1' };
 } catch { return { b: null, u: null, inside: false }; }
};
// the page under the tower view stays put
const lockPage = (on: boolean) => { document.documentElement.style.overflow = on ? 'hidden' : ''; };
// The home a tower opens on: the one that was produced (type A, floor 7), in the same place in both towers.
const featured = (b: Tower): Unit => unitById(`${b}-f07-SW`) ?? unitsOf(b).find(hasImages) ?? unitsOf(b)[0];
const roomsMix = (units: Unit[]) => { const r = units.map(u => u.rooms); return `${Math.min(...r)}–${Math.max(...r)}`; };
const bInfo = (n: Tower) => BUILDINGS.find(b => b.n === n)!;

export default function UnikSite() {
 const lang = useLang();
 const t = unikText[lang];
 const T = useCallback((l: L) => (lang === 'he' ? l.he : l.en), [lang]);

 // ---- the cover: one picture, two outlines (the phone has its own picture and outlines)
 const [heroData, setHeroData] = useState<HeroData | null>(null);
 const [map, setMap] = useState<MapData | null>(null);
 useEffect(() => {
  fetch(HERO.data).then(r => r.json()).then(setHeroData).catch(() => {});
  fetch(PROJECT.map).then(r => r.json()).then(setMap).catch(() => {});
 }, []);
 const [narrow, setNarrow] = useState(false);
 useEffect(() => {
  const mq = window.matchMedia('(max-width: 760px)');
  const on = () => setNarrow(mq.matches); on();
  mq.addEventListener('change', on); return () => mq.removeEventListener('change', on);
 }, []);
 const hero = heroData ? (narrow ? heroData.mobile : heroData.desktop) : null;

 // ---- view state, kept in the address (?b=8A&u=8A-f07-SW&in=1)
 const [building, setBuilding] = useState<Tower | null>(null);
 const [hoverB, setHoverB] = useState<Tower | null>(null);
 const [hoverU, setHoverU] = useState<string | null>(null);
 const [pinned, setPinned] = useState<string | null>(null);
 const [listOpen, setListOpen] = useState(false);
 const [showAvail, setShowAvail] = useState(false);
 const [full, setFull] = useState(false);   // "Step inside": the home over the whole screen
 const [busy, setBusy] = useState(false);
 const stage = useRef<StageApi>(null);
 const active = unitById(pinned ?? hoverU);

 // Step inside = the home panel itself widens over the tower (it follows the grip as it is pulled, then runs out to the
 // full width on its own) and the full home page takes over once it fills the screen. Back runs it in reverse.
 const sideRef = useRef<HTMLElement>(null);
 const [grown, setGrown] = useState(false);
 const GROW = 'cubic-bezier(.76, 0, .24, 1)';
 const widen = (px: number, ms = 0) => {
  const el = sideRef.current; if (!el) return;
  el.style.transition = ms ? `margin-inline-start ${ms}ms ${GROW}` : 'none';
  el.style.marginInlineStart = px > 0 ? `${-px}px` : '';
 };
 const sideBySide = () => { const row = sideRef.current?.parentElement; return !!row && getComputedStyle(row).gridTemplateColumns.split(' ').length > 1; };
 const stepIn = (u: Unit) => {
  pick(u);
  const el = sideRef.current, row = el?.parentElement;
  if (!el || !row || reducedMotion() || !sideBySide()) { setFull(true); return; }
  const base = row.clientWidth - (el.getBoundingClientRect().width + (parseFloat(el.style.marginInlineStart) || 0));
  widen(base, 520);
  window.setTimeout(() => { setGrown(true); setFull(true); }, 520);
 };
 const stepOut = () => {
  const el = sideRef.current, row = el?.parentElement;
  setFull(false);
  if (!el || !row || reducedMotion() || !sideBySide()) { widen(0); return; }
  const base = row.clientWidth - el.getBoundingClientRect().width;
  widen(base); requestAnimationFrame(() => requestAnimationFrame(() => widen(0, 480)));
 };

 const deep = useRef(false);
 useEffect(() => {
  if (!deep.current) return;
  const url = new URL(window.location.href);
  if (building) url.searchParams.set('b', building); else url.searchParams.delete('b');
  if (building && pinned) url.searchParams.set('u', pinned); else url.searchParams.delete('u');
  if (building && pinned && full) url.searchParams.set('in', '1'); else url.searchParams.delete('in');
  window.history.replaceState(window.history.state, '', url);
 }, [building, pinned, full]);

 // ---- from the cover into a tower, and back
 const overlayRef = useRef<HTMLDivElement>(null);
 const heroSec = useRef<HTMLElement>(null);
 const open = async (n: Tower) => {
  if (busy) return;
  setBusy(true); setHoverB(null);
  try {
   const f = featured(n);
   setBuilding(n); setPinned(f.id); setHoverU(null); setListOpen(false);
   lockPage(true);
   const ov = overlayRef.current;
   if (ov && !reducedMotion()) await ov.animate([{ opacity: 0, transform: 'scale(1.03)' }, { opacity: 1, transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.22,1,.36,1)' }).finished.catch(() => {});
  } finally { setBusy(false); }
 };
 const close = async () => {
  if (busy) return;
  setBusy(true);
  try {
   const ov = overlayRef.current;
   if (ov && !reducedMotion()) await ov.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, easing: 'ease-out', fill: 'forwards' }).finished.catch(() => {});
   setBuilding(null); setPinned(null); setHoverU(null); setFull(false);
   lockPage(false);
   requestAnimationFrame(() => ov?.getAnimations().forEach(a => a.cancel()));
  } finally { setBusy(false); }
 };
 const switchTo = (n: Tower) => { if (n !== building) { setBuilding(n); setPinned(featured(n).id); setHoverU(null); setFull(false); setListOpen(false); } };

 // a deep link opens its tower and home
 useEffect(() => {
  if (deep.current) return;
  deep.current = true;
  const { b, u, inside } = readParams();
  if (b) { setBuilding(b); lockPage(true); const f = u && unitById(u)?.building === b ? unitById(u)! : featured(b); setPinned(f.id); if (inside && hasVisuals(f)) setFull(true); }
 }, []);
 useEffect(() => () => { lockPage(false); }, []);
 useEffect(() => {
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && building) { if (full) setFull(false); else if (listOpen) setListOpen(false); else close(); } };
  window.addEventListener('keydown', onKey);
  return () => window.removeEventListener('keydown', onKey);
 });

 // ---- homes: pointing at one (on the tower or in the list) lights it; a click opens it in the panel
 const leaveTimer = useRef(0);
 const hoverUnit = useCallback((id: string | null) => {
  window.clearTimeout(leaveTimer.current);
  if (id) setHoverU(id); else leaveTimer.current = window.setTimeout(() => setHoverU(null), 220);
 }, []);
 const pick = useCallback((u: Unit | undefined) => { setHoverU(null); if (u) setPinned(u.id); }, []);
 const pickAndShow = (u: Unit) => { pick(u); stage.current?.show(u.slot, true); };

 // ---- the cover's tags: HTML over the picture, placed from the picture's own coordinates
 const heroSvg = useRef<SVGSVGElement>(null);
 const [tagPos, setTagPos] = useState<{ n: Tower; x: number; y: number; low: boolean }[]>([]);
 useEffect(() => {
  if (!hero) return;
  const place = () => {
   const svg = heroSvg.current, sec = heroSec.current, ctm = svg?.getScreenCTM(); if (!svg || !sec || !ctm) return;
   const r = sec.getBoundingClientRect();
   setTagPos(TOWERS.flatMap(n => { const h = hero.towers[n]; if (!h) return []; const q = new DOMPoint(h.anchor[0], h.anchor[1]).matrixTransform(ctm); const y = q.y - r.top; return [{ n, x: q.x - r.left, y, low: y < 210 }]; }));   // no sky above the roof (wide screens): the tag sits on the tower, under the roof line
  };
  place();
  const ro = new ResizeObserver(place); if (heroSec.current) ro.observe(heroSec.current);
  return () => ro.disconnect();
 }, [hero]);
 // the header is black on the sky (as on the booklet cover) and turns to a paper bar below the cover
 const [solid, setSolid] = useState(false);
 useEffect(() => {
  const on = () => setSolid(window.scrollY > (heroSec.current?.offsetHeight ?? 600) - 84);
  on(); window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on);
  return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); };
 }, []);
 // the opening: once the picture is in, the cover's parts arrive in one sequence (the CSS under [data-ready])
 const [ready, setReady] = useState(false);
 useEffect(() => {
  const img = new Image(); const go = () => setReady(true);
  img.onload = go; img.onerror = go; img.src = window.matchMedia('(max-width: 760px)').matches ? HERO.mobile : HERO.desktop;
  const t0 = window.setTimeout(go, 2500);
  return () => window.clearTimeout(t0);
 }, []);
 // an invitation: until the pointer is on the picture, each tower takes the light in turn
 const [inside, setInside] = useState(false);
 const [demo, setDemo] = useState<Tower | null>(null);
 useEffect(() => {
  if (!ready || building || inside || solid || reducedMotion()) { setDemo(null); return; }
  const order: (Tower | null)[] = ['8B', '8A', null]; let i = -1;
  const step = () => { i = (i + 1) % order.length; setDemo(order[i]); };
  const first = window.setTimeout(step, 3200), id = window.setInterval(step, 2600);
  return () => { window.clearTimeout(first); window.clearInterval(id); };
 }, [ready, building, inside, solid]);
 const lit = hoverB ?? demo;
 const fromBelow = (n: Tower) => { window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' }); window.setTimeout(() => open(n), reducedMotion() ? 0 : 600); };

 const wipe = { initial: { clipPath: 'inset(8% 5% 8% 5%)', opacity: 0 }, whileInView: { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }, viewport: { once: true, margin: '-80px' }, transition: { duration: 1.2, ease: EASE } } as const;
 const rise = { initial: { opacity: 0, y: 22 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-70px' }, transition: { duration: .9, ease: EASE } } as const;
 const canOpenFull = !!active && hasVisuals(active);

 return <MotionConfig reducedMotion="user">
  <div className={s.page} data-view={building ? 'building' : 'site'} data-ready={ready || undefined}>
   <header className={s.header} data-solid={solid || undefined}>
    <div className={`${s.wrap} ${s.headerIn}`}>
     <a className={s.wordmark} href="#top" aria-label={`${PROJECT.brand} ${T(PROJECT.city)}`}>
      {solid || narrow ? <UnikLogo className={s.mark} /> : <UnikLogo variant="full" className={s.markFull} />}
     </a>
     <div className={s.headerEnd}>
      <div className={s.logos}>{PROJECT.logos.map(l => <img key={l.alt} src={l.src} alt={l.alt} width={l.w} height={l.h} />)}</div>
      <Lang label={t.lang} />
     </div>
    </div>
   </header>

   {/* ---------------- the two towers */}
   <section id="top" ref={heroSec} className={s.hero} aria-label={T(PROJECT.title)} onPointerEnter={e => { if (e.pointerType === 'mouse') setInside(true); }} onPointerLeave={() => { setInside(false); setHoverB(null); }}>
    <picture className={s.heroPic}>
     <source media="(max-width: 760px)" srcSet={HERO.mobile} />
     <img src={HERO.desktop} alt={T(STILLS[0].label)} draggable={false} fetchPriority="high" />
    </picture>
    {hero && <svg ref={heroSvg} style={{ direction: 'ltr' }} className={s.heroSvg} viewBox={`0 0 ${hero.width} ${hero.height}`} preserveAspectRatio="xMidYMid slice" role="group" aria-label={t.choose}>
     <defs><pattern id="unik-engrave" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="1.6" height="7" fill="#fff" /></pattern></defs>
     {/* pointing at a tower: the rest of the picture dims a little (the frame minus the tower), the tower takes fine white lines, as the wordmark's letters */}
     {TOWERS.map(n => { const h = hero.towers[n]; return h ? <path key={n} className={s.heroDim} d={`M0 0H${hero.width}V${hero.height}H0Z${pathOf(h.points)}`} fillRule="evenodd" data-on={lit === n || undefined} aria-hidden /> : null; })}
     {TOWERS.map(n => {
      const h = hero.towers[n]; if (!h) return null;
      const b = bInfo(n);
      return <g key={n}>
       <path className={s.heroLines} d={pathOf(h.points)} fill="url(#unik-engrave)" data-on={lit === n || undefined} aria-hidden />
       <path className={s.heroHit} d={pathOf(h.points)} data-on={lit === n || undefined} tabIndex={0} role="button" aria-label={`${T(b.name)}, ${t.homes(unitsOf(n).length)}`}
        onPointerEnter={e => { if (e.pointerType === 'mouse') setHoverB(n); }} onPointerLeave={() => setHoverB(null)} onClick={() => open(n)}
        onFocus={() => setHoverB(n)} onBlur={() => setHoverB(null)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(n); } }} />
      </g>;
     })}
    </svg>}
    <div className={s.tags} aria-hidden>
     {tagPos.map((q, i) => <div key={q.n} className={s.tag} data-low={q.low || undefined} data-on={lit === q.n || undefined} style={{ left: q.x, top: q.y, '--i': i } as React.CSSProperties}>
      <span className={s.tagNo}>{q.n}</span>
      <span className={s.tagMeta}>{t.homes(unitsOf(q.n).length)}</span>
      <i className={s.tagLine} />
     </div>)}
    </div>
    <div className={s.heroFoot}>
     <div className={s.wrap}>
      <h1 className={s.heroTitle}>{T(PROJECT.title)}</h1>
      <p className={s.heroLead}>{T(PROJECT.lead)}</p>
      <div className={s.index}>
       {TOWERS.map((n, i) => { const b = bInfo(n); return <button key={n} type="button" className={s.idx} style={{ '--i': i } as React.CSSProperties} data-on={lit === n || undefined} onClick={() => open(n)}
        onPointerEnter={e => { if (e.pointerType === 'mouse') setHoverB(n); }} onPointerLeave={() => setHoverB(null)} onFocus={() => setHoverB(n)} onBlur={() => setHoverB(null)}>
        <span className={s.idxNo}>{n}</span>
        <span className={s.idxName}>{T(b.address)}</span>
        <span className={s.idxMeta}>{t.homes(unitsOf(n).length)} · {roomsMix(unitsOf(n))} {t.roomsWord}</span>
        <ArrowRight className={`${s.idxGo} ${s.flipRtl}`} size={18} strokeWidth={1.4} aria-hidden />
       </button>; })}
       <a className={s.cue} href="#project">{t.scroll}<i aria-hidden /></a>
      </div>
     </div>
    </div>
   </section>

   {/* ---------------- the project: an article */}
   <section id="project" className={`${s.wrap} ${s.section}`}>
    <motion.header className={s.head} {...rise}>
     <div><h2 className={s.display}>{T(ARTICLE.title)}</h2></div>
     <p className={s.headLead}>{T(ARTICLE.lead)}</p>
    </motion.header>
    <dl className={s.figures}>
     {ARTICLE.figures.map((f, i) => <motion.div key={f.k.en} className={s.figure} {...rise} transition={{ ...rise.transition, delay: i * .07 }}><dt>{T(f.k)}</dt><dd className={s.num}>{f.v}</dd></motion.div>)}
    </dl>
    <motion.figure className={s.wide} {...wipe}><img src={STILLS[0].src} alt={T(STILLS[0].label)} loading="lazy" /></motion.figure>
    <div className={s.blocks}>
     {ARTICLE.blocks.map((b, i) => <article key={b.title.en} className={s.block} data-flip={i % 2 ? '' : undefined}>
      <figure className={s.blockImg}><motion.div {...wipe}><img src={STILLS[b.img].src} alt={T(STILLS[b.img].label)} loading="lazy" /></motion.div></figure>
      <motion.div className={s.blockText} {...rise}><span className={s.blockNo} aria-hidden>{String(i + 1).padStart(2, '0')}</span><h3>{T(b.title)}</h3><p>{T(b.body)}</p></motion.div>
     </article>)}
    </div>
    <div className={s.towerCards}>
     {TOWERS.map(n => { const b = bInfo(n); return <button key={n} type="button" className={s.towerCard} onClick={() => fromBelow(n)}>
      <span className={s.towerCardNo}>{n}</span>
      <span className={s.towerCardText}><b>{T(b.address)}</b><span>{T(b.note)}</span></span>
      <span className={s.towerCardGo}>{t.clickView}<ArrowRight className={s.flipRtl} size={16} strokeWidth={1.5} aria-hidden /></span>
     </button>; })}
    </div>
    <p className={s.note}>{t.modelNote}</p>
   </section>

   {/* ---------------- the place */}
   <section className={`${s.wrap} ${s.section}`}>
    <div className={s.placeGrid}>
     <motion.header className={s.placeHead} {...rise}>
      <h2 className={s.display}>{T(PROJECT.place)}</h2>
      <p className={s.placeLead}>{T(PROJECT.placeLead)}</p>
      <dl className={s.near} aria-label={t.near}>{PROJECT.near.map(n => <div key={n.en}><dt>{T(n)}</dt><dd className={s.num}>{n.d}<span>{n.u === 'm' ? t.metres : t.km}</span></dd></div>)}</dl>
      <p className={s.nearNote}>{t.nearNote} {t.mapNote}.</p>
     </motion.header>
     <figure className={s.mapBox}>
      <div className={s.drawing}>{map && <AreaMap map={map} t={t} T={T} />}</div>
      <figcaption className={s.planCap}><span>{t.map}</span>
       <a className={s.link} href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(PROJECT.mapQuery)}`} target="_blank" rel="noreferrer">{t.openMap}<ArrowUpRight size={14} strokeWidth={1.6} aria-hidden /></a>
      </figcaption>
     </figure>
    </div>
   </section>

   <footer className={s.footer}>
    <div className={s.wrap}>
     <div className={s.footTop}>
      <UnikLogo variant="full" className={s.markSmall} title={`${PROJECT.brand} ${T(PROJECT.city)}`} />
      <div className={s.footLogos}>{PROJECT.logos.map(l => <img key={l.alt} src={l.src} alt={l.alt} width={l.w} height={l.h} />)}</div>
     </div>
     <div className={s.footBody}>
      <dl className={s.credits}>{PROJECT.people.map(f => <div key={f.k.en}><dt>{T(f.k)}</dt><dd>{T(f.v)}</dd></div>)}</dl>
      <p className={s.disclaimer}>{T(PROJECT.disclaimer)}</p>
     </div>
    </div>
   </footer>

   {/* ---------------- one tower: the tower beside the home panel */}
   <div ref={overlayRef} className={s.overlay} data-open={building ? '' : undefined} aria-hidden={!building} role="dialog" aria-modal={!!building} aria-label={building ? T(bInfo(building).name) : undefined}>
    <div className={s.bar}>
     <button type="button" className={s.back} onClick={close}><ArrowLeft className={s.flipRtl} size={16} strokeWidth={1.6} aria-hidden /><span>{t.back}</span></button>
     <div className={s.switch} role="tablist">
      {TOWERS.map(n => <button key={n} type="button" role="tab" aria-selected={building === n} className={s.switchBtn} data-on={building === n || undefined} aria-label={T(bInfo(n).name)} onClick={() => switchTo(n)}><b>{n}</b></button>)}
     </div>
     <UnikLogo className={s.barMark} />
     <div className={s.barEnd}><Lang label={t.lang} /></div>
    </div>

    <div className={s.stageCol}>
     {building && <TowerStage key={building} ref={stage} b={building} t={t} T={T} hoverU={hoverU} pinned={pinned} showAvail={showAvail} busy={busy}
      onHover={hoverUnit} onPick={pick} />}
     {/* the homes by floor: a drawer on the tower's side, closed until asked for */}
     {building && <div className={s.drawer} data-open={listOpen || undefined} data-ui>
      <div className={s.drawerTabs}>
       <button type="button" className={s.drawerTab} data-avail aria-pressed={showAvail} aria-label={t.availableShow} onClick={() => setShowAvail(v => !v)}>
        <i className={s.availDot} aria-hidden /><span>{t.available}</span><b>{unitsOf(building).filter(hasImages).length}</b>
       </button>
       <button type="button" className={s.drawerTab} aria-expanded={listOpen} onClick={() => setListOpen(o => !o)}>
        {listOpen ? <X size={15} strokeWidth={1.6} aria-hidden /> : <List size={15} strokeWidth={1.6} aria-hidden />}
        <span>{t.floors}</span><b>{unitsOf(building).length}</b>
       </button>
      </div>
      <AnimatePresence>{listOpen && <motion.div key="list" className={s.drawerBody} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .3, ease: EASE }}>
       <FloorList b={building} t={t} active={active?.id ?? null} pinned={pinned} onHover={u => { hoverUnit(u?.id ?? null); if (u) stage.current?.show(u.slot); }}
        onPick={u => { pickAndShow(u); if (narrow) setListOpen(false); }} />
      </motion.div>}</AnimatePresence>
     </div>}
    </div>

    <aside ref={sideRef} className={s.side} aria-live="polite">
     {building && canOpenFull && <DragIn label={t.walk} onPull={d => widen(d)} onCancel={() => widen(0, 300)} onEnter={() => stepIn(active!)} />}
     {building && active && <HomePanel key={active.id} u={active} t={t} T={T} onFull={() => stepIn(active)} onPick={pickAndShow} />}
    </aside>
   </div>

   {/* "Step inside": the home on the approved apartment page (components/apartment, as on every pipeline page) */}
   <AnimatePresence>{full && active && <motion.div key="apt" className={s.aptPage}
    initial={grown ? { opacity: 0 } : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: .2 } }}
    transition={{ duration: grown ? .25 : .45, ease: EASE }} onAnimationComplete={() => { if (grown) { setGrown(false); widen(0); } }}>
    <div className={s.aptBar}>
     <button type="button" className={s.back} onClick={stepOut}><ArrowLeft className={s.flipRtl} size={16} strokeWidth={1.6} aria-hidden /><span>{t.stepOut}</span></button>
     <UnikLogo className={s.aptBarMark} />
     <div className={s.aptBarEnd}><ShareHome u={active} t={t} /><Lang label={t.lang} /></div>
    </div>
    <ApartmentPage data={pageData(active, T)} />
   </motion.div>}</AnimatePresence>
  </div>
 </MotionConfig>;
}

// ---------------------------------------------------------------- the tower: its ring of views and the homes on it.
// One per tower (keyed), so each tower loads its own ring; the parent turns it toward a home through `show`.
const TowerStage = forwardRef<StageApi, { b: Tower; t: UnikText; T: (l: L) => string; hoverU: string | null; pinned: string | null; showAvail: boolean; busy: boolean;
 onHover: (id: string | null) => void; onPick: (u: Unit | undefined) => void }>(function TowerStage({ b, t, T, hoverU, pinned, showAvail, busy, onHover, onPick }, ref) {
 const R = useMemo(() => ring(b), [b]);
 const [data, setData] = useState<RingData | null>(null);
 useEffect(() => { let on = true; fetch(R.data).then(r => r.json()).then(d => { if (on) setData(d); }).catch(() => {}); return () => { on = false; }; }, [R]);
 const [mode, setMode] = useState<{ video?: string; stride: number } | null>(null);
 useEffect(() => { if (data?.count) setMode(ringMode(R.video)); }, [data?.count, R]);
 const frames = useMemo(() => data?.frames ?? [], [data]);
 const sources = useMemo(() => (mode ? frames.map(f => `${R.dir}/${f.src}`) : []), [frames, mode, R]);
 const engine = useFrameSequence(sources, 0, 1, { aspect: RH / RW, maxWidth: RW, turnPerWidth: 300, inertia: 420, video: mode?.video, stride: mode?.stride ?? 1, onVideoFail: () => setMode({ stride: 3 }) });
 const engineRef = useRef(engine);
 engineRef.current = engine;
 const frame = frames[engine.displayed];
 // the view where each home shows best (its outline is largest), to turn the tower toward a home chosen in the list
 const best = useMemo(() => {
  const m = new Map<string, { frame: number; area: number }>();
  frames.forEach((f, i) => f.spots.forEach(sp => { const a = area(sp.points), cur = m.get(sp.id); if (!cur || a > cur.area) m.set(sp.id, { frame: i, area: a }); }));
  return m;
 }, [frames]);
 const framesRef = useRef(frames); framesRef.current = frames;
 const bestRef = useRef(best); bestRef.current = best;
 const wanted = useRef<string | null>(null);
 const turnTimer = useRef(0);
 const show = useCallback((slot: string, always = false) => {
  window.clearTimeout(turnTimer.current);
  const go = () => {
   const bf = bestRef.current.get(slot); if (!bf) { wanted.current = slot; return; }
   const here = framesRef.current[engineRef.current.displayed]?.spots.find(sp => sp.id === slot);
   if (always || !here || area(here.points) < bf.area * .35) engineRef.current.rotateTo(bf.frame);
  };
  if (always) go(); else turnTimer.current = window.setTimeout(go, 180);
 }, []);
 useImperativeHandle(ref, () => ({ show }), [show]);
 // the home the tower opened on: turn to it once the ring is known
 const first = useRef(false);
 useEffect(() => {
  if (!frames.length || !mode || first.current) return;
  first.current = true;
  const slot = wanted.current ?? unitById(pinned)?.slot; if (slot) show(slot, true);
 }, [frames.length, mode, pinned, show]);

 const press = useRef<{ x: number; moved: boolean } | null>(null);
 const slotAt = (x: number, y: number) => (document.elementFromPoint(x, y)?.closest('[data-slot]') as HTMLElement | null)?.dataset.slot ?? null;
 const [hint, setHint] = useState(true);
 const info = bInfo(b), units = unitsOf(b);
 const pinnedUnit = unitById(pinned);

 return <div className={s.stage} tabIndex={0} aria-label={t.stage}
  onKeyDown={e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); setHint(false); engine.step(e.key === 'ArrowRight' ? -6 : 6); } }}
  onPointerDown={e => { if (e.button !== 0 || (e.target as HTMLElement).closest('[data-ui]')) return; press.current = { x: e.clientX, moved: false }; engine.beginDrag(e.clientX); e.currentTarget.setPointerCapture(e.pointerId); }}
  onPointerMove={e => {
   if (!press.current) { if (e.pointerType === 'mouse' && !engine.moving && !(e.target as HTMLElement).closest('[data-ui]')) { const sl = slotAt(e.clientX, e.clientY); onHover(sl ? unitAt(b, sl)?.id ?? null : null); } return; }
   if (Math.abs(e.clientX - press.current.x) > 5) { press.current.moved = true; setHint(false); onHover(null); }
   engine.dragTo(e.clientX);
  }}
  onPointerUp={e => {
   const moved = press.current?.moved, pressed = !!press.current;
   press.current = null; engine.endDrag();
   if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
   if (pressed && !moved) { const sl = slotAt(e.clientX, e.clientY); const u = sl ? unitAt(b, sl) : undefined; if (u) { setHint(false); onPick(u); } }
  }}
  onPointerCancel={() => { press.current = null; engine.endDrag(); }}
  onPointerLeave={() => { if (!press.current) onHover(null); }}
  onWheel={e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { setHint(false); engine.nudgePixels(e.deltaX); } }}>
  <div className={s.frameBox}>
   {!engine.firstReady && <img className={s.poster} src={`${R.dir}/000.webp`} alt="" draggable={false} />}
   <canvas ref={engine.canvasRef} className={s.canvas} role="img" aria-label={t.stage} />
   {frame && !engine.failed && <svg viewBox={`0 0 ${RW} ${RH}`} className={s.spots} data-moving={engine.moving || undefined} aria-hidden>
    <defs><pattern id="unik-spot" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="2.2" height="6" /></pattern></defs>
    {(() => {   // the chosen home stands out: the rest of the tower is dimmed a little (one group, so overlaps don't add up)
     if (showAvail || !pinnedUnit || !frame.spots.some(x => x.id === pinnedUnit.slot)) return null;
     return <g className={s.dim}>{frame.spots.filter(x => x.id !== pinnedUnit.slot).map(x => <polygon key={x.id} points={x.points} />)}</g>;
    })()}
    {frame.spots.map(sp => {
     const u = unitAt(b, sp.id); if (!u) return null;
     return <polygon key={sp.id} data-slot={sp.id} points={sp.points} className={s.spot} data-on={hoverU === u.id || undefined} data-pinned={pinned === u.id || undefined} data-avail={(showAvail && hasImages(u)) || undefined} vectorEffect="non-scaling-stroke" />;
    })}
    {(() => {   // the marker on the chosen home
     const sp = pinnedUnit && frame.spots.find(x => x.id === pinnedUnit.slot); if (!sp) return null;
     const pts = pointsOf(sp.points);
     const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
     return <g className={s.pin} transform={`translate(${cx} ${cy})`}><circle r="11" /><circle r="4" /></g>;
    })()}
   </svg>}
  </div>
  <div className={s.stageTitle}>
   <span className={s.stageName}><b>{T(info.address)}</b><span>{t.homes(units.length)} · {FLOORS} {t.floorsWord}</span></span>
  </div>
  <AnimatePresence>{hint && !busy && <motion.p key="hint" className={s.hint} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .5, delay: .8, ease: EASE }}><MoveHorizontal size={16} strokeWidth={1.4} aria-hidden />{t.drag}</motion.p>}</AnimatePresence>
  <div className={s.turns} data-ui>
   <button type="button" className={s.sq} aria-label={t.turnLeft} onClick={() => { setHint(false); engine.step(30); }}><ChevronLeft size={18} strokeWidth={1.4} aria-hidden /></button>
   <button type="button" className={s.sq} aria-label={t.turnRight} onClick={() => { setHint(false); engine.step(-30); }}><ChevronRight size={18} strokeWidth={1.4} aria-hidden /></button>
  </div>
 </div>;
});

// One home as the apartment page's data (content/apartment-page.ts, what `cli finish` writes as page.json).
function pageData(u: Unit, T: (l: L) => string): ApartmentPageData {
 const m = mediaOf(u), b = bInfo(u.building);
 const both = (f: (tt: UnikText) => string) => ({ en: f(unikText.en), he: f(unikText.he) });
 const imgs = m.stills.map(x => ({ src: x.src, label: x.label, desc: x.desc }));
 return {
  v: 1, slug: `unik-park-${u.id.toLowerCase()}`, langs: ['en', 'he'], published: '2026-12-17', downloads: false,
  brand: { accent: '#141615', cta: '#2F6B45', mark: '#2F6B45', surface: '#F3F3F0', ink: '#141615' },
  building: { name: b.name, address: b.address, developer: T(PROJECT.people[0].v), architects: T(PROJECT.people[1].v), logos: PROJECT.logos, disclaimer: PROJECT.disclaimer },
  home: {
   id: u.id, rooms: u.rooms, area: m.area ?? 0, outdoorArea: m.outdoorArea ?? 0, floor: both(tt => tt.floorLong(u.floor)),
   title: both(tt => `${tt.home(u.type)} · ${tt.rooms(u.rooms)}`), shortTitle: both(tt => tt.home(u.type)),
   tagline: both(tt => `${tt === unikText.he ? b.name.he : b.name.en} · ${tt.floorLong(u.floor)}`),
   outdoor: m.outdoor ?? { en: '', he: '' }, exposure: { en: '' }, label: both(tt => `${tt === unikText.he ? b.name.he : b.name.en} · ${tt.floorLong(u.floor)}`),
   description: { en: '' }, about: aboutOf(u) ?? { en: [] },
  },
  media: {
   film: m.film ? { src: playable(m.film.src), poster: m.film.poster, res: m.film.res ?? '480p' } : undefined,
   images: imgs, plan: m.plan ?? '', model: m.model, modelPoster: m.modelPoster, modelOrbit: m.modelOrbit, modelOutdoorOrbit: m.modelOutdoorOrbit,
   aboutImages: imgs.slice(1, 4),
  },
 };
}

// ---------------------------------------------------------------- the home: the shared apartment widget, media first
function HomePanel({ u, t, T, onFull, onPick }: { u: Unit; t: UnikText; T: (l: L) => string; onFull: () => void; onPick: (u: Unit) => void }) {
 const lang = useLang();
 const et = explorerText[lang];
 const m = useMemo(() => mediaOf(u), [u]);   // stable, so the gallery keeps its place when the panel re-renders
 const b = bInfo(u.building);
 const title = t.home(u.type);
 const media: ResolvedMedia = useMemo(() => ({
  film: m.film ? { src: playable(m.film.src), poster: m.film.poster } : { src: '', poster: '' },
  images: m.stills.map(x => ({ src: x.src, label: T(x.label) })),
  model: m.model ?? '', modelPoster: m.modelPoster, modelOrbit: m.modelOrbit, modelOutdoorOrbit: m.modelOutdoorOrbit, modelStage: 'paper',
  placeholder: { film: false, images: false, model: false },
 }), [m, T]);
 const residence: Residence = {
  id: u.id, title, shortTitle: title, tagline: '', rooms: u.rooms, outdoor: m.outdoor ? T(m.outdoor) : '', area: m.area ?? 0,
  outdoorArea: m.outdoorArea ?? 0, exposure: '', label: '', plan: m.plan ?? '', description: '', sourceUnits: '', about: [],
 };
 // only what this home has: a film and a 3D model appear as tabs once they exist
 const tabs = useMemo(() => ([
  m.film && { value: 'film' as Tab, icon: Play, label: et.tabs.film },
  m.stills.length > 0 && { value: 'images' as Tab, icon: Images, label: et.tabs.images },
  m.plan && { value: 'plan' as Tab, icon: LayoutPanelLeft, label: et.tabs.plan },
  m.model && { value: 'model' as Tab, icon: Box, label: et.tabs.model },
 ].filter(Boolean) as { value: Tab; icon: typeof Play; label: string }[]), [m, et]);
 const [tab, setTab] = useState<Tab>(tabs[0]?.value ?? 'plan');
 const [img, setImg] = useState(0);
 const desc = tab === 'images' ? m.stills[img]?.desc : undefined;
 const [planOpen, setPlanOpen] = useState(false);
 return <motion.div className={`${es.shell} ${s.aptShell}`} data-single initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .4, ease: EASE }}>
  <section className={es.panel} aria-label={t.homeAt(u.type, u.floor)}>
   <div className={s.homeHead}>
    <div className={s.homeTitle}>
     <span className={s.homeKicker}>{T(b.name)} · {t.floorLong(u.floor)}</span>
     <h2>{title}<em>{t.rooms(u.rooms)}</em></h2>
    </div>
    <div className={s.homeAside}>
     {tabs.length > 1 && <SegmentedControl id={`home-${u.id}`} label={et.homePreview} role="tablist" controls="apartment-preview" value={tab} onChange={setTab} options={tabs} />}
     <button type="button" className={s.btn} data-small onClick={onFull}>{t.walk}<ArrowUpRight size={15} strokeWidth={1.6} aria-hidden /></button>
    </div>
   </div>
   <div className={es.mediaWrap} data-tab={tab}>
    <MediaPanel tab={tab} residence={residence} media={media} specs={[]} onExpandPlan={() => setPlanOpen(true)} onImage={setImg} />
   </div>
   <div className={s.homeFoot}>
    <div className={s.homeNotes}>
     {desc ? <p className={s.imgDesc} aria-live="polite">{T(desc)}</p> : !hasImages(u) ? <p className={s.muted}>{t.planOnly}</p> : m.source ? <p className={s.muted}>{T(m.source)}</p> : null}
     {desc && m.source && <p className={s.muted}>{T(m.source)}</p>}
    </div>
    <dl className={s.homeFacts}>
     <div><dt>{et.rooms}</dt><dd>{u.rooms}</dd></div>
     <div><dt>{et.floor}</dt><dd>{t.floor(u.floor)}</dd></div>
     <div><dt>{et.interior}</dt><dd>{m.area ? <>{m.area}<span>{et.sqm}</span></> : '—'}</dd></div>
     <div><dt>{m.outdoor ? T(m.outdoor) : et.outdoor}</dt><dd>{m.outdoorArea ? <>{m.outdoorArea}<span>{et.sqm}</span></> : '—'}</dd></div>
    </dl>
    <KeyPlan u={u} t={t} onPick={onPick} />
   </div>
  </section>
  {m.plan && <PlanLightbox open={planOpen} onOpenChange={setPlanOpen} src={m.plan} title={t.homeAt(u.type, u.floor)} />}
 </motion.div>;
}

// ---------------------------------------------------------------- the floor list: the top floor first, as the tower stands;
// four corners a floor, west on the left as on a plan seen with north up
const COLS: Pos[] = ['NW', 'NE', 'SW', 'SE'];
const spanOf = (u: Unit) => (u.pos === 'N' ? { gridColumn: '1 / span 2' } : u.pos === 'S' ? { gridColumn: '3 / span 2' } : { gridColumn: `${COLS.indexOf(u.pos) + 1}` });
function FloorList({ b, t, active, pinned, onHover, onPick }: { b: Tower; t: UnikText; active: string | null; pinned: string | null; onHover: (u: Unit | null) => void; onPick: (u: Unit) => void }) {
 const units = unitsOf(b);
 return <div className={s.floors} onPointerLeave={() => onHover(null)}>
  <div className={s.floorRow} data-head><span /><div className={s.cells}>{COLS.map(c => <span key={c} className={s.colHead}>{c}</span>)}</div></div>
  {Array.from({ length: FLOORS }, (_, i) => TOP - i).map(f => {
   const row = units.filter(u => u.floor === f);
   return <div key={f} className={s.floorRow} data-ph={f === TOP || undefined}>
    <span className={s.floorLabel}>{t.floor(f)}</span>
    <div className={s.cells}>
     {row.map(u => <button key={u.id} type="button" className={s.cell} style={{ ...spanOf(u), gridRow: 1 }} data-on={active === u.id || undefined} data-pinned={pinned === u.id || undefined} data-media={hasImages(u) ? '' : undefined}
      aria-label={`${t.homeAt(u.type, u.floor)}, ${t.rooms(u.rooms)}, ${t.side[u.pos]}`} aria-pressed={pinned === u.id}
      onPointerEnter={e => { if (e.pointerType === 'mouse') onHover(u); }} onFocus={() => onHover(u)} onClick={() => onPick(u)}>
      <span className={s.cellNo}>{u.type}</span><span className={s.cellRooms}>{u.rooms}</span>
     </button>)}
    </div>
   </div>;
  })}
  <p className={s.legend}><i aria-hidden />{t.withImages}</p>
 </div>;
}

// The grip on the panel's inner edge: pull it toward the tower and the panel widens under the finger; a little pull is
// enough, then it runs out to the whole screen on its own and the home opens (as 'Step inside'). A click or Enter does the same.
function DragIn({ label, onPull, onCancel, onEnter }: { label: string; onPull: (px: number) => void; onCancel: () => void; onEnter: () => void }) {
 const start = useRef<{ x: number; id: number; moved: boolean; done: boolean } | null>(null);
 const [held, setHeld] = useState(false);
 const sign = () => (document.documentElement.dir === 'rtl' ? 1 : -1);   // toward the tower: left, or right in Hebrew
 const THRESH = 36;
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

// The home's place in its tower: the floors as a stack, and the floor seen from above (north up) with the home's corner.
function KeyPlan({ u, t, onPick }: { u: Unit; t: UnikText; onPick: (u: Unit) => void }) {
 const fh = 5, H = FLOORS * fh;
 const mates = unitsOf(u.building).filter(o => o.floor === u.floor);
 const cell = (o: Unit) => {
  const [x, w] = o.pos === 'N' || o.pos === 'S' ? [0, 60] : o.pos.endsWith('W') ? [0, 30] : [30, 30];
  const y = o.pos.startsWith('N') ? 0 : 30;
  const on = o.id === u.id, label = `${t.home(o.type)}, ${t.side[o.pos]}`;
  return <g key={o.id} className={on ? s.keyOn : s.keyCell} role={on ? undefined : 'button'} tabIndex={on ? undefined : 0} aria-label={label}
   onClick={on ? undefined : () => onPick(o)} onKeyDown={on ? undefined : e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(o); } }}>
   <title>{label}</title>
   <rect x={x + 1.5} y={y + 1.5} width={w - 3} height={27} />
   <text x={x + w / 2} y={y + 19}>{o.type}</text>
  </g>;
 };
 return <figure className={s.key}>
  <svg className={s.keyStack} viewBox={`-1 -1 22 ${H + 2}`} aria-hidden>
   {Array.from({ length: FLOORS }, (_, f) => <rect key={f} x="0" y={H - (f + 1) * fh + .6} width="20" height={fh - 1.2} className={f === u.floor ? s.keyFloorOn : s.keyFloor} />)}
  </svg>
  <svg className={s.keyPlan} viewBox="-1 -9 62 71" role="group" aria-label={`${t.floorLong(u.floor)}, ${t.side[u.pos]}`} style={{ direction: 'ltr' }}>
   <text className={s.keyNorth} x="30" y="-2.5">{t.north} ↑</text>
   {mates.map(cell)}
  </svg>
  <figcaption><b>{t.floorLong(u.floor)}</b><span>{t.side[u.pos]}</span></figcaption>
 </figure>;
}

// The home's own link (?b=&u=&in=1&lang=): the phone's share sheet where there is one, else copied to the clipboard.
function ShareHome({ u, t }: { u: Unit; t: UnikText }) {
 const lang = useLang();
 const [copied, setCopied] = useState(false);
 const share = async () => {
  const url = new URL(window.location.origin + window.location.pathname);
  url.searchParams.set('b', u.building); url.searchParams.set('u', u.id); url.searchParams.set('in', '1'); url.searchParams.set(LANG_PARAM, lang);
  const link = url.toString(), title = `UNIK&PARK · ${t.homeAt(u.type, u.floor)}`;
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

// ---------------------------------------------------------------- the neighbourhood, drawn from OpenStreetMap streets (1 unit = 1 m)
function AreaMap({ map, t, T }: { map: MapData; t: UnikText; T: (l: L) => string }) {
 const [sx, sy] = map.site;
 return <svg className={s.mp} viewBox={`130 60 ${map.w - 260} ${map.h - 250}`} preserveAspectRatio="xMidYMid slice" role="img" aria-label={t.map}>
  <rect className={s.mapBg} x="-200" y="-200" width={map.w + 400} height={map.h + 400} />
  <path className={s.mapGreen} d={map.green} fillRule="evenodd" />
  <path className={s.mapMinor} d={map.minor} />
  <path className={s.mapMajor} d={map.major} />
  {PROJECT.streets.map(st => <text key={st.en} className={s.mapStreet} x={st.at[0]} y={st.at[1]} textAnchor="middle" transform={`rotate(${st.r} ${st.at[0]} ${st.at[1]})`}>{T(st)}</text>)}
  {[100, 250].map(r => <g key={r}><circle className={s.mapRing} cx={sx} cy={sy} r={r} /><text className={s.mapRingText} x={sx + r * .7071 + 5} y={sy - r * .7071 - 5}>{`${r} ${t.metres}`}</text></g>)}
  {PROJECT.near.filter(n => n.at).map(n => { const end = n.at![0] > sx + 120; return <g key={n.en} className={s.mapMark}><circle cx={n.at![0]} cy={n.at![1]} r="4.5" /><text x={n.at![0] + (end ? -9 : 9)} y={n.at![1] + 4.5} textAnchor={end ? 'end' : 'start'}>{T(n)}</text></g>; })}
  {/* the two towers, to scale: 8A north, 8B south */}
  <rect className={s.mapSite} x={sx - 15} y={sy - 32} width="30" height="30" /><rect className={s.mapSite} x={sx - 15} y={sy + 3} width="30" height="30" />
  <text className={s.mapSiteText} x={sx - 24} y={sy + 4} textAnchor="end">UNIK&amp;PARK</text>
 </svg>;
}
