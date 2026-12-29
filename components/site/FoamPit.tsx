'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { STACK, type Tech } from '@/data/stack';
import { cube, kick, level, locate, middle, pour, RATE, sides, step, type Cube, type Pit } from './foam';
import s from './foam.module.css';
import { play } from './sound';

/** Room above the glass, so a thrown cube can leave the tank and fall back in. Matches the CSS. */
const AIR = 96;
/** The glass takes a few pixels on each side. */
const EDGE = 3;
/** How far away the eye is. Smaller bends the view more. */
const EYE = 1150;
/** Plain foam behind the logos. */
const PLAIN = ['#3f6150', '#6a6554', '#2f4a3d', '#4a4c46', '#8a8268', '#365446'];
/** Me: the picture, the point in it that sits on the body, and its height in body widths. */
const ME = { src: '/figure/jump.webp', anchor: [0.5, 0.6], tall: 3 };

type Face = HTMLCanvasElement;
type Rgb = [number, number, number];
const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
const shade = ([r, g, b]: Rgb, by: number) => {
  const to = by > 1 ? 255 : 0, k = Math.abs(1 - by);
  return `rgb(${[r, g, b].map((c) => Math.round(c + (to - c) * k)).join()})`;
};

function load(src: string) {
  const img = new Image();
  img.src = src;
  return img.decode().then(() => img, () => null);
}

/** One side of a cube: foam with small holes, a cut edge, and the logo printed on it. */
function face(tone: string, side: number, tech?: Tech, logo?: HTMLImageElement | null): Face {
  const el = document.createElement('canvas');
  el.width = el.height = side;
  const pen = el.getContext('2d')!;
  pen.fillStyle = tone;
  pen.fillRect(0, 0, side, side);
  if (tech?.full && logo) pen.drawImage(logo, 0, 0, side, side);
  let seed = tone.charCodeAt(2) * 131 + tone.charCodeAt(4) * 17 + 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 150; i++) {
    const r = side * (0.004 + random() * 0.009);
    pen.fillStyle = i % 3 ? 'rgb(0 0 0 / 0.1)' : 'rgb(255 255 255 / 0.13)';
    pen.fillRect(random() * side, random() * side, r * 2, r * 2);
  }
  if (tech && logo && !tech.full) {
    const wide = Math.round(side * (tech.colour ? 0.68 : 0.54)), at = (side - wide) / 2;
    const print = document.createElement('canvas');
    print.width = print.height = wide;
    const ink = print.getContext('2d')!;
    ink.drawImage(logo, 0, 0, wide, wide);
    if (!tech.colour) {
      ink.globalCompositeOperation = 'source-in';
      ink.fillStyle = tech.ink ?? '#fff';
      ink.fillRect(0, 0, wide, wide);
    }
    pen.drawImage(print, at, at);
  }
  const light = pen.createLinearGradient(0, 0, side, side);
  light.addColorStop(0, 'rgb(255 255 255 / 0.16)');
  light.addColorStop(0.5, 'rgb(255 255 255 / 0)');
  light.addColorStop(1, 'rgb(0 0 0 / 0.2)');
  pen.fillStyle = light;
  pen.fillRect(0, 0, side, side);
  pen.strokeStyle = 'rgb(255 255 255 / 0.2)';
  pen.lineWidth = Math.max(1, side * 0.016);
  pen.strokeRect(0, 0, side, side);
  return el;
}

export function FoamPit() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const jump = useRef<() => void>(() => {});
  const [held, setHeld] = useState<Tech | null>(null);
  const [jumped, setJumped] = useState(false);

  useEffect(() => {
    const el = canvas.current!;
    const pen = el.getContext('2d')!;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let dpr = 1, W = 0, H = 0, big = 90, deep = 240;
    /** Logos in front, plain foam behind. The two never touch each other. */
    let front: Pit = { width: 1, height: 1, cubes: [], hold: null, down: [0, 1], calm: 0 };
    let back: Pit = { ...front, cubes: [] };
    let faces = new Map<Cube, { face: Face; tone: Rgb; tech?: Tech }>();
    let logos: (HTMLImageElement | null)[] = [];
    let me: { body: Cube; falling: boolean; steps: number } | null = null;
    let portrait: HTMLImageElement | null = null;
    let room: HTMLCanvasElement | null = null, glass: HTMLCanvasElement | null = null;
    let frame = 0, last = 0, owed = 0, quiet = 0, shake = 0;
    let seen = false, poured = false, gone = false;

    /* ── View ─────────────────────────────────────────────────────── */

    const eye = () => [W / 2, H * 0.1] as const;
    const see = (x: number, y: number, z: number): [number, number] => {
      const [ex, ey] = eye(), k = EYE / (EYE + z);
      return [EDGE + ex + (x - ex) * k, AIR + ey + (y - ey) * k];
    };
    const shape = (to: CanvasRenderingContext2D, points: [number, number][], fill: string | CanvasGradient) => {
      to.beginPath();
      points.forEach(([x, y], i) => (i ? to.lineTo(x, y) : to.moveTo(x, y)));
      to.closePath();
      to.fillStyle = fill;
      to.fill();
    };

    /** The empty tank and the light on its front pane never change, so they are drawn once. */
    const build = () => {
      const layer = () => {
        const c = document.createElement('canvas');
        c.width = el.width; c.height = el.height;
        const to = c.getContext('2d')!;
        to.setTransform(dpr, 0, 0, dpr, 0, 0);
        return [c, to] as const;
      };
      const at = (z: number) => [see(0, 0, z), see(W, 0, z), see(W, H, z), see(0, H, z)] as const;
      const [a, b, c, d] = at(0), [e, f, g, h] = at(deep);
      let to: CanvasRenderingContext2D;
      const line = (points: (readonly [number, number])[], alpha: number, width = 1) => {
        to.beginPath();
        points.forEach(([x, y], i) => (i ? to.lineTo(x, y) : to.moveTo(x, y)));
        to.strokeStyle = `rgb(38 70 54 / ${alpha})`;
        to.lineWidth = width;
        to.stroke();
      };
      const fade = (x0: number, y0: number, x1: number, y1: number, ...stops: [number, string][]) => {
        const g1 = to.createLinearGradient(x0, y0, x1, y1);
        stops.forEach(([p, colour]) => g1.addColorStop(p, colour));
        return g1;
      };

      [room, to] = layer();
      shape(to, [e, f, g, h], fade(0, e[1], 0, g[1], [0, 'rgb(42 103 71 / 0.04)'], [1, 'rgb(42 103 71 / 0.11)']));
      shape(to, [a, e, h, d], fade(a[0], 0, e[0], 0, [0, 'rgb(38 70 54 / 0.14)'], [1, 'rgb(38 70 54 / 0.05)']));
      shape(to, [b, f, g, c], fade(b[0], 0, f[0], 0, [0, 'rgb(38 70 54 / 0.14)'], [1, 'rgb(38 70 54 / 0.05)']));
      shape(to, [h, g, c, d], fade(0, h[1], 0, d[1], [0, '#d3ddd4'], [1, '#bfcfc3']));
      line([e, f, g, h, e], 0.2);
      line([a, e], 0.26); line([b, f], 0.26); line([d, h], 0.2); line([c, g], 0.2);

      [glass, to] = layer();
      const streak = (x: number, w: number, alpha: number) => shape(to, [[x + H * 0.34, a[1]], [x + w + H * 0.34, a[1]], [x + w, d[1]], [x, d[1]]], fade(0, a[1], 0, d[1], [0, `rgb(255 255 255 / ${alpha})`], [1, `rgb(255 255 255 / ${alpha * 0.15})`]));
      streak(W * 0.05, W * 0.075, 0.1);
      streak(W * 0.145, W * 0.018, 0.08);
      streak(W * 0.74, W * 0.1, 0.055);
      line([a, d, c, b], 0.6, 2);
      line([[a[0] + 7, a[1]], [d[0] + 7, d[1] - 7], [c[0] - 7, c[1] - 7], [b[0] - 7, b[1]]], 0.13);
      // The open rim is the thickest part of the glass, so it catches most light.
      line([a, b], 0.85, 3);
      line([[a[0], a[1] + 6], [b[0], b[1] + 6]], 0.22);
    };

    /* ── Drawing ──────────────────────────────────────────────────── */

    const paint = (cubes: Cube[], z: number, dim: number) => {
      const [ex, ey] = eye(), haze = `rgb(250 250 247 / ${1 - dim})`;
      const list = cubes.filter((c) => faces.has(c)).map((c) => {
        const [mx, my] = middle(c), [ax, ay, bx, by] = sides(c);
        const x = [mx - ax / 2 - bx / 2, mx + ax / 2 - bx / 2, mx + ax / 2 + bx / 2, mx - ax / 2 + bx / 2];
        const y = [my - ay / 2 - by / 2, my + ay / 2 - by / 2, my + ay / 2 + by / 2, my - ay / 2 + by / 2];
        return { ...faces.get(c)!, x, y, size: c.size, far: Math.hypot(mx - ex, my - ey) };
      });
      // Sides run away from the glass. The ones nearer the middle of the view cover the ones further out.
      list.sort((p, q) => q.far - p.far);
      for (const { x, y, tone, size } of list) {
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4, nx = y[j] - y[i], ny = x[i] - x[j];
          if ((ex - x[i]) * nx + (ey - y[i]) * ny <= 0) continue;
          const up = -ny / (Math.hypot(nx, ny) || 1);
          const side = [see(x[i], y[i], z), see(x[j], y[j], z), see(x[j], y[j], z + size), see(x[i], y[i], z + size)];
          shape(pen, side, shade(tone, 0.56 + (up > 0 ? up * 0.56 : up * 0.16)));
          if (dim < 1) shape(pen, side, haze);
        }
      }
      for (const { x, y, face: side } of list) {
        const [px, py] = see(x[0], y[0], z), [qx, qy] = see(x[1], y[1], z), [rx, ry] = see(x[3], y[3], z), n = side.width;
        pen.setTransform((dpr * (qx - px)) / n, (dpr * (qy - py)) / n, (dpr * (rx - px)) / n, (dpr * (ry - py)) / n, dpr * px, dpr * py);
        pen.drawImage(side, 0, 0);
        if (dim < 1) { pen.fillStyle = haze; pen.fillRect(0, 0, n, n); }
      }
      pen.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      if (!room || !glass) return;
      pen.setTransform(1, 0, 0, 1, 0, 0);
      pen.clearRect(0, 0, el.width, el.height);
      pen.drawImage(room, 0, 0);
      pen.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (shake > 0.4) pen.translate(0, Math.sin(shake * 2.1) * shake * 0.5);
      paint(back.cubes, big * 1.35, 0.62);
      if (me && portrait) {
        const [mx, my] = middle(me.body), [ax, ay] = sides(me.body), [x, y] = see(mx, my, big * 0.5);
        const tall = me.body.size * ME.tall, wide = tall * (portrait.naturalWidth / portrait.naturalHeight);
        pen.save();
        pen.translate(x, y);
        pen.rotate(Math.atan2(ay, ax));
        pen.drawImage(portrait, -wide * ME.anchor[0], -tall * ME.anchor[1], wide, tall);
        pen.restore();
      }
      paint(front.cubes, 6, 1);
      pen.setTransform(1, 0, 0, 1, 0, 0);
      // Cubes fade in from above instead of being cut off by the edge of the picture.
      const top = pen.createLinearGradient(0, 0, 0, AIR * dpr);
      top.addColorStop(0, '#000');
      top.addColorStop(1, 'transparent');
      pen.globalCompositeOperation = 'destination-out';
      pen.fillStyle = top;
      pen.fillRect(0, 0, el.width, AIR * dpr);
      pen.globalCompositeOperation = 'source-over';
      pen.drawImage(glass, 0, 0);
    };

    /* ── Time ─────────────────────────────────────────────────────── */

    const splash = (x: number, y: number, reach: number, speed: number) => {
      for (const c of [...front.cubes, ...back.cubes]) {
        if (c === me?.body) continue;
        const [cx, cy] = middle(c), dx = cx - x, dy = cy - y, far = Math.hypot(dx, dy) || 1;
        if (far > reach) continue;
        const k = speed * (1 - far / reach);
        kick(c, cx - dx * 0.2, cy + c.size * 0.2, (dx / far) * k * 0.8, -k);
      }
    };
    const advance = () => {
      // Head up for the first seconds, or my face ends up under the foam. Then the pile may rest.
      if (me && me.steps++ < RATE * 3 && front.hold?.cube !== me.body) level(me.body, 0.02);
      const fast = Math.max(step(front), step(back));
      if (me?.falling && me.body.rests) {
        me.falling = false;
        const [x, y] = middle(me.body);
        splash(x, y, big * 3.4, 1500);
        shake = still ? 0 : 14;
        play('thud');
      }
      quiet = fast || front.hold ? 0 : quiet + 1;
    };
    const tick = (now: number) => {
      owed = Math.min(owed + ((now - last) / 1000) * RATE, 4);
      last = now;
      for (; owed >= 1; owed--) advance();
      shake *= 0.86;
      draw();
      frame = quiet > 24 ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      quiet = front.calm = back.calm = 0;
      if (frame || !seen || !poured || document.hidden) return;
      last = performance.now();
      owed = 0;
      frame = requestAnimationFrame(tick);
    };
    const rest = () => { cancelAnimationFrame(frame); frame = 0; };

    /* ── Filling the tank ─────────────────────────────────────────── */

    const fill = () => {
      me = null;
      setJumped(false);
      let seed = 402;
      const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const count = STACK.length;
      // Just over half full, whatever the shape of the tank.
      big = Math.min(116, Math.sqrt((W * H * 0.47) / count));
      deep = big * 2.7;
      const spread = (i: number) => big * (0.9 + ((i * 7) % 10) * 0.022);
      front = { width: W, height: H, cubes: pour(count, W, spread, random), hold: null, down: front.down, calm: 0 };
      const more = Math.round((W * H * 0.4) / (big * big * 0.85));
      back = { width: W, height: H, cubes: pour(more, W, (i) => big * (0.78 + ((i * 3) % 7) * 0.05), random), hold: null, down: front.down, calm: 0 };
      const side = Math.round(big * dpr * 1.1);
      faces = new Map();
      front.cubes.forEach((c, i) => faces.set(c, { face: face(STACK[i].tone, side, STACK[i], logos[i]), tone: rgb(STACK[i].tone), tech: STACK[i] }));
      const plain = PLAIN.map((tone) => face(tone, side));
      back.cubes.forEach((c, i) => faces.set(c, { face: plain[i % PLAIN.length], tone: rgb(PLAIN[i % PLAIN.length]) }));
      if (still) for (let i = 0; i < 1200 && quiet < 24; i++) advance();
      build();
      draw();
    };
    const measure = () => {
      const width = el.clientWidth - EDGE * 2, height = el.clientHeight - AIR - EDGE;
      if (!logos.length || (Math.abs(width - W) < 2 && Math.abs(height - H) < 2)) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = width; H = height;
      el.width = Math.round(el.clientWidth * dpr);
      el.height = Math.round(el.clientHeight * dpr);
      fill();
      wake();
    };

    /* ── Hands ────────────────────────────────────────────────────── */

    const hand = { x: 0, y: 0, at: 0, downX: 0, downY: 0, downAt: 0, down: false };
    const where = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      return [e.clientX - box.left - EDGE, e.clientY - box.top - AIR] as const;
    };
    const under = (x: number, y: number) => front.cubes.find((c) => {
      const [u, v] = locate(c, x, y);
      return u >= 0 && u <= 1 && v >= 0 && v <= 1;
    });
    const name = (c?: Cube) => setHeld((c && faces.get(c)?.tech) ?? null);

    const onDown = (e: PointerEvent) => {
      const [x, y] = where(e), c = under(x, y);
      Object.assign(hand, { x, y, at: e.timeStamp, downX: x, downY: y, downAt: e.timeStamp, down: true });
      name(c);
      if (!c) return;
      const [u, v] = locate(c, x, y);
      front.hold = { cube: c, u, v, x, y };
      if (e.pointerType === 'mouse') el.setPointerCapture(e.pointerId);
      wake();
    };
    const onMove = (e: PointerEvent) => {
      const [x, y] = where(e);
      if (front.hold) {
        front.hold.x = Math.max(0, Math.min(W, x));
        front.hold.y = Math.min(H, y);
        wake();
      } else if (e.pointerType === 'mouse') {
        name(under(x, y));
        // A fast hand ploughs through the foam.
        const dt = Math.max(8, e.timeStamp - hand.at) / 1000, vx = (x - hand.x) / dt, vy = (y - hand.y) / dt, speed = Math.hypot(vx, vy);
        if (!still && speed > 500 && dt < 0.1) {
          const k = Math.min(0.22, 420 / speed);
          for (const c of front.cubes) {
            const [cx, cy] = middle(c);
            if (Math.hypot(cx - x, cy - y) < c.size * 0.85) { kick(c, x, y, vx * k, vy * k); wake(); }
          }
        }
      }
      Object.assign(hand, { x, y, at: e.timeStamp });
    };
    const onUp = (e: PointerEvent) => {
      front.hold = null;
      if (hand.down && e.type === 'pointerup' && e.timeStamp - hand.downAt < 300 && Math.hypot(hand.x - hand.downX, hand.y - hand.downY) < 8) {
        splash(hand.downX, hand.downY + big * 0.6, big * 2.1, 900);
      }
      hand.down = false;
      wake();
    };
    const onLeave = () => { if (!front.hold) name(); };
    /** On a phone the foam falls to whichever side is lower. */
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma === null) return;
      const lean = Math.sin((Math.max(-60, Math.min(60, e.gamma)) * Math.PI) / 180);
      if (Math.abs(lean - front.down[0]) < 0.03) return;
      front.down = back.down = [lean, Math.sqrt(1 - lean * lean)];
      wake();
    };

    jump.current = () => {
      if (!front.cubes.length) return;
      poured = true;
      setJumped(true);
      if (me) front.cubes = front.cubes.filter((c) => c !== me!.body);
      const own = big, x = W * (0.3 + Math.random() * 0.4);
      const body = cube(x, -AIR - own * 1.6, own, (Math.random() - 0.5) * 0.5, 0.6);
      body.light *= 0.35;
      kick(body, x, -AIR - own * 1.6, 0, 700);
      front.cubes.push(body);
      me = { body, falling: true, steps: 0 };
      wake();
    };

    const size = new ResizeObserver(measure);
    const near = new IntersectionObserver((entries) => {
      if (!entries.at(-1)!.isIntersecting) return;
      near.disconnect();
      Promise.all([Promise.all(STACK.map((t) => load(t.icon))), load(ME.src)]).then(([all, picture]) => {
        if (gone) return;
        logos = all;
        portrait = picture;
        size.observe(el);
        view.observe(el);
      });
    }, { rootMargin: '900px' });
    const view = new IntersectionObserver((entries) => {
      const entry = entries.at(-1)!;
      seen = entry.isIntersecting;
      if (entry.intersectionRatio > 0.35) poured = true;
      if (seen) wake(); else rest();
    }, { threshold: [0, 0.36] });
    near.observe(el);

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    el.addEventListener('pointerleave', onLeave);
    document.addEventListener('visibilitychange', wake);
    if (!still && window.matchMedia('(pointer: coarse)').matches) window.addEventListener('deviceorientation', onTilt);
    return () => {
      gone = true;
      rest();
      size.disconnect();
      near.disconnect();
      view.disconnect();
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      el.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', wake);
      window.removeEventListener('deviceorientation', onTilt);
    };
  }, []);

  const onJump = useCallback(() => jump.current(), []);
  return (
    <section id="stack" className={`site-wrap ${s.stack}`} aria-labelledby="stack-title">
      <div className={s.intro}>
        <div>
          <h2 id="stack-title" className="site-h2">My stack is a foam pit</h2>
          <p className="site-lede">Grab a cube. Throw it. Or send me in.</p>
        </div>
        <button type="button" className="site-btn" data-solid onClick={onJump}>{jumped ? 'Jump again' : 'Make me jump'}</button>
      </div>
      <div className={s.tank}>
        <canvas ref={canvas} aria-hidden />
        <p className={s.label} aria-hidden data-on={held ? true : undefined}>
          <strong>{held?.name}</strong>
          <span>{held?.used.map(([, project]) => project).join(', ')}</span>
        </p>
      </div>
      <ul className="sr-only">
        {STACK.map(({ name, used }) => <li key={name}>{name}, used in {used.map(([, project]) => project).join(', ')}</li>)}
      </ul>
    </section>
  );
}
