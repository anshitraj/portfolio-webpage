import { POSTS } from './receipts';

/**
 * My own posts on X, word for word. Counts were read from the post itself on
 * the date in CHECKED_ON and only ever go up, so an old number is never too high.
 */
export type Post = {
  href: string;
  text: string;
  /** India time, as X shows it to me. */
  when: string;
  views: string;
  replies: number;
  reposts: number;
  likes: number;
  bookmarks: number;
  image?: { src: string; width: number; height: number; alt: string; duration?: string };
};

export const AUTHOR = { name: 'Rishu', handle: '@SolRishu', avatar: '/posts/avatar.webp' };

export const POST = {
  launch: {
    href: POSTS.launch,
    text: 'introducing whowillfund.me\n\ndiscover grants, fellowships, accelerators & VCs you never knew existed\n\njust enter your domain or describe your idea\n\ny combinator, a16z, thiel fellowship, openai and 1000+ more',
    when: '9:25 PM · Dec 27, 2026', views: '129.6K', replies: 84, reposts: 141, likes: 2158, bookmarks: 2986,
    image: { src: '/posts/launch.webp', width: 800, height: 450, alt: 'First frame of the launch film: a close-up of a painted eye with an editing frame drawn around it.', duration: '0:29' },
  },
  buyers: {
    href: POSTS.buyers,
    text: '20 founders bought lifetime access to whowillfund.me in under 24 hours\n\nwe got 2 more customers while i was typing this 😭\n\ni’ve opened 5 more spots',
    when: '12:49 PM · Dec 28, 2026', views: '1,253', replies: 4, reposts: 2, likes: 20, bookmarks: 5,
    image: { src: '/posts/customers.webp', width: 800, height: 542, alt: 'Dodo Payments chart: 22 new customers.' },
  },
  revenue: {
    href: POSTS.revenue,
    text: 'whowillfund.me hit $500 in revenue in just 24 hours\n\nalso shipped\n> 150+ new funding programs\n> founder residency listings\n> revamped email alerts\n> remaining spots for select programs',
    when: '12:48 AM · Dec 29, 2026', views: '2,258', replies: 8, reposts: 1, likes: 34, bookmarks: 23,
    image: { src: '/posts/revenue.webp', width: 732, height: 354, alt: 'Payment notifications: WWfund just crossed $500 in revenue.' },
  },
  followUp: {
    href: POSTS.followUp,
    text: 'startup founders thank me later\n\nwhowillfund.me',
    when: '5:20 PM · Dec 28, 2026', views: '18.5K', replies: 8, reposts: 20, likes: 138, bookmarks: 197,
  },
  threeHours: {
    href: 'https://x.com/SolRishu/status/2137280368013349156',
    text: 'wtf, we crossed $100 in 3 hours 😭\n\nto everyone who subscribed, thank you and to everyone who didn’t but still checked us out, thank you too 🫶',
    when: '1:42 AM · Dec 28, 2026', views: '5,137', replies: 11, reposts: 2, likes: 63, bookmarks: 17,
  },
  firstSale: {
    href: 'https://x.com/SolRishu/status/2136592960942993606',
    text: 'wtf i haven’t even launched my product yet and i’ve already made my first sale 😭\n\ncha-ching 💸',
    when: '4:10 AM · Dec 26, 2026', views: '4,386', replies: 30, reposts: 1, likes: 84, bookmarks: 10,
  },
  railor: {
    href: POSTS.railor,
    text: 'if you receive international payments, thank me later\n\nrailor.xyz',
    when: '10:36 AM · Dec 11, 2026', views: '46.6K', replies: 18, reposts: 25, likes: 302, bookmarks: 434,
  },
  railorLaunch: {
    href: POSTS.railorLaunch,
    text: 'Introducing Railor: the skyscanner for global money transfer\n\nCompare international money transfers like you compare flights — 400+ providers, real rates, fees & what actually arrives',
    when: '7:41 PM · Dec 2, 2026', views: '6,183', replies: 6, reposts: 18, likes: 46, bookmarks: 16,
    image: { src: '/posts/railor.webp', width: 800, height: 450, alt: 'First frame of the Railor launch film.', duration: '1:38' },
  },
  visitors: {
    href: POSTS.railorVisitors,
    text: 'yay, just crossed 4k+ visitors on railor\n\nik this isn’t a big achievement for many but for me it is',
    when: '11:29 PM · Dec 12, 2026', views: '641', replies: 0, reposts: 1, likes: 9, bookmarks: 1,
    image: { src: '/posts/visitors.webp', width: 900, height: 509, alt: 'Railor web analytics for seven days: 3.99K visitors, up from 150.' },
  },
} satisfies Record<string, Post>;
