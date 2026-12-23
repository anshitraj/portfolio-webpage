export const SITE = {
  name: 'Anshit Raj',
  shortName: 'Anshit Raj',
  initials: 'AR',
  role: 'Founding Engineer',
  /** Hero headline. Kept short enough to hold one line on desktop. */
  headline: 'I build payment infrastructure, agentic systems and zero-to-one fintech products.',
  /** Hero supporting line. */
  sub: 'Founding engineer building payment infrastructure, AI agents and fintech products.',
  availability: 'Open to high-ownership founding engineering roles',
  location: 'India · Open to remote',
  email: 'anshitraj7@gmail.com',
  calendar: 'https://calendar.app.google/ZsekN1Zz4s5A35x46',
  url: 'https://anshitraj.me',
  handle: 'anshitraj',
  socials: {
    github: 'https://github.com/anshitraj',
    linkedin: 'https://linkedin.com/in/anshitraj',
    x: 'https://x.com/solrishu',
  },
  /** Default fallback when a single resume URL is required. */
  resume: 'https://drive.google.com/file/d/1JoQyqU6rkQ98vizKbT2JlnZFqgOIJGQX/view?usp=drivesdk',
} as const;

/** Anchor targets on the Official page + the one real sub-route in the nav. */
export const NAV_LINKS = [
  { label: 'Work', href: '/#projects' },
  { label: 'Experience', href: '/#experience' },
  { label: 'About', href: '/#about' },
  { label: 'Outcomes', href: '/#proof' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'CVs', href: '/#resumes' },
  { label: 'Contact', href: '/#contact' },
] as const;

/** Section ids the scroll-spy watches, in document order. */
export const SECTION_IDS = [
  'home',
  'projects',
  'github',
  'about',
  'experience',
  'proof',
  'writing',
  'resumes',
  'contact',
] as const;

export const PHILOSOPHY = [
  { left: 'Shipping', right: 'Talking' },
  { left: 'Building', right: 'Tutorials' },
  { left: 'Products', right: 'Toy projects' },
  { left: 'Execution', right: 'Ideas' },
] as const;

/**
 * About — narrative, not a bullet list. Metrics deliberately live in the
 * Numbers section instead so this reads like a person, not a CV.
 */
export const ABOUT = {
  eyebrow: 'About',
  heading: 'I like working where engineering, product and business overlap.',
  body: [
    `I started out writing code for blockchain products because it was the fastest way to see something I built end up in someone else's hands. That pulled me sideways into the founder side of the table — sitting in fundraising conversations, wiring up partnerships, running growth for teams who had a good product and no distribution. I learned more about what makes software matter from those rooms than from any codebase.`,
    `What I kept noticing was that the interesting problem was never the app. It was the layer underneath: how money actually moves, how an agent proves it's allowed to spend, how a founder finds the right builder without sending two hundred cold DMs. So I moved toward infrastructure — AI agents, stablecoin rails, developer tools — and started building the parts that were missing.`,
    `The work I enjoy most has a shape to it. Take a problem nobody has framed properly yet, figure out what people actually need rather than what they said they wanted, build the first version fast, put it in front of real users, and let their behaviour tell you what to fix. Most of what I've shipped got meaningfully better only after the third contact with reality.`,
  ],
  pullQuote: `I'd rather ship something useful than spend months polishing something nobody needs.`,
} as const;

export const CONTACT = {
  heading: 'Building something difficult? I’m interested.',
  sub: 'Open to high-ownership startup roles across engineering, product, GTM, business development, partnerships and founder’s office.',
} as const;

export const SEO = {
  title: 'Anshit Raj — Founding Engineer',
  description:
    'Anshit Raj builds payment infrastructure and AI tools. Explore Algebra, Railor and his open source contributions to Zstandard, Ledger and Sentry.',
  keywords: [
    'Anshit Raj',
    'Founding Engineer',
    'AI Payments',
    'Algebra',
    'Railor',
    'Stablecoin Infrastructure',
    'Agentic AI',
    'Product Engineer',
    'Web3',
    'Fintech APIs',
    'Developer Tools',
  ],
} as const;
