'use client';

import { useEffect, useRef } from 'react';
import { formatMetricNumber, parseMetric } from '@/lib/metrics';
import { gsap } from './motion';

/** Below this a count reads as a wrong number flashing past, not as motion. */
const WORTH_COUNTING = 20;

/** Counts to the value once when `run` turns true. The markup always holds the real value. */
export function CountUp({ value, run }: { value: string; run: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const parts = parseMetric(value);
    if (!run || !parts || parts.target < WORTH_COUNTING || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Small numbers are narrower. Hold the final width, or the text around it jumps.
    const { width } = el.getBoundingClientRect();
    Object.assign(el.style, { display: 'inline-block', width: `${width}px`, whiteSpace: 'nowrap' });
    const settle = () => {
      el.textContent = value;
      el.removeAttribute('style');
    };
    const state = { n: 0 };
    const tween = gsap.to(state, {
      n: parts.target,
      duration: 0.7,
      onUpdate: () => {
        el.textContent = parts.prefix + formatMetricNumber(state.n, parts.decimals, value) + parts.suffix;
      },
      onComplete: settle,
    });
    return () => {
      tween.kill();
      settle();
    };
  }, [run, value]);

  return <span ref={ref}>{value}</span>;
}
