// The mark as a sign for the three pillars (the same reading as on the last frame of Scroll 1): left part = Marketing, top = Technology,
// right = Expertise. The parts slide together before the heading arrives, then the section's own part hops and turns orange.
import { PARTS } from '@/components/brand/pillars';
import s from './signature.module.css';

export default function PillarMark({ on }: { on: 0 | 1 | 2 | 'all' }) {
 return <svg className={s.pillarMark} viewBox="0 0 168 185" aria-hidden="true">{PARTS.map((d, i) => <g key={d} data-part={i} data-on={on === 'all' || on === i || undefined}><path d={d} /></g>)}</svg>;
}
