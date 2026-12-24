import type { Tweet } from './types';

// Public excerpts and engagement snapshots from @SolRishu, 24 December 2026.
// Link to the source for media, full threads, and up-to-date counts.
export const tweets: (Tweet & { likes: number; reposts: number; replies: number })[] = [
  {
    id: '2131254364186759588',
    date: '2026-12-11',
    text: 'if you receive international payments, thank me later\n\nrailor.xyz',
    url: 'https://x.com/SolRishu/status/2131254364186759588',
    replies: 18, reposts: 25, likes: 303,
  },
  {
    id: '2118076739683508484',
    date: '2026-11-05',
    text: '…here’s how it operates:\n> you scan a shopkeeper’s upi qr\n> you authorize USDC for the payment\n> a third-party liquidity provider accepts…',
    url: 'https://x.com/SolRishu/status/2118076739683508484',
    replies: 52, reposts: 12, likes: 225,
  },
  {
    id: '2134623848045969494',
    date: '2026-12-20',
    text: 'which crypto card do you prefer',
    url: 'https://x.com/SolRishu/status/2134623848045969494',
    context: 'View cards on X',
    replies: 45, reposts: 14, likes: 96,
  },
  {
    id: '2082587335963844621',
    date: '2026-07-30',
    text: 'Guys it’s not over\n\n@moonpay just replied, am i dreaming 👀',
    url: 'https://x.com/SolRishu/status/2082587335963844621',
    replies: 8, reposts: 4, likes: 65,
  },
  {
    id: '2128129843875455156',
    date: '2026-12-02',
    text: 'Introducing Railor: the skyscanner for global money transfer\n\nCompare international money transfers like you compare flights…',
    url: 'https://x.com/SolRishu/status/2128129843875455156',
    context: 'Watch on X',
    replies: 5, reposts: 18, likes: 43,
  },
];
