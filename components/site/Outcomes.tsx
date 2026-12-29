'use client';

import { useEffect, useRef, useState } from 'react';
import { OUTCOMES } from '@/data/receipts';
import { CountUp } from './CountUp';
import { Logos } from './Logos';
import s from './outcomes.module.css';
import { Proof } from './Receipt';

/** For builders: who paid, who came, and what held up. */
export function Outcomes() {
  const root = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setSeen(true);
        watch.disconnect();
      },
      { rootMargin: '0px 0px -30% 0px' },
    );
    watch.observe(root.current!);
    return () => watch.disconnect();
  }, []);

  return (
    <section ref={root} id="outcomes" className={`on-sheet ${s.outcomes}`} aria-labelledby="outcomes-title">
      <div className="site-wrap">
        <h2 id="outcomes-title" className="site-h2">People paid. People showed up.</h2>
        <dl className={s.big}>
          {OUTCOMES.headline.map(({ value, label, proof, logos }) => (
            <div key={label}>
              <dd><Proof href={proof} label={label}><CountUp value={value} run={seen} /></Proof></dd>
              <dt><Logos ids={logos} /><span>{label}</span></dt>
            </div>
          ))}
        </dl>
        <dl className={s.more}>
          {OUTCOMES.more.map(({ value, label, proof, logos }) => (
            <div key={label}>
              <dd><Logos ids={logos} /><Proof href={proof} label={label}>{value}</Proof></dd>
              <dt>{label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
