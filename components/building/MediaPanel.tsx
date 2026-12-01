'use client';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CalendarDays, Car, ChevronLeft, ChevronRight, Compass, Maximize2, Package, Play, type LucideIcon } from 'lucide-react';
import type { ResolvedMedia, Residence } from '@/content/projects';
import { DUR, EASE, swap } from './motion';
import ResidenceModel from './ResidenceModel';
import { useLang } from '@/lib/i18n';
import { explorerText } from './strings';
import s from './explorer.module.css';

export type MediaTab = 'plan' | 'film' | 'images' | 'model' | 'about';
export type Spec = { key: 'exposure' | 'parking' | 'storage' | 'moveIn'; label: string; value: string };
const SPEC_ICONS: Record<Spec['key'], LucideIcon> = { exposure: Compass, parking: Car, storage: Package, moveIn: CalendarDays };

// Show a new image only once it is decoded, so a swap never flashes an empty frame.
function useDecodedSrc(src: string) {
 const [shown, setShown] = useState(src);
 useEffect(() => {
  if (src === shown) return;
  let active = true;
  const img = new Image();
  img.src = src;
  img.decode().catch(() => {}).finally(() => { if (active) setShown(src); });
  return () => { active = false; };
 }, [src, shown]);
 return shown;
}

const fade = { initial: { opacity: 0, scale: 0.985, filter: 'blur(6px)' }, animate: { opacity: 1, scale: 1, filter: 'blur(0px)' }, exit: { opacity: 0, scale: 1.01, filter: 'blur(6px)' } };

function SampleTag({ show, children }: { show: boolean; children: string }) {
 return show ? <span className={s.sampleTag}>{children}</span> : null;
}

// A tab whose media isn't produced yet (empty src): a quiet panel, never another home's media (R-PIPE-PLACEHOLDER).
function ComingSoon({ kind }: { kind: 'film' | 'images' | 'model' }) {
 const t = explorerText[useLang()];
 return <div className={s.comingSoon} data-pending={kind}><span className={s.sampleTag}>{t.comingSoonTag}</span><p>{t.comingSoon[kind]}</p></div>;
}

function PlanView({ src, title, onExpand }: { src: string; title: string; onExpand: () => void }) {
 const t = explorerText[useLang()];
 const shown = useDecodedSrc(src);
 return <button type="button" className={s.planView} onClick={onExpand} aria-label={t.openPlan(title)}>
  <AnimatePresence initial={false}>
   <motion.img key={shown} src={shown} alt={t.floorPlanOf(title)} className={s.planImage} draggable={false} {...fade} transition={{ duration: DUR.slow, ease: EASE }} />
  </AnimatePresence>
  <span className={s.expandHint} aria-hidden><Maximize2 size={15} strokeWidth={1.6} /></span>
 </button>;
}

function FilmView({ film, placeholder }: { film: ResolvedMedia['film']; placeholder: boolean }) {
 const lang = useLang();
 const t = explorerText[lang];
 // A work-in-progress film (the P2 blockout, runbook §11) says so on the page.
 const note = (lang === 'he' ? film.noteHe : lang === 'pt' ? film.notePt : lang === 'el' ? film.noteEl : undefined) ?? film.note;
 // `video` follows the film shown now, never the one still fading out.
 const video = useRef<HTMLVideoElement>(null);
 const view = useRef<HTMLDivElement>(null);
 const [playing, setPlaying] = useState(false);
 // Another film (the page's film switcher): back to its poster, or straight into it when the viewer picked it.
 const [current, setCurrent] = useState(film.src);
 if (current !== film.src) { setCurrent(film.src); setPlaying(false); }
 useEffect(() => { view.current?.querySelectorAll('video').forEach(v => { if (v.getAttribute('src') !== film.src) v.pause(); }); }, [film.src]);
 return <div ref={view} className={s.filmView}>
  <AnimatePresence initial={false}>
   <motion.div key={film.src} className={s.filmLayer} {...fade} transition={swap}>
    <video ref={el => { if (el?.getAttribute('src') === film.src) video.current = el; }} src={film.src} poster={film.poster} playsInline preload="metadata" controls={playing} autoPlay={film.autoplay}
     onPlay={() => setPlaying(true)} onEnded={() => setPlaying(false)} />
   </motion.div>
  </AnimatePresence>
  <AnimatePresence>
   {!playing && <motion.button key="play" type="button" className={s.playButton} aria-label={t.playFilm}
    initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.15 }} transition={swap}
    onClick={() => { const v = video.current; if (!v) return; v.muted = false; v.volume = 1; void v.play(); }}>
    <Play size={22} strokeWidth={1.6} fill="currentColor" aria-hidden />
   </motion.button>}
  </AnimatePresence>
  <SampleTag show={placeholder}>{t.sampleFilm}</SampleTag>
  <SampleTag show={!placeholder && Boolean(note)}>{note ?? ''}</SampleTag>
 </div>;
}

function GalleryView({ images, placeholder, onImage }: { images: ResolvedMedia['images']; placeholder: boolean; onImage?: (i: number) => void }) {
 const t = explorerText[useLang()];
 const [state, setState] = useState({ index: 0, direction: 1, set: images });
 if (state.set !== images) setState({ index: 0, direction: 1, set: images }); // a different home's pictures start at the first
 const index = Math.min(state.index, images.length - 1);
 const go = (next: number, direction: number) => setState(v => ({ ...v, index: (next + images.length) % images.length, direction }));
 useEffect(() => { onImage?.(index); }, [index, images, onImage]); // the page may show the image's description outside the picture
 const shown = useDecodedSrc(images[index].src);
 const strip = useRef<HTMLDivElement>(null);
 useEffect(() => { strip.current?.querySelector<HTMLElement>('[data-active="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); }, [index]);
 useEffect(() => { images.forEach(i => { const img = new Image(); img.src = i.src; }); }, [images]);
 return <div className={s.galleryView}>
  <div className={s.galleryStage}>
   <AnimatePresence initial={false} custom={state.direction}>
    <motion.img key={shown} src={shown} alt={images.find(i => i.src === shown)?.label ?? ''} className={s.galleryImage} custom={state.direction} draggable={false}
     variants={{ enter: (d: number) => ({ opacity: 0, x: `${d * 6}%`, scale: 1.02 }), center: { opacity: 1, x: '0%', scale: 1 }, exit: (d: number) => ({ opacity: 0, x: `${d * -6}%`, scale: 0.99 }) }}
     initial="enter" animate="center" exit="exit" transition={{ duration: DUR.slow, ease: EASE }} />
   </AnimatePresence>
   <button type="button" className={`${s.glassIcon} ${s.galleryPrev}`} aria-label={t.previousImage} onClick={() => go(index - 1, -1)}><ChevronLeft size={18} strokeWidth={1.6} aria-hidden /></button>
   <button type="button" className={`${s.glassIcon} ${s.galleryNext}`} aria-label={t.nextImage} onClick={() => go(index + 1, 1)}><ChevronRight size={18} strokeWidth={1.6} aria-hidden /></button>
   <span className={s.galleryCaption}>{images[index].label}<span>{t.imageOf(index + 1, images.length)}</span></span>
   <SampleTag show={placeholder}>{t.sampleImages}</SampleTag>
  </div>
  <div ref={strip} className={s.thumbStrip} role="group" aria-label={t.images}>
   {images.map((img, i) => <button key={img.src} type="button" className={s.thumb} data-active={i === index} aria-label={t.showImage(img.label)} aria-pressed={i === index} onClick={() => go(i, i >= index ? 1 : -1)}>
    <img src={img.src} alt="" loading="lazy" draggable={false} />
   </button>)}
  </div>
 </div>;
}

export default function MediaPanel({ tab, residence, media, specs, onExpandPlan, onImage }: { tab: MediaTab; residence: Residence; media: ResolvedMedia; specs: Spec[]; onExpandPlan: () => void; onImage?: (i: number) => void }) {
 const t = explorerText[useLang()];
 return <div className={s.mediaPanel} id="apartment-preview" role="tabpanel" aria-labelledby={`media-${tab}-tab`}>
  <AnimatePresence initial={false} mode="popLayout">
   <motion.div key={tab} className={s.mediaLayer} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: DUR.quick, ease: EASE }}>
    {tab === 'plan' && <PlanView src={residence.plan} title={residence.shortTitle} onExpand={onExpandPlan} />}
    {tab === 'film' && (media.film.src ? <FilmView film={media.film} placeholder={media.placeholder.film} /> : <ComingSoon kind="film" />)}
    {tab === 'images' && (media.images.length ? <GalleryView images={media.images} placeholder={media.placeholder.images} onImage={onImage} /> : <ComingSoon kind="images" />)}
    {tab === 'model' && !media.model && <ComingSoon kind="model" />}
    {tab === 'model' && media.model && <div className={s.modelView}><ResidenceModel src={media.model} defaultOrbit={media.modelOrbit} levels={media.modelLevels} stage={media.modelStage} outdoorOrbit={media.modelOutdoorOrbit} poster={media.modelPoster} /><SampleTag show={media.placeholder.model}>{t.sampleModel}</SampleTag></div>}
    {tab === 'about' && <article className={s.aboutView}>
     <AnimatePresence initial={false} mode="wait">
      <motion.div key={specs.map(x => x.value).join('|')} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: DUR.quick, ease: EASE }}>
       <span className={s.projectKicker}>{residence.label}</span>
       <h3>{t.aboutHome(residence.shortTitle)}</h3>
       <h4 className={s.projectHeading}>{t.homeFacts}</h4>
       <dl className={`${s.projectFacts} ${s.aboutFacts}`}>
        {specs.map(({ key, label, value }) => { const Icon = SPEC_ICONS[key]; return <div key={key}>
         <span className={s.projectFactIcon} aria-hidden><Icon size={16} strokeWidth={1.6} /></span>
         <dt>{label}</dt><dd>{value}</dd>
        </div>; })}
       </dl>
       {residence.about.map((p, i) => <section key={p.slice(0, 24)}>
        {t.aboutSections[i] && <h4 className={s.projectHeading}>{t.aboutSections[i]}</h4>}
        <p>{p}</p>
       </section>)}
      </motion.div>
     </AnimatePresence>
    </article>}
   </motion.div>
  </AnimatePresence>
 </div>;
}
