'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { Play } from 'lucide-react';
import type { LaunchFilm } from '@/data/types';
import { cn } from '@/lib/utils';

export function LaunchFilms({ films }: { films: LaunchFilm[] }) {
  const [selection, setSelection] = useState<number | null>(null);
  const player = useRef<HTMLVideoElement>(null);
  const current = selection ?? 0;
  const film = films[current];

  function play(index: number) {
    if (index === current) {
      void player.current?.play().catch(() => player.current?.focus());
    } else {
      setSelection(index);
    }
  }

  return (
    <section className="mt-12" id="launch-films" aria-labelledby="films-heading">
      <header className="mb-4 flex items-center justify-between gap-4 border-b border-rule pb-4">
        <h2 id="films-heading" className="text-xl font-semibold tracking-tight">Launch films</h2>
        <span className="font-mono text-xs tabular-nums text-muted">
          {String(current + 1).padStart(2, '0')} / {String(films.length).padStart(2, '0')}
        </span>
      </header>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-8">
        <figure>
          <video
            key={film.src}
            ref={player}
            className="aspect-video w-full rounded-card border border-rule bg-surface"
            controls
            playsInline
            preload="none"
            autoPlay={selection !== null}
            poster={film.poster}
            src={film.src}
            aria-label={film.title}
          >
            {film.subtitles ? <track kind="captions" label="English" srcLang="en" src={film.subtitles} /> : null}
            <a href={film.src}>Watch {film.title}</a>
          </video>
          <figcaption aria-live="polite" className="mt-3 text-sm leading-relaxed text-muted">
            <strong className="font-semibold text-ink">{film.title}</strong> · {film.caption}
          </figcaption>
        </figure>
        <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
          {films.map((item, index) => (
            <li key={item.src}>
              <button
                type="button"
                onClick={() => play(index)}
                aria-pressed={index === current}
                aria-label={`Play ${item.title}, ${item.duration}`}
                className={cn(
                  'flex w-full items-center gap-3 rounded-card border p-2 text-left',
                  index === current ? 'border-accent bg-surface' : 'border-rule hover:bg-surface',
                )}
              >
                <Image src={item.poster} alt="" width={104} height={59} className="aspect-video w-24 rounded-[3px] border border-rule object-cover" />
                <span>
                  <span className="block text-sm font-medium">{item.title}</span>
                  <span className="mt-1 flex items-center gap-1.5 font-mono text-xs tabular-nums text-muted">
                    <Play aria-hidden className="h-3 w-3" /> {item.duration}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
