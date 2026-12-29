import type { LogoId } from './logos';
import { POSTS } from './receipts';

export const LEDGER_TYPES = ['Engineering', 'GTM', 'Open source', 'Hackathon'] as const;
export type LedgerType = (typeof LEDGER_TYPES)[number];

export type LedgerEntry = {
  id: string;
  /** Sortable: YYYY, YYYY-MM or YYYY-MM-DD. */
  date: string;
  /** Printed instead of `date` when the work ran over several years. */
  period?: string;
  title: string;
  detail: string;
  types: LedgerType[];
  amount: string;
  /** Printed beside the amount. Up to three. */
  logos?: LogoId[];
  /**
   * Public page that shows the amount. The amount links to it. Without one it
   * is plain text.
   */
  proof?: string;
};

const pr = (repo: string, n: number) => `https://github.com/${repo}/pull/${n}`;
const repo = (name: string) => `https://github.com/anshitraj/${name}`;

const entries: LedgerEntry[] = [
  /* Open source */
  { id: 'pr-cares', date: '2026-12-17', title: 'c-ares #1519', detail: 'Removed raw buffer access from the DNS config parser', types: ['Open source', 'Engineering'], amount: 'Merged', proof: pr('c-ares/c-ares', 1519), logos: ['github'] },
  { id: 'pr-zstd', date: '2026-12-16', title: 'zstd #5202', detail: 'Avoided an out-of-bounds pointer in the dictionary loader', types: ['Open source', 'Engineering'], amount: 'Merged', proof: pr('meta/zstd', 5202), logos: ['github'] },
  { id: 'pr-sentry', date: '2026-12-14', title: 'getsentry/symbol-collector #266', detail: 'Skipped cloud uploads for empty symbol batches', types: ['Open source', 'Engineering'], amount: 'Merged', proof: pr('getsentry/symbol-collector', 266), logos: ['github'] },
  { id: 'pr-nevermined', date: '2026-12-14', title: 'nevermined-io/payments #526', detail: 'Withheld responses when settlement is denied', types: ['Open source', 'Engineering'], amount: 'Co-author', proof: pr('nevermined-io/payments', 526), logos: ['github'] },
  { id: 'pr-ledger', date: '2026-11-30', title: 'LedgerHQ/device-sdk-ts #2117', detail: 'Fixed Ethereum message signing for UTF-8 text', types: ['Open source', 'Engineering'], amount: 'Merged', proof: pr('LedgerHQ/device-sdk-ts', 2117), logos: ['github'] },
  { id: 'pr-blindpay', date: '2026-10-27', title: 'blindpay-node #77', detail: 'Added euro support for payments, payouts and quotes', types: ['Open source', 'Engineering'], amount: 'Merged', proof: pr('blindpaylabs/blindpay-node', 77), logos: ['github'] },
  { id: 'omniclaw-stars', date: '2026-02', title: 'OmniClaw', detail: 'Team repo for agent payment controls', types: ['Open source', 'Engineering'], amount: '570 stars', proof: 'https://github.com/omnuron/omniclaw', logos: ['github'] },
  { id: 'bridge-kit', date: '2026-01', title: 'Circle Bridge Kit 1.3.0', detail: 'My error-handling feedback shipped in the release', types: ['Open source', 'Engineering'], amount: 'Shipped', proof: '/gallery#circle-bridge-kit-feedback', logos: ['circle'] },
  { id: 'unipayscan', date: '2026', title: 'UniPayScan', detail: 'One parser for payment QRs, addresses and links', types: ['Open source', 'Engineering'], amount: 'Source', proof: repo('Universal-Payment-Scanner'), logos: ['github'] },
  { id: 'solmint', date: '2025', title: 'SolMint', detail: 'Mint a Solana token with metadata from the browser', types: ['Open source', 'Engineering'], amount: '8 stars', proof: repo('Solana-Token-Launchpad-With-MetaData'), logos: ['github'] },

  /* Hackathons and bounties */
  { id: 'arc-win', date: '2026-01', title: 'Agentic Commerce on Arc', detail: 'OmniAgentPay, 1st place in the Google track', types: ['Hackathon', 'Engineering'], amount: '$20,000 credits', proof: 'https://community.arc.io/public/blogs/the-new-era-of-agentic-commerce-highlights-from-the-arc-hackathon', logos: ['google'] },
  { id: 'n3xt', date: '2026-08', title: 'Ledger N3XT Build & Show', detail: 'Ledger FailSafe, accepted entry', types: ['Hackathon', 'Engineering'], amount: '$100 prize', logos: ['ledger'] },
  { id: 'agentic-api', date: '2026', title: 'Agentic API Economy', detail: 'Agents that pay per API call. Built with a teammate', types: ['Hackathon', 'Engineering'], amount: 'Demo live', proof: 'https://arc-agentic-economy-hackathon.vercel.app/', logos: ['arc'] },
  { id: 'zama', date: '2025', title: 'Zama FHEVM bounty', detail: 'Private Ledger Flow, balances that stay encrypted', types: ['Hackathon', 'Engineering'], amount: '$1,500', logos: ['zama'] },

  /* GTM */
  { id: 'wwf-revenue', date: '2026-12-28', title: 'whowillfund.me', detail: 'Revenue in the first 24 hours', types: ['GTM'], amount: '$550', logos: ['whowillfund'] },
  { id: 'wwf-buyers', date: '2026-12-28', title: 'whowillfund.me', detail: 'Lifetime plans sold in under 24 hours', types: ['GTM'], amount: '20', proof: POSTS.buyers, logos: ['whowillfund'] },
  { id: 'wwf-follow', date: '2026-12-28', title: '“startup founders thank me later”', detail: 'Follow-up post on X', types: ['GTM'], amount: '18.5K views', proof: POSTS.followUp, logos: ['x'] },
  { id: 'wwf-launch', date: '2026-12-27', title: '“introducing whowillfund.me”', detail: 'Launch post on X', types: ['GTM'], amount: '129K views', proof: POSTS.launch, logos: ['x'] },
  { id: 'railor-visitors', date: '2026-12-12', title: 'Railor', detail: 'Visitors in the first 48 hours of the beta', types: ['GTM'], amount: '4K+', proof: POSTS.railorVisitors, logos: ['railor'] },
  { id: 'railor-post', date: '2026-12-11', title: '“if you receive international payments…”', detail: 'Railor post on X', types: ['GTM'], amount: '46.6K views', proof: POSTS.railor, logos: ['x'] },
  { id: 'railor-launch', date: '2026-12-02', title: '“Introducing Railor”', detail: 'Launch post and film on X', types: ['GTM'], amount: '6.1K views', proof: POSTS.railorLaunch, logos: ['x'] },
  { id: 'x-personal', date: '2026-12', title: '@SolRishu', detail: 'My account on X', types: ['GTM'], amount: '20.5K followers', proof: 'https://x.com/SolRishu', logos: ['x'] },
  { id: 'github-personal', date: '2026-12', title: '@anshitraj', detail: 'My account on GitHub', types: ['Engineering'], amount: '1.3K+ commits', proof: 'https://github.com/anshitraj', logos: ['github'] },
  { id: 'domains', date: '2026-12', title: 'Domains', detail: 'Owned right now', types: ['Engineering', 'GTM'], amount: '14' },
  { id: 'x-webcoin', date: '2026-12', title: '@WebcoinLabs', detail: 'Company account on X', types: ['GTM'], amount: '80.6K followers', proof: 'https://x.com/WebcoinLabs', logos: ['x'] },
  { id: 'circle-listing', date: '2025', title: 'Circle Alliance Directory', detail: 'ArcPay, now Railor Pay', types: ['GTM'], amount: 'Listed', proof: '/gallery#circle-alliance-listing', logos: ['circle'] },
  { id: 'base-ux', date: '2026-04', title: 'Base App', detail: 'Paid UX research on a perpetuals trading flow', types: ['GTM'], amount: 'Paid', proof: '/gallery#base-trading-ux-research', logos: ['base'] },
  { id: 'artyug', date: '2026', title: 'Artyug', detail: 'Art marketplace revenue, 20+ artists', types: ['GTM', 'Engineering'], amount: '₹80,000', logos: ['artyug'] },
  { id: 'webcoin-clients', date: '2025', period: '2022 to 2025', title: 'Webcoin Labs', detail: 'Generated for clients', types: ['GTM'], amount: '$200K', logos: ['webcoin'] },
  { id: 'webcoin-startups', date: '2025', period: '2022 to 2025', title: 'Webcoin Labs', detail: 'Startups supported', types: ['GTM'], amount: '275+', logos: ['webcoin'] },
  { id: 'webcoin-investors', date: '2025', period: '2022 to 2025', title: 'Webcoin Labs', detail: 'Investor relationships', types: ['GTM'], amount: '50+', logos: ['webcoin'] },
  { id: 'webcoin-creators', date: '2025', period: '2022 to 2025', title: 'Webcoin Labs', detail: 'Creators in the campaign network', types: ['GTM'], amount: '1,500+', logos: ['webcoin'] },
  { id: 'webcoin-community', date: '2025', period: '2022 to 2025', title: 'Webcoin Labs', detail: 'Community grown from zero, 3,000+ daily actives at peak', types: ['GTM'], amount: '200K', logos: ['webcoin'] },
  { id: 'altava', date: '2025', period: '2022 to 2025', title: 'ALTAVA', detail: 'Community grown from launch', types: ['GTM'], amount: '5,000 members', logos: ['altava'] },
  { id: 'monsterra', date: '2025', period: '2022 to 2025', title: 'Monsterra', detail: 'Supported community growth', types: ['GTM'], amount: '30K to 60K', logos: ['monsterra'] },
  { id: 'corite', date: '2025', period: '2022 to 2025', title: 'Corite', detail: 'Followers added by one event campaign', types: ['GTM'], amount: '5,000+', logos: ['corite'] },
  { id: 'daomaker', date: '2025', period: '2022 to 2025', title: 'DAO Maker', detail: 'Creator contacts sourced for campaigns', types: ['GTM'], amount: '100+', logos: ['daomaker'] },
  { id: 'exchanges', date: '2025', period: '2022 to 2025', title: 'Binance, MEXC, Gate.io', detail: 'Coordinated partnership work with exchange teams', types: ['GTM'], amount: '3 exchanges', logos: ['binance', 'mexc', 'gate'] },
  { id: 'fundraising', date: '2025', period: '2022 to 2025', title: 'ALTAVA, Huma Finance, Solv', detail: 'Supported fundraising', types: ['GTM'], amount: '3 teams', logos: ['altava', 'huma', 'solv'] },
  { id: 'apps-revenue', date: '2026-12', title: 'Apps I built', detail: 'Revenue generated, all apps', types: ['Engineering'], amount: '$10K', logos: ['railor', 'whowillfund'] },
  { id: 'apps-visitors', date: '2026-12', title: 'Apps I built', detail: 'Visitors, all apps', types: ['Engineering', 'GTM'], amount: '100K+', logos: ['railor', 'whowillfund', 'minicast'] },
  { id: 'railor-people', date: '2026-12', title: 'Railor', detail: '5,000+ visitors so far', types: ['Engineering', 'GTM'], amount: '400 customers', logos: ['railor'] },
  { id: 'wwf-people', date: '2026-12', title: 'whowillfund.me', detail: '1,000+ visitors so far', types: ['Engineering', 'GTM'], amount: '200+ customers', logos: ['whowillfund'] },
  { id: 'minicast-people', date: '2025', title: 'Mini Cast Store', detail: '30,000+ visitors in all', types: ['Engineering', 'GTM'], amount: '2,500+ sign-ups', logos: ['minicast'] },
  { id: 'minicast', date: '2025', title: 'Mini Cast Store', detail: 'Signups in week one. Now closed', types: ['GTM', 'Engineering'], amount: '1,500+', logos: ['minicast'] },
  { id: 'acid', date: '2022-04', title: 'Acid Rainbow', detail: 'Influencer marketing manager, two months', types: ['GTM'], amount: 'Role', logos: ['acid'] },

  /* Engineering */
  { id: 'trader', date: '2026-11', title: 'Solana Trading Bot', detail: '162 mainnet test trades. Private beta', types: ['Engineering'], amount: '54 ms median', proof: repo('low-latency-trading-bot-on-solana'), logos: ['solana'] },
  { id: 'signscope', date: '2026', title: 'Ledger SignScope', detail: 'Catches an agent changing a payment before you sign', types: ['Engineering', 'Open source'], amount: 'Source', proof: repo('ledger-signscope'), logos: ['ledger'] },
  { id: 'failsafe', date: '2026', title: 'Ledger FailSafe', detail: 'Testnet demo of a redirected invoice', types: ['Engineering', 'Open source'], amount: 'Demo live', proof: 'https://hardware-firewall.vercel.app/', logos: ['ledger'] },
  { id: 'arcpass', date: '2025', title: 'Arc Pass', detail: 'Founder credentials earned from on-chain work', types: ['Engineering', 'GTM'], amount: 'Building', proof: 'https://arc.webcoinlabs.com/', logos: ['arcpass'] },
  { id: 'cryptodapp', date: '2026', title: 'CryptoDapp.lol', detail: 'Leaderboard ranked by stablecoin bids', types: ['Engineering'], amount: 'Live', proof: 'https://www.cryptodapp.lol/' },
  { id: 'metabolic', date: '2026', title: 'Metabolic AI', detail: 'Picks a model it can afford to run', types: ['Engineering'], amount: 'Live', proof: 'https://metabolic-ai-five.vercel.app/' },
  { id: 'stealth', date: '2025-08', title: 'Stealth startup', detail: 'SDE intern. Backend load and concurrency testing', types: ['Engineering'], amount: 'Role' },
  { id: 'htx', date: '2025-02', title: 'HTX', detail: 'Contract engineering for the exchange', types: ['Engineering'], amount: 'Role', logos: ['htx'] },
  { id: 'altava-eng', date: '2024-12', title: 'ALTAVA Group', detail: 'GTM engineer. Next.js features and on-chain integrations', types: ['Engineering', 'GTM'], amount: 'Role', logos: ['altava'] },
  { id: 'raydium', date: '2023-07', title: 'Raydium', detail: 'Protocol contributor. SDK and pool tooling', types: ['Engineering', 'Open source'], amount: 'Role', logos: ['raydium'] },
];

/** Newest first. Rows with public proof come first. */
export const LEDGER: LedgerEntry[] = [...entries].sort(
  (a, b) => Number(!!b.proof) - Number(!!a.proof) || b.date.localeCompare(a.date),
);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function ledgerDate(date: string): string {
  const [y, m, d] = date.split('-');
  return [d && String(Number(d)), m && MONTHS[Number(m) - 1], y].filter(Boolean).join(' ');
}
