'use client';

import { useEffect, useRef, useState } from 'react';
import { POST } from '@/data/posts';
import { VIRAL } from '@/data/receipts';
import { CountUp } from './CountUp';
import { Logos } from './Logos';
import { ScrollTrigger } from './motion';
import { PostCard } from './PostCard';
import { Proof } from './Receipt';
import s from './viral.module.css';

const TOTAL = VIRAL.bookmarks;

/** Fixed shuffle, so the field fills in the same scattered order every time. */
function scatter(total: number) {
  const order = Array.from({ length: total }, (_, i) => i);
  let seed = 402;
  for (let i = total - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

/** One square per bookmark. They fill as the section scrolls past and duck under the pointer. */
function BookmarkField() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const count = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = canvas.current!;
    const label = count.current!;
    const pen = el.getContext('2d')!;
    const order = scatter(TOTAL);
    const rank = new Uint16Array(TOTAL);
    order.forEach((cell, i) => (rank[cell] = i));

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let filled = still ? TOTAL : 0;
    let cols = 1;
    let size = 1;
    let pointer: { x: number; y: number } | null = null;
    let queued = 0;

    const draw = () => {
      queued = 0;
      const { clientWidth: w, clientHeight: h } = el;
      pen.clearRect(0, 0, w, h);
      for (let i = 0; i < TOTAL; i++) {
        const x = (i % cols) * size;
        const y = Math.floor(i / cols) * size;
        let side = size * 0.76;
        if (pointer) {
          const near = Math.hypot(x - pointer.x, y - pointer.y) / 84;
          if (near < 1) side *= 0.2 + near * 0.8;
        }
        const inset = (size - side) / 2;
        pen.fillStyle = rank[i] < filled ? '#1a1916' : '#d8d1bf';
        pen.fillRect(x + inset, y + inset, side, side);
      }
    };
    const redraw = () => {
      if (!queued) queued = requestAnimationFrame(draw);
    };

    const measure = () => {
      const { clientWidth: w, clientHeight: h } = el;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      el.width = w * dpr;
      el.height = h * dpr;
      pen.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Largest square that still fits every bookmark into the box.
      size = Math.sqrt((w * h) / TOTAL);
      while (Math.floor(w / size) * Math.floor(h / size) < TOTAL) size -= 0.05;
      cols = Math.floor(w / size);
      size = w / cols;
      while (Math.ceil(TOTAL / cols) * size > h) {
        cols += 1;
        size = w / cols;
      }
      redraw();
    };

    const watch = new ResizeObserver(measure);
    watch.observe(el);

    const trigger = still
      ? null
      : ScrollTrigger.create({
          trigger: el,
          start: 'top 88%',
          end: 'bottom 82%',
          onUpdate: ({ progress }) => {
            filled = Math.round(progress * TOTAL);
            label.textContent = filled.toLocaleString('en-US');
            redraw();
          },
        });

    const onMove = (event: PointerEvent) => {
      const box = el.getBoundingClientRect();
      pointer = { x: event.clientX - box.left, y: event.clientY - box.top };
      redraw();
    };
    const onLeave = () => {
      pointer = null;
      redraw();
    };
    if (!still) {
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerleave', onLeave);
    }
    return () => {
      watch.disconnect();
      trigger?.kill();
      cancelAnimationFrame(queued);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <figure className={s.field}>
      <canvas ref={canvas} role="img" aria-label={`${TOTAL.toLocaleString('en-US')} squares, one for each bookmark on the post.`} />
      <figcaption>
        <span ref={count}>{TOTAL.toLocaleString('en-US')}</span> squares. One for each person who bookmarked it.
      </figcaption>
    </figure>
  );
}

export function Viral() {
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
    <section ref={root} id="viral" className={`on-sheet ${s.viral}`} aria-labelledby="viral-title">
      <div className="site-wrap">
        <h2 id="viral-title" className={s.title}>
          <span className={s.number}><CountUp value={VIRAL.views.toLocaleString('en-US')} run={seen} /></span>
          <span className={s.unit}>views on one launch post</span>
        </h2>
        <div className={s.grid}>
          <div>
            <PostCard post={POST.launch} large />
            <p className={s.before}>
              Two weeks earlier, for Railor: “{VIRAL.before.text}” <a className="site-link" href={VIRAL.before.href} target="_blank" rel="noreferrer">{VIRAL.before.views} views</a>
            </p>
          </div>
          <div className={s.side}>
            <dl className={s.facts}>
              {VIRAL.facts.map((fact) => (
                <div key={fact.label}>
                  <dt>{fact.label}</dt>
                  <dd><Logos ids={fact.logos} /><Proof href={fact.proof} label={fact.label}>{fact.value}</Proof></dd>
                </div>
              ))}
            </dl>
            <BookmarkField />
          </div>
        </div>
      </div>
    </section>
  );
}
