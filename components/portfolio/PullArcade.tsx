'use client';

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Gamepad2, GitMerge, GitPullRequest, Hand, List, RotateCcw, X } from 'lucide-react';
import snapshot from '@/data/github-pulls.json';
import { MERGED_PRS } from '@/data/home';
import { SITE } from '@/data/site';
import { orderFeed, prKey, prUrl, shortName, type Pull, type PullFeed } from '@/lib/pull-requests';
import styles from './PullArcade.module.css';

const initial = orderFeed(snapshot);
const searchUrl = `https://github.com/search?q=is%3Apr+author%3A${SITE.handle}+is%3Apublic&type=pullrequests`;
const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const wrap = (value: number, length: number) => (value + length) % length;
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

// Each toy occupies one frame of a transparent sheet. Place real text on the sewn patch.
function Plush({ index, pull }: { index: number; pull: Pull }) {
  const name = shortName(pull);
  return (
    <span className={styles.plush} data-toy={index} aria-hidden>
      <span className={styles.patch} data-long={name.length > 7}>
        <b>{name}</b><b>#{pull.number}</b>
      </span>
    </span>
  );
}

type Point = { x: number; y: number };
const positions: Point[] = [
  { x: 28, y: 48 }, { x: 73, y: 23 }, { x: 57, y: 54 }, { x: 28, y: 76 }, { x: 76, y: 76 },
];

type Inspect = (pull: Pull) => void;

function Prizes({ pulls, inspect }: { pulls: Pull[]; inspect: Inspect }) {
  const [spots, setSpots] = useState(positions);
  const [top, setTop] = useState(-1);
  const [active, setActive] = useState(-1);
  const suppressClick = useRef(false);
  const drag = useRef<{ id: number; start: Point; origin: Point; moved: boolean; bounds: DOMRect } | null>(null);

  function start(event: PointerEvent<HTMLButtonElement>, index: number) {
    if (!event.isPrimary || event.button !== 0 || drag.current) return;
    suppressClick.current = false;
    const el = event.currentTarget;
    el.setPointerCapture(event.pointerId);
    drag.current = {
      id: event.pointerId, start: { x: event.clientX, y: event.clientY },
      origin: spots[index], moved: false, bounds: el.parentElement!.getBoundingClientRect(),
    };
  }

  function move(event: PointerEvent<HTMLButtonElement>, index: number) {
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    const dx = event.clientX - d.start.x;
    const dy = event.clientY - d.start.y;
    if (!d.moved && Math.hypot(dx, dy) < 5) return;
    d.moved = true;
    setActive(index);
    setTop(index);
    const x = clamp(d.origin.x + 100 * dx / d.bounds.width, 17, 83);
    const y = clamp(d.origin.y + 100 * dy / d.bounds.height, 18, 81);
    setSpots((prev) => prev.map((pos, i) => i === index ? { x, y } : pos));
  }

  function finish(event: PointerEvent<HTMLButtonElement>, index: number, cancelled = false) {
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    drag.current = null;
    // Touch browsers dispatch a click after pointerup. Open on that click, never on a drop.
    suppressClick.current = d.moved || cancelled;
    setActive(-1);
    if (d.moved) {
      // A drop on another prize trades places so every label remains reachable.
      setSpots((prev) => {
        const target = prev[index];
        const other = prev.findIndex((p, i) => i !== index && i < pulls.length &&
          Math.abs(p.x - target.x) < 25 && Math.abs(p.y - target.y) < 21);
        if (cancelled) return prev.map((p, i) => i === index ? d.origin : p);
        if (other === -1) return prev;
        return prev.map((p, i) => i === index ? prev[other] : i === other ? d.origin : p);
      });
    }
  }

  return (
    <div className={styles.tray}>
      <div className={styles.shelf} />
      {top < 0 && pulls.length > 1 && (
        <svg className={styles.trail} viewBox="0 0 100 68" aria-hidden>
          <path d="M3 66Q27 16 96 4" stroke="currentColor" strokeWidth="3" strokeDasharray="5 6" fill="none" />
        </svg>
      )}
      {pulls.map((pull, i) => (
        <button
          key={prKey(pull)}
          className={styles.prize}
          data-dragging={active === i}
          style={{ left: spots[i].x + '%', top: spots[i].y + '%', zIndex: top === i ? 8 : i + 2 }}
          aria-label={'Inspect merged ' + prKey(pull)}
          title={prKey(pull) + ' · ' + pull.title}
          onPointerDown={(e) => start(e, i)}
          onPointerMove={(e) => move(e, i)}
          onPointerUp={(e) => finish(e, i)}
          onLostPointerCapture={(e) => finish(e, i, true)}
          onPointerCancel={(e) => finish(e, i, true)}
          onClick={(e) => { if (e.detail === 0 || !suppressClick.current) inspect(pull); }}
        >
          <Plush index={i} pull={pull} />
        </button>
      ))}
      {top >= 0 && (
        <button aria-label="Reset prizes" className={styles.reset} onClick={() => { setTop(-1); setSpots(positions); }}><RotateCcw /></button>
      )}
      {!pulls.length && <p className={styles.empty}>No merged pull requests.</p>}
    </div>
  );
}

function Claw() {
  return (
    <svg className={styles.claw} viewBox="0 0 240 192" fill="none" aria-hidden>
      <defs>
        <linearGradient id="clawSteel">
          <stop stopColor="#3d332e" /><stop offset=".14" stopColor="#eed1a8" /><stop offset=".26" stopColor="#77777d" />
          <stop offset=".42" stopColor="#f6f4ec" /><stop offset=".6" stopColor="#686366" />
          <stop offset=".81" stopColor="#302725" /><stop offset=".94" stopColor="#e3a96e" /><stop offset="1" stopColor="#686365" />
        </linearGradient>
        <linearGradient id="enamel" x2="0.3" y2="1">
          <stop stopColor="#ffb360" /><stop offset=".16" stopColor="#cf5b13" /><stop offset=".75" stopColor="#a23b04" /><stop offset="1" stopColor="#f37824" />
        </linearGradient>
      </defs>
      <g transform="translate(30 0)">
        <path d="M-70 18 Q-49 129 74 21" stroke="#0c0908" strokeWidth="13"/>
        <path d="M-70 18 Q-49 129 74 21" stroke="#36302c" strokeWidth="12" strokeDasharray="3 6"/>
        <path d="M-70 15 Q-49 126 74 18" stroke="#76675b" strokeWidth="4" strokeDasharray="1 8"/>
        <g fill="url(#clawSteel)" stroke="#342723">
          <rect x="51" y="6" width="78" height="27" rx="5"/>
          <rect x="80" y="31" width="20" height="44" rx="4"/>
          <rect x="84" y="95" width="12" height="17" rx="3"/>
          <rect x="73" y="59" width="34" height="41" rx="7"/>
          <rect x="72" y="90" width="36" height="6" rx="2"/>
          <path d="M76 80L30 109Q3 127 25 185Q-11 125 25 102L71 74Z"/>
          <path d="M104 80L150 109Q177 127 155 185Q191 125 155 102L109 74Z"/>
          <circle cx="71" cy="77" r="5"/><circle cx="109" cy="77" r="5"/>
        </g>
        <path d="M70 76L28 104Q9 117 16 153M110 76L152 104Q171 117 164 153" stroke="#fff3dd" strokeWidth="2"/>
        <rect x="59" y="2" width="62" height="37" rx="7" fill="url(#enamel)" stroke="#763514" strokeWidth="3"/>
        <path d="M63 30V9Q63 6 67 6H114" stroke="#ffc782" strokeWidth="1.5"/>
      </g>
    </svg>
  );
}

function Crane({ pulls, inspect }: { pulls: Pull[]; inspect: Inspect }) {
  const [selected, setSelected] = useState(0);
  const [pick, setPick] = useState<{ slot: number; target: number } | null>(null);
  const [lean, setLean] = useState(0);
  const stick = useRef<{ id: number; x: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const count = pulls.length;
  const current = pulls[selected];
  const floor = pulls.slice(selected + 1).concat(pulls.slice(0, selected)).slice(0, 3);
  const columns = [21, 50, 79];
  // Reveal an off-screen selection before lowering the claw (e.g. when going backwards).
  if (pick) floor[pick.slot] = pulls[pick.target];
  const toyFor = (pull: Pull) => 5 + pulls.indexOf(pull) % 4;

  function choose(next: number) {
    if (count < 2 || pick !== null) return;
    const target = wrap(next, count);
    const slot = floor.indexOf(pulls[target]);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setSelected(target);
      return;
    }
    setPick({ slot: slot < 0 ? 0 : slot, target });
    timer.current = setTimeout(() => {
      setSelected(target);
      setPick(null);
    }, 400);
  }

  function release(e: PointerEvent<HTMLButtonElement>, cancel = false) {
    if (stick.current?.id !== e.pointerId) return;
    const delta = e.clientX - stick.current.x;
    stick.current = null;
    setLean(0);
    if (!cancel && floor.length) {
      const column = Math.abs(delta) < 8 ? 1 : delta < 0 ? 0 : 2;
      choose(pulls.indexOf(floor[Math.min(column, floor.length - 1)]));
    }
  }

  return (
    <div className={styles.crane} onKeyDown={(e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      choose(selected + (e.key === 'ArrowRight' ? 1 : -1));
    }}>
      <div className={styles.glass}>
        <div className={styles.rail} />
        {current ? (
          <>
            {floor.map((pull, i) => (
              <button key={prKey(pull)} className={styles.waiting} style={{ left: columns[i] + '%' }}
                title={prKey(pull) + ' · ' + pull.title}
                aria-label={'Pick up ' + prKey(pull)} onClick={() => choose(selected + i + 1)}>
                <Plush index={toyFor(pull)} pull={pull} />
              </button>
            ))}
            <div className={styles.hook} data-picking={pick !== null}
              style={{ left: (pick === null ? 50 + lean * 29 : columns[pick.slot]) + '%' }}>
              <Claw />
              <button className={styles.held} aria-label={'Inspect open ' + prKey(current)}
                title={prKey(current) + ' · ' + current.title} onClick={() => inspect(current)}>
                <Plush index={toyFor(current)} pull={current} />
              </button>
            </div>
          </>
        ) : <p className={styles.empty}>No open pull requests.</p>}
      </div>
      <div className={styles.deck}>
        <button aria-label="Joystick · drag left or right to select a PR" className={styles.stick} disabled={count < 2}
          style={{ '--lean': lean } as CSSProperties}
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            stick.current = { id: e.pointerId, x: e.clientX };
          }}
          onPointerMove={(e) => { if (stick.current?.id === e.pointerId) setLean(clamp((e.clientX - stick.current.x) / 45, -1, 1)); }}
          onPointerUp={(e) => release(e)}
          onPointerCancel={(e) => release(e, true)}
          onLostPointerCapture={(e) => release(e, true)}
          onClick={(e) => { if (e.detail === 0) choose(selected + Math.min(2, floor.length)); }}>
          <span />
        </button>
        <button className={styles.arrow} aria-label="Previous open PR" disabled={count < 2} onClick={() => choose(selected - 1)}>◀</button>
        <button className={styles.arrow} aria-label="Next open PR" disabled={count < 2} onClick={() => choose(selected + 1)}>▶</button>
        <button className={styles.inspect} disabled={!current || pick !== null} onClick={() => inspect(current)}>Inspect</button>
        <span className="sr-only" aria-live="polite">{current && prKey(current)}</span>
      </div>
    </div>
  );
}

function Detail({ pull, close }: { pull: Pull; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const info = MERGED_PRS.find((p) => prKey(p) === prKey(pull));
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog className={styles.dialog} ref={dialog} aria-labelledby="pr-title" onCancel={close}
      onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div>
        <header>
          {pull.merged ? <GitMerge className={styles.purple} /> : <GitPullRequest className={styles.green} />}
          {pull.merged ? 'Merged' : 'Opened'} {date.format(new Date(pull.merged ?? pull.created))}
          <button aria-label="Close PR details" onClick={close}><X /></button>
        </header>
        <small>{prKey(pull)}</small>
        <h3 id="pr-title">{pull.title}</h3>
        {info && <p>{info.summary}</p>}
        <a href={prUrl(pull)} target="_blank" rel="noreferrer">View on GitHub <ArrowUpRight /></a>
      </div>
    </dialog>
  );
}

function ListView({ feed }: { feed: PullFeed }) {
  const [type, setType] = useState<keyof PullFeed>('merged');
  const [search, setSearch] = useState('');
  const rows = feed[type].filter(p => (prKey(p) + ' ' + p.title).toLowerCase().includes(search.trim().toLowerCase()));
  const Icon = type === 'merged' ? GitMerge : GitPullRequest;
  return (
    <div className={styles.list}>
      <div>
        <button aria-pressed={type === 'merged'} onClick={() => setType('merged')}>Merged ({feed.merged.length})</button>
        <button aria-pressed={type === 'open'} onClick={() => setType('open')}>Open ({feed.open.length})</button>
        <input type="search" value={search} placeholder="Search PRs" aria-label="Search pull requests" onChange={e => setSearch(e.target.value)} />
      </div>
      <ul>
        {rows.map(p => (
          <li key={prKey(p)}>
            <a href={prUrl(p)} target="_blank" rel="noreferrer">
              <Icon className={p.merged ? styles.purple : styles.green} aria-hidden />
              <div><strong>{prKey(p)}</strong><p>{p.title}</p></div>
              <time dateTime={p.merged ?? p.created}>{date.format(new Date(p.merged ?? p.created))}</time>
              <ArrowUpRight aria-hidden />
            </a>
          </li>
        ))}
        {!rows.length && <li>No matching pull requests</li>}
      </ul>
    </div>
  );
}

export function PullArcade() {
  const [feed, setFeed] = useState(initial);
  const [unavailable, setUnavailable] = useState(false);
  const [list, setList] = useState(false);
  const [page, setPage] = useState(0);
  const [detail, setDetail] = useState<Pull | null>(null);
  const pages = Math.ceil(feed.merged.length / 5);
  const tray = feed.merged.slice(page * 5, page * 5 + 5);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      fetch('/api/github-pulls', { signal: controller.signal })
        .then((response) => {
          if (!response.ok) throw Error('Offline');
          return response.json() as Promise<PullFeed>;
        })
        .then((data) => {
          setFeed(data);
          setPage(p => Math.max(0, Math.min(p, Math.ceil(data.merged.length / 5) - 1)));
        })
        .catch(() => { if (!controller.signal.aborted) setUnavailable(true); });
    }, { rootMargin: '800px' });
    observer.observe(root.current!);
    return () => { observer.disconnect(); controller.abort(); };
  }, []);

  return (
    <div id="merged-prs" className={styles.arcade} ref={root}>
      <header className={styles.toolbar}>
        <h3>Pull requests</h3>
        <div role="group" aria-label="Pull request view">
          <button aria-pressed={!list} onClick={() => setList(false)}><Gamepad2 aria-hidden />Arcade</button>
          <button aria-pressed={list} onClick={() => setList(true)}><List aria-hidden />List</button>
        </div>
      </header>
      <div className={styles.frame}>
        {list ? <ListView feed={feed} /> : (
          <div className={styles.machine}>
            <div className={styles.mergedBay}>
              <div className={styles.heading}>
                <h4><GitMerge className={styles.purple} aria-hidden />Merged</h4>
                {pages > 1 && <div className={styles.pager}>
                  <button aria-label="Previous merged prizes" onClick={() => setPage(wrap(page - 1, pages))}><ChevronLeft /></button>
                  <span aria-live="polite">{page + 1}/{pages}</span>
                  <button aria-label="Next merged prizes" onClick={() => setPage(wrap(page + 1, pages))}><ChevronRight /></button>
                </div>}
              </div>
              <Prizes key={tray.map(prKey).join(',')} pulls={tray} inspect={setDetail} />
            </div>
            <div className={styles.openBay}>
              <div className={styles.heading}><h4><GitPullRequest className={styles.green} aria-hidden />Open</h4></div>
              <Crane key={feed.open.map(prKey).join(',')} pulls={feed.open} inspect={setDetail} />
            </div>
          </div>
        )}
        <footer className={styles.footer}>
          <span>{!list && <Hand aria-hidden />}{list ? '@' + SITE.handle : 'Drag a prize · Click to view PR'}</span>
          <a href={searchUrl} target="_blank" rel="noreferrer">View all PRs <ArrowUpRight aria-hidden /></a>
        </footer>
      </div>
      {unavailable && <p className={styles.offline}>Showing saved public PRs while GitHub is unavailable.</p>}
      {detail && <Detail pull={detail} close={() => setDetail(null)} />}
    </div>
  );
}
