'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import type { HomeTech } from '@/data/home';
import styles from './HomePortfolio.module.css';

export function TechStrip({ items }: { items: HomeTech[] }) {
  const [paused, setPaused] = useState<boolean | null>(null);
  const [reduced, setReduced] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);
  const stopped = paused ?? reduced;

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const el = viewport.current;
    if (!el || stopped) return;
    let position = el.scrollLeft;
    let last = 0;
    let frame: number;
    const tick = (time: number) => {
      const width = el.scrollWidth / 2;
      if (position >= width) position -= width;
      if (!el.matches(':hover, :focus-within')) {
        position -= Math.min(50, time - (last || time)) * 0.042;
        if (position < 0) position += width;
        el.scrollLeft = position;
      } else {
        position = el.scrollLeft;
      }
      last = time;
      frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    observer.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [stopped]);

  return (
    <section className={styles.techStrip} aria-label="Tech stack">
      <h2>Tools I build with</h2>
      <button type="button" aria-label={stopped ? 'Play tech stack' : 'Pause tech stack'} onClick={() => setPaused(!stopped)}>
        {stopped ? <Play aria-hidden /> : <Pause aria-hidden />}
      </button>
      <div ref={viewport} className={styles.techViewport} onTouchStart={() => setPaused(true)} onWheel={(e) => { if (e.deltaX) setPaused(true); }}>
        {[false, true].map((duplicate) => (
          <ul key={String(duplicate)} aria-hidden={duplicate || undefined}>
            {items.map((tech) => (
              <li key={tech.name}>
                <a href={tech.href} tabIndex={duplicate ? -1 : 0} target="_blank" rel="noreferrer">
                  <span aria-hidden style={{ maskImage: `url(${tech.icon})`, '--brand': tech.tone } as React.CSSProperties} />
                  {tech.name}
                </a>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
