import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, ChartNoAxesColumnIncreasing, Github, QrCode } from 'lucide-react';
import type { HomeProject } from '@/data/home';
import { projectFilms } from '@/data/films';
import { ProjectDemo } from './ProjectDemo';
import styles from './ProjectCard.module.css';

const metricLabels: Record<string, string> = {
  'Solana devnet': 'payments',
  'providers tracked': 'providers',
  'test trades finalized': 'test trades',
};

export function ProjectCard({ project }: { project: HomeProject }) {
  const { title, slug, logo, live, repo, status, caseStudy } = project;
  const films = project.video ? projectFilms(slug) : [];
  const demoLabel = films.length > 1
    ? films.length + (project.filmCount ? ' launch films' : ' films')
    : 'Watch demo';
  const cover = project.tier === 'top' ? '/projects/' + slug + '/card.webp' : project.video?.poster ?? project.image;
  const picture = <Image src={cover} alt="" width={790} height={490} unoptimized />;
  const Icon = slug === 'unipayscan' ? QrCode : ChartNoAxesColumnIncreasing;

  return (
    <article className={styles.card} id={'project-' + slug}>
      {films.length ? (
        <ProjectDemo title={title} films={films} label={demoLabel}>{picture}</ProjectDemo>
      ) : (
        <a className={styles.poster} href={live ?? repo ?? caseStudy} target="_blank" rel="noreferrer" aria-label={'Visit ' + title}>{picture}</a>
      )}
      <div className={styles.body}>
        <header>
          {logo ? <Image src={logo} alt="" width={56} height={56} unoptimized data-slug={slug} /> : <Icon aria-hidden />}
          <h3>{title}</h3>
          <span data-status={status}>{status.toLowerCase()}</span>
        </header>
        <p>{project.shortDescription ?? project.description}</p>
        <dl>
          {project.metrics.slice(0, 2).map(metric => (
            <div key={metric.label}>
              <dt>{metricLabels[metric.label] ?? metric.label}</dt>
              <dd>{metric.value}</dd>
            </div>
          ))}
        </dl>
        <footer>
          {caseStudy && <Link href={caseStudy}>Case study <ArrowRight aria-hidden /></Link>}
          {repo && <a href={repo} target="_blank" rel="noreferrer"><Github aria-hidden /> Source</a>}
          {live && <a href={live} target="_blank" rel="noreferrer">Visit <ArrowUpRight aria-hidden /></a>}
        </footer>
      </div>
    </article>
  );
}
