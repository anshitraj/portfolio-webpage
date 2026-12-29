'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from './hooks';
import s from './hero.module.css';

const COLS = 14;
const DRUM = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$%';
const STEP_MS = 52;

const toCells = (rows: readonly string[]) => rows.flatMap((row) => [...row.padEnd(COLS).slice(0, COLS)]);

/**
 * A departures board. React renders the first message once; after that the
 * cells are flipped directly, because 42 of them change every few frames.
 */
export function SplitFlap({ rows }: { rows: readonly string[] }) {
  const board = useRef<HTMLDivElement>(null);
  const [first] = useState(() => toCells(rows));
  const reduced = useReducedMotion();
  const message = toCells(rows).join('');

  useEffect(() => {
    const cells = [...board.current!.children] as HTMLElement[];
    const target = [...message];

    if (reduced) {
      cells.forEach((cell, i) => (cell.firstElementChild!.textContent = target[i]));
      return;
    }

    const start = performance.now();
    const plan = cells.map((_, i) => {
      const col = i % COLS;
      const blank = target[i] === ' ' && cells[i].firstElementChild!.textContent === ' ';
      return { from: Math.floor(i / COLS) * 70 + col * 26, steps: blank ? 0 : 4 + ((i * 7) % 5), done: 0 };
    });

    let frame = 0;
    const turn = (now: number) => {
      let busy = false;
      plan.forEach((cell, i) => {
        if (cell.done >= cell.steps) return;
        busy = true;
        const due = Math.min(cell.steps, Math.floor((now - start - cell.from) / STEP_MS));
        if (due <= cell.done) return;
        cell.done = due;
        const [glyph, flap] = cells[i].children;
        flap.textContent = glyph.textContent;
        glyph.textContent = due === cell.steps ? target[i] : DRUM[(i * 11 + due * 17) % DRUM.length];
        flap.animate(
          [
            { transform: 'rotateX(0deg)', opacity: 1 },
            { transform: 'rotateX(-90deg)', opacity: 1 },
          ],
          { duration: STEP_MS - 6, easing: 'ease-in' },
        );
      });
      if (busy) frame = requestAnimationFrame(turn);
    };
    frame = requestAnimationFrame(turn);
    return () => {
      cancelAnimationFrame(frame);
      // A second switch can land mid-turn. Finish on real letters either way.
      cells.forEach((cell, i) => (cell.firstElementChild!.textContent = target[i]));
    };
  }, [message, reduced]);

  return (
    <div ref={board} className={s.board} data-rail="board" aria-hidden>
      {first.map((char, i) => (
        <span key={i} className={s.cell}>
          <span>{char}</span>
          <span className={s.flap} />
        </span>
      ))}
    </div>
  );
}
