import type { Metadata, Viewport } from 'next';
import { Home } from '@/components/site/Home';
import { SiteShell } from '@/components/site/SiteShell';
import { PAPER } from '@/components/site/theme';
import { searchIndex } from '@/lib/search-index';

export const metadata: Metadata = {
  title: 'Go-to-market',
  description: 'Launches, audience and partnerships by Anshit Raj.',
  alternates: { canonical: '/gtm' },
};

export const viewport: Viewport = { themeColor: PAPER.dark };

export default function GtmHome() {
  return <SiteShell index={searchIndex} initialLens="gtm" home><Home /></SiteShell>;
}
