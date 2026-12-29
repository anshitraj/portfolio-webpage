'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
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

/** Only one film is heard at a time. */
let hush: (() => void) | null = null;

/**
 * A silent loop that plays while it is on screen. It starts downloading a
 * screen or so before that. Films with a soundtrack get a button that plays the
 * full film from the start, with sound, in the same place.
 */
export function Film({ film, name }: { film: FilmData; name: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const full = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();
  const [playing, setPlaying] = useState(false);
  const [sound, setSound] = useState<'off' | 'loading' | 'on'>('off');

  const stop = useCallback(() => {
    full.current?.pause();
    setSound('off');
  }, []);

  useEffect(() => {
    const el = video.current!;
    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.at(-1)!.isIntersecting) return;
        near.disconnect();
        el.preload = 'auto';
      },
      { rootMargin: '1200px 0px' },
    );
    let seen = false;
    const watch = new IntersectionObserver(
      (entries) => {
        seen = entries.at(-1)!.isIntersecting;
        if (!seen) {
          el.pause();
          stop();
        } else if (!reduced) el.play().catch(() => {});
      },
      { threshold: 0.2 },
    );
    if (!reduced) near.observe(el);
    watch.observe(el);
    const away = () => { if (document.hidden) stop(); };
    document.addEventListener('visibilitychange', away);
    return () => {
      near.disconnect();
      watch.disconnect();
      document.removeEventListener('visibilitychange', away);
      el.pause();
      if (hush === stop) hush = null;
    };
  }, [reduced, stop]);

  const toggle = () => {
    if (sound !== 'off') return stop();
    if (hush !== stop) hush?.();
    hush = stop;
    const el = full.current!;
    el.currentTime = 0;
    setSound('loading');
    // Pausing before it starts also lands here, and stop has already run by then.
    el.play().catch(() => setSound('off'));
  };

  return (
    <div className={s.film}>
      {/* Already sized and compressed. The optimiser made the first visitor wait. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={film.poster} alt={film.alt} data-soon loading="lazy" decoding="async" />
      <video ref={video} src={film.loop} data-loop data-on={playing || undefined} onPlaying={() => setPlaying(true)} muted loop playsInline preload="none" aria-hidden tabIndex={-1} />
      {film.sound ? (
        <>
          <video ref={full} src={film.sound} data-on={sound === 'on' || undefined} onPlaying={() => setSound('on')} onEnded={stop} playsInline preload="none" aria-hidden tabIndex={-1} />
          <button type="button" className={s.sound} data-state={sound} aria-pressed={sound !== 'off'} aria-label={`${name} film with sound`} onPointerEnter={() => { full.current!.preload = 'auto'; }} onClick={toggle}>
            <Icon name={sound === 'off' ? 'soundOff' : 'soundOn'} />
            <span aria-hidden>{sound === 'off' ? 'Sound' : sound === 'on' ? 'Mute' : 'Loading'}</span>
          </button>
        </>
      ) : null}
    </div>
  );
}
