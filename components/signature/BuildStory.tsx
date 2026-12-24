// The words, icons and drawings over the furnishing film (BuildScroll). Everything stands on the 1920 x 1080 picture and is timed in
// the film's seconds: --a is when a stroke starts, --b when it leaves; the CSS turns --u (the scroll's second) into how much of it is drawn.
import { BUILD } from './content';
import s from './signature.module.css';

const at = (a: number, b = 99, n = .8) => ({ ['--a' as string]: a, ['--b' as string]: b, ['--n' as string]: n });
// each piece as the architect sketches it, traced from the film; it leaves as the real piece takes its place
const SKETCH: { a: number; b: number; d: string[] }[] = [
 { a: .9, b: 2.75, d: ['M253 832 440 757H712V816L632 835 496 947 360 944 352 872 253 856Z', 'M253 832 352 872 600 790H712M440 757 352 872'] },
 { a: 1.2, b: 2.8, d: ['M1312 757H1480L1725 835 1728 883 1592 952 1448 941 1357 864V819H1312Z', 'M1312 790H1390L1592 890 1725 835M1592 890V952'] },
 { a: 1.6, b: 3.55, d: ['M763 792H1184L1227 842V917H728V842Z', 'M728 842H1227'] },
 { a: 1.9, b: 3.75, d: ['M731 653H1198V739H731Z', 'M840 676H1086V720H840Z'] },
 { a: 3.2, b: 4.75, d: ['M1085 896 1125 868H1650L1668 838 1712 826 1782 862V910L1836 938V972H1090Z', 'M1135 972V1080M1768 972V1070'] },
 { a: 3.3, b: 4.75, d: ['M434 824 470 812 528 832 548 880 640 882 691 906V950H456Z'] },
];
// the same on the upright picture (1152 x 2048)
const SKETCH_UP: typeof SKETCH = [
 { a: .9, b: 2.75, d: ['M0 1410 180 1265H378V1370H300L130 1538H68V1475L0 1470Z', 'M68 1475 232 1302H378M366 1302H800V1360H366'] },
 { a: 1.2, b: 2.75, d: ['M780 1262H930L1152 1395V1475L1076 1478V1538H1020L852 1370H780Z', 'M780 1302H920L1076 1478'] },
 { a: 1.6, b: 3.2, d: ['M370 1365H776L820 1448V1532H327V1448Z', 'M327 1448H820'] },
 { a: 1.9, b: 3.6, d: ['M352 1156H800L810 1245H341Z', 'M446 1172H716V1232H446Z'] },
 { a: 2.5, b: 4, d: ['M135 1495 150 1470 245 1492 298 1500 302 1530 400 1545 418 1600 408 1614C330 1650 250 1652 195 1628 150 1590 138 1540 135 1495Z', 'M188 1668a81 26 0 1 0 162 0a81 26 0 1 0-162 0'] },
 { a: 2.6, b: 4, d: ['M1016 1495 1001 1470 906 1492 853 1500 849 1530 751 1545 733 1600 743 1614C821 1650 901 1652 956 1628 1001 1590 1013 1540 1016 1495Z', 'M799 1668a81 26 0 1 0 162 0a81 26 0 1 0-162 0'] },
 { a: 2.4, b: 3.7, d: ['M192 1730H845L872 1693 962 1790 973 1873 976 1900H155V1830Z', 'M206 1900 214 1998M904 1900 896 1998'] },
];
const REASON_UP = [[36, 65.6], [50, 72.6], [52, 88.4]];   // in % of the upright picture
const BUYER = {
 see: { ink: ['M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z'], accent: 'M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z' },
 want: { ink: ['M12 20S3.5 15 3.5 9A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8.5 2C20.5 15 12 20 12 20Z'], accent: 'M15.5 8.5a2.5 2.5 0 0 1 2 2' },
 yes: { ink: ['M12.5 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z', 'M12.5 12H22V16.5M17.8 12v3.5'], accent: 'M7.5 11.2v1.6' },
};

export default function BuildStory({ upright = false }: { upright?: boolean }) {
 return <div className={`${s.pic} ${s.story}`}>
  <svg className={s.sketch} viewBox={upright ? '0 0 1152 2048' : '0 0 1920 1080'} aria-hidden="true">
   {(upright ? SKETCH_UP : SKETCH).map((k, i) => <g key={i} style={at(k.a, k.b)}>{k.d.map(d => <path key={d} d={d} pathLength={1} />)}</g>)}
   <g data-dim="" style={at(.5, 2.7)}><path d={upright ? 'M232 1215H930' : 'M440 716H1480'} pathLength={1} /><path d={upright ? 'M232 1200V1230M930 1200V1230' : 'M440 704V728M1480 704V728'} pathLength={1} /></g>
  </svg>
  {BUILD.captions.map((c, i) => <div key={c.id} className={s.say} data-cap={c.id}>
   {i === 0 && <svg className={s.sayIcon} viewBox="0 0 24 24" aria-hidden="true" style={at(.3, 99, .7)}><g className={s.compass}><path d="M12 6 6 20.5M12 6l6 14.5" pathLength={1} /><path d="M12 6V3" pathLength={1} /></g><path data-hot="" d="M4 17.5c5 4 11 4 16 0" pathLength={1} style={at(.8, 99, 1)} /></svg>}
   {i === 1 && <svg className={s.sayIcon} viewBox="0 0 24 24" aria-hidden="true" style={at(3.5, 99, .7)}><path d="M3 11 12 3.5 21 11M5.5 9.5V20.5H18.5V9.5" pathLength={1} /><path data-hot="" d="M8.5 14.5l2.5 2.5 4.5-5" pathLength={1} style={at(4, 99, .5)} /></svg>}
   <p className={s.sayTitle}>{c.lines.map((l, j) => <span key={l}><b style={{ ['--i' as string]: j }}>{l}{' '}</b></span>)}</p>
   {c.text && <p className={s.sayText}>{c.text}</p>}
   {i === 2 && <ol className={s.buyer}>{BUILD.buyer.map(([k, t], j) => <li key={k} style={at(8.5 + j * .75, 99, .6)}>
    <span><svg viewBox="0 0 24 24" aria-hidden="true">{BUYER[k].ink.map(d => <path key={d} d={d} pathLength={1} />)}<path data-hot="" d={BUYER[k].accent} pathLength={1} /></svg></span>{t}</li>)}</ol>}
  </div>)}
  {BUILD.reasons.map((r, i) => <p key={r.text} className={s.reason} style={{ left: `${upright ? REASON_UP[i][0] : r.at[0] / 19.2}%`, top: `${upright ? REASON_UP[i][1] : r.at[1] / 10.8}%`, ...at(r.from, 6.45, .3) }}><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.5l4.3 4.3L18.5 8" pathLength={1} /></svg></i>{r.text}</p>)}
 </div>;
}
