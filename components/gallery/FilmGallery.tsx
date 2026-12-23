'use client';

import { useState } from 'react';
import { LaunchFilms } from '@/components/project/LaunchFilms';
import type { LaunchFilm } from '@/data/types';

export function FilmGallery({ groups }: { groups: { label: string; films: LaunchFilm[] }[] }) {
  const [index, setIndex] = useState(0);
  const group = groups[index];
  return (
    <section id="films" className="mt-6 scroll-mt-20">
      <div className="flex flex-wrap gap-1 sm:gap-2" role="group" aria-label="Video collection">
        {groups.map(({ label, films }, i) => (
          <button
            key={label}
            onClick={() => setIndex(i)}
            type="button"
            aria-pressed={index === i}
            className="min-h-10 rounded-card border border-rule px-1.5 py-2 text-xs font-medium text-muted aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper sm:px-3 sm:text-sm"
          >
            {label} <span className="ml-1 font-mono text-[10px]">{films.length}</span>
          </button>
        ))}
      </div>
      <LaunchFilms films={group.films} key={group.label} heading={group.label} />
    </section>
  );
}
