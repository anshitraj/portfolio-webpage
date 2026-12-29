'use client';

import { useEffect, useRef } from 'react';
import { LOGOS, type LogoId } from '@/data/logos';
import type { Lens } from '@/data/receipts';
import s from './hero.module.css';
import { useReducedMotion } from './hooks';
import { currentTheme, PAPER } from './theme';

/** What travels on the rails: money for the builder, reach for the operator. */
const CARGO: Record<Lens, LogoId[]> = {
  eng: ['usdc', 'github', 'eurc', 'solana', 'usdc', 'arc', 'google', 'base'],
  gtm: ['x', 'usdc', 'whowillfund', 'x', 'webcoin', 'circle', 'railor'],
};

const GAP = 34;
const TILE = 28;
const INK = {
  dark: { dot: '#33362f', lit: '134, 189, 159' },
  light: { dot: '#cfcec5', lit: '42, 103, 71' },
};
const NEAR = 160;
/** Seconds it takes to lay the track when the page opens. */
const LAY = 1.6;
type Point = [number, number];
type Rail = { path: Point[]; length: number };
type Trip = Rail & { at: number; speed: number; logo: LogoId; done: number };

/**
 * Cheapest way from one grid point to another: turns and points another rail
 * already uses cost extra, points under text are closed. Plain Dijkstra with
 * whole-number costs, one bucket per cost.
 */
function route(cols: number, rows: number, closed: Uint8Array, used: Float32Array, from: number, to: number): Point[] | null {
  const best = new Int32Array(cols * rows * 4).fill(1e9);
  const back = new Int32Array(cols * rows * 4).fill(-1);
  const steps = [1, cols, -1, -cols];
  const buckets: number[][] = [[]];
  for (let d = 0; d < 4; d++) { best[from * 4 + d] = 0; buckets[0].push(from * 4 + d); }
  for (let cost = 0; cost < buckets.length; cost++) {
    for (const state of buckets[cost] ?? []) {
      if (best[state] !== cost) continue;
      const cell = state >> 2;
      if (cell === to) {
        const path: Point[] = [];
        for (let k = state; k >= 0; k = back[k]) path.unshift([(k >> 2) % cols, Math.floor((k >> 2) / cols)]);
        return path;
      }
      for (let d = 0; d < 4; d++) {
        const next = cell + steps[d];
        if (next < 0 || next >= cols * rows || (d === 0 && next % cols === 0) || (d === 2 && cell % cols === 0) || (closed[next] && next !== to)) continue;
        const price = cost + 2 + (d === (state & 3) ? 0 : 7) + Math.round(used[next]);
        const k = next * 4 + d;
        if (price >= best[k]) continue;
        best[k] = price;
        back[k] = state;
        (buckets[price] ??= []).push(k);
      }
    }
  }
  return null;
}

/** Decoration behind the hero. Nothing here is needed to read the page. */
export function Rails({ lens }: { lens: Lens }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  // Switching lens changes the cargo, not the track.
  const cargo = useRef(CARGO[lens]);
  useEffect(() => {
    cargo.current = CARGO[lens];
  }, [lens]);

  useEffect(() => {
    const el = ref.current!;
    const stage = el.parentElement!;
    const pen = el.getContext('2d')!;
    const images = new Map<LogoId, HTMLImageElement>();
    const picture = (id: LogoId) => {
      if (!images.has(id)) images.set(id, Object.assign(new Image(), { src: LOGOS[id].src }));
      return images.get(id)!;
    };

    let cols = 0, rows = 0, left = 0, width = 0, height = 0;
    let closed = new Uint8Array();
    let dots: HTMLCanvasElement | null = null;
    let rails: Rail[] = [];
    let trips: Trip[] = [];
    let turn = 0;
    let laid = 0;
    let wait = 0;
    let frame = 0;
    let before = 0;
    let ink = INK[currentTheme()];
    let paper = PAPER[currentTheme()];
    let seen = false;
    const pointer = { x: -1e4, y: -1e4, heat: 0 };

    // Half pixels keep one-pixel lines sharp.
    const x = (col: number) => left + col * GAP + 0.5;
    const y = (row: number) => row * GAP + GAP / 2 + 0.5;

    const measure = () => {
      const box = el.getBoundingClientRect();
      if (Math.abs(box.width - width) < 1 && Math.abs(box.height - height) < 1) return;
      ({ width, height } = box);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      el.width = Math.round(width * dpr);
      el.height = Math.round(height * dpr);
      pen.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(width / GAP) + 1;
      rows = Math.ceil(height / GAP);
      left = Math.round((width - (cols - 1) * GAP) / 2);
      closed = new Uint8Array(cols * rows);

      // Text stays clear. The phone, or the head on a small screen, is where every rail ends.
      const rect = (part: string) => {
        const r = stage.querySelector(part)?.getBoundingClientRect();
        return r && r.width ? { l: r.left - box.left, r: r.right - box.left, t: r.top - box.top, b: r.bottom - box.top } : null;
      };
      const board = rect('[data-rail="board"]');
      const walls = [rect('[data-rail="text"]'), board].filter((r) => r !== null);
      const phone = rect('[data-rail="phone"]');
      const head = rect('[data-portrait]');
      for (let i = 0; i < cols * rows; i++) {
        const px = x(i % cols), py = y(Math.floor(i / cols));
        if (py < 84 || walls.some((r) => px > r.l - 16 && px < r.r + 16 && py > r.t - 16 && py < r.b + 16)) closed[i] = 1;
      }
      const goal = phone ?? (head && { l: width * 0.36, r: width * 0.64, t: 84, b: board?.t ?? head.b });
      rails = goal ? lay(goal, phone ? 4 : 3) : [];

      speckle();
      trips = [];
      if (reduced) still();
    };

    const speckle = () => {
      dots = document.createElement('canvas');
      dots.width = el.width;
      dots.height = el.height;
      const to = dots.getContext('2d')!;
      to.scale(el.width / width, el.height / height);
      to.fillStyle = ink.dot;
      for (let i = 0; i < cols * rows; i++) if (!closed[i]) to.fillRect(x(i % cols) - 1, y(Math.floor(i / cols)) - 1, 2, 2);
    };

    /** Rails from both edges of the window into the goal, in order, so they run side by side instead of crossing. */
    const lay = (goal: { l: number; r: number; t: number; b: number }, most: number): Rail[] => {
      const used = new Float32Array(cols * rows);
      const inside = [Math.ceil((goal.l + 14 - left) / GAP), Math.floor((goal.r - 14 - left) / GAP)];
      const first = Math.ceil((goal.t + 24) / GAP), last = Math.floor((goal.b - 40) / GAP);
      const made: Rail[] = [];
      const pick = (list: number[], k: number, n: number) => list[Math.round(((list.length - 1) * (k + 0.5)) / n - 0.5 / n)];
      for (const side of [0, 1]) {
        const edge = side ? cols - 1 : 0;
        const open = Array.from({ length: rows }, (_, r) => r).filter((r) => !closed[r * cols + edge] && y(r) < height * 0.92);
        // A row with a clear run to the goal beats one that starts behind the text.
        const clear = open.filter((r) => !side && Array.from({ length: Math.max(0, inside[0]) }, (_, c) => c).every((c) => !closed[r * cols + c]));
        const from = clear.length >= 3 ? clear : open;
        const n = Math.min(side || !clear.length ? most : most + 2, from.length);
        for (let k = 0; k < n; k++) {
          const start = pick(from, k, n) * cols + edge;
          const end = Math.round(first + ((last - first) * (k + 0.5)) / n) * cols + inside[side];
          const cells = start === end ? null : route(cols, rows, closed, used, start, end);
          if (!cells) continue;
          for (const [c, r] of cells) used[r * cols + c] += 9;
          // Begin outside the window, so nothing pops into view.
          const path = cells.map(([c, r]): Point => [x(c), y(r)]);
          path.unshift([path[0][0] + (side ? GAP : -GAP), path[0][1]]);
          made.push({ path, length: path.length - 1 });
        }
      }
      return made;
    };

    const spot = (path: Point[], n: number): Point => {
      const i = Math.min(path.length - 2, Math.floor(n));
      const share = n - i;
      return [path[i][0] + (path[i + 1][0] - path[i][0]) * share, path[i][1] + (path[i + 1][1] - path[i][1]) * share];
    };
    const line = (path: Point[], from: number, to: number) => {
      pen.beginPath();
      pen.moveTo(...spot(path, from));
      for (let i = Math.floor(from) + 1; i < to; i++) pen.lineTo(...path[i]);
      pen.lineTo(...spot(path, to));
      pen.stroke();
    };

    const map = (share: number) => {
      pen.lineWidth = 1;
      for (const { path, length } of rails) {
        const to = length * share;
        pen.strokeStyle = `rgba(${ink.lit}, 0.3)`;
        if (to > 0) line(path, 0, to);
        // A station wherever the track turns.
        for (let i = 1; i < path.length - 1 && i <= to; i++) {
          const [a, b, c] = [path[i - 1], path[i], path[i + 1]];
          if ((a[0] === b[0]) === (b[0] === c[0])) continue;
          pen.fillStyle = paper;
          pen.strokeStyle = `rgba(${ink.lit}, 0.6)`;
          pen.fillRect(b[0] - 3, b[1] - 3, 6, 6);
          pen.strokeRect(b[0] - 3, b[1] - 3, 6, 6);
        }
      }
    };

    const tile = (id: LogoId, [cx, cy]: Point) => {
      const logo: { src: string; tile?: string; fill?: true } = LOGOS[id];
      const img = picture(id);
      const l = Math.round(cx - TILE / 2), t = Math.round(cy - TILE / 2);
      pen.fillStyle = paper;
      pen.fillRect(l - 3, t - 3, TILE + 6, TILE + 6);
      pen.fillStyle = logo.tile ?? '#fff';
      pen.fillRect(l, t, TILE, TILE);
      const pad = logo.fill ? 0 : 4;
      if (img.complete && img.naturalWidth) pen.drawImage(img, l + pad, t + pad, TILE - pad * 2, TILE - pad * 2);
      pen.lineWidth = 1;
      pen.strokeStyle = 'rgba(128, 128, 118, 0.6)';
      pen.strokeRect(l + 0.5, t + 0.5, TILE - 1, TILE - 1);
    };

    const paint = (trip: Trip) => {
      const fade = Math.max(0, 1 - trip.done / 1.2);
      const tail = Math.max(0, trip.at - 7);
      pen.lineWidth = 2;
      for (let k = 0; k < 7; k++) {
        const a = tail + ((trip.at - tail) * k) / 7;
        pen.strokeStyle = `rgba(${ink.lit}, ${0.16 * (k + 1) * fade})`;
        if (trip.at > a) line(trip.path, a, Math.min(trip.at, a + (trip.at - tail) / 7 + 0.02));
      }
      if (!trip.done) tile(trip.logo, spot(trip.path, trip.at));
    };

    const depart = (rail: Rail): Trip => ({ ...rail, at: 0, speed: 4 + Math.random() * 2.4, logo: cargo.current[turn++ % cargo.current.length], done: 0 });

    /** Reduced motion: the same map, parked. */
    const still = () => {
      const render = () => {
        pen.clearRect(0, 0, width, height);
        if (dots) pen.drawImage(dots, 0, 0, width, height);
        map(1);
        rails.forEach((rail, i) => { if (i % 2 === 0) tile(cargo.current[i % cargo.current.length], spot(rail.path, rail.length * (0.3 + (i % 3) * 0.15))); });
      };
      render();
      window.setTimeout(render, 600);
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - before) / 1000);
      before = now;
      laid = Math.min(1, laid + dt / LAY);
      wait -= dt;
      if (laid === 1 && wait < 0) {
        const free = rails.filter((rail) => !trips.some((trip) => trip.path === rail.path && trip.at < 7));
        const rail = free[Math.floor(Math.random() * free.length)];
        if (rail) trips.push(depart(rail));
        wait = width < 768 ? 1.1 : 0.7;
      }

      pen.clearRect(0, 0, width, height);
      pen.drawImage(dots!, 0, 0, width, height);
      map(laid < 0.5 ? 4 * laid ** 3 : 1 - (2 - 2 * laid) ** 3 / 2);

      pointer.heat *= 0.985;
      if (pointer.heat > 0.02) {
        const c0 = Math.max(0, Math.floor((pointer.x - NEAR - left) / GAP)), c1 = Math.min(cols - 1, Math.ceil((pointer.x + NEAR - left) / GAP));
        const r0 = Math.max(0, Math.floor((pointer.y - NEAR) / GAP)), r1 = Math.min(rows - 1, Math.ceil((pointer.y + NEAR) / GAP));
        for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
          const share = 1 - Math.hypot(x(c) - pointer.x, y(r) - pointer.y) / NEAR;
          if (share <= 0 || closed[r * cols + c]) continue;
          const side = 2 + share * 9;
          pen.fillStyle = `rgba(${ink.lit}, ${share * pointer.heat})`;
          pen.fillRect(x(c) - side / 2, y(r) - side / 2, side, side);
        }
      }

      for (const trip of trips) {
        if (trip.at < trip.length) trip.at = Math.min(trip.length, trip.at + trip.speed * dt);
        else trip.done += dt;
        paint(trip);
      }
      trips = trips.filter((trip) => trip.done < 1.2);
    };

    const run = () => {
      cancelAnimationFrame(frame);
      if (reduced || !seen || document.hidden || !dots) return;
      before = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const box = el.getBoundingClientRect();
      Object.assign(pointer, { x: e.clientX - box.left, y: e.clientY - box.top, heat: 1 });
    };
    const watch = new IntersectionObserver((entries) => { seen = entries.at(-1)!.isIntersecting; run(); });
    const size = new ResizeObserver(() => { measure(); run(); });

    // Day and night each have their own ink.
    const theme = new MutationObserver(() => {
      ink = INK[currentTheme()];
      paper = PAPER[currentTheme()];
      if (!dots) return;
      speckle();
      if (reduced) still();
    });
    theme.observe(document.documentElement, { attributeFilter: ['data-theme'] });

    // The headline and the face paint first.
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const handle = idle(() => {
      cargo.current.forEach(picture);
      size.observe(stage);
      watch.observe(el);
      el.dataset.on = '';
    }, { timeout: 2000 });
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('visibilitychange', run);
    return () => {
      cancel(handle);
      cancelAnimationFrame(frame);
      watch.disconnect();
      size.disconnect();
      theme.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', run);
    };
  }, [reduced]);

  return <canvas ref={ref} className={s.rails} aria-hidden />;
}
