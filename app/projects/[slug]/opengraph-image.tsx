import { getProject, projects } from '@/data/projects';
import { getReceipt } from '@/data/receipts';
import { SITE } from '@/data/site';
import { OG_SIZE, receiptImage } from '@/lib/og-receipt';

export const alt = 'Project receipt';
export const size = OG_SIZE;
export const contentType = 'image/png';

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

/** Two or three lines of similar length. */
function split(text: string) {
  const words = text.split(' ');
  const target = Math.max(12, Math.ceil(text.length / 3));
  return words.reduce<string[]>((lines, word) => {
    const last = lines[lines.length - 1];
    if (last !== undefined && `${last} ${word}`.length <= target) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
    return lines;
  }, []);
}

export default async function ProjectOgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  const receipt = getReceipt(slug);
  return receiptImage({
    name: SITE.name,
    headline: split(project?.subtitle ?? SITE.role),
    receipt: project?.title ?? SITE.name,
    // Only numbers with a public source go on a share image.
    rows: receipt?.items.eng ?? [
      { label: 'Status', value: project?.status ?? '' },
      { label: 'Year', value: project?.year ?? '' },
    ],
  });
}
