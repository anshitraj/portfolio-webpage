import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { writing, getPost } from '@/data/writing';
import { formatDate } from '@/lib/utils';
import { SITE } from '@/data/site';
import { SiteFooter } from '@/components/site/Chrome';
import s from '@/components/site/page.module.css';
import { SiteShell } from '@/components/site/SiteShell';
import { searchIndex } from '@/lib/search-index';

export function generateStaticParams() {
  return writing.filter((p) => !p.externalUrl).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};

  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: `${post.title} | ${SITE.name}`,
      description: post.excerpt,
      type: 'article',
      publishedTime: post.date,
      url: `/blog/${post.slug}`,
    },
  };
}

export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  return (
    <SiteShell index={searchIndex}>
      <main id="main" className={`site-wrap ${s.page}`}>
        <article className={s.article}>
          <Link href="/blog" className={s.back}>All writing</Link>
          <h1>{post.title}</h1>
          <p className={s.meta}><time dateTime={post.date}>{formatDate(post.date)}</time><span>{post.readTime}</span></p>
          <div className={`site-prose ${s.prose}`}>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
          </div>
        </article>
      </main>
      <SiteFooter />
    </SiteShell>
  );
}
