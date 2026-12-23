// "Scroll down" on the first screen, as a sign without words: three arrowheads lighting one after another. A press scrolls on.
import s from './signature.module.css';

export default function ScrollSign() {
 return <button type="button" className={s.startHint} aria-label="Scroll down" onClick={() => scrollBy({ top: innerHeight * 1.5, behavior: 'smooth' })}>
  <svg viewBox="0 0 36 60" aria-hidden="true"><path d="M5 8l13 12L31 8" /><path d="M5 25l13 12 13-12" /><path d="M5 42l13 12 13-12" /></svg>
 </button>;
}
