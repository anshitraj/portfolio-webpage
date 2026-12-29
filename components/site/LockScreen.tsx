'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { LENS_COPY, LOCK_SCREEN, REACH, type Notice } from '@/data/receipts';
import { SITE } from '@/data/site';
import s from './hero.module.css';
import { useClock, useReducedMotion, useToday } from './hooks';
import { GitHubMark, Icon, LinkedInMark, XMark } from './Icons';
import { ScrollTrigger } from './motion';
import { Portrait } from './Portrait';
import { Rails } from './Rails';
import { useSite } from './SiteShell';
import { play } from './sound';
import { SplitFlap } from './SplitFlap';

/** Two notifications arrive on their own. Scrolling brings the rest. */
const ON_LOAD = 2;
const CARD = 84;

const ICONS: Record<Exclude<Notice['icon'], 'x'>, { src: string; plain?: boolean }> = {
  github: { src: '/tech/github.svg', plain: true },
  railor: { src: '/projects/railor/mark.png' },
  wwf: { src: '/brands/whowillfund.svg', plain: true },
  pay: { src: '/logos/ArcPay.jpg' },
  aistudio: { src: '/brands/google-ai-studio.webp', plain: true },
  webcoin: { src: '/logos/webcoinlabs.jpg' },
  omniclaw: { src: '/logos/omniclaw.jpg' },
};

function AppIcon({ icon }: { icon: Notice['icon'] }) {
  if (icon === 'x') return <span className={s.icon}><XMark /></span>;
  const { src, plain } = ICONS[icon];
  return (
    <span className={s.icon} data-plain={plain}>
      {/* Small local marks. The optimiser would only add a request. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" width={36} height={36} />
    </span>
  );
}

function NoticeCard({ notice, depth, hidden }: { notice: Notice; depth: number; hidden: boolean }) {
  const body = (
    <>
      <AppIcon icon={notice.icon} />
      <span className={s.text}>
        <span className={s.app}><span>{notice.app}</span><span>{notice.when}</span></span>
        <strong>{notice.title}</strong>
        <span className={s.body}>{notice.body}</span>
      </span>
    </>
  );
  return (
    <li className={s.notice} data-hidden={hidden || undefined} inert={hidden} style={{ '--d': depth } as React.CSSProperties}>
      {notice.href.startsWith('/') ? (
        <Link href={notice.href}>{body}</Link>
      ) : (
        <a href={notice.href} target="_blank" rel="noreferrer">{body}</a>
      )}
    </li>
  );
}

const SOCIALS = [
  { label: 'LinkedIn', href: SITE.socials.linkedin, icon: <LinkedInMark />, count: REACH.linkedin, what: 'followers' },
  { label: 'GitHub', href: SITE.socials.github, icon: <GitHubMark />, count: REACH.commits, what: 'commits' },
  { label: 'X', href: SITE.socials.x, icon: <XMark />, count: REACH.x, what: 'followers' },
];

/** Back of a Pixel: the camera bar, the mark under it, and my camera keychain as a sticker. */
function PixelBack() {
  return (
    <div className={s.back} aria-hidden>
      <div className={s.bar}><span className={s.lenses}><i /><i /></span><i className={s.flash} /></div>
      <svg viewBox="0 0 24 24" className={s.g}><path fill="currentColor" d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" /></svg>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/figure/keychain.webp" alt="" width={720} height={639} className={s.sticker} loading="lazy" decoding="async" draggable={false} />
    </div>
  );
}

export function LockScreen() {
  const { lens } = useSite();
  const copy = LENS_COPY[lens];
  const notices = LOCK_SCREEN[lens];
  const reduced = useReducedMotion();
  const clock = useClock();
  const date = useToday();

  const section = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const [landed, setLanded] = useState(0);
  const [scrolled, setScrolled] = useState(0);
  const [room, setRoom] = useState(3);
  const [turned, setTurned] = useState(false);

  useEffect(() => {
    if (reduced) return;
    // The phone turns to face the visitor first, then it starts to buzz.
    const timers = [1500, 2500].map((ms, i) => window.setTimeout(() => setLanded(i + 1), ms));
    return () => timers.forEach(window.clearTimeout);
  }, [reduced]);

  useEffect(() => {
    if (reduced) return;
    const trigger = ScrollTrigger.create({
      trigger: section.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: ({ progress }) => {
        // The last fifth of the scroll holds still so the full stack can be read.
        const share = Math.min(1, progress / 0.8);
        setScrolled(progress > 0.01 ? ON_LOAD + Math.ceil(share * (notices.length - ON_LOAD)) : 0);
      },
    });
    return () => trigger.kill();
  }, [reduced, notices.length]);

  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setRoom(Math.max(1, Math.floor((entry.contentRect.height + 8) / CARD))));
    watch.observe(list.current!);
    return () => watch.disconnect();
  }, []);

  // Turned over, it stays over until the next click. Scrolling brings new notices, so that turns it back.
  useEffect(() => {
    if (!turned) return;
    const from = window.scrollY;
    const back = () => { if (Math.abs(window.scrollY - from) > 60) setTurned(false); };
    window.addEventListener('scroll', back, { passive: true });
    return () => window.removeEventListener('scroll', back);
  }, [turned]);
  /** A click anywhere on the phone turns it over, except on my picture and the notices. */
  const flip = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('a, button, [data-face]') || !matchMedia('(min-width: 768px)').matches) return;
    setTurned((was) => !was);
  };

  const arrived = reduced ? Math.min(room, notices.length) : Math.max(landed, scrolled);
  const heard = useRef(0);
  useEffect(() => {
    if (arrived > heard.current && scrolled > 0) play('ding');
    heard.current = arrived;
  }, [arrived, scrolled]);

  return (
    <section ref={section} className={s.hero} data-still={reduced || undefined} aria-label="Introduction">
      <div className={s.stage}>
        <Rails lens={lens} />
        <div className={s.copy}>
          <h1 className="sr-only">Anshit Raj. {copy.board.join(' ').toLowerCase().replace(/\bi\b/g, 'I')}</h1>
          <SplitFlap rows={copy.board} />
          <div data-rail="text">
            <p className={s.intro}>{copy.intro}</p>
            <div className={s.actions}>
              <a className="site-btn" data-solid href={SITE.calendar} target="_blank" rel="noreferrer">Book a call</a>
              <a className={`site-btn ${s.jump}`} href="#receipts">Proof of work</a>
              <a className="site-btn" href={`mailto:${SITE.email}`}>Email me</a>
            </div>
            <ul className={s.socials} aria-label="Find me on">
              {SOCIALS.map(({ label, href, icon, count, what }) => (
                <li key={label}>
                  <a href={href} title={label} aria-label={`${label}, ${count} ${what}`} target="_blank" rel="noreferrer me">{icon}<span><b>{count}</b><span data-what={what}> {what}</span></span></a>
                </li>
              ))}
              <li className={s.domains}><Icon name="globe" /><span><b>{REACH.domains}</b> domains</span></li>
            </ul>
          </div>
        </div>

        <div className={s.phone} data-rail="phone">
          {/* The power button does the same from the keyboard. */}
          <div className={s.device} data-turned={turned || undefined} onClick={flip}>
            <PixelBack />
            {[1, 2, 3, 4, 5, 6].map((z) => <i key={z} className={s.edge} style={{ '--z': z } as React.CSSProperties} />)}
            <button type="button" className={s.power} onClick={() => setTurned((was) => !was)} aria-label="Turn the phone over" title="Turn the phone over" />
            <i className={s.volume} />
            <div className={s.screen} inert={turned}>
              <i className={s.punch} />
              <p className={s.date} aria-hidden>{date || '\u00a0'}</p>
              <p className={s.clock} aria-hidden>{clock.padStart(5, '0')}</p>
              <Portrait className={s.me} />
              <ol ref={list} key={lens} className={s.notices} aria-label="Recent proof">
                {notices.map((notice, i) => {
                  const depth = arrived - 1 - i;
                  return <NoticeCard key={notice.id} notice={notice} depth={depth} hidden={depth < 0 || depth >= room} />;
                })}
              </ol>
              <i className={s.pill} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
