/**
 * The shape of the spiral slide: a ribbon that winds down around a trunk.
 * No React in here, so the tests can check it too.
 *
 * An angle of 0 is the right edge, 90 degrees is the front, 180 the left edge.
 * It only ever grows on the way down.
 */
const { PI, cos, sin } = Math;

export type Slide = {
  /** Size of the drawing, and where the trunk stands in it. */
  width: number;
  cx: number;
  /** Middle of the ribbon, and how wide the ribbon is. */
  radius: number;
  band: number;
  trunk: number;
  /** Space above for the leaves, height of one stop, space below to land in. */
  top: number;
  row: number;
  foot: number;
  /** Angle the slide starts at, angle of the first stop, and angle between stops. */
  start: number;
  first: number;
  gap: number;
  /** Size of the figure, against its pictures. */
  scale: number;
  /** Where the figure lands, across the drawing. */
  land: number;
  /** Side of one leaf, and how many fit across the crown. */
  leaf: number;
  crown: number;
};

/** Stops take turns left and right, half a turn apart. */
export const WIDE: Slide = { width: 440, cx: 220, radius: 146, band: 50, trunk: 46, top: 190, row: 152, foot: 330, start: 0, first: PI, gap: PI, scale: 0.4, land: 278, leaf: 16, crown: 23 };
/** A full turn for each stop, so every stop is on the same side as its text. */
export const NARROW: Slide = { width: 144, cx: 72, radius: 42, band: 26, trunk: 18, top: 104, row: 166, foot: 224, start: -1.5 * PI, first: 0, gap: 2 * PI, scale: 0.28, land: 132, leaf: 8, crown: 17 };

export const STOPS = 8;
/** How far the ribbon leans toward the viewer. Much more, and the left turns fold into a point. */
const TILT = 0.15;

export const stopAngle = (s: Slide, i: number) => s.first + i * s.gap;
/** The slide runs a quarter turn past the last stop and ends at the front. */
export const endAngle = (s: Slide) => stopAngle(s, STOPS - 1) + PI / 2;
/** Space above the first row of text, so that every row is centred on its stop. */
export const lead = (s: Slide) => s.top + s.row * ((s.first - s.start) / s.gap - 0.5);
export const height = (s: Slide) => s.top + s.row * STOPS + s.foot;
export const ground = (s: Slide) => height(s) - 74 * (s.scale / WIDE.scale);

export function point(s: Slide, angle: number, radius = s.radius): [number, number] {
  return [s.cx + radius * cos(angle), s.top + (s.row * (angle - s.start)) / s.gap + radius * TILT * sin(angle)];
}

const n = (v: number) => Math.round(v * 10) / 10;
const line = (points: [number, number][]) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${n(x)} ${n(y)}`).join('');

export type Arc = { from: number; to: number; front: boolean; surface: string; wall: string; rim: string; treads: string };

/** Half a turn at a time, because each half is either in front of the trunk or behind it. */
export function arcs(s: Slide): Arc[] {
  const out: Arc[] = [];
  const end = endAngle(s);
  const [inner, outer] = [s.radius - s.band / 2, s.radius + s.band / 2];
  const tall = s.band * 0.3;
  for (let from = s.start, to = from; from < end - 1e-6; from = to) {
    to = Math.min((Math.floor(from / PI + 1e-6) + 1) * PI, end);
    const at = Array.from({ length: 19 }, (_, i) => from + ((to - from) * i) / 18);
    const edge = at.map((a) => point(s, a, outer));
    const back = at.map((a) => point(s, a, inner)).reverse();
    const front = sin((from + to) / 2) > 0;
    // The outer wall. In front it hangs below the ribbon, behind the trunk it stands above it.
    const up = (i: number) => tall * (0.62 - 0.38 * sin(at[i]));
    const down = (i: number) => tall * (0.5 + 0.5 * sin(at[i]));
    out.push({
      from, to, front,
      surface: `${line([...edge, ...back])}Z`,
      wall: `${line([...edge.map(([x, y], i): [number, number] => [x, y - up(i)]), ...edge.map(([x, y], i): [number, number] => [x, y + down(i)]).reverse()])}Z`,
      rim: line(edge.map(([x, y], i) => [x, y - up(i)])),
      treads: at.filter((_, i) => i % 2).map((a) => line([point(s, a, inner), point(s, a, outer)])).join(''),
    });
  }
  return out;
}

/** The same leaves every time, on the server and in the browser. */
const pick = (x: number, y: number) => {
  const v = sin(x * 127.1 + y * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Three clumps of leaves make the crown: x, y, width and height, from -1 to 1. */
const CLUMPS = [[0.02, -0.38, 0.6, 0.64], [-0.5, 0.2, 0.52, 0.56], [0.48, 0.3, 0.54, 0.5]];

/** Square leaves in three shades, darkest first. */
export function crown(s: Slide): [string, string, string] {
  const shades: [string, string, string] = ['', '', ''];
  const half = (s.crown - 1) / 2;
  const rows = Math.round((s.top * 0.92) / s.leaf);
  for (let row = 0; row < rows; row++) {
    for (let col = -half; col <= half; col++) {
      const x = col / (half + 0.5);
      const y = (row - rows * 0.52) / (rows * 0.52);
      const reach = Math.max(...CLUMPS.map(([cx, cy, rx, ry]) => 1 - ((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2));
      const chance = pick(col, row);
      if (reach < 0 || (reach < 0.3 && chance < 0.45)) continue;
      // Light comes from the upper left, as it does in the pictures of the figure.
      const light = chance * 0.75 - y * 0.42 - (col / half) * 0.22;
      shades[light > 0.62 ? 2 : light > 0.2 ? 1 : 0] += `M${n(s.cx + (col - 0.5) * s.leaf)} ${row * s.leaf}h${s.leaf - 1}v${s.leaf - 1}h${1 - s.leaf}z`;
    }
  }
  return shades;
}

/** The trunk gets wider toward the ground in square steps, and ends in roots. */
export function trunk(s: Slide): { body: string; bark: string } {
  const top = s.top * 0.62;
  const floor = ground(s);
  const w = s.trunk / 2;
  const step = s.trunk * 0.2;
  const steps = [0.52, 0.8, 0.93].map((share) => n(top + (floor - top) * share));
  const right = `H${n(s.cx + w)}V${steps[0]}h${n(step * 0.5)}V${steps[1]}h${n(step)}V${steps[2]}h${n(step * 1.4)}V${n(floor - step * 2.4)}h${n(step)}v${n(step * 1.2)}h${n(step * 1.6)}V${n(floor)}`;
  const left = `H${n(s.cx - w - step * 5.5)}v${n(-step * 1.2)}h${n(step * 1.6)}v${n(-step * 1.2)}h${n(step)}V${steps[2]}h${n(step * 1.4)}V${steps[1]}h${n(step)}V${steps[0]}h${n(step * 0.5)}V${n(top)}Z`;
  let bark = '';
  for (let y = top + step * 2, i = 0; y < floor - step * 3; y += s.trunk * 0.62, i++) {
    const x = s.cx - w + pick(i, 3) * s.trunk * 0.62;
    bark += `M${n(x)} ${n(y)}h${n(s.trunk * (0.16 + pick(i, 5) * 0.2))}v${n(step * 0.55)}h${n(-s.trunk * 0.14)}z`;
  }
  return { body: `M${n(s.cx - w)} ${n(top)}${right}${left}`, bark };
}

/** Frames of the figure. Numbers match the sheets that scripts/avatar/pack.py writes. */
export const RIDER = {
  ride: { src: '/figure/rider-slide.webp', frames: 48, columns: 8, width: 330, height: 409, seat: [165, 364.4] },
  nap: { src: '/figure/rider-nap.webp', frames: 16, columns: 4, width: 444, height: 445, seat: [328.6, 326.9] },
  asleep: '/figure/rider-asleep.webp',
  /** The sheets hold the figure at this share of the size it was rendered at. */
  size: 0.7174,
} as const;

/** The figure is drawn in one box that fits both sheets, with the seat of the trousers always in the same spot. */
export const BOX = { width: 494, height: 485, seat: [328.6, 366] } as const;

/** Loose squares of ground under the tree, dark ones first. */
export function soil(s: Slide): [string, string] {
  const shades: [string, string] = ['', ''];
  const size = s.leaf;
  const middle = (s.cx + s.land) / 2 - size * 1.5;
  const half = s === WIDE ? 17 : 12;
  for (let row = 0; row < 4; row++) {
    for (let col = -half; col <= half; col++) {
      const far = Math.abs(col) / half + Math.abs(row - 1) * 0.16;
      const chance = pick(col + 40, row + 9);
      if (far > 0.62 + chance * 0.5) continue;
      shades[chance > 0.55 ? 1 : 0] += `M${n(middle + col * size)} ${n(ground(s) - size * 1.2 + row * size)}h${size - 1}v${size - 1}h${1 - size}z`;
    }
  }
  return shades;
}
