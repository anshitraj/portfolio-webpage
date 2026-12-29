'use client';

import { useEffect, useRef, useState } from 'react';
import { TOTALS } from '@/data/totals';
import { CountUp } from './CountUp';
import { Logos } from './Logos';
import s from './outcomes.module.css';
import { Proof } from './Receipt';

/** GTM opens with what it all adds up to, and what it is made of. */
export function Totals() {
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
    <section ref={root} id="totals" className={`on-sheet ${s.outcomes} ${s.totals}`} aria-labelledby="totals-title">
      <div className="site-wrap">
        <h2 id="totals-title" className="site-h2">What it adds up to</h2>
        <div className={s.sums}>
          {TOTALS.map(({ value, label, parts }) => (
            <div key={label}>
              <p className={s.sum}><strong><CountUp value={value} run={seen} /></strong><span>{label}</span></p>
              <dl className={s.parts}>
                {parts.map((part) => (
                  <div key={part.label}>
                    <dt>{part.label}</dt>
                    <dd><Logos ids={[part.logo]} /><Proof href={part.proof} label={part.label}>{part.value}</Proof></dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
