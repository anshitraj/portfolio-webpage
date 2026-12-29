/**
 * Content for the "Receipts" homepage.
 *
 * Rules this file has to keep:
 *   1. Every number on a receipt carries `proof`: a public page that shows it.
 *      A number without one belongs in ledger.ts.
 *   2. Numbers stay with their project. The one place that adds projects up is
 *      TOTALS in totals.ts, and it prints every part under the sum.
 *   3. `status` says what a visitor can use today, not what is planned.
 *
 * Public numbers were last checked on CHECKED_ON.
 */
import type { LogoId } from './logos';

export const CHECKED_ON = '29 Dec 2026';

export const LENSES = ['eng', 'gtm'] as const;
export type Lens = (typeof LENSES)[number];

export type Status = 'LIVE' | 'BETA' | 'BUILDING' | 'ARCHIVED';

export type LineItem = {
  label: string;
  value: string;
  /** Public page that shows this number. */
  proof: string;
  /** Printed beside the value. Up to three. */
  logos: LogoId[];
};

export type Film = {
  loop: string;
  poster: string;
  /** Full film with sound, when there is one. */
  full?: { src: string; duration: string; captions?: string };
  /** The full film for the sound button. Left out when the recording is silent. */
  sound?: string;
  alt: string;
};

export type ReceiptProject = {
  slug: string;
  name: string;
  /** Previous or alternate name, printed under the title. */
  aka?: string;
  line: string;
  status: Status;
  role: Record<Lens, string>;
  items: Record<Lens, LineItem[]>;
  site?: { label: string; href: string };
  repo?: string;
  film?: Film;
};

const RAILOR_FACTS = 'https://www.railor.xyz/llms.txt';
const PAY = 'https://pay.railor.xyz/';
const OMNI_REPO = 'https://github.com/omnuron/omniclaw';
const ARC_RECAP =
  'https://community.arc.io/public/blogs/the-new-era-of-agentic-commerce-highlights-from-the-arc-hackathon';
const post = (id: string) => `https://x.com/SolRishu/status/${id}`;

export const POSTS = {
  launch: post('2137215852030382355'),
  buyers: post('2137448351725695189'),
  revenue: post('2137629387541688582'),
  followUp: post('2137516580624011703'),
  railor: post('2131254364186759588'),
  railorLaunch: post('2128129843875455156'),
  railorVisitors: post('2131811216834416903'),
} as const;

/* ── Lens copy ─────────────────────────────────────────────────────────── */

export const LENS_COPY: Record<
  Lens,
  { label: string; path: string; /** Three rows, 14 characters at most. */ board: [string, string, string]; intro: string }
> = {
  eng: {
    label: 'Engineering',
    path: '/',
    board: ['I BUILD THE', 'RAILS MONEY', 'MOVES ON.'],
    intro:
      'I’m Anshit Raj, a founding engineer. I ship payment products, AI agent tools and fixes to open source you already use.',
  },
  gtm: {
    label: 'GTM',
    path: '/gtm',
    board: ['I GET PRODUCTS', 'TO THEIR FIRST', 'PAYING USERS.'],
    intro:
      'I’m Anshit Raj. I take products from the first post to the first sale, for my own startups and for other founders.',
  },
};

/**
 * Printed beside the profile links in the hero. Read from the profiles on
 * CHECKED_ON. LinkedIn only shows its count to people who are signed in, so
 * that one and the domains come from Anshit. Commits are the distinct public
 * ones GitHub search finds: 1,384 on 29 Dec 2026.
 */
export const REACH: { linkedin: string; commits: string; x: string; domains: number } = {
  linkedin: '1,500',
  commits: '1.3K+',
  x: '20.5K',
  domains: 14,
};

/* ── Projects ──────────────────────────────────────────────────────────── */

const railor: ReceiptProject = {
  slug: 'railor',
  name: 'Railor',
  line: 'Compares banks, transfer apps and stablecoin routes by what actually arrives.',
  status: 'LIVE',
  role: { eng: 'Founder, engineering', gtm: 'Founder, launch and distribution' },
  items: {
    eng: [
      { label: 'Providers tracked', value: '400+', proof: RAILOR_FACTS, logos: ['wise', 'paypal', 'westernUnion'] },
      { label: 'Countries', value: '109', proof: RAILOR_FACTS, logos: ['us', 'philippines', 'india'] },
      { label: 'MCP tools, live', value: '14', proof: 'https://www.railor.xyz/docs/mcp', logos: ['mcp'] },
    ],
    gtm: [
      { label: 'Views, one post', value: '46.6K', proof: POSTS.railor, logos: ['x'] },
      { label: 'Bookmarks, same post', value: '434', proof: POSTS.railor, logos: ['x'] },
      { label: 'Views, launch film', value: '6.1K', proof: POSTS.railorLaunch, logos: ['x'] },
    ],
  },
  site: { label: 'railor.xyz', href: 'https://www.railor.xyz/' },
  film: {
    loop: '/projects/railor/skyscanner-loop-small.mp4',
    poster: '/projects/railor/skyscanner-loop.webp',
    full: { src: '/projects/railor/skyscanner.mp4', duration: '0:35' },
    sound: '/projects/railor/skyscanner-sound.mp4',
    alt: 'Railor film: typing a $1,000 transfer from the US to the Philippines, then prices side by side.',
  },
};

const railorPay: ReceiptProject = {
  slug: 'railor-pay',
  name: 'Railor Pay',
  aka: 'Formerly ArcPay',
  line: 'Stablecoin checkout. Links, invoices and QR codes that settle to your own wallet.',
  status: 'LIVE',
  role: { eng: 'Founder, engineering', gtm: 'Founder, partnerships' },
  items: {
    eng: [
      { label: 'Stablecoins', value: 'USDC, EURC', proof: PAY, logos: ['usdc', 'eurc'] },
      { label: 'USDC settles on', value: '3 networks', proof: PAY, logos: ['arc', 'base', 'solana'] },
      { label: 'SDKs', value: 'JS, Python', proof: PAY, logos: ['javascript', 'python'] },
    ],
    gtm: [
      { label: 'Fee per payment', value: '0.5%', proof: PAY, logos: ['railorPay'] },
      { label: 'Circle Alliance', value: 'Listed', proof: '/gallery#circle-alliance-listing', logos: ['circle'] },
      { label: 'Money goes to', value: 'Your wallet', proof: PAY, logos: ['wallet'] },
    ],
  },
  site: { label: 'pay.railor.xyz', href: PAY },
  film: {
    loop: '/projects/railor-pay/loop.mp4',
    poster: '/projects/railor-pay/loop.webp',
    full: { src: '/projects/railor-pay/demo.mp4', duration: '0:53' },
    alt: 'Railor Pay demo: creating a payment link, then paying 100 USDC at checkout.',
  },
};

const omniclaw: ReceiptProject = {
  slug: 'omniclaw',
  name: 'OmniClaw',
  aka: 'Won as OmniAgentPay',
  line: 'Lets AI agents pay for things without ever holding the wallet keys.',
  status: 'LIVE',
  role: {
    eng: 'Team build: policy design, frontend, MCP',
    gtm: 'Team build: product and demo',
  },
  items: {
    eng: [
      { label: 'GitHub stars, team repo', value: '570', proof: OMNI_REPO, logos: ['github'] },
      { label: 'Forks', value: '44', proof: OMNI_REPO, logos: ['fork'] },
      { label: 'License', value: 'MIT', proof: OMNI_REPO, logos: ['osi'] },
    ],
    gtm: [
      { label: 'Google track', value: '1st place', proof: ARC_RECAP, logos: ['google'] },
      { label: 'Google Cloud credits', value: '$20,000', proof: ARC_RECAP, logos: ['googleCloud'] },
      { label: 'GitHub stars, team repo', value: '570', proof: OMNI_REPO, logos: ['github'] },
    ],
  },
  site: { label: 'omniclaw.ai', href: 'https://www.omniclaw.ai/' },
  repo: OMNI_REPO,
  film: {
    loop: '/projects/omniclaw/loop.mp4',
    poster: '/projects/omniclaw/loop.webp',
    full: { src: '/projects/omniclaw/walkthrough.mp4', duration: '1:36' },
    sound: '/projects/omniclaw/walkthrough-sound.mp4',
    alt: 'OmniClaw in a chat: an agent pays one approved address, then gets blocked from paying another.',
  },
};

const whowillfund: ReceiptProject = {
  slug: 'whowillfund',
  name: 'whowillfund.me',
  line: 'Enter your domain. See the grants, fellowships, accelerators and VC funds that fit.',
  status: 'LIVE',
  role: { eng: 'Founder', gtm: 'Founder' },
  items: {
    eng: [
      { label: 'Programs indexed', value: '1,306', proof: 'https://whowillfund.me/', logos: ['yc', 'speedrun', 'techstars'] },
      { label: 'Free to search', value: 'No sign-up', proof: 'https://whowillfund.me/', logos: ['whowillfund'] },
    ],
    gtm: [
      { label: 'Views, launch post', value: '129K', proof: POSTS.launch, logos: ['x'] },
      { label: 'Revenue, first 24 h', value: '$550', proof: POSTS.revenue, logos: ['whowillfund'] },
      { label: 'Buyers, first 24 h', value: '20', proof: POSTS.buyers, logos: ['whowillfund'] },
    ],
  },
  site: { label: 'whowillfund.me', href: 'https://whowillfund.me/' },
  film: {
    loop: '/projects/whowillfund/loop.mp4',
    poster: '/projects/whowillfund/loop.webp',
    alt: 'whowillfund.me homepage, with the headline cycling through funding programs.',
  },
};

const algebra: ReceiptProject = {
  slug: 'algebra',
  name: 'Algebra',
  line: 'Give an AI agent a USDC budget. Keep your keys.',
  status: 'LIVE',
  role: { eng: 'Product and engineering', gtm: 'Product and engineering' },
  items: {
    eng: [
      { label: 'Network', value: 'Solana devnet', proof: '/projects/algebra', logos: ['solana'] },
      { label: 'Code', value: 'Public', proof: 'https://github.com/anshitraj/algebra-ai', logos: ['github'] },
    ],
    gtm: [
      { label: 'Built for', value: 'Agent teams', proof: '/projects/algebra', logos: ['agent'] },
      { label: 'Code', value: 'Public', proof: 'https://github.com/anshitraj/algebra-ai', logos: ['github'] },
    ],
  },
  repo: 'https://github.com/anshitraj/algebra-ai',
  film: {
    loop: '/projects/algebra/loop.mp4',
    poster: '/projects/algebra/loop.webp',
    full: { src: '/projects/algebra/walkthrough.mp4', duration: '0:38' },
    alt: 'Algebra walkthrough: setting a budget for an agent in the console.',
  },
};

const tallythis: ReceiptProject = {
  slug: 'tally-this',
  name: 'TallyThis',
  line: 'Bank statements in, checked Tally entries out. For Indian accountants.',
  status: 'LIVE',
  role: { eng: 'Product and engineering', gtm: 'Product and engineering' },
  items: {
    eng: [
      { label: 'Reads', value: 'PDF, Excel, CSV', proof: 'https://www.tallythis.xyz/', logos: ['excel'] },
      { label: 'Writes', value: 'Tally XML', proof: 'https://www.tallythis.xyz/', logos: ['tallythis'] },
    ],
    gtm: [
      { label: 'Sold to', value: 'CAs, finance teams', proof: 'https://www.tallythis.xyz/', logos: ['tallythis'] },
      { label: 'Bank login needed', value: 'No', proof: 'https://www.tallythis.xyz/', logos: ['lock'] },
    ],
  },
  site: { label: 'tallythis.xyz', href: 'https://www.tallythis.xyz/' },
  film: {
    loop: '/projects/tally-this/loop.mp4',
    poster: '/projects/tally-this/loop.webp',
    alt: 'TallyThis turning a bank statement into 347 reviewed transactions.',
  },
};

const webcoin: ReceiptProject = {
  slug: 'webcoin-labs',
  name: 'Webcoin Labs',
  line: 'Three years of helping startups raise, partner and launch. Then the software for it.',
  status: 'BUILDING',
  role: { eng: 'Founder, product and engineering', gtm: 'Founder, business and partnerships' },
  items: {
    eng: [
      { label: 'Product', value: 'Waitlist open', proof: 'https://www.webcoinlabs.com/', logos: ['webcoin'] },
      { label: 'Followers on X', value: '80.6K', proof: 'https://x.com/WebcoinLabs', logos: ['x'] },
    ],
    gtm: [
      { label: 'Followers on X', value: '80.6K', proof: 'https://x.com/WebcoinLabs', logos: ['x'] },
      { label: 'Client history', value: 'In the ledger', proof: '#ledger', logos: ['webcoin'] },
    ],
  },
  site: { label: 'webcoinlabs.com', href: 'https://www.webcoinlabs.com/' },
  film: {
    loop: '/projects/webcoin-labs/loop.mp4',
    poster: '/projects/webcoin-labs/loop.webp',
    full: { src: '/projects/webcoin-labs/walkthrough.mp4', duration: '0:54' },
    sound: '/projects/webcoin-labs/walkthrough.mp4',
    alt: 'Webcoin Labs launch film: Build. Ship. Scale.',
  },
};

export const FLAGSHIPS: Record<Lens, ReceiptProject[]> = {
  eng: [railor, omniclaw, railorPay],
  gtm: [whowillfund, railor, webcoin],
};

export const SUPPORTING: Record<Lens, ReceiptProject[]> = {
  eng: [algebra, tallythis, whowillfund, webcoin],
  gtm: [omniclaw, railorPay, tallythis, algebra],
};

const ALL_RECEIPTS = [railor, railorPay, omniclaw, whowillfund, algebra, tallythis, webcoin];
export const getReceipt = (slug: string) => ALL_RECEIPTS.find((p) => p.slug === slug);

/* ── Lock screen ───────────────────────────────────────────────────────── */

export type Notice = {
  id: string;
  app: string;
  icon: 'github' | 'x' | 'wwf' | 'railor' | 'pay' | 'aistudio' | 'webcoin' | 'omniclaw';
  title: string;
  body: string;
  when: string;
  href: string;
};

const NOTICES = {
  zstd: {
    id: 'zstd', app: 'GitHub', icon: 'github', title: 'Merged: zstd #5202',
    body: 'Fixed a bounds check in the loader.', when: '16 Dec',
    href: 'https://github.com/meta/zstd/pull/5202',
  },
  cares: {
    id: 'cares', app: 'GitHub', icon: 'github', title: 'Merged: c-ares #1519',
    body: 'Made the DNS config parser safer.', when: '17 Dec',
    href: 'https://github.com/c-ares/c-ares/pull/1519',
  },
  ledger: {
    id: 'ledger', app: 'GitHub', icon: 'github', title: 'Merged: Ledger #2117',
    body: 'Fixed signing for non-English text.', when: '30 Nov',
    href: 'https://github.com/LedgerHQ/device-sdk-ts/pull/2117',
  },
  blindpay: {
    id: 'blindpay', app: 'GitHub', icon: 'github', title: 'Merged: BlindPay #77',
    body: 'Euro payments in the Node.js SDK.', when: '27 Oct',
    href: 'https://github.com/blindpaylabs/blindpay-node/pull/77',
  },
  visitors: {
    id: 'visitors', app: 'Railor', icon: 'railor', title: '4,000+ visitors in 48 hours',
    body: 'The beta launch, two days in.', when: '12 Dec',
    href: POSTS.railorVisitors,
  },
  hackathon: {
    id: 'hackathon', app: 'Agentic Commerce on Arc', icon: 'aistudio', title: '1st place, Google track',
    body: 'OmniAgentPay won $20,000 in credits.', when: 'Jan',
    href: '/projects/omniclaw',
  },
  circle: {
    id: 'circle', app: 'Circle Alliance', icon: 'pay', title: 'ArcPay is in the directory',
    body: 'It now runs as Railor Pay.', when: 'Listed',
    href: '/projects/railor-pay',
  },
  viral: {
    id: 'viral', app: 'X', icon: 'x', title: '129K views on one post',
    body: '“introducing whowillfund.me”', when: '27 Dec',
    href: '/projects/whowillfund',
  },
  revenue: {
    id: 'revenue', app: 'whowillfund.me', icon: 'wwf', title: '$550 in 24 hours',
    body: 'First day of sales after launch.', when: '28 Dec',
    href: '/projects/whowillfund',
  },
  railorPost: {
    id: 'railorPost', app: 'X', icon: 'x', title: '434 people bookmarked Railor',
    body: '“…thank me later”', when: '11 Dec',
    href: '/projects/railor',
  },
  webcoin: {
    id: 'webcoin', app: 'Webcoin Labs', icon: 'webcoin', title: '80.6K followers on X',
    body: 'Three years of founder launches.', when: 'Today',
    href: '/projects/webcoin-labs',
  },
  stars: {
    id: 'stars', app: 'GitHub', icon: 'omniclaw', title: 'OmniClaw: 570 stars',
    body: 'Open-source limits for AI agents.', when: 'Today',
    href: '/projects/omniclaw',
  },
} satisfies Record<string, Notice>;

/** First arrives first. The last one is what the visitor scrolls away with. */
export const LOCK_SCREEN: Record<Lens, Notice[]> = {
  eng: [NOTICES.ledger, NOTICES.hackathon, NOTICES.visitors, NOTICES.zstd, NOTICES.revenue, NOTICES.blindpay, NOTICES.cares, NOTICES.stars],
  gtm: [NOTICES.viral, NOTICES.revenue, NOTICES.visitors, NOTICES.railorPost, NOTICES.hackathon, NOTICES.webcoin, NOTICES.circle],
};

/* ── What people did with it ───────────────────────────────────────────── */

/**
 * Money and people for everything I built. The totals and the numbers per app
 * are Anshit's own, given 30 Dec 2026. The apps listed are three of them, so
 * they do not add up to the total. Without `proof` the number is not a link.
 */
type Outcome = { value: string; label: string; proof?: string; logos: LogoId[] };
export type AppCount = { name: string; href: string; logo: LogoId; counts: [value: string, what: string][] };

export const OUTCOMES: { revenue: { value: string; label: string; rupees: string; rate: string }; visitors: { value: string; label: string }; apps: AppCount[]; more: Outcome[] } = {
  // Railor's reference rate, before fees. 10,000 x 93.59.
  revenue: { value: '$10K', label: 'revenue generated by the apps I built', rupees: '₹9,35,900', rate: '1 USD = ₹93.59 on 30 Dec 2026, before fees' },
  visitors: { value: '100K+', label: 'visitors across all the apps I built' },
  apps: [
    { name: 'Railor', href: '/projects/railor', logo: 'railor', counts: [['5,000+', 'visitors'], ['400', 'customers']] },
    { name: 'whowillfund.me', href: '/projects/whowillfund', logo: 'whowillfund', counts: [['1,000+', 'visitors'], ['200+', 'customers']] },
    { name: 'Mini Cast Store', href: '/projects/mini-cast-store', logo: 'minicast', counts: [['30,000+', 'visitors'], ['2,500+', 'sign-ups']] },
  ],
  more: [
    { value: '$550', label: 'earned by whowillfund.me in its first 24 hours', proof: POSTS.revenue, logos: ['whowillfund'] },
    { value: '4,000+', label: 'people visited Railor in its first 48 hours', proof: POSTS.railorVisitors, logos: ['railor'] },
    { value: '5', label: 'fixes merged into zstd, c\u2011ares, Sentry, Ledger and BlindPay', proof: '#ledger', logos: ['github'] },
    { value: '54 ms', label: 'median time to land a trade on Solana, 162 test trades', proof: 'https://github.com/anshitraj/low-latency-trading-bot-on-solana', logos: ['solana'] },
  ],
};

/* ── Crowds ────────────────────────────────────────────────────────────── */

/** Audiences I grew, in thousands of people. `from` is who was there before I started. */
export const CROWDS: { name: string; note: string; value: string; from: number; to: number; proof?: string; logo: LogoId }[] = [
  { name: 'Webcoin Labs', note: 'Community, grown from zero', value: '200K', from: 0, to: 200, logo: 'webcoin' },
  { name: '@WebcoinLabs', note: 'Followers on X', value: '80.6K', from: 0, to: 81, proof: 'https://x.com/WebcoinLabs', logo: 'x' },
  { name: 'Monsterra', note: 'Community growth I supported', value: '30K to 60K', from: 30, to: 60, logo: 'monsterra' },
  { name: 'ALTAVA', note: 'Community, grown from launch', value: '5K', from: 0, to: 5, logo: 'altava' },
];

/* ── The post ──────────────────────────────────────────────────────────── */

export const VIRAL = {
  views: 129619,
  bookmarks: 2986,
  facts: [
    { value: '2,986', label: 'Bookmarks', proof: POSTS.launch, logos: ['x'] },
    // Both halves are public: 2,986 bookmarks out of 129,619 views.
    { value: '2.3%', label: 'Conversion rate, view to bookmark', proof: POSTS.launch, logos: ['x'] },
    { value: '20', label: 'Founders bought lifetime access in under 24 hours', proof: POSTS.buyers, logos: ['whowillfund'] },
    { value: '$550', label: 'Revenue in the first 24 hours', proof: POSTS.revenue, logos: ['whowillfund'] },
    // The plan is one payment with no renewals, so a buyer is worth the launch price.
    { value: '$19', label: 'LTV per lifetime buyer, at launch price', proof: 'https://whowillfund.me/pricing', logos: ['whowillfund'] },
  ],
  before: {
    text: 'if you receive international payments, thank me later',
    views: '46.6K',
    href: POSTS.railor,
  },
} as const;

/* ── Route ─────────────────────────────────────────────────────────────── */

/**
 * Companies only, oldest first. Titan Dex comes from the resume, Railor from
 * LinkedIn, the rest from `experience.ts`, which the tests hold this list to.
 */
type Stop = { place: string; when: string; role: string; what: string; logo?: LogoId };

export const ROUTE: readonly Stop[] = [
  { place: 'Acid Rainbow', when: 'Mar to Apr 2022', role: 'Influencer marketing manager', what: 'Recruited creators for game launches.', logo: 'acid' },
  { place: 'Webcoin Labs', when: '2022 to 2025', role: 'Founder (product, business and partnerships)', what: 'Helped startups raise, find partners and launch.', logo: 'webcoin' },
  { place: 'Raydium', when: 'May to Jul 2023', role: 'Protocol contributor', what: 'Pool and swap tools for a Solana exchange.', logo: 'raydium' },
  { place: 'Titan Dex', when: 'Sep to Dec 2024', role: 'SDE intern', what: 'Trading screens and onboarding.' },
  { place: 'ALTAVA', when: 'Oct to Dec 2024', role: 'GTM engineer', what: 'Product features in Next.js, wired to the chain.', logo: 'altava' },
  { place: 'HTX', when: 'Jan to Feb 2025', role: 'Contractor', what: 'Short engineering tasks for the exchange.', logo: 'htx' },
  { place: 'Stealth startup', when: 'Jun to Aug 2025', role: 'SDE intern', what: 'Found where the backend broke under load.', logo: 'stealth' },
  { place: 'Railor', when: 'Now', role: 'Founder', what: 'Showing people what a transfer really costs.', logo: 'railor' },
];
