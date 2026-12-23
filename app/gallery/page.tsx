import type { Metadata } from 'next';
import { Nav } from '@/components/shared/Nav';
import { Footer } from '@/components/shared/Footer';
import { Reveal } from '@/components/shared/Reveal';
import { FilmGallery } from '@/components/gallery/FilmGallery';
import { filmCount, filmGroups } from '@/data/films';
import { galleryImageCount } from '@/data/gallery';
import { GalleryGrid } from '@/components/gallery/GalleryGrid';

export const metadata: Metadata = {
  title: 'Gallery — Launch films, demos and photos',
  description:
    'Moments behind the work — hackathons, launches, teams and ecosystem building by Anshit Raj Yadav.',
  alternates: { canonical: '/gallery' },
};

export default function GalleryPage() {
  return (
    <>
      <Nav />
      <main id="main" className="pt-20 sm:pt-24">
        <div className="shell pb-20">
          <Reveal>
            <h1 className="text-display font-semibold text-ink">Gallery</h1>
            <p className="mt-3 flex gap-4 text-sm text-muted">
              <a className="underline underline-offset-4" href="#films">{filmCount} films &amp; demos</a>
              <a className="underline underline-offset-4" href="#photos">{galleryImageCount} photos &amp; milestones</a>
            </p>
          </Reveal>
          <FilmGallery groups={filmGroups} />
          <h2 className="mt-12 border-t border-rule pt-8 text-title font-semibold" id="photos">Photos &amp; milestones</h2>
          <GalleryGrid />
        </div>
      </main>
      <Footer />
    </>
  );
}
