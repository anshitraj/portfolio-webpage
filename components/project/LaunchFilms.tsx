'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import type { LaunchFilm } from '@/data/types';
import { cn } from '@/lib/utils';

export function LaunchFilms({ films, heading = 'Launch films' }: { films: LaunchFilm[]; heading?: string }) {
  const [selection, setSelection] = useState<number | null>(null);
  const player = useRef<HTMLVideoElement>(null);
  const playlist = useRef<HTMLOListElement>(null);
  const current = selection ?? 0;
  const film = films[current];

  function play(index: number) {
    const list = playlist.current;
    const item = list?.children[index];
    if (list && item) {
      // Scroll just the playlist. Moving the page here can hide the player on phones.
      const bounds = list.getBoundingClientRect();
      const next = item.getBoundingClientRect();
      list.scrollBy({
        left: next.left - bounds.left,
        top: Math.min(next.top - bounds.top, 0) + Math.max(next.bottom - bounds.bottom, 0),
      });
    }
    if (index === current) {
      void player.current?.play().catch(() => player.current?.focus());
    } else {
      setSelection(index);
    }
  }

  return (
    <section className="mt-6" id="launch-films" aria-labelledby="films-heading">
      <header className="mb-4 flex items-center justify-between gap-1 border-b border-rule pb-2">
        <h2 id="films-heading" className="mr-auto text-lg font-semibold tracking-tight sm:text-xl">{heading}</h2>
        <button type="button" aria-label="Previous film" className="grid h-10 w-10 place-items-center rounded-card hover:bg-surface" onClick={() => play((current + films.length - 1) % films.length)}>
          <ChevronLeft className="h-4 w-4" aria-hidden />
        </button>
        <span className="font-mono text-xs tabular-nums text-muted">
          {String(current + 1).padStart(2, '0')} / {String(films.length).padStart(2, '0')}
        </span>
        <button type="button" aria-label="Next film" className="grid h-10 w-10 place-items-center rounded-card hover:bg-surface" onClick={() => play((current + 1) % films.length)}>
          <ChevronRight className="h-4 w-4" aria-hidden />
        </button>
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
        <ol ref={playlist} className="flex snap-x gap-2 overflow-x-auto pb-2 [scrollbar-width:none] sm:grid sm:max-h-[390px] sm:grid-cols-2 sm:overflow-y-auto sm:pr-2 sm:[scrollbar-width:thin] lg:grid-cols-1 lg:max-h-[450px]">
          {films.map((item, index) => (
            <li key={item.src} className="w-[232px] shrink-0 snap-start sm:w-auto">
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
                <Image src={item.poster} alt="" width={104} height={59} className="aspect-video w-20 sm:w-24 rounded-[3px] border border-rule object-cover" />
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
