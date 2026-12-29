'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from './hooks';
import s from './portrait.module.css';

/**
 * A drawn portrait whose eyes follow the pointer.
 *
 * The head and the body are two pictures, so the head can tilt. The eyes and
 * the specs are shapes on top of it, in the same 1400 x 1440 space. The
 * scripts in scripts/portrait make all of them.
 */
const EYES = [
  { cx: 588, cy: 670, white: 'M661 681C639 654 610 638 579 638C548 638 526 652 513 671C531 689 557 698 586 698C617 698 643 691 661 681Z', lid: 'M664 683C641 651 610 632 579 632C546 632 522 648 506 676C526 660 548 646 579 646C608 646 639 662 664 683Z' },
  { cx: 872, cy: 670, white: 'M799 681C821 654 850 638 881 638C912 638 934 652 947 671C929 689 903 698 874 698C843 698 817 691 799 681Z', lid: 'M796 683C819 651 850 632 881 632C914 632 938 648 954 676C934 660 912 646 881 646C852 646 821 662 796 683Z' },
];
const FRAME = 'M404 602L434 590Q484 570 560 568Q622 566 662 586Q678 596 694 622Q704 638 716 640H746Q760 638 770 624Q784 598 800 592Q840 582 930 585Q982 586 1004 593L1057 622Q1062 660 1052 700L1002 728L936 760Q884 768 832 762Q808 752 794 736Q776 712 766 692Q758 670 746 668H714Q700 670 690 692Q680 716 662 732Q646 748 626 754Q580 760 540 754Q514 748 498 740L440 712L410 692Q400 650 404 602Z';
const LENSES = 'M456 642Q458 616 476 604Q520 592 600 594Q640 594 660 606Q684 628 688 656Q684 690 666 714Q648 734 626 740Q580 746 544 740L486 714Q458 694 456 642ZM782 652Q784 624 804 612Q850 600 930 602Q974 602 996 612Q1012 630 1010 664Q1004 700 980 716L934 744Q884 752 842 747Q820 740 806 724Q784 696 782 652Z';

const BLINK_MS = 120;
/** With no pointer to follow, the eyes look around by themselves. */
const BORED_MS = 2600;

export function Portrait({ className }: { className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [up, setUp] = useState(false);

  useEffect(() => {
    if (reduced) return;
    const el = root.current!;
    const goal = { x: 0, y: 0, at: -1e9 };
    let x = 0;
    let y = 0;
    let frame = 0;
    let last = 0;
    let glanceAt = 0;
    let blinkAt = performance.now() + 1600;

    const look = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      const dx = e.clientX - (box.left + box.width * 0.52);
      const dy = e.clientY - (box.top + box.height * 0.46);
      const far = Math.hypot(dx, dy) || 1;
      // Close to the face a small move matters. Far away only the direction does.
      const reach = far / (far + box.width * 0.35);
      Object.assign(goal, { x: (dx / far) * reach, y: (dy / far) * reach, at: performance.now() });
    };
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(50, now - last);
      last = now;
      if (now - goal.at > BORED_MS && now > glanceAt) {
        glanceAt = now + 900 + Math.random() * 1700;
        const ahead = Math.random() < 0.35;
        goal.x = ahead ? 0 : Math.random() * 1.5 - 0.75;
        goal.y = ahead ? 0 : Math.random() * 0.9 - 0.35;
      }
      const ease = 1 - Math.exp(-dt / 75);
      x += (goal.x - x) * ease;
      y += (goal.y - y) * ease;
      el.style.setProperty('--x', x.toFixed(3));
      el.style.setProperty('--y', y.toFixed(3));
      if (now > blinkAt + BLINK_MS) blinkAt = now + 2000 + Math.random() * 3400;
      el.toggleAttribute('data-blink', now >= blinkAt);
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
      el.removeAttribute('data-blink');
    };
  }, [reduced]);

  return (
    <div ref={root} className={`${s.portrait} ${className ?? ''}`} data-portrait data-up={up || undefined}>
      {/* Already sized and compressed. Going through the optimiser would delay the first paint. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/figure/portrait-body.webp" alt="" width={1000} height={1029} draggable={false} />
      <div className={s.head}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/figure/portrait-head.webp" alt="Cartoon portrait of Anshit Raj, with messy hair, a short beard and black specs" width={1000} height={1029} fetchPriority="high" draggable={false} />
        <svg viewBox="0 0 1400 1440" aria-hidden>
          <defs>
            <radialGradient id="me-iris" cy=".7"><stop offset="0" stopColor="#8f5831" /><stop offset=".55" stopColor="#54301a" /><stop offset="1" stopColor="#2a150b" /></radialGradient>
            <linearGradient id="me-lens" x2="0" y2="1"><stop offset="0" stopColor="#121116" /><stop offset="1" stopColor="#2f2e38" /></linearGradient>
          </defs>
          <g className={s.near}>
            <path d={LENSES} fill="url(#me-lens)" className={`${s.specs} ${s.lens}`} />
            {/* Above the lenses, so the eyes still read through black glass. */}
            <g className={s.eyes}>{EYES.map(({ cx, cy, white, lid }, i) => (
              <g key={cx} className={s.eye} style={{ transformOrigin: `${cx}px ${cy + 14}px` }}>
                <clipPath id={`me-eye-${i}`}><path d={white} /></clipPath>
                <path d={white} fill="#efe5d8" />
                <g clipPath={`url(#me-eye-${i})`}>
                  <g className={s.iris}>
                    <circle cx={cx} cy={cy - 2} r="35" fill="#1c0e08" />
                    <circle cx={cx} cy={cy - 2} r="31" fill="url(#me-iris)" />
                    <circle cx={cx} cy={cy - 2} r="15" fill="#0a0504" />
                    <g className={s.shine} fill="#fff"><circle cx={cx - 10} cy={cy - 13} r="8.5" /><circle cx={cx + 11} cy={cy + 10} r="4" opacity=".6" /></g>
                  </g>
                  {/* The upper lid shades the top of the eye. */}
                  <path d={white} fill="none" stroke="#3f2318" strokeWidth="20" opacity=".3" transform="translate(0 -9)" />
                </g>
                <path d={lid} fill="#150d0a" />
              </g>
            ))}</g>
            <g className={s.specs}>
              <path d={FRAME + LENSES} fill="#0b0a0c" fillRule="evenodd" />
              <path d="M476 612Q520 599 600 601Q636 601 652 610L560 736L500 716Q520 660 476 612ZM930 609Q972 609 990 618L892 746Q868 748 848 744ZM902 609H916L826 736L816 730Z" fill="#b9c6d2" opacity=".13" />
              <path d="M436 598Q486 578 560 576Q620 574 656 592Q672 604 686 628M806 600Q844 590 930 593Q980 594 1000 601L1050 628" fill="none" stroke="#d9dde2" strokeWidth="4" strokeLinecap="round" opacity=".75" />
              <path d="M500 730L542 746Q580 752 624 746Q650 738 668 716M806 734Q822 750 844 754Q884 760 932 752L984 726" fill="none" stroke="#c8ccd2" strokeWidth="4" strokeLinecap="round" opacity=".6" />
            </g>
          </g>
        </svg>
      </div>
      <button type="button" className={s.lift} aria-pressed={up} aria-label="Lift my specs" title={up ? 'Specs down' : 'Specs up'} onClick={() => setUp((was) => !was)} />
    </div>
  );
}
