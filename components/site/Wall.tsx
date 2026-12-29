'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { LEDGER } from '@/data/ledger';
import { WALL, type WallCard } from '@/data/wall';
import { Logos } from './Logos';
import { gsap } from './motion';
import { PostCard } from './PostCard';
import s from './wall.module.css';

const byId = new Map(LEDGER.map((entry) => [entry.id, entry]));

function Open({ href, copy, className, children }: { href: string; copy: boolean; className: string; children: ReactNode }) {
  const tabIndex = copy ? -1 : undefined;
  return href.startsWith('/') ? (
    <Link href={href} className={className} tabIndex={tabIndex}>{children}</Link>
  ) : (
    <a href={href} className={className} tabIndex={tabIndex} target="_blank" rel="noreferrer">{children}</a>
  );
}

function Card({ card, copy }: { card: WallCard; copy: boolean }) {
  if (card.kind === 'post') return <PostCard post={card.post} copy={copy} />;
  if (card.kind === 'photo') {
    return (
      <Open href={card.href} copy={copy} className={s.photo}>
        <Image src={card.src} alt={card.alt} width={card.width} height={card.height} sizes="(max-width: 760px) 45vw, 420px" />
        <span className={s.caption}><Logos ids={card.logos} /><span><b>{card.title}</b>{card.note}</span></span>
      </Open>
    );
  }
  const entry = byId.get(card.id)!;
  return (
    <Open href={entry.proof!} copy={copy} className={s.entry}>
      <span className={s.amount}>{entry.amount}</span>
      <span className={s.caption}><Logos ids={entry.logos} /><span><b>{entry.title}</b>{entry.detail}</span></span>
    </Open>
  );
}

/**
 * Three rolls of proof: up, down, up. Each roll holds its cards twice, so the
 * loop has no seam. They ease to a stop under the pointer or the keyboard.
 */
export function Wall({ paused }: { paused: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const settle = useRef<() => void>(() => {});
  const stopped = useRef(paused);

  useEffect(() => {
    const el = root.current!;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Asked for fresh each time: the third roll gets a new animation whenever the window crosses phone width.
    const rolls = () => [...el.querySelectorAll('[data-track]')].flatMap((track) => track.getAnimations());

    const speed = { rate: 1 };
    let held = false;
    let inView = false;
    const apply = () =>
      rolls().forEach((roll) => {
        roll.playbackRate = speed.rate;
        if (inView) roll.play();
        else roll.pause();
      });
    settle.current = () => {
      gsap.to(speed, {
        rate: held || stopped.current ? 0 : 1,
        duration: 0.6,
        overwrite: true,
        onUpdate: apply,
      });
    };
    const hold = (next: boolean) => {
      held = next;
      settle.current();
    };

    const on = {
      animationstart: apply,
      pointerenter: (e: PointerEvent) => e.pointerType === 'mouse' && hold(true),
      pointerleave: () => hold(false),
      pointerdown: () => hold(true),
      pointerup: (e: PointerEvent) => e.pointerType !== 'mouse' && hold(false),
      pointercancel: () => hold(false),
      focusin: () => el.querySelector(':focus-visible') && hold(true),
      focusout: () => {
        // The browser scrolls a roll to show the focused card. Put it back.
        el.querySelectorAll('[data-roll]').forEach((roll) => (roll.scrollTop = 0));
        hold(false);
      },
    };
    for (const [type, run] of Object.entries(on)) el.addEventListener(type, run as EventListener);

    const watch = new IntersectionObserver((entries) => {
      // A resize can queue several. The newest one is the truth.
      inView = entries.at(-1)!.isIntersecting;
      apply();
    });
    watch.observe(el);
    return () => {
      watch.disconnect();
      gsap.killTweensOf(speed);
      for (const [type, run] of Object.entries(on)) el.removeEventListener(type, run as EventListener);
    };
  }, []);

  useEffect(() => {
    stopped.current = paused;
    settle.current();
  }, [paused]);

  return (
    <div ref={root} className={s.wall} data-wall>
      {WALL.map((cards, i) => (
        <div key={i} className={s.roll} data-roll>
          <div className={s.track} data-track data-down={i === 1 || undefined} style={{ '--time': `${cards.length * 8}s` } as CSSProperties}>
            {[false, true].map((copy) => (
              <ul key={String(copy)} aria-hidden={copy || undefined}>
                {cards.map((card, j) => <li key={j}><Card card={card} copy={copy} /></li>)}
              </ul>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
