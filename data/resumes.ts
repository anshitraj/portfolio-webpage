import { IMPACT_METRICS } from './metrics';
import type { ResumeVariant } from './types';

function proof(left: string, right: string) {
  return [left, right].map(id => {
    const metric = IMPACT_METRICS.find(item => item.id === id && item.verified !== false);
    if (!metric?.shortLabel || !metric.context) throw new Error('Missing public CV metric ' + id);
    return { label: metric.shortLabel, value: metric.value, context: metric.context };
  });
}

export type ResumeOption = {
  code: string;
  title: string;
  metrics: ReturnType<typeof proof>;
  highlights: [project: string, contribution: string][];
  skills: string[];
  description: string;
  href: string;
};

export type ResumeTrack = {
  id: 'engineering' | 'operator' | 'commercial';
  title: string;
  description: string;
  resumes: ResumeOption[];
};

export const RESUME_TRACKS: ResumeTrack[] = [
  {
    id: 'engineering',
    title: 'Engineering',
    description: 'For teams hiring hands-on product, payments or growth engineering talent.',
    resumes: [
      {
        code: 'ENG-01',
        title: 'Software Development',
        metrics: proof('shipped', 'ledger'),
        highlights: [
          ['ALTAVA', 'Built Next.js features for on-chain apps.'],
          ['Algebra', 'Built payment tools for AI agents.'],
        ],
        skills: ['TypeScript', 'Next.js', 'APIs'],
        description: 'Product engineering, full-stack systems and shipped software.',
        href: 'https://drive.google.com/file/d/1JoQyqU6rkQ98vizKbT2JlnZFqgOIJGQX/view?usp=drivesdk',
      },
      {
        code: 'ENG-02',
        title: 'Stablecoin Engineer',
        metrics: proof('payments', 'developers'),
        highlights: [
          ['ArcPay', 'Built payment links and settlement checks.'],
          ['Raydium', 'Integrated liquidity pools and swaps.'],
        ],
        skills: ['Stablecoins', 'Solana', 'APIs'],
        description: 'Stablecoin rails, payment APIs and blockchain infrastructure.',
        href: 'https://drive.google.com/file/d/1MH99te3wpBJBteqjKYk2__lO7KWQRlsv/view?usp=drivesdk',
      },
      {
        code: 'ENG-03',
        title: 'Growth Engineer',
        metrics: proof('community', 'active'),
        highlights: [
          ['Webcoin Labs', 'Grew a community to 200K members.'],
          ['Arc Pass', 'Built on-chain credentials for founders.'],
        ],
        skills: ['Next.js', 'Growth', 'Distribution'],
        description: 'Technical growth systems, experiments and product-led distribution.',
        href: 'https://drive.google.com/file/d/1eslmPDKC7eqT-3iknqV8wHlYdJTiqGnG/view?usp=drivesdk',
      },
    ],
  },
  {
    id: 'operator',
    title: 'Founder’s Office',
    description: 'For high-context roles spanning product, strategy, partnerships and execution.',
    resumes: [
      {
        code: 'OPS-01',
        title: 'Founder’s Office',
        metrics: proof('startups', 'clients'),
        highlights: [
          ['Webcoin Labs', 'Supported 275+ startups with launches.'],
          ['Arc Pass', 'Built credentials for founders and builders.'],
        ],
        skills: ['Strategy', 'Launches', 'Partnerships'],
        description: 'Cross-functional startup execution from product to GTM.',
        href: 'https://drive.google.com/file/d/1ARaTaGafcNHtvnkQFA26OkwRZDIYepbr/view?usp=drivesdk',
      },
      {
        code: 'OPS-02',
        title: 'Founder’s Office — Payments',
        metrics: proof('shipped', 'payments'),
        highlights: [
          ['Railor', 'Built a tool to compare transfer costs.'],
          ['ArcPay', 'Built stablecoin payment tools.'],
        ],
        skills: ['Payments', 'Product', 'Operations'],
        description: 'Product strategy and operations for payments and fintech teams.',
        href: 'https://drive.google.com/file/d/1c1lcwMLIsekK3hiNyMja2M0dCkcT2ZcY/view?usp=drivesdk',
      },
    ],
  },
  {
    id: 'commercial',
    title: 'Business Development',
    description: 'For partnerships, business development and go-to-market roles.',
    resumes: [
      {
        code: 'GTM-01',
        title: 'Business Development',
        metrics: proof('investors', 'creators'),
        highlights: [
          ['Webcoin Labs', 'Built relationships with 50+ investors.'],
          ['DAO Maker', 'Sourced 100+ creator contacts.'],
        ],
        skills: ['GTM', 'Partnerships', 'Outreach'],
        description: 'Partnerships, pipeline, GTM execution and ecosystem growth.',
        href: 'https://drive.google.com/file/d/15lfviEsCS1hteQhKMuDqAJ4WZ6m8uMyk/view?usp=drivesdk',
      },
      {
        code: 'GTM-02',
        title: 'Business Development — Payments',
        metrics: proof('clients', 'startups'),
        highlights: [
          ['Webcoin Labs', 'Coordinated work with Binance and MEXC.'],
          ['Railor', 'Built a tool to compare transfer costs.'],
        ],
        skills: ['Fintech', 'Partnerships', 'GTM'],
        description: 'Commercial partnerships and business development for payment products.',
        href: 'https://drive.google.com/file/d/1JAQ9oPtbpA5gIois90tpH610t1ol_8Fi/view?usp=drivesdk',
      },
    ],
  },
];

/** Compatibility exports used by the alternate portfolio presentation. */
export const PRIMARY_RESUME: ResumeVariant = {
  id: 'software-development',
  label: 'Open Technical CV',
  description: 'Software development, product engineering and full-stack systems',
  href: RESUME_TRACKS[0].resumes[0].href,
};

export const TARGET_ROLES = RESUME_TRACKS.map((track) => ({
  label: track.title,
  description: track.description,
}));

export const RESUME_VARIANTS: ResumeVariant[] = RESUME_TRACKS.flatMap((track) =>
  track.resumes.map((resume) => ({
    id: resume.code.toLowerCase(),
    label: resume.title,
    description: resume.description,
    href: resume.href,
  })),
);
