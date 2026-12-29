'use client';

import Link from 'next/link';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { Lens, LineItem, ReceiptProject, Status } from '@/data/receipts';
import { Barcode } from './Barcode';
import { CountUp } from './CountUp';
import { useNarrow, useReducedMotion } from './hooks';
import { Logos } from './Logos';
import { gsap } from './motion';
import s from './receipt.module.css';
import { useSite } from './SiteShell';
import { play } from './sound';

const LINES = 22;
const TEAR_AT = 90;

export function StatusTag({ status }: { status: Status }) {
  return <span className={s.status} data-status={status}>{status}</span>;
}

/** A number that opens the page behind it, when there is one. Internal pages stay in the tab. */
export function Proof({ href, label, children }: { href?: string; label: string; children: ReactNode }) {
  if (!href) return <>{children}</>;
  const text = <>{children}<span className="sr-only"> {label}, open the page behind it</span></>;
  if (href.startsWith('#')) return <a className={s.proof} href={href}>{text}</a>;
  if (href.startsWith('/')) return <Link className={s.proof} href={href}>{text}</Link>;
  return <a className={s.proof} href={href} target="_blank" rel="noreferrer">{text}</a>;
}

export function Lines({ items, run = false }: { items: LineItem[]; run?: boolean }) {
  return (
    <dl className={s.lines}>
      {items.map((item) => (
        <div key={item.label}>
          <dt>{item.label}</dt>
          <dd>
            <span className={s.value}><Logos ids={item.logos} /><Proof href={item.proof} label={item.label}><CountUp value={item.value} run={run} /></Proof></span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * The printer: a slot, and paper that feeds out of it one line at a time when
 * it scrolls into view. Without JavaScript or with reduced motion the paper is
 * simply already printed. `flat` drops the paper on narrow screens, where it
 * would take a whole screen per project.
 */
export function Printer({ label, flat = false, onPrinted, onTear, children, tear }: {
  label: string;
  flat?: boolean;
  onPrinted?: () => void;
  onTear?: () => void;
  tear?: string;
  children: ReactNode;
}) {
  const feed = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const narrow = useNarrow();
  const card = flat && narrow;
  const printed = useRef(onPrinted);
  useEffect(() => {
    printed.current = onPrinted;
  });

  const print = useCallback(() => {
    play('print');
    gsap.fromTo(
      paper.current,
      { yPercent: -103, y: 0, rotate: 0, autoAlpha: 1 },
      { yPercent: 0, duration: 1.3, ease: `steps(${LINES})`, onComplete: () => printed.current?.() },
    );
  }, []);

  useLayoutEffect(() => {
    if (reduced) {
      printed.current?.();
      return;
    }
    const sheet = paper.current!;
    const slot = feed.current!;
    const watch = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        watch.disconnect();
        if (card) printed.current?.();
        else print();
      },
      { rootMargin: '0px 0px -22% 0px' },
    );
    watch.observe(slot);
    if (card) return () => watch.disconnect();
    gsap.set(sheet, { yPercent: -103 });
    /* Tabbing into paper that has not printed yet: skip the show and reveal it. */
    const onFocus = (event: FocusEvent) => {
      if (!gsap.getProperty(sheet, 'yPercent')) return;
      watch.disconnect();
      gsap.killTweensOf(sheet);
      gsap.set(sheet, { yPercent: 0 });
      printed.current?.();
      (event.target as HTMLElement).scrollIntoView({ block: 'center' });
    };
    slot.addEventListener('focusin', onFocus);
    return () => {
      watch.disconnect();
      slot.removeEventListener('focusin', onFocus);
      gsap.killTweensOf(sheet);
      gsap.set(sheet, { clearProps: 'all' });
    };
  }, [reduced, card, print]);

  const rip = () => {
    play('tear');
    onTear?.();
    if (reduced || card) return;
    gsap.to(paper.current, {
      y: '+=180',
      rotate: 7,
      autoAlpha: 0,
      duration: 0.55,
      onComplete: () => window.setTimeout(print, 180),
    });
  };

  /* Pull the strip with a mouse to tear it. A click or Enter does the same. */
  const pull = useRef<{ y: number; moved: boolean } | null>(null);
  const onPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType !== 'mouse' || reduced || card) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pull.current = { y: event.clientY, moved: false };
  };
  const onPointerMove = (event: React.PointerEvent) => {
    if (!pull.current) return;
    const by = Math.max(0, event.clientY - pull.current.y);
    if (by > 4) pull.current.moved = true;
    gsap.set(paper.current, { y: by * 0.4, rotate: by * 0.025, transformOrigin: '20% 0%' });
    if (by > TEAR_AT) {
      pull.current = null;
      ignoreClick.current = true;
      rip();
    }
  };
  const onPointerUp = () => {
    if (pull.current?.moved) {
      ignoreClick.current = true;
      gsap.to(paper.current, { y: 0, rotate: 0, duration: 0.35 });
    }
    pull.current = null;
  };
  const ignoreClick = useRef(false);
  const onClick = () => {
    if (ignoreClick.current) ignoreClick.current = false;
    else rip();
  };

  return (
    <div className={`${s.printer} ${flat ? s.flat : ''}`}>
      <div className={s.slot} aria-hidden />
      <div className={s.feed} ref={feed}>
        <div className={`on-sheet ${s.paper}`} ref={paper}>
          <article className={s.sheet} aria-label={label}>{children}</article>
          {tear ? (
            <button type="button" className={s.tear} onClick={onClick} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
              {tear}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function Receipt({ project, lens, caseStudy = true }: { project: ReceiptProject; lens: Lens; caseStudy?: boolean }) {
  const { kept, keep } = useSite();
  const [run, setRun] = useState(false);
  const narrow = useNarrow();
  const isKept = kept.includes(project.name);
  const onPrinted = useCallback(() => setRun(true), []);

  return (
    <Printer
      flat
      label={`${project.name} receipt`}
      onPrinted={onPrinted}
      onTear={() => keep(project.name)}
      tear={narrow ? (isKept ? 'Kept' : 'Keep') : isKept ? 'Kept. Tear another' : 'Pull to tear off'}
    >
      <header className={s.head}>
        <div>
          <h3>{project.name}</h3>
          <StatusTag status={project.status} />
        </div>
        {project.aka ? <p className={s.aka}>{project.aka}</p> : null}
        <p>{project.line}</p>
      </header>
      <dl className={s.facts}>
        <div><dt>Role</dt><dd>{project.role[lens]}</dd></div>
      </dl>
      <Lines items={project.items[lens]} run={run} />
      <p className={s.links}>
        {caseStudy ? <Link className="site-link" href={`/projects/${project.slug}`}>Case study</Link> : null}
        {project.site ? <a className="site-link" href={project.site.href} target="_blank" rel="noreferrer">{project.site.label}</a> : null}
        {project.repo ? <a className="site-link" href={project.repo} target="_blank" rel="noreferrer">Code</a> : null}
      </p>
      <div className={s.code}><Barcode value={project.slug} /></div>
    </Printer>
  );
}
