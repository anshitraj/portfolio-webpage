'use client';

import { useEffect, useState } from 'react';
import { LEDGER, LEDGER_TYPES, ledgerDate, type LedgerType } from '@/data/ledger';
import { CHECKED_ON, type Lens } from '@/data/receipts';
import { Icon } from './Icons';
import s from './ledger.module.css';
import { Logos } from './Logos';
import { Proof } from './Receipt';
import { useSite } from './SiteShell';
import { Wall } from './Wall';

const FIRST_PAGE = 10;
type Filter = 'All' | LedgerType;

const START: Record<Lens, Filter> = { eng: 'All', gtm: 'GTM' };

export function Ledger() {
  const { lens, openMenu } = useSite();
  // A filter the visitor picks wins until they switch lens.
  const [picked, setPicked] = useState<{ lens: Lens; filter: Filter } | null>(null);
  const [all, setAll] = useState(false);
  const [list, setList] = useState(false);
  const [paused, setPaused] = useState(false);
  // Links to #ledger mean "find this row", and only the list shows every row.
  useEffect(() => {
    const open = (href: string) => /#ledger$/.test(href) && setList(true);
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.('a[href*="#ledger"]');
      if (link) open(link.getAttribute('href')!);
    };
    const onHash = () => open(window.location.hash);
    onHash();
    document.addEventListener('click', onClick, true);
    window.addEventListener('hashchange', onHash);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('hashchange', onHash);
    };
  }, []);
  const filter = picked?.lens === lens ? picked.filter : START[lens];
  const rows = LEDGER.filter((entry) => filter === 'All' || entry.types.includes(filter));
  const shown = all ? rows : rows.slice(0, FIRST_PAGE);

  return (
    <section id="ledger" className={`site-wrap ${s.ledger}`} aria-labelledby="ledger-title">
      <div className={s.head}>
        <h2 id="ledger-title" className="site-h2">The full ledger</h2>
        <p className="site-lede">
          {list ? 'Press an underlined amount to open its post, pull request or photo.' : 'Every card opens the post, pull request or photo it came from.'}
        </p>
        <div className={s.controls}>
          {!list && (
            <button type="button" className={s.hold} onClick={() => setPaused(!paused)}>
              <Icon name={paused ? 'play' : 'pause'} />{paused ? 'Roll' : 'Hold'}
            </button>
          )}
          <div className={s.view} role="group" aria-label="How to show the ledger">
            <button type="button" aria-pressed={!list} onClick={() => setList(false)}>Rolls</button>
            <button type="button" aria-pressed={list} onClick={() => setList(true)}>List of {LEDGER.length}</button>
          </div>
        </div>
      </div>
      {!list && <Wall paused={paused} />}
      {list && <>
      <div className={s.tools}>
        <div className={s.filters} role="group" aria-label="Filter the ledger">
          {(['All', ...LEDGER_TYPES] as Filter[]).map((name) => (
            <button key={name} type="button" aria-pressed={filter === name} onClick={() => setPicked({ lens, filter: name })}>{name}</button>
          ))}
        </div>
        <button type="button" className={s.search} onClick={openMenu}><Icon name="search" />Search everything<kbd>Ctrl K</kbd></button>
      </div>
      <table>
        <caption className="sr-only">{filter} entries, {shown.length} of {rows.length}</caption>
        <thead>
          <tr><th scope="col">Date</th><th scope="col">Entry</th><th scope="col">Amount</th></tr>
        </thead>
        <tbody>
          {shown.map((entry) => (
            <tr key={entry.id}>
              <td className={s.date}>{entry.period ?? ledgerDate(entry.date)}</td>
              <th scope="row"><span>{entry.title}</span><span>{entry.detail}</span></th>
              <td className={s.amount}><span><Logos ids={entry.logos} /><Proof href={entry.proof} label={entry.title}>{entry.amount}</Proof></span></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className={s.foot}>
        {rows.length > FIRST_PAGE ? (
          <button type="button" className="site-btn" onClick={() => setAll(!all)} aria-expanded={all}>
            {all ? 'Show fewer' : `Show all ${rows.length}`}
          </button>
        ) : <span />}
        <p>Public numbers checked {CHECKED_ON}</p>
      </div>
      </>}
    </section>
  );
}
