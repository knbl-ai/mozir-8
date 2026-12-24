import { useEffect, useState } from 'react';
// true on a screen taller than wide (phones): it gets the films made for an upright frame. undefined until the browser has said.
export function useUpright() {
 const [up, setUp] = useState<boolean | undefined>(undefined);
 useEffect(() => { const q = matchMedia('(max-aspect-ratio: 1/1)'), on = () => setUp(q.matches); on(); q.addEventListener('change', on); return () => q.removeEventListener('change', on); }, []);
 return up;
}
