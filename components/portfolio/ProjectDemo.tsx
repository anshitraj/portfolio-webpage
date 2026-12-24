'use client';

import { useRef, useState } from 'react';
import { Play, X } from 'lucide-react';
import type { LaunchFilm } from '@/data/types';
import styles from './ProjectCard.module.css';

type Props = {
  title: string;
  films: LaunchFilm[];
  label: string;
  children: React.ReactNode;
};

export function ProjectDemo({ title, films, label, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const film = selected === null ? null : films[selected];

  function play(index: number) {
    if (selected === index && !failed) {
      void player.current?.play().catch(() => player.current?.focus());
      return;
    }
    setFailed(false);
    setSelected(index);
    if (!dialog.current?.open) dialog.current?.showModal();
  }

  return (
    <>
      <button type="button" className={styles.poster} aria-label={label + ' · ' + title}
        aria-haspopup="dialog" onClick={() => play(0)}>
        {children}
        <span><Play aria-hidden fill="currentColor" />{label}</span>
      </button>
      <dialog ref={dialog} aria-label={title + ' video player'} className={styles.dialog}
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}
        onClose={() => setSelected(null)}>
        <div>
          <header>
            <strong>{title}</strong>
            <button type="button" aria-label="Close video" onClick={() => dialog.current?.close()}><X /></button>
          </header>
          {film && (
            <>
              {failed ? (
                <p role="alert">Couldn’t play the video. <a href={film.src}>Open the video file</a></p>
              ) : (
                <video ref={player} key={film.src} src={film.src} poster={film.poster} aria-label={film.title}
                  controls playsInline autoPlay onError={() => setFailed(true)}>
                  {film.subtitles && <track kind="captions" src={film.subtitles} label="English" srcLang="en" />}
                </video>
              )}
              <p aria-live="polite">{film.caption}</p>
              {films.length > 1 && (
                <div className={styles.playlist} role="group" aria-label="Choose a film">
                  {films.map((item, index) => (
                    <button key={item.src} type="button" aria-pressed={index === selected} onClick={() => play(index)}>
                      {item.title}<span>{item.duration}</span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
