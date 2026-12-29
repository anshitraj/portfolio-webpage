import { getReceipt } from '@/data/receipts';
import { SITE } from '@/data/site';
import { OG_SIZE, receiptImage } from '@/lib/og-receipt';

export const alt = 'Anshit Raj: I get products to their first paying users. A receipt for whowillfund.me beside it.';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function OpengraphImage() {
  const receipt = getReceipt('whowillfund')!;
  return receiptImage({
    name: SITE.name,
    headline: ['I get products', 'to their first', 'paying users.'],
    receipt: receipt.name,
    rows: receipt.items.gtm,
  });
}
