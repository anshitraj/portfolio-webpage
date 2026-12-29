'use client';

import { useEffect, useRef, useState } from 'react';
import { FLAGSHIPS, SUPPORTING, type Lens, type ReceiptProject } from '@/data/receipts';
import Link from 'next/link';
import { Film } from './Film';
import s from './home.module.css';
import { PolicyGate } from './PolicyGate';
import { Lines, Receipt, StatusTag } from './Receipt';
import { useSite } from './SiteShell';

const FILM_SIZES = '(max-width: 900px) 100vw, 780px';

function Exhibit({ project }: { project: ReceiptProject }) {
  const film = project.film ? <Film film={project.film} sizes={FILM_SIZES} /> : null;
  // OmniClaw comes with a limit to play with.
  return project.slug === 'omniclaw' ? <>{film}<PolicyGate /></> : film;
}

export function Flagships() {
  const { lens } = useSite();
  return (
    <section id="receipts" className={`site-wrap ${s.section}`}>
      <div className={s.intro}>
        <h2 className="site-h2">{lens === 'gtm' ? 'What I launched.' : 'Every number has a receipt.'}</h2>
        <p className="site-lede">Press any number to check it. Keep the receipts you like.</p>
      </div>
      <div className={s.flagships}>
        {FLAGSHIPS[lens].map((project) => (
          <div key={project.slug + lens} className={s.flagship}>
            <div className={s.exhibit}><Exhibit project={project} /></div>
            <Receipt project={project} lens={lens} />
          </div>
        ))}
      </div>
    </section>
  );
}

function FlipCard({ project, lens, order }: { project: ReceiptProject; lens: Lens; order: number }) {
  const card = useRef<HTMLElement>(null);
  const [face, setFace] = useState({ project, lens });

  useEffect(() => {
    if (face.lens === lens) return;
    const el = card.current!;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const id = requestAnimationFrame(() => setFace({ project, lens }));
      return () => cancelAnimationFrame(id);
    }
    const half = { duration: 240, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' };
    const away = el.animate({ transform: ['rotateX(0deg)', 'rotateX(-90deg)'] }, { ...half, delay: order * 70, fill: 'forwards' });
    away.onfinish = () => {
      setFace({ project, lens });
      el.animate({ transform: ['rotateX(90deg)', 'rotateX(0deg)'] }, half);
      away.cancel();
    };
    return () => away.cancel();
  }, [face.lens, lens, order, project]);

  const shown = face.project;
  return (
    <article ref={card} className={s.card}>
      {shown.film ? <Film key={shown.slug} film={shown.film} sizes="(max-width: 760px) 100vw, 620px" /> : null}
      <div className={s.cardHead}>
        <h3><Link href={`/projects/${shown.slug}`}>{shown.name}</Link></h3>
        <StatusTag status={shown.status} />
      </div>
      <p className={s.cardLine}>{shown.line}</p>
      <Lines items={shown.items[face.lens]} />
    </article>
  );
}

export function Supporting() {
  const { lens } = useSite();
  return (
    <section className={`site-wrap ${s.section}`} aria-labelledby="also">
      <div className={s.intro}>
        <h2 id="also" className="site-h2">Also shipped</h2>
      </div>
      <div className={s.cards}>
        {SUPPORTING[lens].map((project, i) => <FlipCard key={i} project={project} lens={lens} order={i} />)}
      </div>
    </section>
  );
}
