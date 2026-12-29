'use client';

import Link from 'next/link';
import { LENS_COPY, LENSES } from '@/data/receipts';
import { SITE } from '@/data/site';
import s from './chrome.module.css';
import { Icon } from './Icons';
import { useSite } from './SiteShell';

export function LensToggle() {
  const { lens, setLens } = useSite();
  return (
    <div className={s.lens} role="group" aria-label="Show my work as" style={{ '--at': LENSES.indexOf(lens) } as React.CSSProperties}>
      {LENSES.map((id) => (
        <button key={id} type="button" aria-pressed={lens === id} onClick={() => setLens(id)}>
          {LENS_COPY[id].label}
        </button>
      ))}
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
