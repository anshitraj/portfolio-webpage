/**
 * Sparks for the Engineering / GTM switch. They spiral out of an eclipse, and
 * the sun pulls them back in, which is the same flight played backwards. They
 * run on one canvas over the page, which exists only while they fly.
 */
const LIFE = { eclipse: 2100, sun: 1900 };
const SHADES = 10;
/** Gold at the sun, then pink, violet and blue as a spark flies out. */
/** By day the page is white, so the same colours are deeper. */
const COLOURS = {
  eclipse: [[255, 214, 120], [255, 142, 84], [240, 88, 140], [160, 104, 240], [92, 116, 230]],
  sun: [[240, 150, 20], [238, 92, 40], [222, 52, 104], [136, 76, 224], [70, 92, 214]],
};

let stop = () => {};

const smooth = (from: number, to: number, x: number) => { const t = Math.min(1, Math.max(0, (x - from) / (to - from))); return t * t * (3 - 2 * t); };
const colour = (stops: number[][], t: number) => {
  const at = Math.min(0.999, t) * (stops.length - 1), i = Math.floor(at);
  return stops[i].map((c, j) => Math.round(c + (stops[i + 1][j] - c) * (at - i))).join(',');
};

/** x and y are the centre of the sun, r its radius. The page goes dark for an eclipse and warm when the sun is back. */
export function burst(x: number, y: number, r: number, kind: keyof typeof LIFE) {
  stop();
  const canvas = document.createElement('canvas'), pen = canvas.getContext('2d');
  if (!pen) return;
  const W = window.innerWidth, H = window.innerHeight, dpr = Math.min(1.5, window.devicePixelRatio || 1);
  canvas.width = W * dpr; canvas.height = H * dpr;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.dataset.burst = kind;
  Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', zIndex: '41', pointerEvents: 'none', viewTransitionName: 'sparks' });
  document.body.append(canvas);
  pen.scale(dpr, dpr);
  pen.lineCap = 'round';

  const far = Math.min(1000, Math.hypot(W, H) * 0.8), eclipse = kind === 'eclipse';
  const sparks = Array.from({ length: W < 768 ? 900 : 2000 }, () => ({
    angle: Math.random() * Math.PI * 2,
    reach: far * (0.12 + 0.88 * Math.random() ** 1.25),
    turn: 1.5 + Math.random() * 1.1,
    wait: Math.random() ** 1.6 * 0.34,
    lasts: 0.42 + Math.random() * 0.24,
  }));
  const stars = Array.from({ length: eclipse ? Math.round((W * H) / 9000) : 0 }, () => ({ x: Math.random() * W, y: Math.random() * H, size: 0.5 + Math.random() ** 3 * 1.2, beat: Math.random() * 6 }));
  let frame = 0, began = 0;
  stop = () => { cancelAnimationFrame(frame); canvas.remove(); stop = () => {}; };

  const draw = (now: number) => {
    began ||= now;
    const t = (now - began) / LIFE[kind];
    if (t >= 1) return stop();
    pen.clearRect(0, 0, W, H);

    // The light first, with a hole in it for the moon.
    const light = pen.createRadialGradient(x, y, r * 1.25, x, y, eclipse ? r * 9 : far);
    if (eclipse) {
      const dark = smooth(0, 0.1, t) * (1 - smooth(0.42, 0.95, t));
      light.addColorStop(0, `rgba(255,232,190,${0.34 * dark})`);
      light.addColorStop(0.22, `rgba(60,44,34,${0.45 * dark})`);
      light.addColorStop(1, `rgba(5,6,8,${0.5 * dark})`);
    } else {
      const warm = smooth(0, 0.6, t) * (1 - smooth(0.7, 1, t));
      light.addColorStop(0, `rgba(255,238,196,${0.62 * warm})`);
      light.addColorStop(0.3, `rgba(255,214,140,${0.3 * warm})`);
      light.addColorStop(1, `rgba(255,190,120,${0.05 * warm})`);
    }
    pen.fillStyle = light;
    const around = new Path2D();
    around.rect(0, 0, W, H);
    around.arc(x, y, r * 1.02, 0, Math.PI * 2);
    pen.fill(around, 'evenodd');

    const night = smooth(0.08, 0.25, t) * (1 - smooth(0.6, 1, t));
    for (const star of stars) {
      pen.fillStyle = `rgba(232,236,255,${night * (0.55 + 0.35 * Math.sin(star.beat + t * 9))})`;
      pen.fillRect(star.x, star.y, star.size, star.size);
    }

    // One stroke for each shade, so two thousand sparks cost twenty strokes.
    const paths = Array.from({ length: SHADES * 2 }, () => new Path2D());
    for (const s of sparks) {
      const age = ((eclipse ? t : 1 - t) - s.wait) / s.lasts;
      if (age <= 0 || age >= 1) continue;
      const at = (a: number) => {
        const out = 1 - (1 - a) ** 2.2, d = r * 1.15 + s.reach * out, turn = s.angle + s.turn * out;
        return [x + Math.cos(turn) * d, y + Math.sin(turn) * d];
      };
      const [ax, ay] = at(Math.max(0, age - 0.035)), [bx, by] = at(age);
      const path = paths[Math.min(SHADES - 1, Math.floor(age * SHADES)) + (s.lasts > 0.56 ? SHADES : 0)];
      path.moveTo(ax, ay); path.lineTo(bx, by);
    }
    paths.forEach((path, i) => {
      const age = ((i % SHADES) + 0.5) / SHADES;
      pen.strokeStyle = `rgba(${colour(COLOURS[kind], age)},${(1 - smooth(0.55, 1, age)) * 0.95})`;
      pen.lineWidth = i < SHADES ? 1.1 : 1.8;
      pen.stroke(path);
    });
    frame = requestAnimationFrame(draw);
  };
  frame = requestAnimationFrame(draw);
}
