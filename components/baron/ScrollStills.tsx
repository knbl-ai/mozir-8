'use client';
// The renders, full screen, one after the other (client, RESID-99 2026-12-20): a pinned stage that the scroll drives.
// Each next image fades in over the one before while it settles from a slight zoom, so the pictures follow each other
// without a gap; the title and sentence of the image in view rise in over it.
import { useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import s from './baron.module.css';

export type ScrollStill = { src: string; alt: string; title: string; body: string };

const EASE = [0.22, 1, 0.36, 1] as const;

function Layer({ i, n, p, still, calm }: { i: number; n: number; p: MotionValue<number>; still: ScrollStill; calm: boolean }) {
 // image i owns the scroll from (i - .5)/(n - 1) to (i + .5)/(n - 1); it fades in over the last 40 % before that
 const step = 1 / Math.max(n - 1, 1);
 const c = (x: number) => Math.min(1, Math.max(0, x)); // scroll offsets stay inside 0–1 (the browser animates them)
 const at = (i - 0.5) * step;
 const opacity = useTransform(p, i === 0 ? [0, 1] : [c(at - 0.2 * step), c(at + 0.2 * step)], i === 0 ? [1, 1] : [0, 1]);
 const scale = useTransform(p, [c(at - 0.2 * step), c((i + 0.5) * step)], calm ? [1, 1] : [1.12, 1]);
 return (
  <motion.div className={s.ssLayer} style={{ opacity, zIndex: i }}>
   <motion.img src={still.src} alt={still.alt} style={{ scale }} loading={i < 2 ? 'eager' : 'lazy'} decoding="async" />
  </motion.div>
 );
}

export default function ScrollStills({ stills, label }: { stills: ScrollStill[]; label: string }) {
 const box = useRef<HTMLDivElement>(null);
 const stage = useRef<HTMLDivElement>(null);
 const seen = useInView(stage, { once: true, amount: 0.6 });
 const calm = !!useReducedMotion();
 const { scrollYProgress } = useScroll({ target: box, offset: ['start start', 'end end'] });
 const n = stills.length;
 const [on, setOn] = useState(0);
 useMotionValueEvent(scrollYProgress, 'change', v => setOn(Math.min(n - 1, Math.max(0, Math.round(v * (n - 1))))));
 const bar = useTransform(scrollYProgress, [0, 1], [1 / n, 1]);
 const cur = stills[on];
 return (
  <section ref={box} className={s.ss} style={{ '--n': n } as React.CSSProperties} aria-label={label}>
   <div ref={stage} className={s.ssStage}>
    {stills.map((st, i) => <Layer key={st.src} i={i} n={n} p={scrollYProgress} still={st} calm={calm} />)}
    <div className={s.ssShade} aria-hidden />
    <div className={s.ssText}>
     <AnimatePresence mode="wait">
      {seen && <motion.div key={on} initial="out" animate="in" exit="gone" variants={{ in: { transition: { staggerChildren: 0.12 } } }}>
       <motion.span className={`${s.num} ${s.ssCount}`} variants={rise}>{String(on + 1).padStart(2, '0')}<i>/ {String(n).padStart(2, '0')}</i></motion.span>
       <motion.h3 variants={rise}>{cur.title}</motion.h3>
       <motion.p variants={rise}>{cur.body}</motion.p>
      </motion.div>}
     </AnimatePresence>
    </div>
    <div className={s.ssBar} aria-hidden><motion.i style={{ scaleY: bar }} /></div>
   </div>
  </section>
 );
}

const rise = {
 out: { opacity: 0, y: 26, filter: 'blur(6px)' },
 in: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.9, ease: EASE } },
 gone: { opacity: 0, y: -14, filter: 'blur(4px)', transition: { duration: 0.35, ease: EASE } },
};
