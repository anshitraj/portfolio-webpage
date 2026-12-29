'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { Lens } from '@/data/receipts';
import { Checkout } from './Checkout';
import { SiteFooter } from './Chrome';
import { Crowds } from './Crowds';
import { FoamPit } from './FoamPit';
import { Ledger } from './Ledger';
import { LockScreen } from './LockScreen';
import { ScrollTrigger } from './motion';
import { Outcomes } from './Outcomes';
import { Route } from './Route';
import { useSite } from './SiteShell';
import { Totals } from './Totals';
import { Viral } from './Viral';
import { Flagships, Supporting } from './Work';

/** Builders see what was built and what held up. GTM readers see who it reached. */
const SECTIONS = {
  work: <Flagships key="work" />,
  outcomes: <Outcomes key="outcomes" />,
  stack: <FoamPit key="stack" />,
  totals: <Totals key="totals" />,
  viral: <Viral key="viral" />,
  crowds: <Crowds key="crowds" />,
  also: <Supporting key="also" />,
};
const ORDER: Record<Lens, (keyof typeof SECTIONS)[]> = {
  eng: ['work', 'outcomes', 'stack', 'also'],
  gtm: ['totals', 'viral', 'crowds', 'work', 'also'],
};

/**
 * The page is long, and a slow phone needs a second to lay all of it out. So
 * `data-cold` makes the browser skip every section below the first screen, and
 * this wakes them one at a time once the page has loaded.
 *
 * Only a first visit that starts at the top may skip. A link to a section, a
 * reload or a step back lands part way down and needs real heights at once.
 * The page is already there before React is, so WARM decides that inline.
 */
const WARM = "if(location.hash.length>1||performance.getEntriesByType('navigation')[0]?.type!=='navigate')document.documentElement.dataset.warm=''";
const never = () => () => {};
function useWarmUp() {
  const main = useRef<HTMLElement>(null);
  // True for the page as it came from the server, false when React opens it later.
  const arrived = useSyncExternalStore(never, () => false, () => true);
  const [cold, setCold] = useState(arrived);
  useEffect(() => {
    const sections = [...main.current!.querySelectorAll<HTMLElement>(':scope > section')].slice(1);
    const later = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 60));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    let id = 0;
    const next = () => {
      const section = sections.shift();
      if (!section) return setCold(false);
      section.dataset.warm = '';
      id = later(next, { timeout: 400 });
    };
    const start = () => void (id = later(next, { timeout: 1200 }));
    if ('warm' in document.documentElement.dataset) id = later(() => setCold(false));
    else if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      window.removeEventListener('load', start);
      cancel(id);
    };
  }, []);
  return { main, cold };
}

export function Home() {
  const { lens } = useSite();
  const { main, cold } = useWarmUp();
  // So does anything that makes the page longer, such as opening the ledger's list.
  useEffect(() => {
    let height = 0, id = 0;
    const watch = new ResizeObserver(([entry]) => {
      if (Math.abs(entry.contentRect.height - height) < 2) return;
      height = entry.contentRect.height;
      window.clearTimeout(id);
      id = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    });
    watch.observe(main.current!);
    return () => {
      watch.disconnect();
      window.clearTimeout(id);
    };
  }, [main]);
  // Moving or waking sections changes where every scroll trigger starts.
  useEffect(() => ScrollTrigger.refresh(), [lens, cold]);
  // Once the page has settled, fetch the logos, film stills and first film, so none of them arrive late.
  useEffect(() => {
    if (cold || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
    main.current!.querySelectorAll<HTMLImageElement>('img[data-soon]').forEach((img) => { img.loading = 'eager'; });
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) main.current!.querySelector<HTMLVideoElement>('video[data-loop]')?.setAttribute('preload', 'auto');
  }, [main, lens, cold]);
  return (
    <>
      {/* Runs only from the server's page. React warns about live scripts it renders itself. */}
      <script type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: WARM }} />
      <main id="main" ref={main} data-cold={cold || undefined}>
        <LockScreen />
        {ORDER[lens].map((name) => SECTIONS[name])}
        <Ledger />
        <Route />
        <Checkout />
      </main>
      <SiteFooter />
    </>
  );
}
