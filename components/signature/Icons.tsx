// Line icons in the landing's language (components/landing/icons.tsx): 24 px grid, 1.5 stroke, square ends, one orange stroke.
// Every stroke has pathLength 1, so the icon draws itself when its row is revealed.
import s from './signature.module.css';

const D: Record<string, { ink: string[]; accent: string }> = {
 story: { ink: ['M4 4h16v13H11l-4 3.5V17H4z'], accent: 'M8 13.5c2-4.5 5.4-5.6 8-4' },
 camera: { ink: ['M3 8h12v11H3z', 'M15 12l6-3v9l-6-3'], accent: 'M4.5 5h9' },
 share: { ink: ['M3 6h11v8H3z', 'M17 9h4v11h-7v-3'], accent: 'M6 18.5h4.5M8.5 16.5l2 2-2 2' },
 plan: { ink: ['M3.5 4h17v16h-17z', 'M3.5 12h7M10.5 4v4M14 20v-7h6.5'], accent: 'M10.5 12a3 3 0 0 0 3-3' },
 fast: { ink: ['M12 5a8 8 0 1 0 8 8', 'M12 13V9'], accent: 'M14 3.5h6v6M20 3.5l-8 9.5' },
 real: { ink: ['M12 3 20.5 7.6v8.8L12 21l-8.5-4.6V7.6z', 'M3.5 7.6 12 12.2l8.5-4.6'], accent: 'M12 12.2V21' },
 architect: { ink: ['M12 6 6 20.5M12 6l6 14.5', 'M12 6V3'], accent: 'M7.5 15.5c3 2 6 2 9 0' },
 industry: { ink: ['M4 20.5V9h6v11.5M10 20.5V3.5h10v17M2.5 20.5h19'], accent: 'M13.5 7.5h3M13.5 11.5h3M13.5 15.5h3' },
 interior: { ink: ['M5 11V6.5h14V11', 'M3 11h3v4h12v-4h3v7.5H3zM5 18.5v2M19 18.5v2'], accent: 'M9 11.5h6' },
};
export type IconName = keyof typeof D;
export default function Icon({ name }: { name: IconName }) {
 return <svg className={s.icon} viewBox="0 0 24 24" aria-hidden="true">{D[name].ink.map(d => <path key={d} d={d} pathLength={1} />)}<path className={s.iconAccent} d={D[name].accent} pathLength={1} /></svg>;
}
