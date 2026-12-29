import { FLAGSHIPS } from '@/data/receipts';
import { SITE } from '@/data/site';
import { OG_SIZE, receiptImage } from '@/lib/og-receipt';

export const alt = 'Anshit Raj: I build the rails money moves on. A receipt for Railor beside it.';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function OpengraphImage() {
  const railor = FLAGSHIPS.eng[0];
  return receiptImage({
    name: SITE.name,
    headline: ['I build the', 'rails money', 'moves on.'],
    receipt: railor.name,
    rows: railor.items.eng,
  });
}
