import type { LaunchFilm, Project } from './types';

export const algebra = {
  slug: 'algebra',
  tier: 'featured',
  title: 'Algebra',
  subtitle: 'Spending controls for AI agents',
  status: 'LIVE',
  year: '2026',
  oneLiner: 'Set a budget for an AI agent to buy API calls in USDC without giving it your wallet keys.',
  problem: 'An agent needs a weather forecast and a token price. Several APIs sell both. Who picks the seller, what can each call cost, and how do you check what the agent actually bought?',
  whatIBuilt: 'I built a router that compares API quotes and checks each purchase against a Spend Pass. The pass sets a budget, a per-call limit and an approval threshold. On Solana devnet, Algebra pays the chosen provider and returns the result with a signed receipt.',
  myRole: [
    'Built the Go router and exposed it through REST and MCP.',
    'Implemented the Solana vault and on-chain spending limits in Rust with Anchor.',
    'Added Job Passes so agents can share a task budget and return unused funds.',
    'Built the console for comparing offers, approving payments and reviewing receipts.',
  ],
  flow: [
    'Set a budget and decide which purchases need approval.',
    'Ask for a result. Algebra compares providers by price and availability.',
    'Check the quote against the pass before paying in USDC over x402.',
    'Verify the response and return it with a signed receipt.',
  ],
  challenges: 'A provider can time out after a payment goes through. Retrying the entire purchase could pay twice. I gave each request an idempotency key so a retry can recover the original result, and kept settlement checks separate from delivery checks.',
  tech: ['Go', 'Rust', 'Anchor', 'Solana', 'x402', 'PostgreSQL', 'Next.js', 'MCP', 'Claude', 'OpenAI', 'Gemini'],
  tags: ['AI agents', 'Solana', 'x402', 'MCP'],
  metrics: [
    { value: '3', label: 'routing strategies' },
    { value: 'USDC', label: 'Solana devnet' },
    { value: 'Signed', label: 'receipts' },
  ],
  image: '/projects/algebra/cover.jpg',
  hasRealImage: true,
  logo: '/projects/algebra/mark.svg',
  video: {
    src: '/projects/algebra/walkthrough.mp4',
    poster: '/projects/algebra/poster.jpg',
    caption: 'On Solana devnet, I set approval rules, compare quotes for a Lisbon weather report and a SOL price, then check the receipt for the weather call.',
  },
  links: {
    live: 'https://www.usealgebra.xyz/',
    repo: 'https://github.com/anshitraj/algebra-ai',
    extra: [{ label: 'Try the demo', href: 'https://www.usealgebra.xyz/demo' }],
  },
} satisfies Project;

const railorFilms: LaunchFilm[] = [
  {
    title: 'Skyscanner for global transfers',
    duration: '0:35',
    src: '/projects/railor/skyscanner.mp4',
    poster: '/projects/railor/skyscanner.jpg',
    caption: 'Type one transfer, see every provider, keep more of the money.',
  },
  {
    title: 'Introducing Railor',
    duration: '1:32',
    src: '/projects/railor/launch.mp4',
    poster: '/projects/railor/launch.jpg',
    subtitles: '/projects/railor/launch.vtt',
    caption: 'Follow a $1,000 transfer to India through bank fees, exchange rate markups and the final payout.',
  },
  {
    title: 'Compare providers',
    duration: '0:20',
    src: '/projects/railor/compare.mp4',
    poster: '/projects/railor/compare.jpg',
    caption: 'A side-by-side comparison of Wise and Remitly shows how a fee and an exchange rate change the amount received.',
  },
  {
    title: 'Global Routes',
    duration: '0:15',
    src: '/projects/railor/routes.mp4',
    poster: '/projects/railor/routes.jpg',
    subtitles: '/projects/railor/routes.vtt',
    caption: 'Trace a route from Spain to Canada and find the providers that serve it.',
  },
  {
    title: 'Railor for business',
    duration: '0:56',
    src: '/projects/railor/cinema.mp4',
    poster: '/projects/railor/cinema.jpg',
    caption: 'A tour of the tools for checking stablecoin routes, comparing payroll costs and monitoring prices.',
  },
];

export const railor = {
  slug: 'railor',
  tier: 'featured',
  title: 'Railor',
  subtitle: 'International transfer comparison',
  status: 'LIVE',
  year: '2026',
  oneLiner: 'Compare banks, transfer apps and stablecoin routes by how much the recipient gets after fees.',
  problem: 'A transfer with no upfront fee can still cost more than one with a fee. To see the difference you need quotes for the same amount, destination and customer type, collected close together in time.',
  whatIBuilt: 'I built Railor to rank transfer options by the final payout. Each price shows its source and when it was checked. People can set rate alerts, and finance teams can compare the cost of paying invoices or running payroll across countries.',
  myRole: [
    'Built the transfer calculator, provider comparisons and interactive route map.',
    'Normalized exchange rates and fees from provider quotes and published price schedules.',
    'Added historical pricing and read-only comparisons over REST and MCP.',
    'Built invoice checks and payroll comparisons for finance teams.',
  ],
  flow: [
    'Enter the amount, currencies and sender profile.',
    'Find providers that serve the route and flag any eligibility conditions.',
    'Compare fees, exchange rates and payouts with a source and timestamp for each price.',
    'Choose a provider to complete the transfer or set an alert for a better rate.',
  ],
  challenges: 'A public quote can be current and still be unavailable to a particular customer. I separated the source of a price from account eligibility and labelled estimates so people can see what they still need to confirm with the provider.',
  tech: ['TypeScript', 'Next.js', 'PostgreSQL', 'Cloud Run', 'REST', 'MCP', 'Gemini', 'Drizzle', 'Zod', 'Vitest'],
  tags: ['Payments', 'FX', 'APIs', 'MCP'],
  metrics: [
    { value: '400+', label: 'providers tracked' },
    { value: '109', label: 'countries' },
    { value: '86', label: 'currencies' },
  ],
  image: '/projects/railor/launch.jpg',
  hasRealImage: true,
  logo: '/projects/railor/mark.png',
  video: railorFilms[0],
  films: railorFilms,
  links: {
    live: 'https://www.railor.xyz/',
    extra: [{ label: 'MCP docs', href: 'https://www.railor.xyz/docs/mcp' }],
  },
} satisfies Project;

export const trader = {
  slug: 'solana-trading-bot',
  tier: 'featured',
  title: 'Solana Trading Bot',
  subtitle: 'Low-latency Telegram trading',
  status: 'BETA',
  year: '2026',
  oneLiner: 'A Rust trading engine that sends a signed order over three routes and measures when it first appears in a Solana block.',
  problem: 'An RPC notification includes time spent waiting for the notification itself. I wanted to measure how much of that delay came from submitting a trade and how much came from observing it.',
  whatIBuilt: 'I connected a Telegram interface to a Rust engine that signs once and sends the same transaction through three routes. An observer reads incoming block fragments to spot the transaction before the usual RPC notification.',
  flow: ['Price the order from live data.', 'Sign once in Rust.', 'Send the same bytes to the leader, Helius and RPC.', 'Measure first observation and check finality separately.'],
  challenges: 'In the November 2026 benchmark, all 162 mainnet test trades finalized. With the GetBlock feed the median time from send to first observation was 54 ms. Finality happens later. The bot remains an unaudited private beta with mainnet trading disabled by default.',
  tech: ['Rust', 'Solana', 'Telegram', 'Helius', 'GetBlock'],
  tags: ['Rust', 'Solana', 'Telegram'],
  metrics: [
    { value: '162', label: 'test trades finalized' },
    { value: '54 ms', label: 'median detection' },
    { value: '3', label: 'send routes' },
  ],
  image: '/projects/solana-trading-bot/cover.jpg',
  hasRealImage: true,
  logo: '/tech/solana.svg',
  video: {
    src: '/projects/solana-trading-bot/explainer.mp4',
    poster: '/projects/solana-trading-bot/poster.jpg',
    caption: 'Animated benchmark breakdown. Each square represents one finalized trade in the November 2026 test run.',
  },
  links: { repo: 'https://github.com/anshitraj/low-latency-trading-bot-on-solana' },
} satisfies Project;

export const railorPay = {
  slug: 'railor-pay',
  tier: 'featured',
  title: 'Railor Pay',
  subtitle: 'Stablecoin checkout for merchants',
  status: 'LIVE',
  year: '2026',
  oneLiner: 'Collect USDC and EURC through hosted checkout, payment links, invoices and QR codes.',
  problem: 'A merchant needs to know which order a wallet transfer belongs to and when that order is ready to fulfil.',
  whatIBuilt: 'I built the checkout flow and payment tracking for Railor Pay, the next version of ArcPay. Merchants can create invoices or links, follow payment status and receive signed webhook events in their own application.',
  tech: ['TypeScript', 'React', 'PostgreSQL', 'JavaScript SDK', 'Python SDK', 'Drizzle', 'Zod'],
  tags: ['Checkout', 'Stablecoins', 'SDKs'],
  metrics: [{ value: '2', label: 'stablecoins' }, { value: '2', label: 'SDKs' }, { value: 'Signed', label: 'webhooks' }],
  image: '/projects/railor-pay/poster.jpg',
  hasRealImage: true,
  logo: '/projects/railor-pay/mark.svg',
  video: {
    src: '/projects/railor-pay/demo.mp4',
    poster: '/projects/railor-pay/poster.jpg',
    caption: 'Seven product clips covering payment links, checkout, QR payments, invoices, fees, API requests and webhooks.',
  },
  links: { live: 'https://pay.railor.xyz/' },
} satisfies Project;

export const signScope = {
  slug: 'ledger-signscope',
  tier: 'featured',
  title: 'Ledger SignScope',
  subtitle: 'Pre-signing transaction checks',
  status: 'OPEN SOURCE',
  year: '2026',
  oneLiner: 'Compare a payment prepared by an AI agent with the original request before it reaches Ledger.',
  problem: 'A payment proposal can look valid even when an invoice has persuaded the agent to change the recipient.',
  whatIBuilt: 'I built a deterministic check for the recipient, amount, asset, chain and invoice ID. SignScope compares the agent’s proposal with the original request and blocks mismatches before the signing step.',
  flow: ['Capture the payment request.', 'Scan the invoice for hidden instructions.', 'Compare the proposed transaction field by field.', 'Apply the verdict before enabling Ledger signing.'],
  tech: ['TypeScript', 'React', 'Express', 'Gemini', 'Zod', 'Ledger DMK', 'Speculos'],
  tags: ['Ledger', 'AI agents', 'Security'],
  metrics: [{ value: '5', label: 'fields compared' }, { value: '3', label: 'risk verdicts' }, { value: 'Ledger', label: 'signing gate' }],
  image: '/projects/ledger-signscope/cover.jpg',
  hasRealImage: true,
  logo: '/logos/ledger.jpg',
  video: {
    src: '/projects/ledger-signscope/explainer.mp4',
    poster: '/projects/ledger-signscope/poster.jpg',
    caption: 'Illustrated example of a recipient mismatch. The proposed transfer stops before a signature is requested.',
  },
  links: { repo: 'https://github.com/anshitraj/ledger-signscope' },
} satisfies Project;

export const failSafe = {
  slug: 'ledger-agent-firewall',
  tier: 'featured',
  title: 'Ledger FailSafe',
  subtitle: 'Hardware wallet signing demo',
  status: 'LIVE',
  year: '2026',
  oneLiner: 'A testnet demo showing how a person can catch a redirected invoice payment on a Ledger display.',
  problem: 'What happens if an AI agent prepares the wrong transaction and the software checks miss it?',
  whatIBuilt: 'I built two versions of the same payment. A clean invoice produces the expected address. A compromised invoice changes it. The user checks the destination on the simulated device and can reject the transfer.',
  flow: ['Choose a clean or compromised invoice.', 'Let the agent prepare the transfer.', 'Read the destination in the Ledger Ethereum app running in Speculos.', 'Approve the expected recipient or reject the mismatch.'],
  myRole: ['Integrated Ledger Device Management Kit and the Ethereum signer.', 'Built the side-by-side payment scenarios and signing console.'],
  tech: ['TypeScript', 'Next.js', 'Ledger DMK', 'Speculos', 'Ethereum Sepolia', 'Claude'],
  tags: ['Ledger', 'Speculos', 'Ethereum'],
  metrics: [{ value: '12K+', label: 'project views' }, { value: '$100', label: 'N3XT prize' }, { value: '2', label: 'test scenarios' }],
  image: '/projects/ledger-agent-firewall/cover.png',
  hasRealImage: true,
  logo: '/logos/ledger.jpg',
  video: {
    src: '/projects/ledger-agent-firewall/walkthrough.mp4',
    poster: '/projects/ledger-agent-firewall/poster.jpg',
    caption: 'A Sepolia demonstration using Ledger’s Speculos emulator. Independent project for Ledger N3XT Build & Show.',
  },
  links: { live: 'https://hardware-firewall.vercel.app/', repo: 'https://github.com/anshitraj/Ledger-FailSafe' },
} satisfies Project;

/**
 * Three tiers so the work reads as a hierarchy rather than 13 identical cards:
 *   featured    → full case study, large card
 *   selected    → compact row with links
 *   experiment  → one-line entry
 *
 * Metrics marked `verified: false` are hidden at render time (lib/metrics.ts).
 */
export const projects: Project[] = [
  // ─────────────────────────────────────────────────────────── FEATURED ──
  algebra,
  railor,
  trader,
  railorPay,
  failSafe,
  signScope,
  {
    slug: 'tally-this',
    title: 'TallyThis',
    tier: 'selected',
    subtitle: 'Accounting automation',
    year: '2026',
    status: 'LIVE',
    oneLiner: 'Turn bank statements into checked Tally entries and marketplace reports into GST summaries.',
    whatIBuilt: 'I built an upload and review workflow for accountants. It reads statements, applies ledger rules and lets the accountant correct entries before exporting to Tally.',
    tech: ['Next.js', 'PostgreSQL', 'OCR', 'Docker', 'Claude', 'Gemini'],
    tags: ['Accounting', 'Automation'],
    metrics: [],
    image: '/projects/tally-this/cover.jpg',
    hasRealImage: true,
    links: { live: 'https://www.tallythis.xyz/', repo: 'https://github.com/anshitraj/tally-this' },
  },
  {
    slug: 'metabolic-ai',
    title: 'Metabolic AI',
    tier: 'selected',
    subtitle: 'Model routing on a budget',
    year: '2026',
    status: 'LIVE',
    oneLiner: 'An AI service that prices each request and picks a model it can afford to run.',
    whatIBuilt: 'I connected model selection to a running treasury balance. The service tracks the cost and revenue of each answer and publishes a record on NEAR testnet that people can check against their receipts.',
    tech: ['NEAR testnet', 'Model routing', 'API'],
    tags: ['AI', 'NEAR'],
    metrics: [],
    image: '/projects/metabolic-ai/cover.jpg',
    hasRealImage: true,
    links: { live: 'https://metabolic-ai-five.vercel.app/', repo: 'https://github.com/anshitraj/metabolic-ai' },
  },
  {
    slug: 'whowillfund',
    tier: 'selected',
    title: 'whowillfund.me',
    subtitle: 'Funding search for founders',
    status: 'LIVE',
    year: '2026',
    oneLiner: 'Enter your domain and see the grants, fellowships, accelerators and VC funds that fit your startup.',
    problem: 'Grants, fellowships, accelerators and VC funds each live on their own website. Founders end up applying to the few they have already heard of.',
    whatIBuilt: 'You enter your startup’s domain and get a list of programs that fit. The index covers 1,306 programs and is free to search without an account. There is also a prompt you can copy into an AI agent, so it can run the search for you.',
    myRole: ['Built the product.', 'Wrote the launch post and sold the first lifetime plans.'],
    tech: ['Next.js', 'Exa'],
    tags: ['Founder tools', 'Search'],
    metrics: [
      { value: '1,306', label: 'programs indexed' },
      { value: '129K', label: 'views on the launch post' },
      { value: '$550', label: 'revenue in the first 24 hours' },
    ],
    image: '/projects/whowillfund/loop.webp',
    hasRealImage: true,
    links: { live: 'https://whowillfund.me/', extra: [{ label: 'Launch post', href: 'https://x.com/SolRishu/status/2137215852030382355' }] },
  },
  {
    slug: 'webcoin-labs',
    tier: 'featured',
    title: 'Webcoin Labs',
    subtitle: 'Founder Operating System',
    status: 'BUILDING',
    year: '2022 — Present',
    oneLiner:
      'An operating layer for early-stage founders: identity, builder discovery, investor access, and launch support in one place instead of across fifteen tabs.',

    problem: `Early-stage founders run their company across scattered tools — cold DMs, spreadsheets of investors, three community group chats, and introductions that depend entirely on who they happened to meet. The work that decides whether a startup survives (finding the right builder, reaching the right investor, getting distribution at launch) is the least systematised part of the job. Everyone rebuilds the same broken process from zero.`,

    whyIBuiltIt: `I spent three years on the founder side of that mess — making introductions, running partnership loops, helping teams fundraise and launch. The same requests came in every week, and I was solving them manually each time with a contact list and a lot of messages. That is a product, not a personality trait.`,

    whatIBuilt: `A founder operating layer that brings the workflows together: founder and builder profiles that mean something, a searchable directory, investor and advisor introductions, deck and tokenomics support, credentials that reflect real participation, and launch plus distribution support at the point founders actually need it.`,

    myRole: [
      'Product direction and roadmap',
      'Founder support and ecosystem operations',
      'Partnerships and business development',
      'Go-to-market and distribution',
      'Fundraising support for portfolio teams',
      'Technical and product development',
    ],

    challenges: `Network products are worthless when empty and defensible when full, so the sequencing matters more than the feature set. The hard part was resisting the urge to ship a directory before there was anything worth listing — the network had to be real first, and the software had to earn its place by removing work I was otherwise doing by hand.`,

    learned: `Distribution is a product problem, not a marketing one. The introductions that worked were never the ones with the best copy; they were the ones where both sides had legible proof of what they had actually done. That insight is what became Arc Pass.`,

    tech: [
      'React',
      'Next.js',
      'Node.js',
      'PostgreSQL',
      'Supabase',
      'REST APIs',
      'Arc',
      'Vercel',
    ],
    tags: ['Founder Tools', 'Network', 'Product', 'GTM'],

    metrics: [
      { label: 'Generated for clients', value: '$200K' },
      { label: 'Startups connected and supported', value: '275+' },
      { label: 'Investors I built relationships with', value: '50+' },
      { label: 'Creators I ran campaigns with', value: '1,500+' },
      { label: 'Community grown from zero', value: '200K' },
      { label: 'Daily actives at peak', value: '3,000+' },
      {
        label: 'Ecosystem reach',
        value: '300K+',
        verified: false,
        note: 'Aggregate across channels — needs a stated basis.',
      },
    ],

    image: '/projects/webcoin-labs/cover.png',
    hasRealImage: true,
    logo: '/logos/webcoinlabs.jpg',
    video: {
      src: '/projects/webcoin-labs/walkthrough.mp4',
      poster: '/projects/webcoin-labs/poster.jpg',
      caption: 'The founder onboarding flow — role, verification and early-access waitlist.',
    },
    links: {
      live: 'https://webcoinlabs.com',
    },
  },

  {
    slug: 'arc-pass',
    tier: 'featured',
    title: 'Arc Pass',
    subtitle: 'Proof-Based Founder & Builder Identity',
    status: 'BUILDING',
    year: '2025 — Present',
    oneLiner:
      'A credential layer for the Arc ecosystem where access is earned from verifiable building history, not from claiming a title.',

    problem: `Every ecosystem directory is self-reported. Anyone can write "founder" or "senior engineer" in a bio, which means the signal is worth roughly nothing and everyone falls back on warm introductions anyway. The passes and NFTs that tried to fix this mostly just moved the same unverified claim on-chain.`,

    whyIBuiltIt: `Running founder introductions at Webcoin Labs, the bottleneck was never willingness — it was trust. I could vouch for people I had personally worked with and nobody else. Proof of building is the thing that scales past what one person can vouch for.`,

    whatIBuilt: `Two credentials built on evidence rather than assertion. Founder Pass is invite-based and carries founder identity, ecosystem access and a credibility layer that travels with you. Builder Pass is earned: it reads real ecosystem participation — contract activity, shipped projects, GitHub history — and resolves to a tier that reflects what you have actually built.`,

    credentials: [
      {
        name: 'Founder Pass',
        description: 'Invite-based founder identity and access.',
        points: [
          'Founder identity and ecosystem access',
          'Startup credibility layer that travels between platforms',
          'Access to founder-only ecosystem benefits',
          'Gateway into investor and advisor introductions',
        ],
      },
      {
        name: 'Builder Pass',
        description: 'Earned from verifiable building history.',
        points: [
          'Reads on-chain contract activity',
          'Checks shipped projects and ecosystem participation',
          'Verifies GitHub and public building proof',
          'Resolves to a tier that reflects real work',
        ],
      },
    ],

    credentialTiers: [
      { name: 'Bronze', requirement: 'Verified entry — first proven contributions' },
      { name: 'Silver', requirement: 'Consistent shipping across multiple projects' },
      { name: 'Gold', requirement: 'Sustained ecosystem activity and depth' },
      { name: 'Platinum', requirement: 'Significant, sustained public building record' },
      { name: 'Diamond', requirement: 'Top-tier verified builder standing' },
    ],

    myRole: [
      'Product design and credential model',
      'Tier and verification logic',
      'Ecosystem integration with Webcoin Labs',
      'Go-to-market',
    ],

    challenges: `Making a credential that resists gaming without becoming impossible to earn. Weighted too far toward on-chain activity and it rewards whoever deploys the most throwaway contracts; weighted too far toward manual review and it does not scale past a few hundred people.`,

    learned: `The credential is only as valuable as what it unlocks. Building the verification was the easy half — the work that matters is making the pass actually gate something people want.`,

    tech: ['React', 'Next.js', 'Node.js', 'PostgreSQL', 'Arc', 'Smart Contracts', 'Drizzle'],
    tags: ['Identity', 'Credentials', 'Arc', 'Founder Tools'],

    metrics: [],

    image: '/projects/arc-pass/cover.png',
    hasRealImage: true,
    logo: '/logos/ArcPass.png',
    video: {
      src: '/projects/arc-pass/walkthrough.mp4',
      poster: '/projects/arc-pass/poster.jpg',
      caption:
        'Claiming a pass: username check, eligibility against real onchain activity, then the issued Founder Pass credential.',
    },
    links: {
      live: 'https://arc.webcoinlabs.com',
      extra: [{ label: 'Webcoin Labs', href: 'https://webcoinlabs.com' }],
    },
  },

  {
    slug: 'arcpay',
    tier: 'featured',
    title: 'ArcPay',
    subtitle: 'Stablecoin Payment Infrastructure',
    status: 'LIVE',
    year: '2025',
    oneLiner:
      'Developer-first stablecoin payment infrastructure for merchants and applications — payment links, verification, settlement tracking and receipts behind one API.',

    problem: `Accepting stablecoins sounds simple until you build it. You need to watch chains for confirmations, handle a customer paying twice or paying the wrong amount, produce a receipt someone's accountant will accept, reconcile settlement, and expose all of it to a merchant who does not want to think about any of it. Most teams rebuild that whole stack badly, in-house.`,

    whyIBuiltIt: `I wanted to understand payment infrastructure properly, and reading about it does not work. Building the boring parts — idempotency, verification, reconciliation — is what actually teaches you why payment systems are shaped the way they are.`,

    whatIBuilt: `A payment gateway with the developer surface a payments product needs: idempotent APIs so a retried request never charges twice, on-chain transaction verification, settlement tracking, payment receipts, payment links and QR flows, and a merchant dashboard that makes the state of every payment legible.`,

    flow: [
      'Merchant creates a payment intent',
      'Customer pays via link, QR or direct transfer',
      'On-chain verification confirms amount and recipient',
      'Idempotency key resolves duplicates and retries',
      'Settlement tracked and receipt issued',
      'Merchant dashboard reflects final state',
    ],

    myRole: [
      'End-to-end product and engineering',
      'API design — idempotency and verification model',
      'Merchant dashboard',
      'Circle ecosystem integration and listing',
    ],

    challenges: `Idempotency is the whole game and it is deceptively hard. A network retry, a double-submitted form and a genuine second purchase look nearly identical at the API boundary, and getting that wrong in a payments system is the one bug you cannot apologise your way out of.`,

    learned: `Payment infrastructure is mostly about what happens when things go wrong. The happy path took a fraction of the time; the rest was retries, partial payments, wrong amounts, chain reorgs and reconciliation — which is exactly why the category is defensible.`,

    tech: [
      'React',
      'Node.js',
      'Express',
      'PostgreSQL',
      'Supabase',
      'REST APIs',
      'Arc',
      'Tempo testnet',
      'x402',
      'CCTP',
      'Circle',
      'Stablecoins',
    ],
    tags: ['Stablecoins', 'Payments', 'Infrastructure', 'Circle'],

    metrics: [
      { label: 'Circle Alliance Directory', value: 'Listed' },
      { label: 'Categories', value: 'Bridge SDKs · Fintech · Payments' },
      {
        label: 'Early users',
        value: '250+',
        verified: false,
        note: 'From the brief; not corroborated elsewhere yet.',
      },
    ],

    image: '/projects/arcpay/cover.png',
    hasRealImage: true,
    logo: '/logos/ArcPay.jpg',
    video: {
      src: '/projects/arcpay/walkthrough.mp4',
      poster: '/projects/arcpay/poster.jpg',
      caption: 'A payment link created, paid and verified on-chain, then settled through the merchant dashboard.',
    },
    links: {
      live: 'https://www.arcpay.systems',
      repo: 'https://github.com/anshitraj/arc-pay-public',
    },
  },

  {
    slug: 'omniclaw',
    tier: 'featured',
    title: 'OmniClaw',
    subtitle: 'Payments Infrastructure for AI Agents',
    status: 'OPEN SOURCE',
    year: '2026',
    oneLiner:
      'Open-source infrastructure that lets autonomous agents pay for things without ever holding unrestricted access to a wallet.',

    problem: `To let an AI agent buy something, you currently hand it wallet access. That is the entire security model, and it is indefensible — one prompt injection, one hallucinated recipient, one loop that retries a transfer forty times, and the money is gone. Agents need to be able to spend without being trusted.`,

    whyIBuiltIt: `Agent commerce is going to happen whether or not the safety layer exists. I would rather the layer exist. Built it into a first-place finish at the Agentic Commerce on Arc hackathon, and kept going after.`,

    whatIBuilt: `A payment execution layer that sits between the agent and the money. Policies are enforced outside the model: spending limits, recipient allowlists and validation, rate limits, agent identity, and transaction policies the agent cannot talk its way past. The agent expresses intent; the infrastructure decides whether that intent is permitted.`,

    flow: [
      'Agent expresses a payment intent',
      'Agent identity resolved and authenticated',
      'Transaction policy evaluated — limits, rate, recipient',
      'Recipient validated against allowlist',
      'Payment routed via x402 / CCTP',
      'Execution through developer-controlled wallet',
      'Result returned to the agent with an audit trail',
    ],

    myRole: [
      'Payment execution architecture',
      'Policy and guardrail design',
      'Frontend architecture and dashboard UI',
      'MCP server integration',
      'Open-source maintenance and developer support',
    ],

    challenges: `Guardrails have to be deterministic. Anything enforced by prompting the model is not a guardrail, it is a suggestion — so every limit lives outside the agent, in code that cannot be argued with.`,

    learned: `The interesting constraint in agent payments is not cryptographic, it is authorisation design. "What is this agent allowed to do, on whose behalf, up to what limit, for how long" is the whole product.`,

    tech: [
      'x402',
      'CCTP',
      'Circle Developer Controlled Wallets',
      'MCP',
      'TypeScript',
      'React',
      'Node.js',
      'AI Agents',
      'FastAPI',
    ],
    tags: ['Agentic AI', 'Payments', 'Infrastructure', 'Open Source'],

    metrics: [
      { label: 'Test transactions', value: '100+' },
      { label: 'Developer feedback', value: '50+' },
      { label: 'Google Cloud credits won', value: '$20,000' },
      { label: 'GitHub stars on the team repo', value: '570' },
      {
        label: 'Usage',
        value: '3,000+',
        verified: false,
        note: 'Brief cited both 3,000+ and 5,000+. Needs one source.',
      },
    ],

    image: '/projects/omniclaw/cover.png',
    hasRealImage: true,
    logo: '/logos/omniclaw.jpg',
    video: {
      src: '/projects/omniclaw/walkthrough.mp4',
      poster: '/projects/omniclaw/poster.jpg',
      caption:
        'An agent negotiating and settling a paid API call over Telegram — price, endpoint and spend policy set from chat, executed through OmniClaw.',
    },
    links: {
      live: 'https://omniclaw.ai',
      repo: 'https://github.com/omnuron/omniclaw',
      extra: [{ label: 'Hackathon build', href: 'https://ai-agent-dashboard-two.vercel.app' }],
    },
  },

  {
    slug: 'agentic-api-economy',
    tier: 'featured',
    title: 'Agentic API Economy',
    subtitle: 'Machine-to-Machine Micropayments for AI Agents',
    status: 'LIVE',
    year: '2026',
    oneLiner:
      'A full-stack agentic economy demo that makes machine-to-machine micropayments feel like a conversation — type a request, and an agent plans, pays and answers autonomously.',

    problem: `Traditional on-chain gas fees (~$0.005/tx) would consume 40%+ of a sub-cent API call, which makes per-action pricing economically impossible. Without a way to make each nanopayment cheap enough, AI agents can't pay for API access one call at a time — they're stuck with flat subscriptions instead of paying only for what they use.`,

    whyIBuiltIt: `Nanopayments are the only viable pricing model for per-action AI commerce, and I wanted to prove it end to end rather than argue it in the abstract. Built this at the second lablab.ai hackathon I took part in, on the Agent Builder / Internet of Agents track.`,

    whatIBuilt: `A user types a natural-language request — "get the latest tweets from @elonmusk" or "compare ETH and BTC this week" — and the system does the rest autonomously: an LLM planner routes the request to the right paid API skill, OmniClaw's policy engine enforces spending guards (budget, rate limit, recipient allowlist), the selected endpoint is inspected for its x402 payment requirements, Circle Gateway signs an EIP-3009 off-chain authorization and settles the nanopayment on Arc, and the raw API response is streamed back through an LLM that formats it into a clean, readable answer. Every step is visualised in a real-time execution trace in the UI. Circle Gateway batches EIP-3009 authorizations into amortised on-chain settlements, cutting effective per-payment overhead to under $0.0001 and unlocking genuine per-query pricing at scale. Skills supported at launch: Twitter Autopilot, Multi-Source Search, YouTube SERP, Crypto Market Data, Prediction Markets, and MarketPulse — all monetised at the API level via x402 on Arc Testnet.`,

    flow: [
      'User types a natural-language request',
      'LLM planner routes it to the right paid API skill',
      "OmniClaw's policy engine enforces spending guards — budget, rate limit, recipient allowlist",
      'Endpoint inspected for its x402 payment requirements',
      'Circle Gateway signs an EIP-3009 off-chain authorization',
      'Nanopayment settles on Arc',
      'Raw API response streamed back through an LLM and formatted into a clean answer',
    ],

    myRole: [
      'Built with a teammate at the lablab.ai Agent Builder hackathon',
      'Payment policy and nanopayment integration — OmniClaw, Circle Gateway, x402, Arc',
      'Real-time execution trace UI',
    ],

    challenges: `Making per-action pricing real, not just plausible. Gas fees alone would eat almost half of a sub-cent API call, so the whole design has to route through Circle Gateway's batched EIP-3009 authorizations instead of naive per-call settlement, or the economics never work.`,

    learned: `The interesting part isn't the LLM planning — it's the payment layer underneath it. Per-action AI commerce lives or dies on whether the settlement cost is negligible next to the price of the action itself.`,

    tech: [
      'Next.js 15',
      'React',
      'TypeScript',
      'TailwindCSS',
      'shadcn/ui',
      'Featherless',
      'Qwen3',
      'OmniClaw',
      'Circle Gateway',
      'x402',
      'Arc',
      'EIP-3009',
    ],
    tags: ['Agentic AI', 'Payments', 'Hackathon', 'Infrastructure'],

    metrics: [
      { label: 'Hackathon', value: 'lablab.ai — Agent Builder track' },
      { label: 'Track', value: 'The Internet of Agents' },
    ],

    image: '/projects/agentic-api-economy/cover.png',
    hasRealImage: true,
    video: {
      src: '/projects/agentic-api-economy/walkthrough.mp4',
      poster: '/projects/agentic-api-economy/poster.jpg',
      caption:
        'A natural-language request planned, paid for via Circle Gateway and x402, and answered — with the full execution trace visible.',
    },
    links: {
      live: 'https://arc-agentic-economy-hackathon.vercel.app/',
      extra: [
        {
          label: 'Presentation',
          href: 'https://storage.googleapis.com/lablab-static-eu/presentations/submissions/b7tezjt9rksl2crcj6creg2n/b7tezjt9rksl2crcj6creg2n-1777164514431_j5pck1usbbq488az6xpsmebu.pdf',
        },
        { label: 'Team repo (GitHub)', href: 'https://github.com/ahmadghoniem/arc-agentic-economy-hackathon' },
      ],
    },
  },

  {
    slug: 'mini-cast-store',
    tier: 'featured',
    title: 'Mini Cast Store',
    subtitle: 'Mini-App Marketplace',
    status: 'CLOSED',
    year: '2025',
    oneLiner:
      'A marketplace for Base and Farcaster mini-apps — developer submission, review, moderation and discovery, shipped end to end.',

    problem: `Mini-apps had developers building them and users who wanted them, and no reliable place where those two met. Discovery happened through whichever post got traction that day, which is a terrible distribution mechanism for the developer and a worse one for the user.`,

    whyIBuiltIt: `A marketplace is one of the few products where you can test the whole loop quickly: get developers to submit, review what comes in, make it findable, see if anyone returns. It answers real questions about supply and demand within a week.`,

    whatIBuilt: `The full marketplace loop — developer submission flow, an app review queue with moderation, a discovery surface, and the marketplace itself. Launched to 1,500+ signups in the first week with 25+ developers listing apps.`,

    flow: [
      'Developer submits a mini-app',
      'Submission enters the review queue',
      'Moderation and approval',
      'App published to discovery',
      'Users browse, install and return',
    ],

    myRole: [
      'End-to-end product and engineering',
      'Developer onboarding flow',
      'Review and moderation tooling',
      'Launch and growth',
    ],

    challenges: `Cold-start on both sides at once. Developers will not submit to an empty marketplace and users will not browse an empty catalogue, so the first two weeks were almost entirely manual developer outreach rather than product work.`,

    learned: `Retention exposed the real problem immediately: signups were easy and coming back was not. 1,500 signups against 150 daily actives is the number that tells you what to build next.`,

    tech: ['React', 'Next.js', 'Node.js', 'PostgreSQL', 'Supabase', 'Base', 'Farcaster'],
    tags: ['Marketplace', 'Base', 'Farcaster', 'Consumer'],

    metrics: [
      { label: 'Signups, week one', value: '1,500+' },
      { label: 'Daily active users', value: '150' },
      { label: 'Developers onboarded', value: '25+' },
    ],

    image: '/projects/mini-cast-store/cover.png',
    hasRealImage: true,
    links: {
      repo: 'https://github.com/anshitraj/farcaster-base-hub',
    },
  },

  {
    slug: 'artyug',
    tier: 'featured',
    title: 'Artyug',
    subtitle: 'NFC-Verified Art Marketplace',
    status: 'LIVE',
    year: '2026',
    oneLiner:
      'Physical artwork with digital provenance — a Flutter marketplace where an NFC tag on the canvas resolves to on-chain proof of who owns it.',

    problem: `Provenance for physical art is paperwork. A certificate of authenticity is a piece of card that can be forged, lost, or separated from the work it describes, and once a piece changes hands twice the chain of ownership is usually just somebody's word.`,

    whyIBuiltIt: `I wanted to prove I could build a consumer product that takes real money from real people, not only infrastructure other developers consume. Art was a good test because the verification problem is genuine rather than invented.`,

    whatIBuilt: `A mobile-first marketplace in Flutter with an NFC tag embedded in the physical piece. Tapping it resolves ownership against Solana, so provenance stays attached to the artwork itself rather than to a document. Artists list work, buyers pay with real money, and ownership transfers are verifiable after the sale.`,

    myRole: [
      'Flutter mobile application',
      'NFC verification flow',
      'Solana ownership verification',
      'Artist onboarding and listings',
      'Real-money payment integration',
    ],

    challenges: `NFC behaves differently across Android devices and the failure modes are all physical — tag placement, read range, what happens when the tag is damaged. None of that shows up until you are holding an actual canvas.`,

    learned: `Consumer products live or die on the first thirty seconds. Artists did not care about Solana at all; they cared whether listing a piece took two minutes or twenty. The verification was the point of the product and never the reason anyone used it.`,

    tech: ['Flutter', 'Dart', 'NFC', 'Solana', 'Node.js', 'PostgreSQL'],
    tags: ['Consumer', 'Marketplace', 'NFC', 'Solana'],

    metrics: [
      { label: 'Revenue generated', value: '₹80,000' },
      { label: 'Artists onboarded', value: '20+' },
      { label: 'Students / users', value: '200+' },
      { label: 'Platform', value: 'Android + Web' },
    ],

    image: '/projects/artyug/cover.png',
    hasRealImage: true,
    logo: '/logos/Artyug.png',
    screenshots: [
      '/projects/artyug/screens/s1.jpeg',
      '/projects/artyug/screens/s2.jpeg',
      '/projects/artyug/screens/s3.jpeg',
      '/projects/artyug/screens/s4.jpeg',
      '/projects/artyug/screens/s5.jpeg',
      '/projects/artyug/screens/s6.jpeg',
    ],
    links: {
      live: 'https://artyug.art',
    },
  },

  // ─────────────────────────────────────────────────────────── SELECTED ──
  {
    slug: 'for-you',
    tier: 'selected',
    title: 'For You',
    subtitle: 'Time-Locked Birthday Scrapbook',
    status: 'LIVE',
    year: '2026',
    oneLiner:
      'A handmade vintage scrapbook that stays sealed until midnight in her timezone, then opens into a page-turning book of photographs, letters and hidden notes.',

    problem: `I wanted to build something for one person that felt made rather than generated — and put the source on GitHub without putting her name, her birthday or her photographs on GitHub with it.`,

    whatIBuilt: `A page-turning scrapbook with a wax seal that will not break before the moment it is supposed to. Spreads hold polaroids you can turn over, a timeline, a quiz, "open when…" letters and notes hidden in the margins. Every word, photo path and caption lives in one data file, so the whole book can be rewritten without touching a component.`,

    myRole: [
      'Full design and build',
      'Time-lock and timezone logic',
      'Privacy model — public repo, private contents',
      'Page-turn interactions and layout',
    ],

    challenges: `Keeping a public repository genuinely free of anything identifying. Her name, the date and the endearment come from environment variables with neutral fallbacks, and every photo and voice note is git-ignored by directory rather than by filename pattern — a glob that "should" match is one careless filename away from leaking. A fresh clone with no \`.env\` still builds and runs.`,

    learned: `The midnight unlock had to fire at *her* midnight, not the visitor's. Computing it against an IANA timezone rather than the browser's clock is a two-line difference that decides whether the thing works at all when someone opens it from another country.`,

    tech: ['React', 'TypeScript', 'Vite', 'CSS'],
    tags: ['Consumer', 'Craft', 'Interaction Design'],
    metrics: [{ label: 'Unlocks at', value: 'Midnight, her timezone' }],

    image: '/projects/girlfriend-birthday/cover.png',
    hasRealImage: true,
    links: {
      repo: 'https://github.com/anshitraj/girlfriend-birthday',
    },
  },

  {
    slug: 'riddlepay',
    tier: 'selected',
    title: 'RiddlePay',
    subtitle: 'Riddle-locked gifts on Base',
    status: 'CLOSED',
    year: '2025',
    oneLiner: 'A Base mini app for sending a friend a USDC or ETH gift they could claim by solving a riddle.',
    whatIBuilt: 'I built a gift link flow that let the sender write a riddle, fund the gift and share it. A correct answer unlocked the claim. An expiry let the sender recover an unclaimed gift.',
    myRole: ['Gift creation and claim flow', 'Wallet integration', 'Custom expiration settings'],
    tech: ['Base', 'ETH', 'USDC', 'ethers.js'],
    tags: ['Mini app', 'Payments'],
    metrics: [],
    image: '/projects/riddlepay/cover.png',
    hasRealImage: true,
    links: { repo: 'https://github.com/anshitraj/Riddlepay' },
  },

  {
    slug: 'artyug-verifier',
    tier: 'selected',
    title: 'Artyug Verifier',
    subtitle: 'NFC & QR Ownership Verification',
    status: 'LIVE',
    year: '2025',
    oneLiner:
      'The verification companion to Artyug — scan NFC or QR on a physical piece and confirm which wallet holds it on Solana.',
    whatIBuilt: `A standalone scanner so galleries and buyers can verify provenance without needing an Artyug account.`,
    myRole: ['Product and engineering', 'NFC and QR resolution', 'Solana ownership lookup'],
    tech: ['Solana', 'NFC', 'QR', 'React'],
    tags: ['Solana', 'NFC', 'Verification'],
    metrics: [{ label: 'Verification', value: 'NFC + QR + on-chain' }],
    image: '/projects/artyug-verifier/cover.png',
    hasRealImage: true,
    links: {
      live: 'https://artyuga-verifier.vercel.app',
      repo: 'https://github.com/anshitraj/artyuga-verifier',
    },
  },

  {
    slug: 'private-ledger-flow',
    tier: 'selected',
    title: 'Private Ledger Flow',
    subtitle: 'Encrypted Ledger on Zama FHEVM',
    status: 'ARCHIVED',
    year: '2025',
    oneLiner:
      'A financial ledger built on fully homomorphic encryption — compute over balances without ever decrypting them.',
    whatIBuilt: `An experiment in encrypted computation for financial state: balances and flows stay encrypted while remaining computable.`,
    myRole: ['Product and engineering', 'FHE integration'],
    learned: `FHE is real but the performance envelope decides the use case. Ledger state is a good fit; anything latency-sensitive is not.`,
    tech: ['Zama FHEVM', 'Solidity', 'React', 'TypeScript'],
    tags: ['FHE', 'Privacy', 'Cryptography'],
    metrics: [{ label: 'Focus', value: 'Encrypted computation' }],
    image: '/projects/private-ledger-flow/cover.png',
    hasRealImage: true,
    links: { repo: 'https://github.com/anshitraj/private-ledger-flow' },
  },

  {
    slug: 'dca-vault',
    tier: 'selected',
    title: 'DCA Vault',
    subtitle: 'Automated On-Chain Strategy',
    status: 'ARCHIVED',
    year: '2024',
    oneLiner:
      'Intent-level recurring allocation — set a strategy once and let the vault execute it on schedule under fixed constraints.',
    whatIBuilt: `A vault that turns a stated allocation strategy into scheduled on-chain execution with explicit limits.`,
    myRole: ['Product and engineering', 'Strategy execution logic'],
    tech: ['Solidity', 'React', 'Ethereum', 'Stablecoins'],
    tags: ['DeFi', 'Automation', 'Stablecoins'],
    metrics: [{ label: 'Strategy', value: 'Recurring DCA' }],
    image: '',
    hasRealImage: false,
    links: {},
  },

  {
    slug: 'kreatorboard',
    tier: 'selected',
    title: 'Kreatorboard',
    subtitle: 'Creator Analytics Dashboard',
    status: 'ARCHIVED',
    year: '2024',
    oneLiner:
      'Campaign and collaboration tracking for creator networks — built because I was running a 1,500-person KOL network out of spreadsheets.',
    whatIBuilt: `A dashboard for tracking campaigns, creator relationships and performance across an ecosystem network.`,
    myRole: ['Product and engineering', 'Analytics model'],
    tech: ['React', 'Node.js', 'PostgreSQL'],
    tags: ['Analytics', 'Creators', 'Dashboards'],
    metrics: [{ label: 'Built for', value: '1,500+ creator network' }],
    image: '',
    hasRealImage: false,
    links: {
      repo: 'https://github.com/anshitraj/Kreatorboard-draft',
      extra: [{ label: 'Demo build', href: 'https://github.com/anshitraj/Kreatorboard-Demo' }],
    },
  },

  {
    slug: 'solmint',
    tier: 'selected',
    title: 'SolMint',
    subtitle: 'Solana Token Launchpad',
    status: 'OPEN SOURCE',
    year: '2025',
    oneLiner:
      'A launchpad that mints an SPL token with full metadata from the browser — no CLI, no separate metadata upload.',
    problem: `Minting an SPL token with proper metadata meant stitching together CLI commands, a metadata upload and a separate Metaplex call. Every guide skipped a step, and the failure mode was a live token with no name and no image.`,
    whatIBuilt: `A browser launchpad that takes the whole path — mint, metadata, upload, authority handling — and makes it one form.`,
    myRole: ['Product and engineering', 'Metaplex metadata integration', 'Wallet flow'],
    learned: `The metadata step is where everyone gives up, so that is the step worth owning. Most of what this repo got came from being the version that actually finishes the job.`,
    tech: ['React', 'Solana', 'Web3.js', 'Metaplex', 'JavaScript'],
    tags: ['Solana', 'Developer Tools', 'Open Source'],
    metrics: [{ label: 'GitHub stars', value: '8' }],
    image: '',
    hasRealImage: false,
    links: {
      repo: 'https://github.com/anshitraj/Solana-Token-Launchpad-With-MetaData',
      extra: [
        { label: 'Minimal version', href: 'https://github.com/anshitraj/Solana-Token-Launchpad' },
      ],
    },
  },

  {
    slug: 'arcguild',
    tier: 'selected',
    title: 'ArcGuild',
    subtitle: 'Guild & Campaign Engine for Arc',
    status: 'BUILDING',
    year: '2026',
    oneLiner:
      'A guild and marketing-programme generator for teams building on Arc — campaigns, quests and contributor tracking in one place.',
    whatIBuilt: `The campaign layer under ecosystem growth work: generate a programme, track contributors, and measure what the campaign actually moved.`,
    myRole: ['Product and engineering', 'Campaign mechanics'],
    tech: ['TypeScript', 'React', 'Arc'],
    tags: ['Growth', 'Arc', 'Community'],
    metrics: [],
    image: '',
    hasRealImage: false,
    links: { repo: 'https://github.com/anshitraj/arcguild' },
  },

  // ────────────────────── EXPERIMENTS ──
  {
    slug: 'fhe-donation-pot',
    tier: 'experiment',
    title: 'FHE Donation Pot',
    subtitle: 'Privacy-preserving donations',
    status: 'LIVE',
    year: '2025',
    oneLiner:
      'A donation pot where individual amounts stay encrypted on Zama FHEVM while the total stays verifiable.',
    tech: ['Zama FHEVM', 'TFHE', 'Next.js', 'Hardhat', 'Solidity'],
    tags: ['FHE', 'Privacy'],
    metrics: [],
    image: '',
    hasRealImage: false,
    links: {
      live: 'https://fhe-doantion-pot.vercel.app',
      repo: 'https://github.com/anshitraj/fhe-doantion-pot',
    },
  },

  {
    slug: 'base-developer-gpt',
    tier: 'experiment',
    title: 'Base Developer GPT',
    subtitle: 'LLM reference for Base & Farcaster mini-apps',
    status: 'OPEN SOURCE',
    year: '2025',
    oneLiner:
      'A curated reference for building Base and Farcaster mini-apps, published as a custom GPT after explaining the same setup one time too many.',
    tech: ['LLMs', 'Base', 'Farcaster'],
    tags: ['Developer Tools', 'AI'],
    metrics: [],
    image: '',
    hasRealImage: false,
    links: {
      repo: 'https://github.com/anshitraj/Base-GPT-llms',
      extra: [
        {
          label: 'Custom GPT',
          href: 'https://chatgpt.com/g/g-692490df4ccc81918ac08b91d1da95af-base-developer-gpt',
        },
      ],
    },
  },

  {
    slug: 'solana-devnet-faucet',
    tier: 'experiment',
    title: 'Solana Devnet Faucet',
    subtitle: 'Devnet SOL without the hunt',
    status: 'OPEN SOURCE',
    year: '2025',
    oneLiner: 'A small faucet for requesting devnet SOL, built because the public ones kept failing.',
    tech: ['TypeScript', 'Solana', 'React'],
    tags: ['Solana', 'Developer Tools'],
    metrics: [],
    image: '',
    hasRealImage: false,
    links: { repo: 'https://github.com/anshitraj/Solana-Devnet-Faucet' },
  },

  {
    slug: 'ai-accountant',
    tier: 'experiment',
    title: 'AI Accountant',
    subtitle: 'Bookkeeping assistant',
    status: 'ARCHIVED',
    year: '2026',
    oneLiner: 'An assistant that reads transactions and does the categorising nobody wants to do.',
    tech: ['TypeScript', 'LLMs'],
    tags: ['AI', 'Fintech'],
    metrics: [],
    image: '',
    hasRealImage: false,
    links: { repo: 'https://github.com/anshitraj/ai-accountant' },
  },

  {
    slug: 'arcgpt',
    tier: 'experiment',
    title: 'ArcGPT',
    subtitle: 'Assistant for Arc workflows',
    status: 'ARCHIVED',
    year: '2025',
    oneLiner: 'An agent-style assistant that surfaces Arc workflows and payment context conversationally.',
    tech: ['LLMs', 'React', 'Node.js'],
    tags: ['Agentic AI', 'Developer Tools'],
    metrics: [],
    image: '',
    hasRealImage: false,
    links: {},
  },

  {
    slug: 'email-multi-sender',
    tier: 'experiment',
    title: 'Email Multi Sender',
    subtitle: 'Outreach automation utility',
    status: 'ARCHIVED',
    year: '2024',
    oneLiner: 'A bulk outreach tool built for founder intros and campaign follow-ups without fighting a CRM.',
    tech: ['Node.js', 'React'],
    tags: ['Automation', 'Operator Tooling'],
    metrics: [],
    image: '',
    hasRealImage: false,
    links: {},
  },

  {
    slug: 'gh-timeline',
    tier: 'experiment',
    title: 'GH Timeline',
    subtitle: 'GitHub activity helper',
    status: 'ARCHIVED',
    year: '2024',
    oneLiner: 'An opinionated view of GitHub activity across repos, minus the default notification noise.',
    tech: ['TypeScript', 'GitHub API'],
    tags: ['Developer Tools', 'GitHub'],
    metrics: [],
    image: '',
    hasRealImage: false,
    links: {},
  },
];

export const featuredProjects = projects.filter((p) => p.tier === 'featured');
export const selectedProjects = projects.filter((p) => p.tier === 'selected');
export const experimentProjects = projects.filter((p) => p.tier === 'experiment');

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

/** Shown in the "Currently Building" strip directly under the hero. */
export const CURRENTLY_BUILDING = [algebra.slug, railor.slug, 'webcoin-labs', 'arc-pass'] as const;

/**
 * Narrow a project down to the fields the media components render.
 *
 * They are client components, so anything handed to them lands in the page's
 * RSC payload. Passing the full project put unverified metric values and their
 * internal notes into the HTML source; this keeps them server-side.
 */
export function toMedia(p: Project) {
  return {
    title: p.title,
    subtitle: p.subtitle,
    image: p.image,
    hasRealImage: p.hasRealImage,
    video: p.video,
  };
}
