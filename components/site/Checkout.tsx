'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { LENS_COPY, type Lens } from '@/data/receipts';
import { RESUME_TRACKS, type ResumeTrack } from '@/data/resumes';
import { SITE } from '@/data/site';
import { Barcode } from './Barcode';
import s from './checkout.module.css';
import { Printer } from './Receipt';
import r from './receipt.module.css';
import { useSite } from './SiteShell';
import { play } from './sound';

const TRACKS: Record<Lens, ResumeTrack['id'][]> = { eng: ['engineering'], gtm: ['commercial', 'operator'] };
/** CSS defines an inch as 96px, so one pixel is 0.2646mm of scrolling. */
const METRES_PER_PX = 0.0254 / 96;

type Visit = { date: string; time: string; scrolled: string };

function drawReceipt(rows: [string, string][], fonts: { pixel: string; mono: string }) {
  const W = 1080;
  const PAD = 90;
  const H = 524 + rows.length * 74;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const pen = canvas.getContext('2d')!;
  pen.fillStyle = '#f1ede2';
  pen.fillRect(0, 0, W, H);
  pen.fillStyle = '#1a1916';
  pen.textBaseline = 'top';
  pen.font = `500 92px ${fonts.pixel}`;
  pen.fillText('anshitraj.me', PAD, 90);
  const rule = (y: number) => {
    for (let x = PAD; x < W - PAD; x += 20) pen.fillRect(x, y, 11, 4);
  };
  rule(228);
  pen.font = `500 32px ${fonts.mono}`;
  rows.forEach(([label, value], i) => {
    const y = 272 + i * 74;
    pen.textAlign = 'left';
    pen.fillText(label, PAD, y);
    pen.textAlign = 'right';
    let text = value;
    while (pen.measureText(text).width > 560) text = `${text.slice(0, -2).trimEnd()}…`;
    pen.fillText(text, W - PAD, y);
  });
  pen.textAlign = 'left';
  const end = 272 + rows.length * 74;
  pen.fillRect(PAD, end + 6, W - PAD * 2, 5);
  let x = PAD;
  let seed = 402;
  while (x < W - PAD) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    const w = 4 + ((seed >>> 16) % 4) * 4;
    pen.fillRect(x, end + 52, Math.min(w, W - PAD - x), 110);
    x += w + 4 + ((seed >>> 20) % 3) * 4;
  }
  return canvas;
}

export function Checkout() {
  const { lens, kept } = useSite();
  const started = useRef(0);
  const travelled = useRef(0);
  const sheet = useRef<HTMLDivElement>(null);
  const [visit, setVisit] = useState<Visit | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    started.current = Date.now();
    let last = window.scrollY;
    const onScroll = () => {
      travelled.current += Math.abs(window.scrollY - last);
      last = window.scrollY;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* The till closes when the paper starts to show, like a real one. */
  useEffect(() => {
    const watch = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        watch.disconnect();
        const seconds = Math.max(1, Math.round((Date.now() - started.current) / 1000));
        const metres = travelled.current * METRES_PER_PX;
        setVisit({
          date: new Date().toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
          time: seconds < 60 ? `${seconds} sec` : `${Math.floor(seconds / 60)} min ${seconds % 60} sec`,
          scrolled: `${metres < 10 ? metres.toFixed(1) : Math.round(metres)} m`,
        });
      },
      { rootMargin: '0px 0px 10% 0px' },
    );
    watch.observe(sheet.current!);
    return () => watch.disconnect();
  }, []);

  const tab = kept.length ? kept.join(', ') : 'None yet';
  const rows: [string, string][] = [
    ['Date', visit?.date ?? 'Today'],
    ['Viewed as', LENS_COPY[lens].label],
    ['Time here', visit?.time ?? 'A moment'],
    ['Scrolled', visit?.scrolled ?? '0 m'],
    ['Receipts kept', tab],
  ];

  const body = kept.length ? `Hi Anshit,\n\nI kept your receipts for ${kept.join(', ')}.\n\n` : 'Hi Anshit,\n\n';
  const mail = `mailto:${SITE.email}?subject=${encodeURIComponent('Settling up')}&body=${encodeURIComponent(body)}`;

  const onPrinted = useCallback(() => play('chaching'), []);

  const save = async () => {
    const style = getComputedStyle(sheet.current!);
    const fonts = { pixel: style.getPropertyValue('--pixel'), mono: style.getPropertyValue('--mono') };
    await document.fonts.ready;
    const canvas = drawReceipt(rows, fonts);
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'));
    if (!blob) return;
    const file = new File([blob], 'anshitraj-receipt.png', { type: 'image/png' });
    if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file] }).catch(() => {});
      return;
    }
    const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: file.name });
    link.click();
    URL.revokeObjectURL(link.href);
    setSaved(true);
  };

  return (
    <section id="contact" className={`site-wrap ${s.checkout}`} aria-labelledby="contact-title">
      <div className={s.side}>
        <h2 id="contact-title" className="site-h2">Let’s settle up.</h2>
        <p className="site-lede">I’m open to founding engineer and go-to-market roles. Based in India, working remotely.</p>
        <div className={s.actions}>
          <a className="site-btn" data-solid href={mail}>Email me</a>
          <a className="site-btn" href={SITE.calendar} target="_blank" rel="noreferrer">Book a call</a>
        </div>
        {TRACKS[lens].map((id) => RESUME_TRACKS.find((t) => t.id === id)!).map((track) => (
          <div key={track.id} className={s.cvs}>
            <h3>{track.title} CVs</h3>
            <ul>
              {track.resumes.map((cv) => (
                <li key={cv.code}><a className="site-link" href={cv.href} target="_blank" rel="noreferrer">{cv.title}</a></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div ref={sheet}>
        <Printer label="Receipt for your visit" onPrinted={onPrinted}>
          <header className={r.head}>
            <div><h3>Your visit</h3></div>
            <p>Counted in your browser. Nothing is sent anywhere.</p>
          </header>
          <dl className={s.rows}>
            {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
          <p className={r.links}><button type="button" className="site-link" onClick={save}>{saved ? 'Saved to downloads' : 'Save as an image'}</button></p>
          <Barcode value="anshitraj.me" />
        </Printer>
      </div>
    </section>
  );
}
