import type { Metadata, Viewport } from 'next';
import { GeistPixelSquare } from 'geist/font/pixel/square';
import { Geist, Geist_Mono, Kalam } from 'next/font/google';
import { PAPER, THEME_SCRIPT } from '@/components/site/theme';
import { SITE, SEO } from '@/data/site';
import './globals.css';
import './site.css';

/*
  Served from next/font/google rather than the `geist` package: the package
  ships the full variable font (~70KB each), while these are subset to latin
  only. Same typefaces, roughly half the bytes.
*/
const geistSans = Geist({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-geist-sans',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-geist-mono',
});

/** The handwritten note. Only for devices with no handwriting font of their own, so it is never preloaded. */
const hand = Kalam({ subsets: ['latin'], weight: '400', display: 'swap', preload: false, variable: '--font-hand' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: SEO.title,
    template: `%s | ${SITE.name}`,
  },
  description: SEO.description,
  keywords: [...SEO.keywords],
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE.url,
    siteName: SITE.name,
    title: SEO.title,
    description: SEO.description,
  },
  twitter: {
    card: 'summary_large_image',
    title: SEO.title,
    description: SEO.description,
    creator: '@SolRishu',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
  icons: { icon: '/favicon.svg', shortcut: '/favicon.svg', apple: '/favicon.svg' },
};

export const viewport: Viewport = {
  themeColor: PAPER.light,
  width: 'device-width',
  initialScale: 1,
  // No maximum-scale — pinch-zoom must stay available.
};

const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: SITE.name,
  url: SITE.url,
  email: `mailto:${SITE.email}`,
  jobTitle: 'Founder, Railor',
  description: SEO.description,
  sameAs: [SITE.socials.github, SITE.socials.linkedin, SITE.socials.x],
  alumniOf: {
    '@type': 'CollegeOrUniversity',
    name: 'Lovely Professional University',
  },
  knowsAbout: [
    'AI agent infrastructure',
    'Stablecoin payments',
    'Payment systems',
    'Developer tools',
    'Blockchain infrastructure',
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      // Home marks the page as warm, and the script below sets the theme, before React starts.
      suppressHydrationWarning
      className={`dark ${geistSans.variable} ${geistMono.variable} ${GeistPixelSquare.variable} ${hand.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </head>
      <body className="font-sans">{children}</body>
    </html>
  );
}
