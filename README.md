# anshitraj.me

Personal site for Anshit Raj Yadav — product engineer working on AI agent infrastructure, stablecoin payments and developer tools.

The homepage is a set of receipts. One page, two lenses:

- **`/` Engineering** and **`/gtm` GTM.** Same frame, different headline, order and line items. The switch changes the URL without a page load.
- **`/projects/[slug]`** case studies, **`/gallery`** films and photos, **`/blog`** writing.
- **`/playground`** is the older workbench experiment. It still builds, but nothing links to it.

### Two rules for numbers

1. A number on a receipt needs `proof`: a public page that shows it. `tests/receipts.test.mjs` fails without one.
2. A number with no public page goes in `data/ledger.ts` without `proof`. It prints as plain text, while a number with `proof` is a link to it.

Never add numbers from two projects together. After re-checking the public numbers, update `CHECKED_ON` in `data/receipts.ts`.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · CSS Modules · GSAP and Lenis for scroll · deployed on Vercel.

Everything is statically prerendered except two GitHub proxy routes, which use ISR.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run check    # tsc --noEmit
```

`GITHUB_TOKEN` is only used by the `/api/github-*` routes, which the current pages do not call.

## Content lives in `/data`

| File | Holds |
|---|---|
| `receipts.ts` | Lens copy, lock-screen notices, receipts, the viral post, the companies timeline (`ROUTE`) |
| `ledger.ts` | Every other number, one row each |
| `films.ts` | Film groups for `/gallery` and case studies |
| `site.ts` | Name, headline, nav, about narrative, SEO defaults |
| `projects.ts` | All projects + full case studies, tiered `featured` / `selected` / `experiment` |
| `gallery.ts` | Photos and records |
| `writing.ts` | Blog posts (markdown) |
| `resumes.ts` | Primary resume + role-specific variants |
| `home.ts` `experience.ts` `achievements.ts` `metrics.ts` `skills.ts` `tweets.ts` | Used by the previous design and `/playground` |

### The `verified` flag

In `projects.ts`, every metric carries an optional `verified` field. Anything marked `verified: false` stays in the data file for the record but **never renders** — `visible()` in `lib/metrics.ts` strips it before the page is built.

This exists so an unconfirmed number can't reach production by accident. To ship one: confirm it, then delete the flag.

Currently held back pending confirmation:

- X follower count (data says 98K+, the previous site said 21.4K — publicly checkable)
- Client figure: the site says $200K generated for clients (Anshit, 29 Dec 2026). Older CVs say $50K+ in funding
- Views: 5M+ for clients and 500K+ personal are Anshit's own estimates (29 Dec 2026), in `data/totals.ts`
- Aggregate "product users" and "ecosystem reach" (need a stated basis)
- OmniClaw usage count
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

**A receipt** → add a `ReceiptProject` to `data/receipts.ts` with at most three items per lens, each with `proof`. Its `slug` must match a case study in `data/projects.ts`.

**A silent loop** for a receipt → 960px wide, no audio, a few seconds:

```bash
ffmpeg -ss 5 -t 9 -i raw.mp4 -an -vf "scale=960:-2,fps=24" -c:v libx264 -crf 30 -preset slow -pix_fmt yuv420p -movflags +faststart public/projects/<slug>/loop.mp4
```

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

**Logos beside numbers** → add the mark to `public/brands/` and an id to `data/logos.ts`, then list the id in `logos` on a receipt line, a ledger row or a wall card.

**Posts and the three rolls** → posts are copied word for word into `data/posts.ts` with their picture in `public/posts/`. `data/wall.ts` decides which roll each card is on. When you refresh the launch post, change `views` and `bookmarks` in `VIRAL` (`data/receipts.ts`) too; a test compares them. The LTV line quotes the launch price of the lifetime plan, so update it when that price changes.

**Project images** → projects with `hasRealImage: false` render a typographic monogram tile instead of a screenshot. Replace with a real screenshot and flip the flag.

## Design system

Tokens live in `app/site.css` under `.site`: near-black page, warm receipt paper, one muted green. Corners are square; the phone, a Google Pixel, is the only round object. The hero portrait (`Portrait.tsx`) is a cartoon painted by `scripts/portrait`; its eyes follow the pointer and a click lifts the specs. The companies timeline (`Route.tsx`, shape in `slide.ts`) is a spiral slide. The figure on it is a 3D model built by the Blender scripts in `scripts/avatar` and played back from pictures, so the page loads no 3D library. With motion off it is shown asleep at the bottom. Geist for reading, Geist Mono for amounts, Geist Pixel for names and big numbers.

The two lenses are two pages (`ORDER` in `Home.tsx`). Engineering gets outcomes and the foam pit, a tank of tech logos you can throw (`FoamPit.tsx`, physics in `foam.ts`, list in `data/stack.ts`). GTM opens with totals (`data/totals.ts`), then the launch post and the crowds. `totals.ts` is the only place that adds projects together, and it prints every part under the sum.

Sections below the first screen are skipped by the browser until the page has loaded (`useWarmUp` in `Home.tsx`). Without that, a slow phone lays out the whole page before it paints.

One easing curve everywhere, `--house` in CSS and `house` in `components/site/motion.ts`. With `prefers-reduced-motion`, receipts are already printed, the board does not flip, loops do not autoplay and smooth scrolling is off.

Sound is off until the visitor turns it on. All of it is synthesised in `components/site/sound.ts`, so there are no audio files.
