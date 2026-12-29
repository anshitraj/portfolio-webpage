'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { OUTCOMES } from '@/data/receipts';
import { CountUp } from './CountUp';
import { Logos } from './Logos';
import s from './outcomes.module.css';
import { Proof } from './Receipt';

const { revenue, visitors, apps, more } = OUTCOMES;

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
          <div>
            <dd><CountUp value={revenue.value} run={seen} /></dd>
            <dt>{revenue.label}</dt>
            <dd className={s.rupees}>
              <b>{revenue.rupees}</b>
              <a href="https://railor.xyz" target="_blank" rel="noreferrer" title={revenue.rate}>Conversion powered by <Logos ids={['railor']} /> Railor</a>
            </dd>
          </div>
          <div>
            <dd><CountUp value={visitors.value} run={seen} /></dd>
            <dt>{visitors.label}</dt>
          </div>
        </dl>
        <ul className={s.apps} aria-label="Three of the apps">
          {apps.map(({ name, href, logo, counts }) => (
            <li key={name}>
              <h3><Logos ids={[logo]} /><Link href={href}>{name}</Link></h3>
              <dl>{counts.map(([value, what]) => <div key={what}><dd>{value}</dd><dt>{what}</dt></div>)}</dl>
            </li>
          ))}
        </ul>
        <dl className={s.more}>
          {more.map(({ value, label, proof, logos }) => (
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
