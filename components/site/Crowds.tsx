'use client';

import { useEffect, useRef } from 'react';
import { CROWDS } from '@/data/receipts';
import s from './crowds.module.css';
import { Logos } from './Logos';
import { Proof } from './Receipt';

const WIDE = 34;
const NARROW = 25;
/** A cell is 8 pixels wide and 12 high. The person in it is 6 by 10. */
const CELL = { x: 8, y: 12 };
/** Room above the first row for a jump. */
const HEAD = 6;
const SHIRTS = ['#86bd9f', '#ecebe4', '#4a7a60', '#a0a198', '#d9b26a', '#7d6bb0'];
const SKIN = ['#cf946a', '#8f5831', '#e8bd96'];
const HAIR = ['#1d1512', '#3a2618', '#0c0d0c'];
/** Somebody who was there before I started. */
const EARLIER = ['#33362f', '#3b3e37', '#3b3e37'];

type Person = { at: number; look: number; x: number; hop: number };
const rowsFor = (people: number, columns: number) => Math.ceil(people / columns);
const shape = (people: number, columns: number) => `${columns * CELL.x} / ${rowsFor(people, columns) * CELL.y + HEAD}`;
/** Same crowd on every visit. */
const pick = (i: number, n: number) => Math.floor((Math.abs(Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1) * n);

/** Two frames of every look, drawn once: legs apart, legs together. */
function sprites(unit: number) {
  const looks = [EARLIER, ...SHIRTS.map((shirt, i) => [shirt, SKIN[i % 3], HAIR[(i + 1) % 3]])];
  const sheet = document.createElement('canvas');
  sheet.width = looks.length * 6 * unit;
  sheet.height = 2 * 10 * unit;
  const pen = sheet.getContext('2d')!;
  const box = (x: number, y: number, w: number, h: number, fill: string) => {
    pen.fillStyle = fill;
    pen.fillRect(x * unit, y * unit, w * unit, h * unit);
  };
  looks.forEach(([shirt, skin, hair], i) => {
    for (const [step, y] of [[0, 0], [1, 10]]) {
      const x = i * 6;
      box(x + 1, y, 4, 1, hair);
      box(x + 1, y + 1, 4, 2, skin);
      box(x, y + 3, 6, 3, shirt);
      box(x + 1, y + 6, 4, 1, shirt);
      const legs = i ? '#5b5e57' : EARLIER[0];
      if (step) box(x + 2, y + 7, 2, 3, legs);
      else { box(x + 1, y + 7, 1, 3, legs); box(x + 4, y + 7, 1, 3, legs); }
    }
  });
  return sheet;
}

/** One person for every thousand. New ones walk in, and everybody jumps when the pointer passes. */
function Crowd({ from, to }: { from: number; to: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current!;
    const pen = el.getContext('2d')!;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let unit = 1, columns = WIDE, sheet: HTMLCanvasElement | null = null;
    let people: Person[] = [];
    let start = still ? -1e9 : 0;
    let frame = 0;

    const measure = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      columns = window.matchMedia('(max-width: 760px)').matches ? NARROW : WIDE;
      // Whole device pixels, or the little people go soft.
      unit = Math.max(1, Math.round((el.clientWidth * dpr) / (columns * CELL.x)));
      el.width = columns * CELL.x * unit;
      el.height = (rowsFor(to, columns) * CELL.y + HEAD) * unit;
      sheet = sprites(unit);
      people = Array.from({ length: to }, (_, i) => ({
        at: i < from ? 0 : ((i - from) / Math.max(20, to - from)) * 1700 + pick(i, 260),
        look: i < from ? 0 : 1 + pick(i, SHIRTS.length),
        x: (i % columns) * CELL.x + 1,
        hop: people[i]?.hop ?? -1e9,
      }));
      draw(performance.now());
    };

    /** Draws everyone and says whether anybody is still moving. */
    const draw = (now: number) => {
      let moving = false;
      pen.clearRect(0, 0, el.width, el.height);
      const edge = columns * CELL.x + 8;
      for (let i = 0; i < people.length; i++) {
        const person = people[i];
        let { x } = person;
        let step = 0;
        if (person.look) {
          const walked = start ? ((now - start - person.at) / 1000) * 190 : 0;
          const left = Math.max(0, edge - x - Math.max(0, walked));
          if (left) { moving = true; step = Math.floor(left / 5) % 2; }
          x += left;
          if (x >= edge) continue;
        }
        const t = (now - person.hop) / 420;
        const up = t > 0 && t < 1 ? Math.round(Math.sin(t * Math.PI) * 6) : 0;
        if (t < 1 && t > -2) moving = true;
        const y = HEAD + Math.floor(i / columns) * CELL.y + 1 - up;
        pen.drawImage(sheet!, person.look * 6 * unit, step * 10 * unit, 6 * unit, 10 * unit, Math.round(x) * unit, y * unit, 6 * unit, 10 * unit);
      }
      return moving;
    };
    const run = () => {
      cancelAnimationFrame(frame);
      const tick = (now: number) => { if (draw(now)) frame = requestAnimationFrame(tick); };
      frame = requestAnimationFrame(tick);
    };

    const size = new ResizeObserver(measure);
    size.observe(el);
    const watch = new IntersectionObserver((entries) => {
      if (!entries.at(-1)!.isIntersecting) return;
      watch.disconnect();
      start = performance.now();
      run();
    }, { rootMargin: '0px 0px -18% 0px' });
    const cheer = (event: PointerEvent) => {
      const box = el.getBoundingClientRect();
      const px = ((event.clientX - box.left) / box.width) * columns * CELL.x;
      const now = performance.now();
      people.forEach((person) => {
        const far = Math.abs(person.x + 3 - px);
        if (far < 26 && now - person.hop > 420) person.hop = now + far * 9;
      });
      run();
    };
    if (!still) {
      watch.observe(el);
      el.addEventListener('pointermove', cheer);
      el.addEventListener('pointerdown', cheer);
    }
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      watch.disconnect();
      el.removeEventListener('pointermove', cheer);
      el.removeEventListener('pointerdown', cheer);
    };
  }, [from, to]);

  return <canvas ref={canvas} className={s.crowd} aria-hidden style={{ '--wide': shape(to, WIDE), '--narrow': shape(to, NARROW) } as React.CSSProperties} />;
}

export function Crowds() {
  return (
    <section id="crowds" className={`site-wrap ${s.crowds}`} aria-labelledby="crowds-title">
      <div className={s.intro}>
        <h2 id="crowds-title" className="site-h2">Crowds I helped grow</h2>
        <p className="site-lede">One little person is 1,000 real ones. Grey ones were there before me.</p>
      </div>
      <ul>
        {CROWDS.map(({ name, note, value, from, to, proof, logo }) => (
          <li key={name}>
            <div className={s.who}>
              <h3><Logos ids={[logo]} />{name}</h3>
              <p className={s.value}><Proof href={proof} label={name}>{value}</Proof></p>
              <p className={s.note}>{note}</p>
            </div>
            <Crowd from={from} to={to} />
          </li>
        ))}
      </ul>
    </section>
  );
}
