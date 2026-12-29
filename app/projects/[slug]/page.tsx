import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteFooter } from '@/components/site/Chrome';
import { FilmShelf } from '@/components/site/FilmShelf';
import s from '@/components/site/page.module.css';
import { Receipt } from '@/components/site/Receipt';
import { SiteShell } from '@/components/site/SiteShell';
import { projectFilms } from '@/data/films';
import { getProject, projects } from '@/data/projects';
import { getReceipt, type Lens } from '@/data/receipts';
import { SITE } from '@/data/site';
import { visible } from '@/lib/metrics';
import { searchIndex } from '@/lib/search-index';

/** Work that is mostly distribution is told through its GTM numbers. */
const GTM_FIRST = ['webcoin-labs', 'arc-pass', 'whowillfund'];

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  const title = `${project.title}: ${project.subtitle}`;
  return {
    title,
    description: project.oneLiner,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: { title: `${title} | ${SITE.name}`, description: project.oneLiner, url: `/projects/${project.slug}`, type: 'article' },
    twitter: { card: 'summary_large_image', title: `${title} | ${SITE.name}`, description: project.oneLiner },
  };
}

function Part({ title, children }: { title: string; children?: string }) {
  if (!children) return null;
  return <><h2>{title}</h2><p>{children}</p></>;
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const lens: Lens = GTM_FIRST.includes(slug) ? 'gtm' : 'eng';
  const receipt = getReceipt(slug);
  const numbers = visible(project.metrics).filter((m) => /\d/.test(m.value));
  const films = projectFilms(slug);
  const next = projects[(projects.indexOf(project) + 1) % projects.length];

  return (
    <SiteShell index={searchIndex} initialLens={lens}>
      <main id="main" className={`site-wrap ${s.page}`}>
        <Link href={lens === 'gtm' ? '/gtm#receipts' : '/#receipts'} className={s.back}>All work</Link>
        <h1 className={s.title}>{project.title}</h1>
        <p className={s.lede}>{project.oneLiner}</p>
        <p className={s.meta}><span>{project.status}</span><span>{project.year}</span></p>
        <div className={s.links}>
          {project.links.live ? <a className="site-btn" data-solid href={project.links.live} target="_blank" rel="noreferrer">Open {project.title}</a> : null}
          {project.links.repo ? <a className="site-btn" href={project.links.repo} target="_blank" rel="noreferrer">Source code</a> : null}
          {project.links.extra?.map((link) => <a key={link.href} className="site-btn" href={link.href} target="_blank" rel="noreferrer">{link.label}</a>)}
        </div>

        <div className={s.study}>
          <div className={s.main}>
            {films.length ? <FilmShelf films={films} lead /> : project.hasRealImage ? (
              <div className={s.cover}>
                <Image src={project.image} alt={`${project.title} screenshot`} fill sizes="(max-width: 900px) 100vw, 860px" priority />
              </div>
            ) : null}

            <div className={`site-prose ${s.prose}`}>
              <Part title="The problem">{project.problem}</Part>
              <Part title="Why I built it">{project.whyIBuiltIt}</Part>
              <Part title="What I built">{project.whatIBuilt}</Part>
              {project.credentials?.length ? (
                <>
                  <h2>The passes</h2>
                  {project.credentials.map((c) => (
                    <div key={c.name}><p><strong>{c.name}.</strong> {c.description}</p><ul>{c.points.map((point) => <li key={point}>{point}</li>)}</ul></div>
                  ))}
                </>
              ) : null}
              {project.flow?.length ? (
                <><h2>How it works</h2><ol className={s.steps}>{project.flow.map((step) => <li key={step}>{step}</li>)}</ol></>
              ) : null}
              {project.myRole?.length ? (
                <><h2>What I did</h2><ul>{project.myRole.map((item) => <li key={item}>{item}</li>)}</ul></>
              ) : null}
              <Part title="The hard part">{project.challenges}</Part>
              <Part title="What I learned">{project.learned}</Part>
              <h2>Built with</h2>
              <p>{project.tech.join(', ')}</p>
            </div>
            {project.screenshots?.length ? (
              <div className={s.shots}>
                {project.screenshots.map((src) => (
                  <Image key={src} src={src} alt={`${project.title} screen`} width={1600} height={900} sizes="(max-width: 900px) 100vw, 860px" />
                ))}
              </div>
            ) : null}
          </div>

          <div className={s.aside}>
            {receipt ? <Receipt project={receipt} lens={lens} caseStudy={false} /> : numbers.length ? (
              <section className={s.own} aria-labelledby="own">
                <h2 id="own">Self-reported</h2>
                <p>My own numbers. No public page is linked for them yet.</p>
                <dl>{numbers.map((m) => <div key={m.label}><dt>{m.label}</dt><dd>{m.value}</dd></div>)}</dl>
              </section>
            ) : null}
          </div>
        </div>

        <Link href={`/projects/${next.slug}`} className={s.next}><strong>{next.title}</strong><span>Next project</span></Link>
      </main>
      <SiteFooter />
    </SiteShell>
  );
}
