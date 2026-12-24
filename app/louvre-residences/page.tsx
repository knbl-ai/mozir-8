import type { Metadata } from 'next';
import ScrollPreload from '@/components/films/ScrollPreload';
import LouvreSite from '@/components/louvre/LouvreSite';
// Signature (luxury) package: Louvre Abu Dhabi Residences, a demo for Beyond Real Estate (RESID-56). Unlisted, not indexed.
export const metadata: Metadata = {
 title: 'Louvre Abu Dhabi Residences · Saadiyat',
 description: 'Louvre Abu Dhabi Residences by Aldar, in the Cultural District of Saadiyat Island, Abu Dhabi.',
 robots: { index: false, follow: false },
};
export default function Page() {
 return <><ScrollPreload wide={['louvre-intro', '/projects/louvre/intro/hd/0001.webp', '/projects/louvre/intro/manifest.json']}
  upright={['louvre-intro-m916', '/projects/louvre/intro/m916/v1/md/0001.webp', '/projects/louvre/intro/manifest.m916.json']} /><LouvreSite /></>;
}
