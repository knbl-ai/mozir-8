// Line icons in the landing's language (components/landing/icons.tsx): 24 px grid, 1.5 stroke, square ends, one orange stroke.
// Every stroke has pathLength 1, so the icon draws itself when its row is revealed.
import { PILLAR_ICONS as D, type IconName } from '@/components/brand/pillars';
import s from './signature.module.css';

export type { IconName };
export default function Icon({ name }: { name: IconName }) {
 return <svg className={s.icon} viewBox="0 0 24 24" aria-hidden="true">{D[name].ink.map(d => <path key={d} d={d} pathLength={1} />)}<path className={s.iconAccent} d={D[name].accent} pathLength={1} /></svg>;
}
