/**
 * Sparks that spiral out of the Engineering / GTM switch. They run on one
 * canvas over the page, which exists only while they fly.
 */
const LIFE = 2100;
const SHADES = 10;
/** Gold at the sun, then pink, violet and blue as a spark flies out. */
const COLOURS = { eclipse: [[255, 214, 120], [255, 142, 84], [240, 88, 140], [160, 104, 240], [92, 116, 230]], sun: [[255, 240, 190], [255, 206, 110], [255, 150, 84], [255, 96, 92], [214, 84, 120]] };

let stop = () => {};

const smooth = (from: number, to: number, x: number) => { const t = Math.min(1, Math.max(0, (x - from) / (to - from))); return t * t * (3 - 2 * t); };
const colour = (stops: number[][], t: number) => {
  const at = Math.min(0.999, t) * (stops.length - 1), i = Math.floor(at);
  return stops[i].map((c, j) => Math.round(c + (stops[i + 1][j] - c) * (at - i))).join(',');
};

/** x and y are the centre of the sun, r its radius. The page goes dark for an eclipse and warm when the sun is back. */
export function burst(x: number, y: number, r: number, kind: keyof typeof COLOURS) {
  stop();
  const canvas = document.createElement('canvas'), pen = canvas.getContext('2d');
  if (!pen) return;
  const W = window.innerWidth, H = window.innerHeight, dpr = Math.min(1.5, window.devicePixelRatio || 1);
  canvas.width = W * dpr; canvas.height = H * dpr;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.dataset.burst = kind;
  Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', zIndex: '41', pointerEvents: 'none' });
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
  const stops = COLOURS[kind];
  let frame = 0, began = 0;
  stop = () => { cancelAnimationFrame(frame); canvas.remove(); stop = () => {}; };

  const draw = (now: number) => {
    began ||= now;
    const t = (now - began) / LIFE;
    if (t >= 1) return stop();
    pen.clearRect(0, 0, W, H);

    // The light first, with a hole in it for the moon.
    const light = pen.createRadialGradient(x, y, r * 1.25, x, y, eclipse ? r * 9 : far);
    if (eclipse) {
      const dark = smooth(0, 0.1, t) * (1 - smooth(0.42, 0.95, t));
      light.addColorStop(0, `rgba(255,232,190,${0.34 * dark})`);
      light.addColorStop(0.22, `rgba(60,44,34,${0.6 * dark})`);
      light.addColorStop(1, `rgba(5,6,8,${0.84 * dark})`);
    } else {
      const warm = smooth(0, 0.12, t) * (1 - smooth(0.2, 0.9, t));
      light.addColorStop(0, `rgba(255,238,196,${0.62 * warm})`);
      light.addColorStop(0.3, `rgba(255,214,140,${0.3 * warm})`);
      light.addColorStop(1, `rgba(255,190,120,${0.05 * warm})`);
    }
    pen.fillStyle = light;
    const around = new Path2D();
    around.rect(0, 0, W, H);
    around.arc(x, y, r * 1.02, 0, Math.PI * 2);
    pen.fill(around, 'evenodd');

    // One stroke for each shade, so two thousand sparks cost twenty strokes.
    const paths = Array.from({ length: SHADES * 2 }, () => new Path2D());
    for (const s of sparks) {
      const age = (t - s.wait) / s.lasts;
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
      pen.strokeStyle = `rgba(${colour(stops, age)},${(1 - smooth(0.55, 1, age)) * 0.95})`;
      pen.lineWidth = i < SHADES ? 1.1 : 1.8;
      pen.stroke(path);
    });
    frame = requestAnimationFrame(draw);
  };
  frame = requestAnimationFrame(draw);
}
