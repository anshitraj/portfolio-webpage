'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { LaunchFilm } from '@/data/types';
import { FilmDialog } from './Film';
import { Icon } from './Icons';
import s from './shelf.module.css';

/** Posters only. A film starts downloading when someone presses it. */
export function FilmShelf({ films, lead = false }: { films: LaunchFilm[]; lead?: boolean }) {
  const [open, setOpen] = useState<LaunchFilm | null>(null);
  return (
    <>
      <ul className={s.shelf} data-lead={lead || undefined}>
        {films.map((film, i) => (
          <li key={film.src}>
            <button type="button" onClick={() => setOpen(film)} aria-label={`Play ${film.title}, ${film.duration}`}>
              <span className={s.poster}>
                <Image src={film.poster} alt="" fill sizes={lead && i === 0 ? '(max-width: 900px) 100vw, 860px' : '(max-width: 640px) 100vw, 420px'} priority={lead && i === 0} />
                <span className={s.play}><Icon name="play" />{film.duration}</span>
              </span>
              <strong>{film.title}</strong>
              <span className={s.caption}>{film.caption}</span>
            </button>
          </li>
        ))}
      </ul>
      {open ? <FilmDialog film={{ src: open.src, title: open.title, poster: open.poster, captions: open.subtitles }} onClose={() => setOpen(null)} /> : null}
    </>
  );
}
