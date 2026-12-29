import type { LedgerEntry } from './ledger';
import type { LogoId } from './logos';
import { POST, type Post } from './posts';

/** One card on the rolling wall. Every card opens the page that proves it. */
export type WallCard =
  | { kind: 'post'; post: Post }
  | { kind: 'photo'; src: string; width: number; height: number; alt: string; title: string; note: string; href: string; logos: LogoId[] }
  | { kind: 'entry'; id: LedgerEntry['id'] };

const post = (id: keyof typeof POST): WallCard => ({ kind: 'post', post: POST[id] });
const entry = (id: string): WallCard => ({ kind: 'entry', id });
const photo = (card: Omit<Extract<WallCard, { kind: 'photo' }>, 'kind'>): WallCard => ({ kind: 'photo', ...card });

/** Three rolls: the first goes up, the second down, the third up. Phones show the first two. */
export const WALL: [WallCard[], WallCard[], WallCard[]] = [
  [
    post('launch'),
    entry('pr-ledger'),
    photo({ src: '/gallery/agentic-commerce-winners.jpeg', width: 826, height: 628, alt: 'The Gemini winners slide at Agentic Commerce on Arc, naming OmniAgentPay first.', title: '1st place, Google track', note: 'Agentic Commerce on Arc, San Francisco', href: '/gallery#agentic-commerce-sf', logos: ['google'] }),
    post('firstSale'),
    entry('pr-zstd'),
    post('visitors'),
    entry('omniclaw-stars'),
  ],
  [
    post('revenue'),
    entry('pr-cares'),
    post('railor'),
    photo({ src: '/gallery/circle-alliance.png', width: 1301, height: 860, alt: 'The ArcPay page in the Circle Alliance Directory.', title: 'Listed by Circle', note: 'Circle Alliance Directory', href: '/gallery#circle-alliance-listing', logos: ['circle'] }),
    post('threeHours'),
    entry('pr-blindpay'),
    entry('x-webcoin'),
    post('buyers'),
  ],
  [
    photo({ src: '/gallery/agentic-commerce-sf.jpeg', width: 864, height: 423, alt: 'The stage at Agentic Commerce on Arc.', title: '$20,000 in Google Cloud credits', note: 'Won with OmniAgentPay, January 2026', href: '/gallery#agentic-commerce-sf', logos: ['google'] }),
    post('railorLaunch'),
    entry('pr-sentry'),
    post('followUp'),
    photo({ src: '/gallery/base-trading-ux-research.png', width: 1899, height: 897, alt: 'Feedback on the Base App trading flow.', title: 'Paid UX research for Base', note: 'Perpetuals trading flow', href: '/gallery#base-trading-ux-research', logos: ['base'] }),
    entry('pr-nevermined'),
    entry('trader'),
    photo({ src: '/gallery/ledger-n3xt-acceptance-redacted.png', width: 1174, height: 424, alt: 'Acceptance message from Ledger N3XT Build & Show.', title: 'Ledger N3XT, $100 prize', note: 'Ledger FailSafe, accepted entry', href: '/gallery#ledger-n3xt-build-show', logos: ['ledger'] }),
  ],
];
