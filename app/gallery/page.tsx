import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { SiteFooter } from '@/components/site/Chrome';
import { FilmShelf } from '@/components/site/FilmShelf';
import s from '@/components/site/page.module.css';
import { SiteShell } from '@/components/site/SiteShell';
import { filmGroups } from '@/data/films';
import { gallery } from '@/data/gallery';
import { searchIndex } from '@/lib/search-index';

export const metadata: Metadata = {
  title: 'Films and photos',
  description: 'Launch films, product demos and photos from the work of Anshit Raj.',
  alternates: { canonical: '/gallery' },
};

export default function GalleryPage() {
  return (
    <SiteShell index={searchIndex}>
      <main id="main" className={`site-wrap ${s.page}`}>
        <h1 className={s.title} id="films">Films and photos</h1>
        <p className={s.lede}>Every launch film and demo, then the rooms they led to.</p>
        {filmGroups.map((group) => (
          <section key={group.label} className={s.group} aria-label={group.label}>
            <h2>{group.label}</h2>
            <FilmShelf films={group.films} />
          </section>
        ))}
        <section className={s.group} id="photos" aria-labelledby="photos-title">
          <h2 id="photos-title">Photos and records</h2>
          <ul className={s.photos}>
            {gallery.map((item) => (
              <li key={item.id} id={item.id}>
                <div className={s.frames}>
                  {item.images.map((image) => (
                    <Image
                      key={image.src}
                      src={image.src}
                      alt={image.caption ?? item.caption}
                      width={image.width}
                      height={image.height}
                      sizes="(max-width: 700px) 100vw, 420px"
                      data-half={(item.images.length > 1 && image.height > image.width) || undefined}
                    />
                  ))}
                </div>
                <p>{item.caption}</p>
                <p>{item.date}{item.projectSlug ? <>, <Link className="site-link" href={`/projects/${item.projectSlug}`}>case study</Link></> : null}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <SiteFooter />
    </SiteShell>
  );
}
