// The mark as a sign for the three pillars (the same reading as on the last frame of Scroll 1): left part = Marketing, top = Technology,
// right = Architecture. The parts slide together before the heading arrives, then the section's own part hops and turns orange.
import s from './signature.module.css';

export const PARTS = ['M0 26H46V108H32V127H71V166H0Z', 'M55 0H168V67H122V46H55Z', 'M122 76H168V185H97V127H122Z'];
export default function PillarMark({ on }: { on: 0 | 1 | 2 | 'all' }) {
 return <svg className={s.pillarMark} viewBox="0 0 168 185" aria-hidden="true">{PARTS.map((d, i) => <g key={d} data-part={i} data-on={on === 'all' || on === i || undefined}><path d={d} /></g>)}</svg>;
}
