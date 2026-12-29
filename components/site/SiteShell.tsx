'use client';

import Lenis from 'lenis';
import { usePathname } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from 'react';
import { LENS_COPY, LENSES, type Lens } from '@/data/receipts';
import type { SearchItem } from '@/lib/search-index';
import { CommandMenu } from './CommandMenu';
import { Dock, SiteNav } from './Chrome';
import { useReducedMotion } from './hooks';
import { gsap, ScrollTrigger } from './motion';
import { enableSound, play } from './sound';
import { applyTheme, THEME } from './theme';

type Site = {
  lens: Lens;
  setLens: (lens: Lens) => void;
  sound: boolean;
  toggleSound: () => void;
  /** Receipts the visitor has torn off, by project name. */
  kept: string[];
  keep: (name: string) => void;
  openMenu: () => void;
};

const SiteContext = createContext<Site | null>(null);

export function useSite() {
  const site = useContext(SiteContext);
  if (!site) throw new Error('useSite must be used inside SiteShell');
  return site;
}

function useSmoothScroll(reduced: boolean) {
  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({ anchors: { offset: -88 }, autoRaf: false });
    const tick = (time: number) => lenis.raf(time * 1000);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [reduced]);
}

/** Typing x402 anywhere outside a field opens the joke in the command menu. */
function useSecretCode(code: string, run: () => void) {
  useEffect(() => {
    let typed = '';
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (event.metaKey || event.ctrlKey || target.closest('input, textarea, [contenteditable]')) return;
      typed = (typed + event.key.toLowerCase()).slice(-code.length);
      if (typed !== code) return;
      // Otherwise the last key also lands in the search field that opens.
      event.preventDefault();
      typed = '';
      run();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [code, run]);
}

export function SiteShell({
  index,
  initialLens = 'eng',
  home = false,
  children,
}: {
  index: SearchItem[];
  initialLens?: Lens;
  home?: boolean;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  const pathname = usePathname();
  const [picked, setPicked] = useState<Lens | null>(null);
  const [sound, setSound] = useState(false);
  const [kept, setKept] = useState<string[]>([]);
  const [menu, setMenu] = useState<null | { query: string }>(null);

  /*
    The lens lives in the URL. Switching replaces the path without a page load,
    so after Back the address can be ahead of the route that rendered.
  */
  const fromPath = LENSES.find((l) => LENS_COPY[l].path === pathname);
  const lens = picked ?? (home ? fromPath : undefined) ?? initialLens;

  // The switch turns the theme from here on. This is for arriving from another page of the site.
  const [opened] = useState(lens);
  useLayoutEffect(() => { if (home) applyTheme(THEME[opened]); }, [home, opened]);

  useSmoothScroll(reduced);

  const setLens = useCallback((next: Lens) => {
    setPicked(next);
    play('flap');
    window.history.replaceState(null, '', LENS_COPY[next].path);
    // Most of the page is different now, so start it from the top, where the board flips.
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);
  const toggleSound = useCallback(() => {
    setSound((was) => {
      enableSound(!was);
      return !was;
    });
  }, []);
  const keep = useCallback((name: string) => setKept((all) => (all.includes(name) ? all : [...all, name])), []);
  const openMenu = useCallback(() => setMenu({ query: '' }), []);
  const openSecret = useCallback(() => setMenu({ query: 'x402' }), []);
  useSecretCode('x402', openSecret);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setMenu((open) => (open ? null : { query: '' }));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const site = useMemo(
    () => ({ lens, setLens, sound, toggleSound, kept, keep, openMenu }),
    [lens, setLens, sound, toggleSound, kept, keep, openMenu],
  );

  return (
    <SiteContext.Provider value={site}>
      <div className="site" data-dock={home || undefined}>
        <a className="site-skip" href="#main">Skip to content</a>
        <SiteNav home={home} />
        {children}
        {home ? <Dock /> : null}
        {menu ? <CommandMenu index={index} initialQuery={menu.query} onClose={() => setMenu(null)} /> : null}
      </div>
    </SiteContext.Provider>
  );
}
