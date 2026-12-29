'use client';

import { useEffect, useRef } from 'react';
import { useReducedMotion } from './hooks';
import s from './portrait.module.css';

/**
 * A drawn portrait that tilts its head at the pointer.
 *
 * The head and the body are two pictures, so the head can tilt. The specs are
 * shapes on top of it, in the same 1400 x 1440 space. The scripts in
 * scripts/portrait make the pictures.
 */
const FRAME = 'M404 602L434 590Q484 570 560 568Q622 566 662 586Q678 596 694 622Q704 638 716 640H746Q760 638 770 624Q784 598 800 592Q840 582 930 585Q982 586 1004 593L1057 622Q1062 660 1052 700L1002 728L936 760Q884 768 832 762Q808 752 794 736Q776 712 766 692Q758 670 746 668H714Q700 670 690 692Q680 716 662 732Q646 748 626 754Q580 760 540 754Q514 748 498 740L440 712L410 692Q400 650 404 602Z';
const LENSES = 'M456 642Q458 616 476 604Q520 592 600 594Q640 594 660 606Q684 628 688 656Q684 690 666 714Q648 734 626 740Q580 746 544 740L486 714Q458 694 456 642ZM782 652Q784 624 804 612Q850 600 930 602Q974 602 996 612Q1012 630 1010 664Q1004 700 980 716L934 744Q884 752 842 747Q820 740 806 724Q784 696 782 652Z';

/** With no pointer to follow, the head sways by itself. */
const BORED_MS = 2600;
/** How far the head goes for a pointer that is on the page but not on the portrait. */
const GLANCE = 0.3;
/** Loose enough to swing a little past and settle. */
const STIFFNESS = 85;
const DAMPING = 11;

export function Portrait({ className }: { className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const el = root.current!;
    const goal = { x: 0, y: 0, at: -1e9 };
    let x = 0;
    let y = 0;
    let vx = 0;
    let vy = 0;
    let frame = 0;
    let last = 0;
    let swayAt = 0;

    const look = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      const dx = (e.clientX - (box.left + box.width * 0.52)) / (box.width * 0.36);
      const dy = (e.clientY - (box.top + box.height * 0.46)) / (box.height * 0.42);
      const on = e.clientX > box.left && e.clientX < box.right && e.clientY > box.top && e.clientY < box.bottom;
      const far = Math.max(1, Math.hypot(dx, dy));
      const lean = on ? 1 : GLANCE;
      Object.assign(goal, { x: (dx / far) * lean, y: (dy / far) * lean, at: performance.now() });
    };
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      if (now - goal.at > BORED_MS && now > swayAt) {
        swayAt = now + 1800 + Math.random() * 2200;
        goal.x = Math.random() * 0.7 - 0.35;
        goal.y = Math.random() * 0.4 - 0.2;
      }
      vx += ((goal.x - x) * STIFFNESS - vx * DAMPING) * dt;
      vy += ((goal.y - y) * STIFFNESS - vy * DAMPING) * dt;
      x += vx * dt;
      y += vy * dt;
      el.style.setProperty('--x', x.toFixed(3));
      el.style.setProperty('--y', y.toFixed(3));
    };

    let seen = false;
    const run = () => {
      cancelAnimationFrame(frame);
      last = performance.now();
      if (seen && !document.hidden) frame = requestAnimationFrame(tick);
    };
    const watch = new IntersectionObserver((entries) => { seen = entries.at(-1)!.isIntersecting; run(); });
    watch.observe(el);
    window.addEventListener('pointermove', look, { passive: true });
    window.addEventListener('pointerdown', look, { passive: true });
    document.addEventListener('visibilitychange', run);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      window.removeEventListener('pointermove', look);
      window.removeEventListener('pointerdown', look);
      document.removeEventListener('visibilitychange', run);
    };
  }, [reduced]);

  return (
    <div ref={root} className={`${s.portrait} ${className ?? ''}`} data-portrait>
      {/* Already sized and compressed. Going through the optimiser would delay the first paint. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/figure/portrait-body.webp" alt="" width={1000} height={1029} draggable={false} />
      <div className={s.head}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/figure/portrait-head.webp" alt="Cartoon portrait of Anshit Raj, with messy hair, a short beard and dark specs" width={1000} height={1029} fetchPriority="high" draggable={false} />
        <svg viewBox="0 0 1400 1440" aria-hidden>
          <defs>
            <linearGradient id="me-lens" x2="0" y2="1"><stop offset="0" className={s.lensTop} /><stop offset="1" className={s.lensFoot} /></linearGradient>
            <clipPath id="me-glass"><path d={LENSES} /></clipPath>
          </defs>
          <g className={s.near}>
            <path d={LENSES} fill="url(#me-lens)" />
            {/* Light in the glass. It slides the other way when the head turns. */}
            <g clipPath="url(#me-glass)">
              <path className={s.shine} d="M560 560H640L540 780H460ZM664 560H682L582 780H564ZM900 560H980L880 780H800ZM1004 560H1022L922 780H904Z" fill="#c3cfdb" opacity=".15" />
            </g>
            <path d={FRAME + LENSES} className={s.frame} fillRule="evenodd" />
            <path d="M436 598Q486 578 560 576Q620 574 656 592Q672 604 686 628M806 600Q844 590 930 593Q980 594 1000 601L1050 628" fill="none" className={s.gleam} strokeWidth="4" strokeLinecap="round" opacity=".75" />
            <path d="M500 730L542 746Q580 752 624 746Q650 738 668 716M806 734Q822 750 844 754Q884 760 932 752L984 726" fill="none" className={s.gleam} strokeWidth="4" strokeLinecap="round" opacity=".6" />
          </g>
        </svg>
      </div>
      {/* The shape of me, for clicks. The pictures are square, so most of them is empty. */}
      <i className={s.face} data-face /><i className={s.shirt} data-face />
    </div>
  );
}
