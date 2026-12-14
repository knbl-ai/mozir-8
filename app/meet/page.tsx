import type { Metadata } from 'next';
import MeetForm from '@/components/landing/MeetForm';

// The lead form on its own address, for conference stands. Not for search engines.
export const metadata: Metadata = {
 title: 'Meet residence.tech',
 robots: { index: false, follow: false },
};
export default function Page() { return <MeetForm />; }
