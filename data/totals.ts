import type { LogoId } from './logos';
import { POST, type Post } from './posts';
import { POSTS } from './receipts';

/**
 * The only sums on the site. Every part is printed under its total, so nobody
 * has to take the big number on trust. A part with `proof` links to it.
 */
type Part = { label: string; value: string; proof?: string; /** Already counted in the part above. */ within?: true; logo: LogoId };
export type Total = { value: string; label: string; parts: Part[] };

const PROFILE = 'https://x.com/SolRishu';

const POSTS_COUNTED: Post[] = Object.values(POST);

/** "46.6K" and "6,183" both mean a number of views. */
const views = (posts: Post[]) =>
  posts.reduce((sum, { views: v }) => sum + (v.endsWith('K') ? Number(v.slice(0, -1)) * 1000 : Number(v.replace(',', ''))), 0);
/** Rounded down, so the total is never more than its parts. */
const thousands = (n: number) => `${Math.floor(n / 1000)}K`;

export const TOTALS: [Total, Total] = [
  {
    // Rupees are not converted. The client figure alone passes 200K, hence the plus.
    value: '$200K+',
    label: 'revenue generated',
    parts: [
      { label: 'For clients, through Webcoin Labs', value: '$200K', logo: 'webcoin' },
      { label: 'Personal: whowillfund.me, first 24 hours', value: '$550', proof: POSTS.revenue, logo: 'whowillfund' },
      { label: 'Personal: Artyug, art marketplace', value: '₹80,000', logo: 'artyug' },
    ],
  },
  {
    // Both parts are Anshit's own estimates, given 29 Dec 2026. The posts are
    // already inside the personal figure, so they are not added again.
    value: '5.5M+',
    label: 'views generated',
    parts: [
      { label: 'For clients, from founder events since 2021', value: '5M+', logo: 'webcoin' },
      { label: 'Personal: Railor, whowillfund.me, Webcoin Labs and others', value: '500K+', logo: 'x' },
      { label: `Of those, on ${POSTS_COUNTED.length} posts on X`, value: thousands(views(POSTS_COUNTED)), proof: PROFILE, within: true, logo: 'x' },
    ],
  },
];
