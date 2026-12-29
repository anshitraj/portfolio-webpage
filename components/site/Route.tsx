'use client';

import { Fragment, useEffect, useRef, type CSSProperties } from 'react';
import { LOGOS } from '@/data/logos';
import { ROUTE } from '@/data/receipts';
import { ScrollTrigger } from './motion';
import s from './route.module.css';
import { arcs, BOX, crown, endAngle, ground, height, lead, NARROW, point, RIDER, soil, stopAngle, trunk, WIDE } from './slide';
import { play } from './sound';

const SLIDES = [{ shape: WIDE, name: 'wide' }, { shape: NARROW, name: 'narrow' }].map(({ shape, name }) => ({ shape, name, arcs: arcs(shape), crown: crown(shape), soil: soil(shape), trunk: trunk(shape) }));

/** The CSS picks one set of these at the breakpoint, so both layouts are right before any script runs. */
const SIZES = Object.fromEntries(SLIDES.flatMap(({ shape, name }) => Object.entries({
  width: shape.width, row: shape.row, lead: lead(shape), height: height(shape), land: shape.land, floor: ground(shape), k: shape.scale / RIDER.size,
}).map(([key, value]) => [`--${name}-${key}`, key === 'k' ? value : `${value}px`])).concat([
  ['--box-x', `${BOX.width}px`], ['--box-y', `${BOX.height}px`], ['--seat-x', `${BOX.seat[0]}px`], ['--seat-y', `${BOX.seat[1]}px`], ['--nap-y', `${BOX.seat[1] - RIDER.nap.seat[1]}px`],
])) as CSSProperties;

/* What happens after the last scroll, in seconds. */
const HOP = 0.42;
const SETTLE = 0.62;
const NAP = 1.5;
const ASLEEP = HOP + SETTLE + NAP;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** Decodes away from the main thread, so a slow phone keeps scrolling. */
async function load(src: string) {
  const res = await fetch(src);
  if (!res.ok) throw new Error(`${src}: ${res.status}`);
  return createImageBitmap(await res.blob());
}

/**
 * Eight companies down one spiral slide. Scrolling lets me go at the top. At
 * the bottom I land and fall asleep, and scrolling back up wakes me.
 */
export function Route() {
  const root = useRef<HTMLDivElement>(null);
  const rider = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = root.current!;
    const pen = canvas.current!.getContext('2d')!;
    const stops = [...el.querySelectorAll<HTMLElement>('li')];
    const small = window.matchMedia('(max-width: 899px)');
    let sheets: { ride: ImageBitmap; nap: ImageBitmap } | null = null;
    let trigger: ScrollTrigger | undefined;
    let gone = false;

    let slide = SLIDES[0];
    let lit: { rim: SVGPathElement; surface: SVGPathElement }[] = [];
    let progress = 0;
    let angle = 0;
    /** Seconds since I left the end of the slide. */
    let clock = 0;
    let frame = 0;
    let last = 0;
    let drawn = '';

    const draw = (kind: 'ride' | 'nap', index: number) => {
      const key = kind + index;
      if (key === drawn || !sheets) return;
      drawn = key;
      const { columns, width, height: tall, seat } = RIDER[kind];
      pen.clearRect(0, 0, BOX.width, BOX.height);
      pen.drawImage(sheets[kind], (index % columns) * width, Math.floor(index / columns) * tall, width, tall, BOX.seat[0] - seat[0], BOX.seat[1] - seat[1], width, tall);
    };

    const place = () => {
      const { shape } = slide;
      const end = endAngle(shape);
      const k = shape.scale / RIDER.size;
      const from = point(shape, angle);
      let [x, y] = from;
      let heading = -angle;
      let squash = 0;
      if (clock > 0) {
        const t = Math.min(1, clock / HOP);
        const hop = 34 * k * 4 * t * (1 - t);
        x = lerp(from[0], shape.land, t);
        y = lerp(from[1], ground(shape), t * t) - hop;
        // Turns to face the visitor on the way down.
        heading = -end + (Math.PI / 2) * t;
        const since = clock - HOP;
        if (since > 0) squash = 0.24 * Math.exp(-since * 7) * Math.cos(since * 19);
      }
      const nap = clock - HOP - SETTLE;
      if (nap > 0) draw('nap', Math.round(clamp(nap / NAP) * (RIDER.nap.frames - 1)));
      else {
        const { frames } = RIDER.ride;
        draw('ride', ((Math.round((heading / (2 * Math.PI)) * frames) % frames) + frames) % frames);
      }
      rider.current!.style.transform = `translate(${(x - BOX.seat[0] * k).toFixed(1)}px, ${(y - BOX.seat[1] * k).toFixed(1)}px)`;
      rider.current!.style.zIndex = Math.sin(angle) > -0.02 || clock > 0 ? '4' : '2';
      canvas.current!.style.transform = squash ? `scale(${(1 + squash * 0.7).toFixed(3)}, ${(1 - squash).toFixed(3)})` : '';
      el.toggleAttribute('data-asleep', clock >= ASLEEP);
      lit.forEach(({ rim, surface }, i) => {
        const arc = slide.arcs[i];
        const share = clamp((angle - arc.from) / (arc.to - arc.from));
        rim.style.strokeDashoffset = String(1 - share);
        surface.toggleAttribute('data-on', share === 1);
      });
      stops.forEach((stop, i) => stop.toggleAttribute('data-reached', angle >= stopAngle(shape, i) - 0.2));
    };

    const land = () => {
      el.removeAttribute('data-hit');
      void el.offsetWidth;
      el.setAttribute('data-hit', '');
      play('thud');
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const { shape } = slide;
      const end = endAngle(shape);
      const goal = clock > 0 ? end : lerp(shape.start, end, progress);
      angle += (goal - angle) * (1 - Math.exp(-dt * 9));
      if (Math.abs(goal - angle) < 0.004) angle = goal;
      // I only jump off when the ground is on screen, so nobody misses the landing.
      const floor = progress > 0.992 && end - angle < 0.05 ? el.getBoundingClientRect().top + ground(shape) : -1;
      const down = clock >= ASLEEP ? progress > 0.992 : floor > 0 && floor < window.innerHeight;
      const before = clock;
      clock = down ? Math.min(ASLEEP, clock + dt) : Math.max(0, clock - dt * 3.2);
      if (before < HOP && clock >= HOP) land();
      place();
      const still = angle === goal && clock === before && (down ? clock === ASLEEP : clock === 0);
      frame = still ? 0 : requestAnimationFrame(tick);
    };
    const run = () => {
      if (frame || !sheets) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const choose = () => {
      slide = SLIDES[small.matches ? 1 : 0];
      const parts = <T extends Element>(name: string) => [...el.querySelectorAll<T & SVGPathElement>(`[data-slide="${slide.name}"] [data-${name}]`)].sort((a, b) => Number(a.getAttribute(`data-${name}`)) - Number(b.getAttribute(`data-${name}`)));
      const rims = parts('rim');
      lit = parts('surface').map((surface, i) => ({ surface, rim: rims[i] }));
      angle = lerp(slide.shape.start, endAngle(slide.shape), progress);
      place();
      run();
    };

    const start = async () => {
      const [ride, nap] = await Promise.all([load(RIDER.ride.src), load(RIDER.nap.src)]);
      if (gone) return [ride, nap].forEach((sheet) => sheet.close());
      sheets = { ride, nap };
      // The first draw of a sheet is slow. Do it now and not in the middle of the landing.
      draw('nap', 0);
      trigger = ScrollTrigger.create({
        trigger: el, start: 'top 40%', end: 'bottom 92%',
        onUpdate: (self) => { progress = self.progress; run(); },
        onRefresh: (self) => { progress = self.progress; run(); },
      });
      progress = trigger.progress;
      choose();
      el.setAttribute('data-live', '');
      small.addEventListener('change', choose);
    };
    const nearby = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      nearby.disconnect();
      // Without the pictures the page keeps the still version, with me asleep at the bottom.
      start().catch(() => undefined);
    }, { rootMargin: '3000px' });
    nearby.observe(el);

    return () => {
      gone = true;
      nearby.disconnect();
      trigger?.kill();
      cancelAnimationFrame(frame);
      small.removeEventListener('change', choose);
      sheets?.ride.close();
      sheets?.nap.close();
      el.removeAttribute('data-live');
    };
  }, []);

  return (
    <section className={`site-wrap ${s.route}`} aria-labelledby="route-title">
      <h2 id="route-title" className="site-h2">How I got routed here</h2>
      <div ref={root} className={s.map} style={SIZES}>
        <div className={s.scene}>
          {SLIDES.map(({ shape, name, arcs: halves, crown: leaves, soil: dirt, trunk: wood }) => {
            const box = { viewBox: `0 0 ${shape.width} ${height(shape)}`, width: shape.width, height: height(shape), 'data-slide': name, 'aria-hidden': true };
            const ribbon = (front: boolean) => halves.map((arc, i) => arc.front === front && (
              <Fragment key={arc.from}>
                <path d={arc.surface} className={s.surface} data-surface={i} data-on />
                <path d={arc.treads} className={s.treads} />
                <path d={arc.wall} className={s.wall} />
                <path d={arc.rim} className={s.edge} />
                <path d={arc.rim} className={s.rim} pathLength={1} data-rim={i} />
              </Fragment>
            ));
            return (
              <Fragment key={name}>
                <svg {...box} className={s.behind}>{ribbon(false)}</svg>
                <svg {...box} className={s.before}>
                  <path d={dirt[0]} className={s.soil} /><path d={dirt[1]} className={s.grass} />
                  <path d={wood.body} className={s.trunk} /><path d={wood.bark} className={s.bark} />
                  {ribbon(true)}
                </svg>
                <svg {...box} className={s.leaves}>{leaves.map((d, i) => <path key={i} d={d} data-shade={i} />)}</svg>
              </Fragment>
            );
          })}
          <div ref={rider} className={s.rider}>
            <div className={s.breath}>
              {/* Already sized and compressed. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={RIDER.asleep} alt="Cartoon 3D model of Anshit Raj in black specs and a purple kurta, asleep under a tree" width={RIDER.nap.width} height={RIDER.nap.height} style={{ width: `calc(${RIDER.nap.width}px * var(--k))`, height: `calc(${RIDER.nap.height}px * var(--k))` }} loading="lazy" decoding="async" />
              <canvas ref={canvas} width={BOX.width} height={BOX.height} aria-hidden />
            </div>
          </div>
          <div className={s.landing} aria-hidden>
            <i className={s.ring} /><i className={s.ring} />
            {Array.from({ length: 16 }, (_, i) => <i key={i} className={s.dust} style={{ '--dx': `${(i - 7.5) * 17}px`, '--dy': `${-14 - ((i * 37) % 46)}px`, '--size': `${5 + ((i * 5) % 7)}px` } as CSSProperties} />)}
            {Array.from({ length: 9 }, (_, i) => <i key={i} className={s.leaf} style={{ '--dx': `${((i * 67) % 260) - 150}px`, '--wait': `${(i % 5) * 0.16}s` } as CSSProperties} />)}
            <p className={s.snore}><span>Z</span><span>Z</span><span>Z</span></p>
          </div>
        </div>
        <ol>
          {ROUTE.map((stop, i) => (
            <li key={stop.place} data-reached style={{ '--i': i + 1 } as CSSProperties}>
              <span className={s.tile} aria-hidden>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {stop.logo ? <img src={LOGOS[stop.logo].src} alt="" width={40} height={40} loading="lazy" decoding="async" /> : stop.place[0]}
              </span>
              <div>
                <h3>{stop.place}</h3>
                <p className={s.when}>{stop.when}</p>
                <p className={s.role}>{stop.role}</p>
                <p className={s.what}>{stop.what}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
