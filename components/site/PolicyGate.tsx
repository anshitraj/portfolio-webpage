'use client';

import { useId, useState } from 'react';
import s from './policy.module.css';

const LIMITS = [0.01, 0.1, 1, 5, 50];
const REQUESTS = [
  { what: 'Token price API', amount: 0.05 },
  { what: 'GPU, one hour', amount: 2.4 },
];

/** The idea behind OmniClaw, small enough to play with: an agent cannot pay more than its limit. */
export function PolicyGate() {
  const [at, setAt] = useState(2);
  const id = useId();
  const limit = LIMITS[at];

  return (
    <div className={s.gate}>
      <div className={s.top}>
        <label htmlFor={id}>Agent’s limit</label>
        <input id={id} type="range" min={0} max={LIMITS.length - 1} step={1} value={at} aria-valuetext={`${limit} USDC`} onChange={(e) => setAt(Number(e.target.value))} />
        <output htmlFor={id}>{limit} USDC</output>
      </div>
      <ul>
        {REQUESTS.map(({ what, amount }) => (
          <li key={what} data-blocked={amount > limit || undefined}>
            <span>{what}</span>
            <span className={s.amount}>{amount} USDC</span>
            <span className={s.verdict}>{amount > limit ? 'Blocked' : 'Paid'}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
