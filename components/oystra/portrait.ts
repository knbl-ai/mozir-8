'use client';
// Phones held upright get the 9:16 takes of the three scroll widgets (opening, dive, build: public/projects/oystra/<widget>/m916/v1/{hd,md});
// desktop, tablets and phones on their side keep the 16:9 takes. undefined until mounted, so a widget asks for one frame set only.
// Same rule as the Banana Island Villa page (components/banana-island/Parts.tsx).
import { useEffect, useState } from 'react';

export const PORTRAIT_Q = '(max-width: 760px) and (orientation: portrait)';
export function usePortrait() {
 const [p, setP] = useState<boolean | undefined>(undefined);
 useEffect(() => { const m = matchMedia(PORTRAIT_Q), f = () => setP(m.matches); f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []);
 return p;
}
// the 9:16 frame size: hd (1080 × 1920) for big phones (≥ 428 css px wide, Plus / Pro Max), md (720 × 1280) for the rest
export const m916Hd = () => innerWidth >= 428;
