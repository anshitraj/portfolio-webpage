import Image from 'next/image';
import { AUTHOR, type Post } from '@/data/posts';
import { XMark } from './Icons';
import s from './post.module.css';

const ACTIONS = [
  ['replies', 'M2.5 3h11v8H8l-3.5 2.8V11h-2z'],
  ['reposts', 'M3 10V4.5h7.5M8.6 2.4l2.1 2.1-2.1 2.1M13 6v5.5H5.5M7.4 9.4l-2.1 2.1 2.1 2.1'],
  ['likes', 'M8 13.5L2.8 8.2C.9 6.2 2.2 3 4.8 3 6.4 3 7.4 4 8 5c.6-1 1.6-2 3.2-2 2.6 0 3.9 3.2 2 5.2z'],
  ['bookmarks', 'M4 2.5h8v11l-4-3-4 3z'],
] as const;

const short = (n: number) => (n < 10000 ? n.toLocaleString('en-US') : `${(n / 1000).toFixed(1)}K`);

/** Web addresses are blue on X, so they are blue here. */
function Words({ text }: { text: string }) {
  return text.split(/(\b(?:whowillfund\.me|railor\.xyz)\b)/).map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part));
}

/** One of my posts, drawn the way X draws it. The whole card opens the original. */
export function PostCard({ post, large, copy }: { post: Post; large?: boolean; copy?: boolean }) {
  return (
    <a className={s.post} data-large={large} href={post.href} target="_blank" rel="noreferrer" tabIndex={copy ? -1 : undefined}>
      <span className={s.head}>
        <Image src={AUTHOR.avatar} alt="" width={40} height={40} />
        <span className={s.who}>
          <span>
            {AUTHOR.name}
            <svg viewBox="0 0 22 22" width="16" height="16" aria-hidden><path fill="#1d9bf0" d="M20.4 11c0-1.1-.6-2.1-1.6-2.6.4-1.1.1-2.2-.6-3s-1.9-1-3-.6C14.7 3.7 13.7 3 12.6 3h-3.2C8.3 3 7.3 3.7 6.8 4.8c-1.1-.4-2.2-.2-3 .6s-1 1.9-.6 3C2.2 8.9 1.6 9.9 1.6 11s.6 2.1 1.6 2.6c-.4 1.1-.1 2.2.6 3s1.9 1 3 .6c.5 1.1 1.5 1.8 2.6 1.8h3.2c1.1 0 2.1-.7 2.6-1.8 1.1.4 2.2.2 3-.6s1-1.9.6-3c1-.5 1.6-1.5 1.6-2.6z" /><path fill="none" stroke="#fff" strokeWidth="1.9" d="M7.4 11.2l2.5 2.5 4.7-5.2" /></svg>
          </span>
          <span>{AUTHOR.handle}</span>
        </span>
        <span className={s.x}><XMark /></span>
      </span>
      <span className={s.text}><Words text={post.text} /></span>
      {post.image && (
        <span className={s.media}>
          <Image src={post.image.src} alt={post.image.alt} width={post.image.width} height={post.image.height} sizes={large ? '(max-width: 800px) 90vw, 560px' : '(max-width: 760px) 45vw, 400px'} />
          {post.image.duration && <span>{post.image.duration}</span>}
        </span>
      )}
      <span className={s.when}>{post.when} · <b>{post.views}</b> Views</span>
      <span className={s.actions}>
        {ACTIONS.map(([key, path]) => (
          <span key={key}>
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden><path d={path} /></svg>
            {short(post[key])}<span className="sr-only"> {key}</span>
          </span>
        ))}
      </span>
    </a>
  );
}
