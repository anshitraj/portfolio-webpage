'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { Film as FilmData } from '@/data/receipts';
import s from './film.module.css';
import { useReducedMotion } from './hooks';
import { Icon } from './Icons';

export type FullFilm = { src: string; title: string; poster?: string; captions?: string };

/** Full film with sound, in the browser's own dialog so Escape and focus just work. */
export function FilmDialog({ film, onClose }: { film: FullFilm; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog ref={dialog} className={s.dialog} aria-label={film.title} onClose={onClose} onClick={(e) => e.target === e.currentTarget && onClose()} data-lenis-prevent>
      <div className={s.bar}>
        <p>{film.title}</p>
        <button type="button" onClick={onClose} aria-label="Close film"><Icon name="close" /></button>
      </div>
      <video src={film.src} poster={film.poster} controls autoPlay playsInline>
        {film.captions ? <track kind="captions" src={film.captions} srcLang="en" label="English" default /> : null}
      </video>
    </dialog>
  );
}

/** A silent loop that only downloads and plays while it is on screen. */
export function Film({ film, sizes }: { film: FilmData; sizes: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = video.current!;
    if (reduced) return;
    const watch = new IntersectionObserver(
      (entries) => {
        if (entries.at(-1)!.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.2 },
    );
    watch.observe(el);
    return () => {
      watch.disconnect();
      el.pause();
    };
  }, [reduced]);

  return (
    <div className={s.film}>
      <Image src={film.poster} alt={film.alt} fill sizes={sizes} />
      <video ref={video} src={film.loop} data-on={playing || undefined} onPlaying={() => setPlaying(true)} muted loop playsInline preload="none" aria-hidden tabIndex={-1} />
    </div>
  );
}
