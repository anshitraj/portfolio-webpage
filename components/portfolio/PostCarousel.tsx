'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Heart, MessageCircle, Pause, Play, Repeat2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMotionPreference } from './useMotionPreference';
import { tweets } from '@/data/tweets';
import { SITE } from '@/data/site';
import styles from './HomePortfolio.module.css';

const fmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export function PostCarousel() {
  const root = useRef<HTMLDivElement>(null);
  const swipe = useRef<number | null>(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState<boolean | null>(null);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [position, setPosition] = useState(0);
  const [backward, setBackward] = useState(false);
  const reduced = useMotionPreference();
  const stopped = paused ?? reduced;

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || stopped || hover || focus) return;
    const timer = setInterval(() => {
      setBackward(false);
      setPosition(p => p + 1);
    }, 6200);
    return () => clearInterval(timer);
  }, [visible, stopped, hover, focus]);

  function step(delta: number) {
    setPaused(true);
    setBackward(delta < 0);
    setPosition(p => p + delta);
  }

  return (
    <div ref={root} className={styles.posts} aria-label="Featured posts on X" role="region" aria-roledescription="carousel">
      <div className={styles.postControls}>
        <a href={SITE.socials.x} target="_blank" rel="noreferrer">@SolRishu <ArrowUpRight aria-hidden /></a>
        <button aria-label="Previous post" onClick={() => step(-1)}><ChevronLeft /></button>
        <button aria-label={stopped ? 'Play posts' : 'Pause posts'} onClick={() => setPaused(!stopped)}>
          {stopped ? <Play /> : <Pause />}
        </button>
        <button aria-label="Next post" onClick={() => step(1)}><ChevronRight /></button>
      </div>
      <div className={styles.postWindow}
        onPointerEnter={e => { if (e.pointerType === 'mouse') setHover(true); }}
        onPointerLeave={() => setHover(false)}
        onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
        onTouchStart={e => { swipe.current = e.touches[0].clientX; }}
        onTouchCancel={() => { swipe.current = null; }}
        onTouchEnd={e => {
          if (swipe.current === null) return;
          const dx = e.changedTouches[0].clientX - swipe.current;
          if (Math.abs(dx) > 36) step(dx > 0 ? 1 : -1);
          swipe.current = null;
        }}
        onKeyDown={e => {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault();
            step(e.key === 'ArrowRight' ? 1 : -1);
          }
        }}>
        <div className={styles.postTrack} aria-live={stopped ? 'polite' : 'off'}>
          {[0, 1, 2].map(slot => {
            const index = ((position - slot) % tweets.length + tweets.length) % tweets.length;
            const post = tweets[index];
            return (
              <a key={slot} className={styles.post} href={post.url} target="_blank" rel="noreferrer">
                <AnimatePresence initial={false} custom={backward}>
                  <motion.div key={post.id} custom={backward}
                    variants={{
                      enter: (back: boolean) => ({ opacity: 0, x: back ? '105%' : '-105%' }),
                      show: { opacity: 1, x: '0%' },
                      exit: (back: boolean) => ({ opacity: 0, x: back ? '-105%' : '105%' }),
                    }}
                    initial="enter" animate="show" exit="exit"
                    transition={{ duration: reduced ? 0 : .62, ease: [.25, .7, .26, 1] }}>
                    <header>
                      <Image src="/Portrait.png" width={36} height={36} alt="" />
                      <span><strong>Rishu</strong> @SolRishu</span>
                      <time dateTime={post.date}>{fmt.format(new Date(post.date))}</time>
                    </header>
                    <p>{post.text}</p>
                    <footer>
                      <span aria-label={post.replies + ' replies'}><MessageCircle />{post.replies}</span>
                      <span aria-label={post.reposts + ' reposts'}><Repeat2 />{post.reposts}</span>
                      <span aria-label={post.likes + ' likes'}><Heart />{post.likes}</span>
                      <b>{post.context ?? 'Open on X'} <ArrowUpRight /></b>
                    </footer>
                  </motion.div>
                </AnimatePresence>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
