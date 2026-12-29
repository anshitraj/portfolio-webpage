import 'server-only';
import { filmGroups } from '@/data/films';
import { LEDGER } from '@/data/ledger';
import { projects } from '@/data/projects';
import { RESUME_TRACKS } from '@/data/resumes';
import { SITE } from '@/data/site';
import { writing } from '@/data/writing';

export type SearchItem = { group: string; label: string; hint: string; href: string };

/**
 * Built on the server and passed down as plain rows, so unverified metrics and
 * their internal notes in data/projects.ts never reach the browser.
 */
export const searchIndex: SearchItem[] = [
  ...projects.map((p) => ({ group: 'Projects', label: p.title, hint: p.subtitle, href: `/projects/${p.slug}` })),
  ...LEDGER.map((e) => ({ group: 'Ledger', label: `${e.title}: ${e.amount}`, hint: e.detail, href: e.proof ?? '/#ledger' })),
  ...RESUME_TRACKS.flatMap((track) =>
    track.resumes.map((cv) => ({ group: 'CVs', label: `${cv.title} CV`, hint: cv.description, href: cv.href })),
  ),
  ...filmGroups.flatMap((group) =>
    group.films.map((film) => ({ group: 'Films', label: film.title, hint: `${group.label}, ${film.duration}`, href: '/gallery#films' })),
  ),
  ...writing.map((post) => ({ group: 'Writing', label: post.title, hint: post.excerpt, href: post.externalUrl ?? `/blog/${post.slug}` })),
  { group: 'Contact', label: 'Book a call', hint: 'Google Calendar', href: SITE.calendar },
  { group: 'Contact', label: 'Email', hint: SITE.email, href: `mailto:${SITE.email}` },
  { group: 'Contact', label: 'X', hint: '@SolRishu', href: SITE.socials.x },
  { group: 'Contact', label: 'GitHub', hint: '@anshitraj', href: SITE.socials.github },
  { group: 'Contact', label: 'LinkedIn', hint: 'in/anshitraj', href: SITE.socials.linkedin },
];
