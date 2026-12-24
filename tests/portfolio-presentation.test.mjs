import { readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';

function dataset(path) {
  const url = new URL(path, import.meta.url);
  const code = readFileSync(url, 'utf8');
  const { outputText } = ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } });
  const compiled = { exports: {} };
  const require = createRequire(url);
  runInNewContext(outputText, {
    module: compiled,
    exports: compiled.exports,
    require: (id) => id.startsWith('.') ? dataset(new URL(`${id}.ts`, url)) : require(id),
  });
  return compiled.exports;
}

const { IMPACT_GROUPS, IMPACT_METRICS, ECOSYSTEM_WORK } = dataset('../data/metrics.ts');
const { HOME_PROJECTS, HOME_TECH, MERGED_PRS } = dataset('../data/home.ts');
const { filmGroups, filmCount, projectFilms } = dataset('../data/films.ts');
const { projects } = dataset('../data/projects.ts');
const { orderFeed, prKey, prUrl } = dataset('../lib/pull-requests.ts');
const snapshot = JSON.parse(readFileSync(new URL('../data/github-pulls.json', import.meta.url), 'utf8'));
const visible = IMPACT_METRICS.filter((metric) => metric.verified !== false);

test('arcade fallback has real, uniquely addressable PRs in both bays and pins the selected merges', () => {
  const { merged, open } = orderFeed(snapshot);
  const all = [...merged, ...open];
  assert.equal(all.length, snapshot.merged.length + snapshot.open.length);
  assert.equal(new Set(all.map(prKey)).size, all.length);
  assert.ok(open.length >= 4);
  assert.ok(merged.every(pr => Number.isFinite(Date.parse(pr.merged))));
  assert.ok(open.every(pr => pr.merged === null));
  assert.deepEqual(Array.from(merged.slice(0, 5), prKey), Array.from(MERGED_PRS, prKey));
  for (const pr of all) {
    assert.match(prUrl(pr), /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/pull\/[1-9]\d*$/);
    assert.ok(pr.title && Number.isFinite(Date.parse(pr.created)));
  }
  assert.ok(statSync(new URL('../public/pr-plushies.webp', import.meta.url)).size);
});

test('a PR merged between API requests appears only in the merged bay', () => {
  const pr = snapshot.open[0];
  const updated = { ...pr, merged: '2026-12-24T01:00:00Z' };
  const feed = orderFeed({ merged: [updated, updated], open: [pr] });
  assert.equal(feed.open.length, 0);
  assert.equal(feed.merged.length, 1);
  assert.equal(prUrl(feed.merged[0]), prUrl(pr));
});

test('featured X posts link to their sources', () => {
  const { tweets } = dataset('../data/tweets.ts');
  assert.ok(tweets.length >= 5 && tweets.length <= 6);
  assert.equal(new Set(tweets.map(post => post.id)).size, tweets.length);
  for (const post of tweets) {
    assert.equal(post.url, 'https://x.com/SolRishu/status/' + post.id);
    assert.ok(post.text && post.likes > 0 && post.reposts >= 0 && post.replies >= 0);
  }
});

test('CV wallets have the seven expected roles, distinct files and two verified outcomes per pass', () => {
  const { RESUME_TRACKS } = dataset('../data/resumes.ts');
  const all = RESUME_TRACKS.flatMap(track => track.resumes);
  const technical = RESUME_TRACKS.find(track => track.id === 'engineering').resumes;
  assert.equal(technical.length, 3);
  assert.deepEqual(Array.from(all, cv => cv.title), [
    'Software Development', 'Stablecoin Engineer', 'Growth Engineer', 'Founder’s Office',
    'Founder’s Office — Payments', 'Business Development', 'Business Development — Payments',
  ]);
  assert.equal(new Set(all.map(cv => cv.href)).size, 7);
  const style = readFileSync(new URL('../components/portfolio/ResumeWallet.module.css', import.meta.url), 'utf8');
  for (const cv of all) {
    assert.match(cv.href, /^https:\/\/drive\.google\.com\/file\/d\/[-\w]+\/view/);
    assert.ok(style.includes("data-cv='" + cv.code + "'"));
    assert.equal(cv.metrics.length, 2);
    for (const m of cv.metrics) {
      assert.ok(visible.some(v => v.shortLabel === m.label && v.value === m.value && v.context === m.context));
    }
  }
  for (const asset of ['emblems', 'grain']) {
    assert.ok(statSync(new URL('../public/cv/' + asset + '.svg', import.meta.url)).size);
  }
});

test('recruiter views distinguish launches, engineering projects and closed products', () => {
  const top = HOME_PROJECTS.filter((project) => project.tier === 'top');
  for (const slug of ['algebra', 'railor', 'railor-pay', 'ledger-agent-firewall', 'ledger-signscope', 'solana-trading-bot']) {
    assert.ok(top.some((p) => p.slug === slug && p.track !== 'gtm' && p.caseStudy === '/projects/' + slug));
  }
  for (const slug of ['webcoin-labs', 'arc-pass']) {
    assert.ok(top.some((p) => p.slug === slug && p.track === 'gtm'));
  }
  for (const slug of ['riddlepay', 'mini-cast-store']) {
    const study = projects.find((p) => p.slug === slug);
    assert.equal(study.status, 'CLOSED');
    assert.ok(!study.links.live);
    assert.ok(!HOME_PROJECTS.some((p) => p.slug === slug));
  }
});

test('every tech tool and GTM campaign has a local brand mark', () => {
  for (const path of [...HOME_TECH.map((t) => t.icon), ...ECOSYSTEM_WORK.map((c) => c.logo)]) {
    assert.ok(statSync(new URL('../public' + path, import.meta.url)).size > 0, path);
  }
});

test('each project player includes its demo and each featured card has local artwork', () => {
  for (const project of HOME_PROJECTS) {
    if (project.tier === 'top') {
      assert.ok(statSync(new URL('../public/projects/' + project.slug + '/card.webp', import.meta.url)).size);
    }
    if (!project.video) continue;
    const films = projectFilms(project.slug);
    assert.ok(films.some(film => film.src === project.video.src), project.slug);
    assert.ok(films.every(film => film.src.startsWith('/projects/' + project.slug + '/')));
    assert.equal(new Set(films.map(film => film.src)).size, films.length);
  }
  assert.equal(projectFilms('railor').length, 4);
  assert.equal(projectFilms('arc-pass').length, 2);
});

test('gallery has distinct playable local cuts, posters and subtitle assets', () => {
  const films = filmGroups.flatMap((group) => group.films);
  assert.equal(films.length, filmCount);
  assert.ok(filmCount >= 22);
  assert.equal(new Set(films.map((film) => film.src)).size, filmCount);
  for (const film of films) {
    assert.ok(film.title && film.poster && film.caption);
    assert.match(film.duration, /^\d+:[0-5]\d$/);
    for (const path of [film.src, film.poster, film.subtitles].filter(Boolean)) {
      assert.ok(statSync(new URL('../public' + path, import.meta.url)).size > 0, path);
    }
  }
});

test('all 15 original quantified outcomes remain visible and grouped once', () => {
  assert.equal(visible.length, 15);
  assert.equal(new Set(visible.map((metric) => metric.id)).size, 15);
  for (const metric of visible) {
    assert.equal(IMPACT_GROUPS.filter((group) => group.id === metric.group).length, 1);
    assert.ok(metric.shortLabel && metric.context && metric.label && metric.value);
  }
  assert.equal(visible.find((metric) => metric.id === 'clients').value, '$100K');
  assert.equal(visible.find((metric) => metric.id === 'artyug').value, '₹80,000');
  assert.equal(visible.find((metric) => metric.id === 'zama').value, '$1,500');
  assert.equal(visible.find((metric) => metric.id === 'cloud').value, '$20,000');
  assert.match(visible.find((metric) => metric.id === 'cloud').shortLabel, /credits/i);
});

test('compact project copy retains the original descriptions, demos and proof points', () => {
  for (const project of HOME_PROJECTS) {
    assert.ok(project.description.length > project.shortDescription.length);
    assert.ok(project.metrics.length >= 2);
  }
  for (const slug of ['webcoin-labs', 'arc-pass', 'arcpay', 'agentic-api-economy']) {
    assert.ok(HOME_PROJECTS.find((project) => project.slug === slug).video.src.endsWith('.mp4'));
  }
});

test('Algebra and Railor lead the grid with linked case studies and local media', () => {
  assert.equal(new Set(HOME_PROJECTS.map((p) => p.slug)).size, HOME_PROJECTS.length);
  assert.equal(new Set(projects.map((p) => p.slug)).size, projects.length);
  for (const [index, slug] of ['algebra', 'railor'].entries()) {
    const card = HOME_PROJECTS[index];
    const study = projects.find((p) => p.slug === slug);
    assert.equal(card.slug, slug);
    assert.equal(card.tier, 'top');
    assert.equal(card.caseStudy, `/projects/${study.slug}`);
    assert.equal(card.repo, study.links.repo);
    assert.equal(card.live, study.links.live);
    assert.equal(card.video.src, study.video.src);
    for (const asset of [card.logo, card.image, card.video.src, card.video.poster]) {
      assert.ok(statSync(new URL(`../public${asset}`, import.meta.url)).size > 0);
    }
  }
});

test('Railor has four distinct launch films, playable files and matching posters', () => {
  const { films } = projects.find((p) => p.slug === 'railor');
  assert.equal(HOME_PROJECTS.find((p) => p.slug === 'railor').filmCount, films.length);
  assert.equal(new Set(films.map((film) => film.src)).size, 4);
  for (const film of films) {
    assert.match(film.duration, /^\d+:\d{2}$/);
    for (const asset of [film.src, film.poster]) {
      assert.ok(statSync(new URL(`../public${asset}`, import.meta.url)).size > 0);
    }
    if (film.subtitles) {
      assert.match(readFileSync(new URL(`../public${film.subtitles}`, import.meta.url), 'utf8'), /^WEBVTT/);
    }
  }
});

test('selected pull requests point to distinct upstream merges, newest first', () => {
  assert.ok(MERGED_PRS.length >= 5);
  assert.equal(new Set(MERGED_PRS.map((pr) => `${pr.repo}#${pr.number}`)).size, MERGED_PRS.length);
  for (const [index, pr] of MERGED_PRS.entries()) {
    assert.match(pr.repo, /^[\w.-]+\/[\w.-]+$/);
    assert.ok(Number.isInteger(pr.number) && pr.number > 0);
    assert.equal(new Date(pr.merged).toISOString().slice(0, 10), pr.merged);
    if (index) assert.ok(pr.merged <= MERGED_PRS[index - 1].merged);
  }
});

test('GitHub follows projects and uses scroll-driven 2D to 3D with manual controls', () => {
  const home = readFileSync(new URL('../components/portfolio/HomePortfolio.tsx', import.meta.url), 'utf8');
  const github = readFileSync(new URL('../components/portfolio/GitHubContributions.tsx', import.meta.url), 'utf8');
  const skyline = readFileSync(new URL('../components/ui/contribution-skyline.tsx', import.meta.url), 'utf8');
  assert.ok(home.indexOf('id="projects"') < home.indexOf('id="github"'));
  assert.ok(home.indexOf('id="github"') < home.indexOf('id="experience"'));
  assert.equal(home.split('id="github"').length - 1, 1);
  assert.match(github, /defaultView="2d"/);
  assert.match(github, /offset: \['start 82%', 'start 38%'\]/);
  assert.match(github, /scrollProgress=\{manualView \? undefined : cameraProgress\}/);
  assert.match(github, /reducedMotion \? \(progress >= 0\.5 \? 1 : 0\)/);
  assert.match(skyline, /const Hc = cfg\.current\.scrollMorph \? H3 : lerp/);
});
