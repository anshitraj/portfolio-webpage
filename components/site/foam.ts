/**
 * Physics for the foam pit: soft squares, no drawing.
 *
 * Each cube is four corners that remember where they were a moment ago
 * (Verlet), pulled back towards a square every step (shape matching). A soft
 * pull is what makes them look like foam: they squash, then recover.
 */
export type Cube = {
  /** Corners: top left, top right, bottom right, bottom left. */
  x: number[];
  y: number[];
  /** The same corners one step earlier. */
  ox: number[];
  oy: number[];
  size: number;
  /** One over the mass. Bigger cubes push smaller ones. */
  light: number;
  /** How hard it pulls itself back into shape, 0 to 1. */
  firm: number;
  /** Leaning on something during this step. */
  rests: boolean;
  /** Where its middle was when the step began. */
  mx: number;
  my: number;
};

export type Hold = { cube: Cube; u: number; v: number; x: number; y: number };

const CORNER = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]] as const;
/** Steps per second, and passes over every contact in one step. */
export const RATE = 120;
const PASSES = 5;
const GRAVITY = 2300 / (RATE * RATE);
const DRAG = 0.996;
const GRIP = 0.55;
/** Cubes may sink this far into each other. It keeps a resting pile quiet. */
const SLOP = 0.4;
/** Under this many pixels a step, a cube that leans on another one comes to rest. */
const CALM = 0.6;
/** A pile where nothing moves this much in a step is only trembling. */
const TREMBLE = 0.35;

export function cube(x: number, y: number, size: number, angle: number, firm = 0.3): Cube {
  const cos = Math.cos(angle) * size, sin = Math.sin(angle) * size;
  const xs = CORNER.map(([a, b]) => x + a * cos - b * sin);
  const ys = CORNER.map(([a, b]) => y + a * sin + b * cos);
  return { x: xs, y: ys, ox: [...xs], oy: [...ys], size, light: 1e4 / (size * size), firm, rests: false, mx: x, my: y };
}

export const middle = (c: Cube): [number, number] => [(c.x[0] + c.x[1] + c.x[2] + c.x[3]) / 4, (c.y[0] + c.y[1] + c.y[2] + c.y[3]) / 4];
/** The two sides of the nearest parallelogram: along the top, and down the left. */
export const sides = (c: Cube): [number, number, number, number] => [
  (c.x[1] - c.x[0] + c.x[2] - c.x[3]) / 2, (c.y[1] - c.y[0] + c.y[2] - c.y[3]) / 2,
  (c.x[3] - c.x[0] + c.x[2] - c.x[1]) / 2, (c.y[3] - c.y[0] + c.y[2] - c.y[1]) / 2,
];

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

/** Where a point sits in a cube: 0 to 1 across, 0 to 1 down. */
export function locate(c: Cube, px: number, py: number): [number, number] {
  const [mx, my] = middle(c);
  const [ax, ay, bx, by] = sides(c);
  const area = ax * by - ay * bx || 1e-6;
  const dx = px - mx, dy = py - my;
  return [(dx * by - dy * bx) / area + 0.5, (ax * dy - ay * dx) / area + 0.5];
}

const share = (u: number, v: number) => [(1 - u) * (1 - v), u * (1 - v), u * v, (1 - u) * v];
const grid = (c: Cube, px: number, py: number) => {
  const [u, v] = locate(c, px, py);
  return share(clamp(u, 0, 1), clamp(v, 0, 1));
};

/** Moves the point (u, v) of a cube by an amount. Corners near it move most, so the cube turns as well. */
function shove(c: Cube, w: number[], dx: number, dy: number) {
  for (let i = 0; i < 4; i++) { c.x[i] += w[i] * dx; c.y[i] += w[i] * dy; }
}
const heft = (w: number[]) => w[0] * w[0] + w[1] * w[1] + w[2] * w[2] + w[3] * w[3];

/** Throws a cube: changes its speed, in pixels a second, at one point. */
export function kick(c: Cube, px: number, py: number, vx: number, vy: number) {
  const w = grid(c, px, py), k = 1 / (heft(w) * RATE);
  for (let i = 0; i < 4; i++) { c.ox[i] -= w[i] * vx * k; c.oy[i] -= w[i] * vy * k; }
}

function touch(a: Cube, b: Cube, px: number, py: number, nx: number, ny: number, deep: number) {
  a.rests = b.rests = true;
  const wa = grid(a, px, py), wb = grid(b, px, py);
  const give = heft(wa) * a.light + heft(wb) * b.light;
  let k = (deep * 0.6) / give;
  shove(a, wa, -nx * k * a.light, -ny * k * a.light);
  shove(b, wb, nx * k * b.light, ny * k * b.light);
  // Friction stops them sliding past each other, but only as hard as they are pressed together.
  let slip = 0;
  for (let i = 0; i < 4; i++) {
    slip += wa[i] * ((a.x[i] - a.ox[i]) * -ny + (a.y[i] - a.oy[i]) * nx) - wb[i] * ((b.x[i] - b.ox[i]) * -ny + (b.y[i] - b.oy[i]) * nx);
  }
  k = clamp(slip, -deep * GRIP, deep * GRIP) / give;
  shove(a, wa, ny * k * a.light, -nx * k * a.light);
  shove(b, wb, -ny * k * b.light, nx * k * b.light);
}

/** Separates two cubes along the direction in which they overlap least. */
function collide(a: Cube, b: Cube) {
  const [ax, ay] = middle(a), [bx, by] = middle(b);
  const reach = (a.size + b.size) * 0.72;
  if (Math.abs(ax - bx) > reach || Math.abs(ay - by) > reach) return false;
  let least = 1e9, nx = 0, ny = 0, owner = a;
  for (const c of [a, b]) {
    const [ux, uy, vx, vy] = sides(c);
    for (const [ex, ey] of [[ux, uy], [vx, vy]]) {
      const long = Math.hypot(ex, ey) || 1;
      let x = -ey / long, y = ex / long;
      if ((bx - ax) * x + (by - ay) * y < 0) { x = -x; y = -y; }
      let front = -1e9, back = 1e9;
      for (let i = 0; i < 4; i++) { front = Math.max(front, a.x[i] * x + a.y[i] * y); back = Math.min(back, b.x[i] * x + b.y[i] * y); }
      const over = front - back;
      if (over <= 0) return false;
      if (over < least) { least = over; nx = x; ny = y; owner = c; }
    }
  }
  if (least <= SLOP) return true;
  // Corners of the other cube against the owner's flat side. Two of them for flat on flat.
  const other = owner === a ? b : a;
  const way = owner === a ? 1 : -1;
  let wall = -1e9, lo = 1e9, hi = -1e9;
  for (let i = 0; i < 4; i++) {
    wall = Math.max(wall, (owner.x[i] * nx + owner.y[i] * ny) * way);
    const t = owner.x[i] * -ny + owner.y[i] * nx;
    lo = Math.min(lo, t); hi = Math.max(hi, t);
  }
  let met = false;
  for (let i = 0; i < 4; i++) {
    const px = other.x[i], py = other.y[i], t = px * -ny + py * nx;
    const deep = wall - (px * nx + py * ny) * way;
    if (deep > SLOP && deep < other.size && t > lo - 1 && t < hi + 1) { touch(a, b, px, py, nx, ny, deep - SLOP); met = true; }
  }
  // A small cube flat on a big one: its corners are the ones that touch.
  for (let i = 0; i < 4; i++) {
    const px = owner.x[i], py = owner.y[i];
    const deep = wall - (px * nx + py * ny) * way;
    if (deep > 2) continue;
    const [u, v] = locate(other, px, py);
    if (u > 0 && u < 1 && v > 0 && v < 1) { touch(a, b, px, py, nx, ny, least - SLOP); met = true; }
  }
  if (!met) touch(a, b, (ax + bx) / 2, (ay + by) / 2, nx, ny, least - SLOP);
  return true;
}

export type Pit = {
  width: number; height: number; cubes: Cube[]; hold: Hold | null; down: [number, number];
  /** Steps since anything moved properly. Set it to 0 when the world changes, such as a tilt. */
  calm: number;
};

/** One step. Returns the speed of the fastest cube, in pixels a second. */
export function step(pit: Pit) {
  const { cubes, width, height, hold } = pit;
  for (const c of cubes) {
    const cap = c.size * 0.3;
    c.rests = false;
    [c.mx, c.my] = middle(c);
    for (let i = 0; i < 4; i++) {
      const vx = clamp((c.x[i] - c.ox[i]) * DRAG, -cap, cap), vy = clamp((c.y[i] - c.oy[i]) * DRAG, -cap, cap);
      c.ox[i] = c.x[i]; c.oy[i] = c.y[i];
      c.x[i] += vx + pit.down[0] * GRAVITY;
      c.y[i] += vy + pit.down[1] * GRAVITY;
    }
  }
  for (let pass = 0; pass < PASSES; pass++) {
    if (hold) {
      const w = share(hold.u, hold.v), c = hold.cube;
      const hx = w[0] * c.x[0] + w[1] * c.x[1] + w[2] * c.x[2] + w[3] * c.x[3], hy = w[0] * c.y[0] + w[1] * c.y[1] + w[2] * c.y[2] + w[3] * c.y[3];
      const k = 0.12 / heft(w), far = Math.hypot(hold.x - hx, hold.y - hy) || 1, pull = Math.min(far, c.size * 0.5) / far;
      shove(c, w, (hold.x - hx) * k * pull, (hold.y - hy) * k * pull);
    }
    for (let i = 0; i < cubes.length; i++) for (let j = i + 1; j < cubes.length; j++) collide(cubes[i], cubes[j]);
    for (const c of cubes) {
      // Best square through the four corners, then part of the way towards it.
      const [mx, my] = middle(c);
      let cos = 0, sin = 0;
      for (let i = 0; i < 4; i++) {
        const [a, b] = CORNER[i], dx = c.x[i] - mx, dy = c.y[i] - my;
        cos += a * dx + b * dy; sin += a * dy - b * dx;
      }
      const long = Math.hypot(cos, sin) || 1;
      cos *= c.size / long; sin *= c.size / long;
      for (let i = 0; i < 4; i++) {
        const [a, b] = CORNER[i];
        c.x[i] += (mx + a * cos - b * sin - c.x[i]) * c.firm;
        c.y[i] += (my + a * sin + b * cos - c.y[i]) * c.firm;
        if (c.y[i] > height) { c.rests = true; c.oy[i] += (c.y[i] - height) * 0.8; c.y[i] = height; c.ox[i] += (c.x[i] - c.ox[i]) * GRIP; }
        if (c.x[i] < 0) { c.ox[i] += c.x[i] * 0.6; c.x[i] = 0; c.oy[i] += (c.y[i] - c.oy[i]) * 0.2; }
        if (c.x[i] > width) { c.ox[i] += (c.x[i] - width) * 0.6; c.x[i] = width; c.oy[i] += (c.y[i] - c.oy[i]) * 0.2; }
      }
    }
  }
  let fastest = 0, moved = hold ? 1 : 0;
  // Some piles can never balance. After a second of trembling the foam gives in, over the next second.
  const tired = clamp(pit.calm / RATE - 1, 0, 1);
  for (const c of cubes) {
    const [mx, my] = middle(c);
    const own = Math.hypot(mx - c.mx, my - c.my);
    // Foam swallows small bounces. Without this a pile trembles for ever.
    const soak = !c.rests ? 0 : own < CALM * (0.1 + tired) ? 1 : own < CALM ? 0.12 : 0.02;
    for (let i = 0; i < 4; i++) { c.ox[i] += (c.x[i] - c.ox[i]) * soak; c.oy[i] += (c.y[i] - c.oy[i]) * soak; }
    if (soak < 1) fastest = Math.max(fastest, own);
    moved = Math.max(moved, own);
  }
  pit.calm = moved > TREMBLE ? 0 : pit.calm + 1;
  return fastest * RATE;
}

/** Turns a cube back towards level, a little every step. */
export function level(c: Cube, by: number) {
  const [mx, my] = middle(c), [ax, ay] = sides(c), turn = -Math.atan2(ay, ax) * by;
  for (let i = 0; i < 4; i++) {
    const dx = c.x[i] - mx, dy = c.y[i] - my;
    c.x[i] -= dy * turn;
    c.y[i] += dx * turn;
  }
}

/** Drops cubes in from above in loose rows. */
export function pour(count: number, width: number, size: (i: number) => number, random: () => number): Cube[] {
  const big = size(0) * 1.45;
  const row = Math.max(1, Math.floor(width / big));
  return Array.from({ length: count }, (_, i) => {
    const own = size(i);
    const x = ((i % row) + 0.5 + (random() - 0.5) * 0.3) * (width / row);
    return cube(clamp(x, own * 0.72, width - own * 0.72), -own - Math.floor(i / row) * big - random() * 20, own, (random() - 0.5) * 2.4);
  });
}
