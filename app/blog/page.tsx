import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteFooter } from '@/components/site/Chrome';
import s from '@/components/site/page.module.css';
import { SiteShell } from '@/components/site/SiteShell';
import { writing } from '@/data/writing';
import { searchIndex } from '@/lib/search-index';
import { formatDate } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Writing',
  description: 'Notes on payment infrastructure, AI agent permissions, marketplaces and encrypted computation by Anshit Raj.',
  alternates: { canonical: '/blog' },
};

export default function BlogIndex() {
  return (
    <SiteShell index={searchIndex}>
      <main id="main" className={`site-wrap ${s.page}`}>
        <h1 className={s.title}>Writing</h1>
        <p className={s.lede}>Things I only understood after shipping them.</p>
        <ul className={s.posts}>
          {writing.map((post) => (
            <li key={post.slug}>
              <Link href={post.externalUrl ?? `/blog/${post.slug}`} target={post.externalUrl ? '_blank' : undefined} rel={post.externalUrl ? 'noreferrer' : undefined}>
                <time dateTime={post.date}>{formatDate(post.date)}</time>
                <h2>{post.title}</h2>
                <p>{post.excerpt}</p>
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </SiteShell>
  );
}
