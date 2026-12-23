# anshitraj.me

Personal site for Anshit Raj Yadav — product engineer working on AI agent infrastructure, stablecoin payments and developer tools.

Two modes, one dataset:

- **`/` — Official.** The default. Editorial, light-base, dense with proof. Built for founders, recruiters and engineering teams.
- **`/playground` — ANSHIT OS.** The same data reinterpreted as a builder operating system. Currently a working skeleton.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 3 · Motion · deployed on Vercel.

Everything is statically prerendered except two GitHub proxy routes, which use ISR.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run check    # tsc --noEmit
```

### GitHub contribution skyline

The homepage's `#github` section, immediately after Projects, renders real activity for `anshitraj` using the GitHub GraphQL contribution calendar. The initial 2D heatmap progressively rises into a 3D skyline as its top moves from 82% to 38% of the viewport, and reverses when scrolling up. The chart reserves a stable stage height so the camera transition does not move downstream sections. Visitors can also switch views manually. Reduced-motion users get a direct view change. Requests are made through `/api/github-contributions` and cached for one hour. Generated sample contributions are never used.

Set `GITHUB_TOKEN` in your local `.env.local` and in the hosting provider's **server-side** environment settings, then restart or redeploy. GitHub GraphQL requires authentication. Use a read-only token with the minimum permissions needed to read your profile contributions; this feature does not need repository write access. Do not prefix it with `NEXT_PUBLIC_`, paste it into chat, or commit it. The existing `.env` files are ignored by Git.

Without a valid token, visitors get a retry option and your GitHub profile link instead of fabricated statistics. Private contribution visibility follows the account's GitHub settings; no private repository names or code are requested by the calendar query.

## Content lives in `/data`

Both modes read the same files. Nothing about the portfolio is hardcoded in a component.

| File | Holds |
|---|---|
| `site.ts` | Name, headline, nav, about narrative, SEO defaults |
| `home.ts` | Homepage project order, technology links and selected merged pull requests |
| `projects.ts` | All projects + full case studies, tiered `featured` / `selected` / `experiment` |
| `experience.ts` | Roles, bullets, per-role metrics |
| `achievements.ts` | Achievement cards by category |
| `metrics.ts` | Hero strip + the Numbers section |
| `gallery.ts` | Build Log images |
| `skills.ts` | Grouped stack + "currently sharpening" |
| `writing.ts` | Blog posts (markdown) |
| `tweets.ts` | Static tweet cards |
| `resumes.ts` | Primary resume + role-specific variants |
| `education.ts` `beyond.ts` | Education, and the non-engineering section |

### The `verified` flag

Every metric carries an optional `verified` field. Anything marked `verified: false` stays in the data file for the record but **never renders** — `visible()` in `lib/metrics.ts` strips it before the page is built.

This exists so an unconfirmed number can't reach production by accident. To ship one: confirm it, then delete the flag.

Currently held back pending confirmation:

- X follower count (data says 98K+, the previous site said 21.4K — publicly checkable)
- Fundraising figure (three competing numbers: $100K raised / $50K secured / $200K+ supported — needs one definition)
- Aggregate "product users" and "ecosystem reach" (need a stated basis)
- OmniClaw GitHub stars and usage count
- RiddlePay users and engagement lift
- ArcPay early-user count
- Solana Bangalore placement
- Stealth Startup test-user numbers
- **Badminton achievement** — held entirely until the certificate is available, so the wording matches it exactly

## Where media lives

One folder per project, so a project's assets stay together:

```
public/
  favicon.png
  logos/                       company + brand marks (webcoinlabs, raydium, altava, acid)
  gallery/                     Build Log photos
  projects/<slug>/
    cover.png                  card + case-study hero
    walkthrough.mp4            demo video (optional)
    poster.jpg                 video poster frame (optional)
    screens/                   phone screenshots (optional)
media-source/                  git-ignored: uncompressed originals, never deployed
```

`<slug>` matches the project's `slug` in `data/projects.ts`, so `webcoin-labs` → `public/projects/webcoin-labs/`. Folders already exist for `arc-pass` and the rest, waiting on assets.

## Adding content

Algebra and Railor share their homepage copy, links and media with the case studies in `data/projects.ts`. The `video` field supplies the homepage preview. For a collection like Railor's, add `films` with a title, duration, MP4, poster, description and optional WebVTT captions. The case study shows a single player for the collection.

The merged PR list is curated independently of the live contribution chart. Add public PRs to `MERGED_PRS` in `data/home.ts` with the repository, number, UTC merge date and a short summary, newest first.

**A walkthrough video** → compress it first, then drop it in and point the project at it:

```bash
ffmpeg -i raw.mp4 -vf "scale=1280:-2" -c:v libx264 -crf 27 -preset slow -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 96k public/projects/<slug>/walkthrough.mp4
```

```bash
ffmpeg -ss 3 -i raw.mp4 -frames:v 1 -vf "scale=1280:-2" -q:v 4 public/projects/<slug>/poster.jpg
```

Then set `video: { src, poster, caption }` on the project. The block is omitted entirely when absent. Keep the original in `media-source/` — it is git-ignored, so it never ships. A raw 1080p screen recording is usually 40 MB+; the command above takes it under 4 MB with no visible loss at web size.

**Gallery photos** → drop files in `public/gallery/`, add entries to `data/gallery.ts` with real pixel dimensions. Categories with no images are removed from the filter bar automatically; the whole section hides if the array is empty.

**Resume variants** → put PDFs in `public/resumes/` and set `href` in `data/resumes.ts`. Variants without an `href` render disabled rather than 404.

**Logos** → square marks in `public/logos/`, referenced via a project's `logo` field or an experience entry's `logoSrc`. An entry can use `logoEmoji` instead where there is no logo to show (Stealth Startup uses 🥷). Missing logos fall back to an initials monogram.

**Project images** → projects with `hasRealImage: false` render a typographic monogram tile instead of a screenshot. Replace with a real screenshot and flip the flag.

## Design system

Warm off-white paper, near-black ink, one burnt-sienna accent used sparingly. Geist Sans and Geist Mono, with Instrument Serif for a single pull-quote. Thin rules, 6px radii, effectively no shadows.

Light is the default in both themes' absence — the toggle persists an explicit choice to `localStorage` under `ary-theme`.

All motion is defined in `lib/motion.ts` and guarded by `useReducedMotion()`, with a global `prefers-reduced-motion` CSS fallback.
