import { readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';

function dataset(path) {
  const url = new URL(path, import.meta.url);
  const { outputText } = ts.transpileModule(readFileSync(url, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const compiled = { exports: {} };
  const require = createRequire(url);
  runInNewContext(outputText, {
    module: compiled,
    exports: compiled.exports,
    require: (id) => (id.startsWith('.') ? dataset(new URL(`${id}.ts`, url)) : require(id)),
  });
  return compiled.exports;
}

const { LENSES, LENS_COPY, FLAGSHIPS, SUPPORTING, LOCK_SCREEN, VIRAL, ROUTE, getReceipt } = dataset('../data/receipts.ts');
const { LEDGER, LEDGER_TYPES } = dataset('../data/ledger.ts');
const { WALL } = dataset('../data/wall.ts');
const { POST } = dataset('../data/posts.ts');
const { LOGOS } = dataset('../data/logos.ts');
const { projects } = dataset('../data/projects.ts');
const { gallery } = dataset('../data/gallery.ts');
const { experience } = dataset('../data/experience.ts');

const slugs = new Set(projects.map((p) => p.slug));
const asset = (path) => assert.ok(statSync(new URL('../public' + path, import.meta.url)).size > 0, path);

/** Public page, or a page or section of this site that exists. */
function assertProof(href, what) {
  assert.ok(href, `${what} has no proof`);
  if (href.startsWith('https://')) return;
  const [, project] = href.match(/^\/projects\/([\w-]+)$/) ?? [];
  if (project) return assert.ok(slugs.has(project), `${what}: ${href}`);
  const [, moment] = href.match(/^\/gallery#([\w-]+)$/) ?? [];
  if (moment) return assert.ok(gallery.some((g) => g.id === moment), `${what}: ${href}`);
  assert.equal(href, '#ledger', `${what}: ${href}`);
}

test('every number on a receipt has proof, and no receipt has more than three', () => {
  for (const lens of LENSES) {
    for (const project of [...FLAGSHIPS[lens], ...SUPPORTING[lens]]) {
      assert.ok(project.items[lens].length <= 3, project.name);
      for (const item of project.items[lens]) assertProof(item.proof, `${project.name} ${item.label}`);
      assert.ok(slugs.has(project.slug), `${project.slug} has no case study`);
      assert.equal(getReceipt(project.slug), project);
      if (project.film) [project.film.loop, project.film.poster, project.film.full?.src, project.film.sound].filter(Boolean).forEach(asset);
    }
  }
  for (const fact of VIRAL.facts) assertProof(fact.proof, fact.label);
});

test('each lens has its own headline that fits the board and leads with different work', () => {
  for (const lens of LENSES) {
    assert.equal(LENS_COPY[lens].board.length, 3);
    for (const row of LENS_COPY[lens].board) assert.ok(row.length <= 14, row);
    const ids = LOCK_SCREEN[lens].map((n) => n.id);
    assert.equal(new Set(ids).size, ids.length);
    LOCK_SCREEN[lens].forEach((n) => assertProof(n.href, n.title));
  }
  assert.equal(new Set(LENSES.map((l) => LENS_COPY[l].board.join())).size, LENSES.length);
  assert.notEqual(LOCK_SCREEN.eng[0].id, LOCK_SCREEN.gtm[0].id);
});

test('ledger entries are unique, typed, and link to a real page when settled', () => {
  assert.equal(new Set(LEDGER.map((e) => e.id)).size, LEDGER.length);
  for (const entry of LEDGER) {
    assert.ok(entry.types.length && entry.types.every((t) => LEDGER_TYPES.includes(t)), entry.id);
    if (entry.proof) assertProof(entry.proof, entry.id);
  }
});

test('the site links to no private repository and shows no third-party email address', () => {
  assert.equal(projects.find((p) => p.slug === 'railor').links.repo, undefined);
  const shown = gallery.flatMap((g) => g.images.map((i) => i.src));
  assert.ok(!shown.includes('/gallery/ledger-n3xt-acceptance.png'));
  shown.forEach(asset);
});

test('every screenshot a case study shows exists', () => {
  for (const project of projects) {
    if (project.hasRealImage) asset(project.image);
    (project.screenshots ?? []).forEach(asset);
    (project.films ?? []).forEach((film) => [film.src, film.poster, film.subtitles].filter(Boolean).forEach(asset));
  }
});

test('notices fit one line on the phone', () => {
  for (const lens of LENSES) for (const n of LOCK_SCREEN[lens]) {
    assert.ok(n.title.length <= 32, n.title);
    assert.ok(n.body.length <= 38, n.body);
  }
});

/** Width and height of an extended WebP file. */
function webpSize(path) {
  const file = readFileSync(new URL('../public' + path, import.meta.url));
  assert.equal(file.toString('latin1', 12, 16), 'VP8X', path);
  return [file.readUIntLE(24, 3) + 1, file.readUIntLE(27, 3) + 1];
}

const slide = dataset('../components/site/slide.ts');

test('the frames of the figure match what the slide plays', () => {
  for (const { src, frames, columns, width, height, seat } of [slide.RIDER.ride, slide.RIDER.nap]) {
    assert.deepEqual(webpSize(src), [columns * width, Math.ceil(frames / columns) * height], src);
    // Both sheets have to fit in the box around the seat, or the figure gets cut off.
    const { BOX } = slide;
    assert.ok(seat[0] <= BOX.seat[0] && seat[1] <= BOX.seat[1], src);
    assert.ok(width - seat[0] <= BOX.width - BOX.seat[0] + 0.5 && height - seat[1] <= BOX.height - BOX.seat[1] + 0.5, src);
  }
  assert.deepEqual(webpSize(slide.RIDER.asleep), [slide.RIDER.nap.width, slide.RIDER.nap.height]);
});

test('both layers of the portrait are the same size', () => {
  const size = webpSize('/figure/portrait-head.webp');
  assert.deepEqual(webpSize('/figure/portrait-body.webp'), size);
  const source = readFileSync(new URL('../components/site/Portrait.tsx', import.meta.url), 'utf8');
  assert.equal(source.match(new RegExp(`width=\\{${size[0]}\\} height=\\{${size[1]}\\}`, 'g')).length, 2);
});

test('every card on the wall opens its proof, and no card is on it twice', () => {
  const byId = new Map(LEDGER.map((entry) => [entry.id, entry]));
  assert.equal(WALL.length, 3);
  const links = WALL.flat().map((card) => {
    if (card.kind === 'entry') {
      assert.ok(byId.has(card.id), card.id);
      assertProof(byId.get(card.id).proof, card.id);
      return card.id;
    }
    if (card.kind === 'photo') {
      asset(card.src);
      assertProof(card.href, card.title);
      return card.src;
    }
    assert.match(card.post.href, /^https:\/\/x\.com\/SolRishu\/status\/\d+$/);
    if (card.post.image) asset(card.post.image.src);
    return card.post.href;
  });
  assert.equal(new Set(links).size, links.length);
});

test('the numbers beside the launch post come from the post', () => {
  const { launch } = POST;
  assert.equal(VIRAL.bookmarks, launch.bookmarks);
  assert.equal(launch.views, `${Math.floor(VIRAL.views / 100) / 10}K`);
  const fact = (label) => VIRAL.facts.find((f) => f.label.startsWith(label)).value;
  assert.equal(fact('Bookmarks'), launch.bookmarks.toLocaleString('en-US'));
  assert.equal(fact('Conversion rate'), `${((launch.bookmarks / VIRAL.views) * 100).toFixed(1)}%`);
});

test('every logo exists', () => Object.values(LOGOS).forEach((logo) => asset(logo.src)));

test('the timeline is companies only, oldest first, with the dates and roles from the experience list', () => {
  const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
  const starts = ROUTE.map(({ when }) => {
    if (when === 'Now') return Infinity;
    const [, month, year] = when.match(/^(\w{3})? ?(?:to \w{3} )?(\d{4})/);
    return Number(year) * 12 + (month ? months.indexOf(month) : 11);
  });
  assert.deepEqual([...starts], [...starts].sort((a, b) => a - b));
  // The two the list does not hold: one is only on the resume, one is the company being built now.
  const elsewhere = ['Titan Dex', 'Railor'];
  for (const stop of ROUTE.filter((r) => !elsewhere.includes(r.place))) {
    const job = experience.find((e) => e.company.toLowerCase().startsWith(stop.place.toLowerCase()));
    assert.ok(job, stop.place);
    const [from, to] = job.period.split(' — ');
    const short = from.slice(-4) === to.slice(-4) ? `${from.slice(0, 3)} to ${to}` : `${from.slice(-4)} to ${to.slice(-4)}`;
    assert.equal(stop.when, short, stop.place);
    assert.equal(stop.role.toLowerCase(), job.role.toLowerCase().replace(' & ', ' and '), stop.place);
  }
  for (const job of experience) assert.ok(ROUTE.some((r) => job.company.toLowerCase().startsWith(r.place.toLowerCase())), job.company);
});

test('the slide passes every company, in order, and never climbs', () => {
  assert.equal(slide.STOPS, ROUTE.length);
  for (const shape of [slide.WIDE, slide.NARROW]) {
    const halves = slide.arcs(shape);
    const end = slide.endAngle(shape);
    assert.equal(halves[0].from, shape.start);
    assert.ok(Math.abs(halves.at(-1).to - end) < 1e-9);
    halves.slice(1).forEach((arc, i) => assert.equal(arc.from, halves[i].to));
    for (let a = shape.start, last = -Infinity; a < end; a += 0.05) {
      const [, y] = slide.point(shape, a);
      assert.ok(y > last, `the ribbon turns back up at ${a}`);
      last = y;
    }
    for (let i = 0; i < slide.STOPS; i++) {
      const [x, y] = slide.point(shape, slide.stopAngle(shape, i));
      // Level with the middle of its row of text, and on the side the text is on.
      assert.ok(Math.abs(y - (slide.lead(shape) + shape.row * (i + 0.5))) < 1e-6);
      assert.equal(x > shape.cx, shape === slide.NARROW || i % 2 === 1);
    }
    assert.ok(slide.point(shape, end)[1] < slide.ground(shape));
  }
});

const { STACK } = dataset('../data/stack.ts');
const { OUTCOMES, CROWDS } = dataset('../data/receipts.ts');
const foam = dataset('../components/site/foam.ts');

test('every cube in the foam pit is used by the projects it names', () => {
  assert.equal(new Set(STACK.map((t) => t.name)).size, STACK.length);
  const bySlug = new Map(projects.map((p) => [p.slug, p]));
  for (const { name, as, icon, used } of STACK) {
    asset(icon);
    assert.ok(used.length, name);
    for (const [slug] of used) assert.ok(bySlug.get(slug)?.tech.includes(as ?? name), `${name} is not in the tech list of ${slug}`);
    // Firefox cannot draw an SVG on a canvas unless the file says how big it is.
    if (icon.endsWith('.svg')) assert.match(readFileSync(new URL('../public' + icon, import.meta.url), 'utf8'), /<svg[^>]* width="/, icon);
  }
});

test('outcomes and crowds link to a page, or have a matching self-reported line in the ledger', () => {
  const claims = LEDGER.filter((e) => !e.proof).map((e) => `${e.title} ${e.amount}`.toLowerCase());
  const claimed = (name, amount) => claims.some((c) => c.includes(name.toLowerCase()) && c.includes(amount.toLowerCase()));
  for (const { label, proof } of OUTCOMES.more) assertProof(proof, label);
  for (const { value, label } of [OUTCOMES.revenue, OUTCOMES.visitors]) assert.ok(claimed('Apps I built', value), label);
  for (const { name, href, counts: [[visitors], [people, what]] } of OUTCOMES.apps) {
    assertProof(href, name);
    assert.ok(claimed(name, `${people} ${what}`), name);
    assert.ok(LEDGER.some((e) => e.title === name && e.detail.startsWith(`${visitors} visitors`)), name);
  }
  // The rupee line is the headline at the printed rate, in Indian digit groups.
  const rate = Number(OUTCOMES.revenue.rate.match(/₹([\d.]+)/)[1]);
  assert.equal(OUTCOMES.revenue.rupees, `₹${Math.round(10_000 * rate).toLocaleString('en-IN')}`);
  for (const { name, value, from, to, proof } of CROWDS) {
    assert.ok(from >= 0 && to > from, name);
    if (proof) assertProof(proof, name);
    else assert.ok(claimed(name, value.replace('5K', '5,000')), name);
  }
});

test('the foam settles inside the tank, keeps its shape and stops moving', () => {
  for (const [width, height, size] of [[1045, 517, 93], [343, 440, 50], [1057, 510, 97], [338, 430, 50], [323, 390, 47], [752, 510, 82]]) {
    let seed = 402;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const pit = { width, height, cubes: foam.pour(STACK.length, width, (i) => size * (0.9 + ((i * 7) % 10) * 0.022), random), hold: null, down: [0, 1], calm: 0 };
    let steps = 0;
    while (steps < 1800 && (foam.step(pit) > 0 || steps < 60)) steps++;
    assert.ok(steps < 1800, `still moving after 15 seconds at ${width}`);
    for (const c of pit.cubes) {
      assert.ok(c.x.every((x) => x > -2 && x < width + 2) && c.y.every((y) => y < height + 2));
      const [ax, ay, bx, by] = foam.sides(c);
      for (const side of [Math.hypot(ax, ay), Math.hypot(bx, by)]) assert.ok(Math.abs(side / c.size - 1) < 0.12, `squashed to ${side / c.size}`);
    }
  }
});

const { TOTALS } = dataset('../data/totals.ts');

test('each total is the sum of the parts printed under it', () => {
  const number = (text) => Number(text.replace(/[^\d.]/g, '')) * (text.includes('M') ? 1e6 : text.includes('K') ? 1000 : 1);
  const [revenue, views] = TOTALS;
  // Rupees are listed, not converted, so the dollar parts alone have to carry the claim.
  const dollars = revenue.parts.filter((p) => p.value.startsWith('$')).reduce((sum, p) => sum + number(p.value), 0);
  assert.ok(dollars >= number(revenue.value), `${dollars} is less than ${revenue.value}`);
  const parts = views.parts.filter((p) => !p.within).reduce((sum, p) => sum + number(p.value), 0);
  assert.equal(parts, number(views.value));
  const [, personal, counted] = views.parts;
  assert.ok(counted.within && number(counted.value) <= number(personal.value), 'the posts are part of the personal figure');
  for (const part of [...revenue.parts, ...views.parts]) if (part.proof) assertProof(part.proof, part.label);
  // The client figure has one value on the whole site.
  const client = revenue.parts[0].value;
  assert.equal(LEDGER.find((e) => e.id === 'webcoin-clients').amount, client);
  assert.equal(projects.find((p) => p.slug === 'webcoin-labs').metrics.find((m) => m.label === 'Generated for clients').value, client);
});
