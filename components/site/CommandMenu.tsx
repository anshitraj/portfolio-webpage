'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { LENS_COPY, LENSES } from '@/data/receipts';
import type { SearchItem } from '@/lib/search-index';
import { Icon } from './Icons';
import s from './menu.module.css';
import { useSite } from './SiteShell';
import { play } from './sound';

type Row = SearchItem & { run?: () => void };
const MAX = 24;

function Paywall() {
  const [paid, setPaid] = useState(false);
  return (
    <div className={s.paywall} aria-live="polite">
      <p className={s.code}>{paid ? '200' : '402'}</p>
      {paid ? (
        <p>Settled. An AI agent walks into a bar and orders 10,000 beers. The bartender says: your limit is one.</p>
      ) : (
        <>
          <p>Payment required. This joke costs 0.001 USDC.</p>
          <button type="button" className="site-btn" data-solid onClick={() => { setPaid(true); play('chaching'); }}>Pay 0.001 USDC</button>
        </>
      )}
      <small>No money moves. x402 is the real protocol OmniClaw uses.</small>
    </div>
  );
}

export function CommandMenu({ index, initialQuery, onClose }: { index: SearchItem[]; initialQuery: string; onClose: () => void }) {
  const { setLens, sound, toggleSound } = useSite();
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const id = useId();
  const [query, setQuery] = useState(initialQuery);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);

  const rows = useMemo<Row[]>(() => {
    const actions: Row[] = [
      ...LENSES.map((lens) => ({
        group: 'Actions',
        label: `View as ${LENS_COPY[lens].label}`,
        hint: 'Re-sorts the work',
        href: LENS_COPY[lens].path,
        run: () => {
          if (LENSES.some((l) => LENS_COPY[l].path === window.location.pathname)) setLens(lens);
          else router.push(LENS_COPY[lens].path);
        },
      })),
      { group: 'Actions', label: sound ? 'Turn sound off' : 'Turn sound on', hint: 'Printer, bell and till', href: '#', run: toggleSound },
    ];
    const everything = [...actions, ...index];
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return everything.filter((row) => row.group === 'Actions' || row.group === 'Projects').slice(0, 12);
    return everything
      .filter((row) => words.every((w) => `${row.group} ${row.label} ${row.hint}`.toLowerCase().includes(w)))
      .sort((a, b) => Number(b.label.toLowerCase().includes(words[0])) - Number(a.label.toLowerCase().includes(words[0])))
      .slice(0, MAX);
  }, [index, query, router, setLens, sound, toggleSound]);

  const go = (row: Row) => {
    onClose();
    if (row.run) row.run();
    else if (/^(https?:|mailto:)/.test(row.href)) window.open(row.href, '_blank', 'noreferrer');
    else router.push(row.href);
  };

  const move = (to: number) => {
    const next = (to + rows.length) % rows.length;
    setActive(next);
    list.current?.children[next]?.scrollIntoView({ block: 'nearest' });
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!rows.length) return;
    if (event.key === 'ArrowDown') move(active + 1);
    else if (event.key === 'ArrowUp') move(active - 1);
    else if (event.key === 'Enter') go(rows[active]);
    else return;
    event.preventDefault();
  };

  const secret = query.trim().toLowerCase() === 'x402';

  return (
    <dialog ref={dialog} className={s.menu} aria-label="Search everything" onClose={onClose} onClick={(e) => e.target === e.currentTarget && onClose()} data-lenis-prevent>
      <div className={s.field}>
        <Icon name="search" />
        <input
          autoFocus
          type="text"
          role="combobox"
          aria-expanded
          aria-controls={`${id}-list`}
          aria-activedescendant={rows.length && !secret ? `${id}-${active}` : undefined}
          aria-label="Search projects, numbers, films, CVs and writing"
          placeholder="Search projects, numbers, CVs"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(e) => { setQuery(e.target.value); setActive(0); }}
          onKeyDown={onKeyDown}
        />
        <button type="button" onClick={onClose} aria-label="Close search"><Icon name="close" /></button>
      </div>
      {secret ? <Paywall /> : (
        <div className={s.list} id={`${id}-list`} role="listbox" aria-label="Results" ref={list}>
          {rows.map((row, i) => (
            <div
              key={`${row.group}${row.label}${i}`}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === active}
              className={s.row}
              onPointerMove={() => setActive(i)}
              onClick={() => go(row)}
            >
              <strong>{row.label}</strong>
              <span>{row.hint}</span>
              <em>{row.group}</em>
            </div>
          ))}
          {rows.length ? null : <p className={s.none}>Nothing matches “{query}”. Try a project, a company or “CV”.</p>}
        </div>
      )}
    </dialog>
  );
}
