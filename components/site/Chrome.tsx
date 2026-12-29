'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { LENS_COPY, LENSES } from '@/data/receipts';
import { SITE } from '@/data/site';
import { burst } from './burst';
import s from './chrome.module.css';
import { Icon } from './Icons';
import { useSite } from './SiteShell';
import { applyTheme, THEME, turnTheme } from './theme';

/** A handwritten nudge by the switch, until the visitor scrolls. */
function Nudge({ night }: { night: boolean }) {
  const [away, setAway] = useState(false);
  useEffect(() => {
    const look = () => setAway(window.scrollY > 60);
    look();
    window.addEventListener('scroll', look, { passive: true });
    return () => window.removeEventListener('scroll', look);
  }, []);
  return (
    <p className={s.nudge} data-away={away || undefined} aria-hidden>
      <svg viewBox="0 0 90 40" width="58" height="26" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M86 28C62 34 34 30 10 12M10 12l12 1M10 12l3 11" /></svg>
      {night ? 'bring the sun back' : 'go on, block the sun'}
    </p>
  );
}

/**
 * An eclipse for a switch. The moon is the knob: on the left the sun is out,
 * and over the sun it is dark. `--eclipse` runs from 0 to 1 and draws it all,
 * so a drag only has to set that number. The two labels are the real buttons.
 */
export function LensToggle() {
  const { lens, setLens } = useSite();
  const at = LENSES.indexOf(lens);
  const track = useRef<HTMLDivElement>(null);
  const shown = useRef(at);
  const drag = useRef<{ from: number; start: number; at: number; moved: boolean } | null>(null);

  useEffect(() => {
    const el = track.current;
    if (!el || shown.current === at) return;
    shown.current = at;
    // There is one switch in the bar and one in the dock. Only the visible one lights up.
    if (!el.offsetParent) return;
    const theme = THEME[LENSES[at]];
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return applyTheme(theme);
    // The sparks leave when the moon is over the sun, and turn back as soon as it lets go of it.
    const left = Math.abs(at - Number(getComputedStyle(el).getPropertyValue('--eclipse') || at));
    const id = window.setTimeout(() => {
      const box = el.getBoundingClientRect(), r = box.height / 2;
      turnTheme(theme, box.right - r, box.top + r, r, () => burst(box.right - r, box.top + r, r, at ? 'eclipse' : 'sun'));
    }, at ? 400 * left : 60);
    return () => window.clearTimeout(id);
  }, [at]);

  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current, el = e.currentTarget;
    if (!d) return;
    if (Math.abs(e.clientX - d.from) > 3) d.moved = true;
    if (!d.moved) return;
    d.at = Math.min(1, Math.max(0, d.start + (e.clientX - d.from) / (el.offsetWidth - el.offsetHeight)));
    el.dataset.held = '';
    el.style.setProperty('--eclipse', String(d.at));
  };
  const drop = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current, el = e.currentTarget;
    drag.current = null;
    if (!d) return;
    const next = e.type === 'pointercancel' ? at : d.moved ? Math.round(d.at) : 1 - at;
    delete el.dataset.held;
    // Takes the style change above first, so the last stretch is animated.
    void el.offsetWidth;
    el.style.setProperty('--eclipse', String(next));
    if (next !== at) setLens(LENSES[next]);
  };

  const label = (id: (typeof LENSES)[number]) => (
    <button type="button" aria-pressed={lens === id} onClick={() => { if (lens !== id) setLens(id); }}>{LENS_COPY[id].label}</button>
  );
  return (
    <div className={s.lens} role="group" aria-label="Show my work as">
      {label(LENSES[0])}
      <div
        ref={track}
        className={s.sky}
        style={{ '--eclipse': at } as React.CSSProperties}
        // Without this a drag also selects text, and the browser takes over the next one.
        onMouseDown={(e) => e.preventDefault()}
        onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); drag.current = { from: e.clientX, start: at, at, moved: false }; }}
        onPointerMove={move}
        onPointerUp={drop}
        onPointerCancel={drop}
        aria-hidden
      >
        <i className={s.sun} /><i className={s.corona} /><i className={s.moon} />
      </div>
      {label(LENSES[1])}
      <Nudge night={at === 1} />
    </div>
  );
}

export function SiteNav({ home }: { home: boolean }) {
  const { sound, toggleSound, openMenu } = useSite();
  return (
    <header className={s.nav}>
      <Link href="/" className={s.name}>Anshit Raj</Link>
      {home ? <div className={s.navLens}><LensToggle /></div> : null}
      <nav className={s.links} aria-label="Main">
        <Link href="/gallery" className={s.wide}>Films</Link>
        <Link href="/blog" className={s.wide}>Writing</Link>
        <button type="button" className={s.square} onClick={toggleSound} aria-pressed={sound} aria-label="Sound" title={sound ? 'Turn sound off' : 'Turn sound on'}>
          <Icon name={sound ? 'soundOn' : 'soundOff'} />
        </button>
        <button type="button" className={s.square} onClick={openMenu} aria-label="Search everything" title="Search everything (Ctrl K)">
          <Icon name="search" />
        </button>
      </nav>
    </header>
  );
}

/** On phones the lens switch sits under the thumb. */
export function Dock() {
  return <div className={s.dock}><LensToggle /></div>;
}

export function SiteFooter() {
  return (
    <footer className={`site-wrap ${s.footer}`}>
      <p>© 2026 Anshit Raj</p>
      <ul>
        <li><a className="site-link" href={SITE.socials.x}>X</a></li>
        <li><a className="site-link" href={SITE.socials.github}>GitHub</a></li>
        <li><a className="site-link" href={SITE.socials.linkedin}>LinkedIn</a></li>
        <li><Link className="site-link" href="/gallery">Films</Link></li>
        <li><Link className="site-link" href="/blog">Writing</Link></li>
      </ul>
    </footer>
  );
}
