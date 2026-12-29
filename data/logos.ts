/**
 * Logos printed beside numbers. Every one stands for something the line really
 * names: the place that counted it, the company behind it, or the coin itself.
 *
 * `fill` covers the whole tile, for marks that already are a square.
 * `tile` is the brand's own background, for marks drawn in one colour.
 */
type Logo = { name: string; src: string; tile?: string; fill?: true };

export const LOGOS = {
  github: { name: 'GitHub', src: '/brands/github.svg' },
  fork: { name: 'Forks', src: '/brands/fork.svg' },
  // MIT has no licence logo of its own. This is the body that approves it.
  osi: { name: 'Open Source Initiative', src: '/brands/osi.svg' },
  google: { name: 'Google', src: '/brands/google.svg' },
  googleCloud: { name: 'Google Cloud', src: '/brands/google-cloud.svg' },
  mcp: { name: 'Model Context Protocol', src: '/brands/mcp.svg' },
  x: { name: 'X', src: '/brands/x.svg' },
  javascript: { name: 'JavaScript', src: '/brands/javascript.svg', fill: true },
  python: { name: 'Python', src: '/brands/python.svg' },
  excel: { name: 'Excel', src: '/brands/excel.svg' },

  usdc: { name: 'USDC', src: '/brands/usdc.svg' },
  eurc: { name: 'EURC', src: '/brands/eurc.svg' },
  arc: { name: 'Arc', src: '/brands/arc.png', tile: '#1b3158', fill: true },
  base: { name: 'Base', src: '/brands/base.svg', tile: '#0052ff', fill: true },
  solana: { name: 'Solana', src: '/brands/solana.svg', tile: '#0e0e14', fill: true },
  circle: { name: 'Circle', src: '/brands/circle.svg', tile: '#0c0d0c' },

  wise: { name: 'Wise', src: '/brands/wise.svg', tile: '#9fe870' },
  paypal: { name: 'PayPal', src: '/brands/paypal.svg' },
  westernUnion: { name: 'Western Union', src: '/brands/western-union.svg', tile: '#ffdd00' },
  us: { name: 'United States', src: '/brands/us.svg', fill: true },
  philippines: { name: 'Philippines', src: '/brands/ph.svg', fill: true },
  india: { name: 'India', src: '/brands/in.svg', fill: true },

  yc: { name: 'Y Combinator', src: '/brands/y-combinator.svg', fill: true },
  speedrun: { name: 'a16z speedrun', src: '/brands/a16z-speedrun.png', fill: true },
  techstars: { name: 'Techstars', src: '/brands/techstars.png', fill: true },

  railor: { name: 'Railor', src: '/projects/railor/mark.png', fill: true },
  railorPay: { name: 'Railor Pay', src: '/logos/ArcPay.jpg', fill: true },
  omniclaw: { name: 'OmniClaw', src: '/logos/omniclaw.jpg', fill: true },
  whowillfund: { name: 'whowillfund.me', src: '/brands/whowillfund.svg' },
  algebra: { name: 'Algebra', src: '/brands/algebra.svg', fill: true },
  tallythis: { name: 'TallyThis', src: '/brands/tallythis.svg', fill: true },
  webcoin: { name: 'Webcoin Labs', src: '/logos/webcoinlabs.jpg', fill: true },
  arcpass: { name: 'Arc Pass', src: '/brands/arcpass.webp', fill: true },
  artyug: { name: 'Artyug', src: '/brands/artyug.webp', fill: true },
  minicast: { name: 'Mini Cast Store', src: '/logos/minicast.jpg', fill: true },

  ledger: { name: 'Ledger', src: '/logos/ledger.jpg', fill: true },
  zama: { name: 'Zama', src: '/logos/zama.svg', fill: true },
  altava: { name: 'ALTAVA', src: '/logos/altava.jpg', fill: true },
  monsterra: { name: 'Monsterra', src: '/logos/monsterra-full.webp', fill: true },
  corite: { name: 'Corite', src: '/brands/corite.png' },
  daomaker: { name: 'DAO Maker', src: '/logos/daomaker.jpg', fill: true },
  binance: { name: 'Binance', src: '/logos/binance.jpg', fill: true },
  mexc: { name: 'MEXC', src: '/brands/mexc.svg' },
  gate: { name: 'Gate.io', src: '/brands/gate-io.svg' },
  huma: { name: 'Huma Finance', src: '/logos/huma.png', fill: true },
  solv: { name: 'Solv', src: '/brands/solv.svg' },
  acid: { name: 'Acid Rainbow', src: '/logos/acid.jpg', fill: true },
  htx: { name: 'HTX', src: '/logos/htx.jpg', fill: true },
  raydium: { name: 'Raydium', src: '/logos/raydium.jpg', fill: true },
  stealth: { name: 'Stealth startup', src: '/brands/stealth.png', fill: true },

  wallet: { name: 'Your wallet', src: '/brands/wallet.svg' },
  lock: { name: 'Private', src: '/brands/lock.svg' },
  agent: { name: 'AI agents', src: '/brands/bot.svg' },
} satisfies Record<string, Logo>;

export type LogoId = keyof typeof LOGOS;
