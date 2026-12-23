import type { Metadata } from 'next';
import { HomePortfolio } from '@/components/portfolio/HomePortfolio';

export const metadata: Metadata = {
  title: 'Go-to-market & partnerships',
  description: 'Anshit Raj’s startup launches, partnerships, community growth and client results at Webcoin Labs.',
  alternates: { canonical: '/gtm' },
};

export default function GTMPage() {
  return <HomePortfolio gtm />;
}
