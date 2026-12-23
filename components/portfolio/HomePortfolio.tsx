import Image from 'next/image';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Bot,
  Boxes,
  CalendarDays,
  ChevronDown,
  Cloud,
  Code2,
  DollarSign,
  FileText,
  GitMerge,
  Images,
  QrCode,
  ChartNoAxesColumnIncreasing,
  Github,
  Handshake,
  Linkedin,
  Mail,
  Megaphone,
  Network,
  Palette,
  Play,
  Radio,
  Rocket,
  ShieldCheck,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react';
import { visibleAchievements } from '@/data/achievements';
import { experience } from '@/data/experience';
import { HOME_PROJECTS, HOME_TECH, MERGED_PRS, MORE_PROJECT_SLUGS, type HomeProject } from '@/data/home';
import { galleryImageCount } from '@/data/gallery';
import { filmCount } from '@/data/films';
import { CountUp } from '@/components/shared/CountUp';
import { TechStrip } from './TechStrip';
import { ECOSYSTEM_WORK, IMPACT_METRICS } from '@/data/metrics';
import { projects } from '@/data/projects';
import { RESUME_TRACKS } from '@/data/resumes';
import { SITE } from '@/data/site';
import { writing } from '@/data/writing';
import { visible } from '@/lib/metrics';
import { ProjectMedia } from '@/components/shared/ProjectMedia';
import { GitHubContributions } from './GitHubContributions';
import { BannerClock, CommandPalette, PaletteTrigger, PortfolioNavigation, ThemeButton } from './ClientControls';
import styles from './HomePortfolio.module.css';

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
    </svg>
  );
}

const socials = [
  { label: 'GitHub', href: SITE.socials.github, Icon: Github },
  { label: 'LinkedIn', href: SITE.socials.linkedin, Icon: Linkedin },
  { label: 'X / Twitter', href: SITE.socials.x, Icon: XIcon },
] as const;

const moreProjects = MORE_PROJECT_SLUGS.map((slug) => projects.find((project) => project.slug === slug)).filter(
  (project): project is NonNullable<typeof project> => Boolean(project),
);
const archiveIndex = projects.filter((project) =>
  project.status !== 'CLOSED' && !HOME_PROJECTS.some(({ slug }) => slug === project.slug)
  && !moreProjects.some(({ slug }) => slug === project.slug)
);
const closedProjects = projects.filter((project) => project.status === 'CLOSED');
const secondaryProjects = HOME_PROJECTS.filter((project) => project.tier === 'secondary');
const metricIcons: Record<string, typeof Boxes> = {
  shipped: Boxes, clients: DollarSign, mrr: TrendingUp, startups: Handshake,
  investors: Network, creators: Megaphone, community: Users, active: Activity,
  minicast: Rocket, developers: Code2, payments: Bot, ledger: ShieldCheck,
  artyug: Palette, zama: Trophy, cloud: Cloud,
};

function SectionHeading({ index, title, note, id }: { index: string; title: string; note?: string; id?: string }) {
  return (
    <header className={styles.sectionHeading}>
      <span>{index}</span>
      <div>
        <h2 id={id}>{title}</h2>
        {note ? <p>{note}</p> : null}
      </div>
      <i aria-hidden />
    </header>
  );
}

function ProjectLinks({ project }: { project: HomeProject }) {
  return (
    <div className={styles.projectLinks}>
      {project.caseStudy ? (
        <Link href={project.caseStudy}>Case study <ArrowUpRight aria-hidden /></Link>
      ) : null}
      {project.repo ? (
        <a href={project.repo} target="_blank" rel="noreferrer">Source <Github aria-hidden /></a>
      ) : null}
      {project.live ? (
        <a href={project.live} target="_blank" rel="noreferrer">View project <ArrowUpRight aria-hidden /></a>
      ) : null}
    </div>
  );
}

function ProjectCard({ project }: { project: HomeProject }) {
  const Mark = project.slug === 'unipayscan' ? QrCode : project.slug === 'cryptodapp' ? ChartNoAxesColumnIncreasing : Bot;
  const mediaProject = {
    title: project.title,
    subtitle: project.subtitle,
    image: project.image,
    hasRealImage: true,
    video: project.video,
  };

  return (
    <article id={`project-${project.slug}`} className={`group ${styles.projectCard} ${project.layout === 'spotlight' ? styles.spotlight : ''}`}>
      <div className={styles.projectMediaShell}>
        <div className={styles.projectMediaTopline}>
          <span>{project.tags[0]} · {project.year}</span>
          {project.video && project.caseStudy ? (
            <Link href={`${project.caseStudy}#${project.filmCount ? 'launch-films' : 'demo'}`}>
              <Play aria-hidden />
              {project.filmCount ? `Watch ${project.filmCount} launch films` : 'Watch demo'}
              <ArrowUpRight aria-hidden />
            </Link>
          ) : (
            <span>{project.video ? <><Play aria-hidden /> WALKTHROUGH</> : 'LIVE PRODUCT'}</span>
          )}
        </div>
        <ProjectMedia
          project={mediaProject}
          sizes={project.layout === 'spotlight'
            ? '(max-width: 760px) 100vw, 1140px'
            : project.layout === 'flagship' || project.layout === 'wide'
              ? '(max-width: 760px) 100vw, 680px'
              : '(max-width: 760px) 100vw, 470px'}
          className={`${styles.projectMedia} ${project.video ? styles.projectVideo : ''}`}
          imgClassName={styles.projectMediaImage}
        />
      </div>

      <div className={styles.projectContent}>
        <header className={styles.projectTitleRow}>
          <div className={styles.projectIdentity}>
            {project.logo ? (
              <Image src={project.logo} alt="" width={42} height={42} className={styles.projectLogo} data-slug={project.slug} />
            ) : (
              <span className={styles.projectIcon} aria-hidden><Mark /></span>
            )}
            <div>
              <h3>{project.title}</h3>
              <p>{project.subtitle}</p>
            </div>
          </div>
          <span className={styles.projectStatus} data-status={project.status}><i aria-hidden />{project.status}</span>
        </header>

        <p className={styles.projectDescription}>{project.shortDescription ?? project.description}</p>
        {project.shortDescription ? (
          <details className={styles.projectDetails}>
            <summary>Product details <ChevronDown aria-hidden /></summary>
            <p>{project.description}</p>
          </details>
        ) : null}

        <div className={styles.projectMetrics} aria-label={`${project.title} proof points`}>
          {project.metrics.map((metric) => (
            <div key={metric.label}>
              <strong>{metric.value}</strong>
              <span>{metric.label}</span>
            </div>
          ))}
        </div>

        <footer className={styles.projectFooter}>
          <ul aria-label={`${project.title} technology stack`}>
            {project.tags.map((tag) => <li key={tag}>{tag}</li>)}
          </ul>
          <ProjectLinks project={project} />
        </footer>
      </div>
    </article>
  );
}

function MergedPullRequests() {
  const date = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  });

  return (
    <div className={styles.merges} id="merged-prs">
      <header>
        <h3>Selected merged pull requests</h3>
        <a href={`https://github.com/search?q=is%3Apr+is%3Amerged+author%3A${SITE.handle}+is%3Apublic&type=pullrequests`} target="_blank" rel="noreferrer">
          All merged PRs <ArrowUpRight aria-hidden />
        </a>
      </header>
      <ul>
        {MERGED_PRS.map(({ repo, number, summary, merged }) => (
          <li key={`${repo}#${number}`}>
            <a href={`https://github.com/${repo}/pull/${number}`} target="_blank" rel="noreferrer">
              <GitMerge aria-hidden />
              <strong>{repo} <span>#{number}</span></strong>
              <p>{summary}</p>
              <time dateTime={merged}>{date.format(new Date(merged))}</time>
              <ArrowUpRight aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ArchiveProjectCard({ project }: { project: (typeof projects)[number] }) {
  const metrics = visible(project.metrics).slice(0, 3);

  return (
    <article className={styles.archiveCard}>
      <div className={styles.archiveMedia}>
        <ProjectMedia
          project={project}
          sizes="(max-width: 760px) 100vw, 540px"
          className={styles.projectMedia}
          imgClassName={styles.projectMediaImage}
        />
      </div>
      <div className={styles.archiveBody}>
        <header>
          <div className={styles.projectIdentity}>
            {project.logo ? <Image src={project.logo} alt="" width={38} height={38} className={styles.projectLogo} /> : null}
            <div><h3>{project.title}</h3><p>{project.subtitle}</p></div>
          </div>
          <span className={styles.projectStatus} data-status={project.status}><i aria-hidden />{project.status}</span>
        </header>
        <p>{project.oneLiner}</p>
        {metrics.length ? (
          <div className={styles.archiveMetrics}>
            {metrics.map((metric) => <span key={metric.label}><strong>{metric.value}</strong> {metric.label}</span>)}
          </div>
        ) : null}
        <footer>
          <Link href={`/projects/${project.slug}`}>Read case study <ArrowUpRight aria-hidden /></Link>
          {project.links.live ? <a href={project.links.live} target="_blank" rel="noreferrer">Live <ArrowUpRight aria-hidden /></a> : null}
          {project.links.repo ? <a href={project.links.repo} target="_blank" rel="noreferrer">Source <Github aria-hidden /></a> : null}
        </footer>
      </div>
    </article>
  );
}

const proofDetails: Record<string, { href: string; logo?: string }> = {
  shipped: { href: '#projects' },
  ledger: { href: '/projects/ledger-agent-firewall', logo: '/logos/ledger.jpg' },
  payments: { href: '/projects/omniclaw', logo: '/logos/omniclaw.jpg' },
  cloud: { href: '/projects/omniclaw', logo: '/logos/google-cloud.svg' },
  zama: { href: '/projects/private-ledger-flow', logo: '/logos/zama.svg' },
  developers: { href: '/projects/mini-cast-store' },
  clients: { href: '/projects/webcoin-labs', logo: '/logos/webcoinlabs.jpg' },
  community: { href: '/projects/webcoin-labs' },
  creators: { href: '/projects/webcoin-labs' },
  artyug: { href: '/projects/artyug', logo: '/logos/Artyug.png' },
  startups: { href: '/projects/webcoin-labs' },
  investors: { href: '/projects/webcoin-labs' },
  minicast: { href: '/projects/mini-cast-store' },
  active: { href: '/projects/webcoin-labs' },
  mrr: { href: '#projects' },
};

function Proof({ gtm }: { gtm: boolean }) {
  const order = gtm
    ? ['clients', 'startups', 'community', 'creators', 'investors', 'active', 'mrr', 'artyug', 'minicast']
    : ['shipped', 'cloud', 'ledger', 'payments', 'developers', 'zama'];
  const metrics = visible(IMPACT_METRICS);
  return (
    <section className={`${styles.section} ${styles.proofSection}`} id="proof" aria-labelledby="proof-title">
      <SectionHeading id="proof-title" index="01" title="Proof in numbers" />
      <ul className={styles.proofCards}>
        {order.map((id) => {
          const metric = metrics.find((item) => item.id === id);
          if (!metric) return null;
          const Icon = metricIcons[id];
          const { href, logo } = proofDetails[id];
          return (
            <li key={id}>
              <Link href={href}>
                <div className={styles.metricTop}>
                  {logo ? <Image src={logo} width={34} height={34} alt="" className={id === 'cloud' ? styles.cloudLogo : undefined} />
                    : <span><Icon aria-hidden /></span>}
                  <ArrowUpRight aria-hidden />
                </div>
                <strong><CountUp value={metric.value} /></strong>
                <b>{metric.shortLabel}</b>
                <small>{metric.context}</small>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Highlights({ gtm }: { gtm: boolean }) {
  const achievements = visibleAchievements.filter((item) => item.category === (gtm ? 'STARTUP' : 'TECH'));
  return (
    <section className={styles.section} aria-labelledby="outcome-title" id="campaigns">
      <SectionHeading id="outcome-title" index="03" title={gtm ? 'GTM in action' : 'Awards & recognition'} />
      {gtm ? (
        <ul className={styles.campaigns}>
          {ECOSYSTEM_WORK.map((item) => (
            <li key={item.org}>
              <div>
                <Image
                  src={item.logo}
                  alt=""
                  width={150}
                  height={46}
                  data-tone={item.tone}
                  className={item.wide ? styles.wordmark : undefined}
                />
              </div>
              <h3>{item.org}</h3>
              <p>{item.outcome}</p>
            </li>
          ))}
        </ul>
      ) : null}
      {gtm ? <h3 className={styles.outcomeHeading}>Selected outcomes</h3> : null}
      <div className={styles.stories}>
        {achievements.map((achievement) => (
          <Link key={achievement.id} href={achievement.projectSlug ? `/projects/${achievement.projectSlug}` : '/gallery'}>
            {achievement.image ? <Image src={achievement.image} alt="" width={420} height={224} sizes="(max-width: 680px) 110px, 350px" /> : null}
            <div>
              <small>{achievement.year} <ArrowUpRight aria-hidden /></small>
              <strong>{achievement.result}</strong>
              <span>{achievement.title}</span>
              {achievement.projectSlug === 'mini-cast-store' ? <b className={styles.closed}>Closed</b> : null}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function GalleryPreview({ gtm }: { gtm: boolean }) {
  return (
    <section className={styles.section} id="gallery" aria-labelledby="gallery-title">
      <SectionHeading index={gtm ? "05" : "06"} id="gallery-title" title="Gallery" note={`${filmCount} films and demos · ${galleryImageCount} photos and milestones`} />
      <div className={styles.galleryPreview}>
        {[
          { href: '/gallery#films', label: 'Launch films', src: '/projects/railor/routes.jpg', Icon: Play },
          { href: '/projects/solana-trading-bot#demo', label: 'Engineering demos', src: '/projects/solana-trading-bot/poster.jpg', Icon: Code2 },
          { href: '/gallery#photos', label: 'Photos & milestones', src: '/gallery/agentic-commerce-sf.jpeg', Icon: Images },
        ].map(({ href, label, src, Icon }) => (
          <Link key={label} href={href}>
            <Image src={src} alt="" fill sizes="(max-width: 680px) 60vw, 360px" />
            <span><Icon aria-hidden />{label}</span>
          </Link>
        ))}
      </div>
      <Link className={styles.textLink} href="/gallery">Open gallery <ArrowRight aria-hidden /></Link>
    </section>
  );
}

export function HomePortfolio({ gtm = false }: { gtm?: boolean }) {
  const topProjects = HOME_PROJECTS.filter((project) => project.tier === 'top' && (project.track === 'gtm') === gtm);
  const roles = experience.filter((item) => item.track === (gtm ? 'gtm' : 'engineering'));
  const cvTracks = RESUME_TRACKS.filter((track) => (track.id !== 'engineering') === gtm);
  const posts = writing.filter((post) => (post.slug === 'marketplace-workflows') === gtm);
  return (
    <div className={styles.page}>
      <a className={styles.skip} href="#main">Skip to content</a>
      <PortfolioNavigation gtm={gtm} />
      <CommandPalette />

      <div className={styles.shell}>
        <main id="main">
          <nav aria-label="Portfolio views" className={styles.trackNav}>
            <Link href="/" aria-current={!gtm ? 'page' : undefined}><Code2 aria-hidden />Engineering</Link>
            <Link href="/gtm" aria-current={gtm ? 'page' : undefined}><TrendingUp aria-hidden />Go-to-market</Link>
            <Link href="/gallery"><Images aria-hidden />Gallery</Link>
          </nav>
          <section className={styles.hero} id="home" aria-labelledby="profile-name">
            <div className={styles.banner}>
              <Image src="/payment-rails-banner.webp" alt="" fill sizes="(max-width: 1280px) 100vw, 1180px" fetchPriority="high" loading="eager" />
              <div className={styles.bannerShade} aria-hidden />
              <div className={styles.bannerCaption}><Radio aria-hidden /> {gtm ? 'PARTNERSHIPS / GROWTH' : 'PAYMENT RAILS / 18°N'}</div>
              <BannerClock />
            </div>
            <div className={styles.profile}>
              <div className={styles.profileTopline}>
                <Image className={styles.avatar} src="/Portrait.png" alt="Anshit Raj" width={126} height={126} loading="eager" />
                <div className={styles.identity}>
                  <div className={styles.nameRow}><h1 id="profile-name">Anshit Raj</h1></div>
                  <p>{gtm ? 'Go-to-market & partnerships' : 'Founding Engineer'}</p>
                  <small>{gtm ? 'Launches · Community · Distribution' : 'AI agents · Payments · Fintech'}</small>
                </div>
                <div className={styles.profileControls}><PaletteTrigger /><ThemeButton /></div>
              </div>
              <div className={styles.profileIntro}>
                {gtm ? (
                  <p>I help founders find partners and launch products. At <Link href="/projects/webcoin-labs">Webcoin Labs</Link>, I worked with 275+ startups and built a network of 1,500+ creators.</p>
                ) : (
                  <p>I built <Link href="/projects/algebra">Algebra</Link> for AI agent payments and <Link href="/projects/railor">Railor</Link> for international transfers. My <a href="#merged-prs">open source work</a> includes Zstandard, Sentry and Ledger.</p>
                )}
              </div>
              <div className={styles.profileActions}>
                <a className={styles.primaryAction} href="#resumes"><FileText aria-hidden />{gtm ? 'GTM CVs' : 'Engineering CVs'}</a>
                <a href={SITE.calendar} target="_blank" rel="noreferrer"><CalendarDays aria-hidden /> Let&apos;s talk</a>
                <a href={`mailto:${SITE.email}`} aria-label="Email Anshit"><Mail aria-hidden /></a>
                {socials.map(({ label, href, Icon }) => (
                  <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label}><Icon aria-hidden /></a>
                ))}
              </div>
            </div>
          </section>
          {!gtm ? <TechStrip items={HOME_TECH} /> : null}
          <Proof gtm={gtm} />

          <section className={styles.section} id="projects" aria-labelledby="projects-title">
            <SectionHeading id="projects-title" index="02" title={gtm ? 'Launches' : 'Engineering projects'} />
            <div className={styles.projectGrid}>
              {topProjects.map((project) => <ProjectCard key={project.slug} project={project} />)}
            </div>
            {!gtm ? (
              <details className={styles.archiveDisclosure}>
                <summary>
                  <span>More projects</span>
                  <small>{secondaryProjects.length + moreProjects.length + archiveIndex.length} builds</small>
                  <ChevronDown aria-hidden />
                </summary>
                <div className={styles.archiveGrid}>
                  {secondaryProjects.map((project) => <ProjectCard key={project.slug} project={project} />)}
                  {moreProjects.map((project) => <ArchiveProjectCard key={project.slug} project={project} />)}
                </div>
                <ul className={styles.archiveIndex}>
                  {archiveIndex.map(({ slug, title, subtitle }) => (
                    <li key={slug}>
                      <Link href={`/projects/${slug}`}>
                        <strong>{title}</strong><span>{subtitle}</span><ArrowUpRight aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>
            ) : null}
            <div className={styles.closedList}>
              {closedProjects.map((project) => (
                <Link href={`/projects/${project.slug}`} key={project.slug}>
                  <span className={styles.closed}>Closed</span><strong>{project.title}</strong>
                  <small>{project.subtitle}</small><ArrowUpRight aria-hidden />
                </Link>
              ))}
            </div>
          </section>
          <Highlights gtm={gtm} />

          {!gtm ? (
            <section className={styles.section} id="github" aria-labelledby="github-title">
              <SectionHeading id="github-title" index="04" title="GitHub" />
              <MergedPullRequests />
              <GitHubContributions />
            </section>
          ) : null}

          <section className={styles.section} id="experience" aria-labelledby="experience-title">
            <SectionHeading id="experience-title" index={gtm ? "04" : "05"} title={gtm ? "GTM experience" : "Engineering experience"} />
            <div className={styles.experienceList}>
              {roles.map((item, index) => {
                const metrics = visible(item.metrics);
                return (
                  <article key={`${item.company}-${item.period}`} className={styles.experienceRow}>
                    <div className={styles.experienceIndex}>{String(index + 1).padStart(2, '0')}</div>
                    <div className={styles.companyMark}>
                      {item.logoSrc ? <Image src={item.logoSrc} alt="" width={46} height={46} /> : <span>{item.logoEmoji ?? item.company[0]}</span>}
                    </div>
                    <div className={styles.experienceBody}>
                      <header>
                        <div><h3>{item.company}</h3><p>{item.role}</p></div>
                        <time>{item.period}</time>
                      </header>
                      <p>{item.summary}</p>
                      {metrics.length ? (
                        <div className={styles.experienceMetrics}>
                          {metrics.map((metric) => <span key={metric.label}><strong>{metric.value}</strong>{metric.label}</span>)}
                        </div>
                      ) : null}
                      <details className={styles.roleDetails}>
                        <summary>What I did <ChevronDown aria-hidden /></summary>
                        <ul>{item.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
                      </details>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <GalleryPreview gtm={gtm} />

          <section className={styles.section} id="writing" aria-labelledby="writing-title">
            <SectionHeading id="writing-title" index={gtm ? "06" : "07"} title="Writing" note="Notes from the build." />
            <div className={styles.writingList}>
              {posts.map((post, index) => (
                <Link key={post.slug} href={`/blog/${post.slug}`}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <time dateTime={post.date}>{new Intl.DateTimeFormat('en', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(`${post.date}T12:00:00`))}</time>
                  <div><strong>{post.title}</strong><p>{post.excerpt}</p><small>{post.readTime}</small></div>
                  <ArrowUpRight aria-hidden />
                </Link>
              ))}
            </div>
            <Link className={styles.textLink} href="/blog">View all writing <ArrowRight aria-hidden /></Link>
          </section>

          <section className={`${styles.section} ${styles.resumeSection}`} id="resumes" aria-labelledby="resumes-title">
            <SectionHeading
              index={gtm ? "07" : "08"}
              id="resumes-title"
              title={gtm ? "GTM & operations CVs" : "Engineering CVs"}
              note={gtm ? "Business development, customer service and founder’s office." : "Software development, stablecoins and growth engineering."}
            />

            <div className={styles.resumeRouter}>
              <div className={styles.resumeBoard}>
                {cvTracks.map((track, trackIndex) => (
                  <article key={track.id} className={styles.resumeTrack}>
                    <header>
                      <span aria-hidden>{track.glyph}</span>
                      <div>
                        <small>{String(trackIndex + 1).padStart(2, '0')} / {track.eyebrow}</small>
                        <h3>{track.title}</h3>
                        <p>{track.description}</p>
                      </div>
                      <b>{String(track.resumes.length).padStart(2, '0')}</b>
                    </header>

                    <ol>
                      {track.resumes.map((resume) => (
                        <li key={resume.code}>
                          <a href={resume.href} target="_blank" rel="noreferrer" aria-label={`Open ${resume.title} CV`}>
                            <span>{resume.code}</span>
                            <div>
                              <small>{resume.label}</small>
                              <strong>{resume.title}</strong>
                              <p>{resume.description}</p>
                            </div>
                            <ArrowUpRight aria-hidden />
                          </a>
                        </li>
                      ))}
                    </ol>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section className={styles.contact} id="contact" aria-labelledby="contact-title">
            <p>AVAILABLE FOR THE RIGHT PROBLEM</p>
            <h2 id="contact-title">{gtm ? 'Planning a product launch?' : 'Building payment infrastructure?'}</h2>
            <span>{gtm ? 'Partnerships · Community · Founder support' : 'Payments · AI agents · Developer tools'}</span>
            <a href={SITE.calendar} target="_blank" rel="noreferrer">Let&apos;s talk <ArrowUpRight aria-hidden /></a>
          </section>
        </main>

        <footer className={styles.footer}>
          <p>Built by Anshit Raj <span>·</span> India <span>·</span> Open to remote</p>
          <nav aria-label="Footer links">
            <a href={SITE.socials.github} target="_blank" rel="noreferrer">GitHub</a>
            <a href={SITE.socials.x} target="_blank" rel="noreferrer">X</a>
            <a href={SITE.socials.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            <Link href={gtm ? '/' : '/gtm'}>{gtm ? 'Engineering' : 'Go-to-market'}</Link>
            <Link href="/gallery">Gallery</Link>
            <a href="#resumes">CVs</a>
            <a href={`mailto:${SITE.email}`}>Email</a>
          </nav>
        </footer>
      </div>
    </div>
  );
}
