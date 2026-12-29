import { ImageResponse } from 'next/og';
import { geistFonts } from '@/lib/og-fonts';

export const OG_SIZE = { width: 1200, height: 630 };

type Card = {
  /** Big lines on the left. Split by hand, because satori spaces soft wraps unevenly. */
  headline: string[];
  name: string;
  receipt: string;
  rows: { label: string; value: string }[];
};

const BG = '#0c0d0c';
const INK = '#1a1916';
const DIM = '#69655a';
const WIDTH = 460;

/** The share image is a receipt too: what was shipped, with its line items. */
export async function receiptImage({ headline, name, receipt, rows }: Card) {
  const bars = Array.from({ length: 58 }, (_, i) => 2 + ((i * 7919) % 11 >> 2) * 2);
  const longest = Math.max(...headline.map((line) => line.length));
  const fontSize = Math.min(76, Math.floor(600 / (longest * 0.54)));
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'space-between', background: BG, color: '#ecebe4', fontFamily: 'Geist' }}>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '64px 0 60px 64px' }}>
          <div style={{ display: 'flex', fontSize: 30, fontWeight: 600 }}>{name}</div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {headline.map((line) => (
              <div key={line} style={{ display: 'flex', whiteSpace: 'nowrap', fontSize, lineHeight: 1.08, letterSpacing: -fontSize * 0.04, fontWeight: 600 }}>{line}</div>
            ))}
          </div>
          <div style={{ display: 'flex', fontSize: 26, color: '#a0a198' }}>anshitraj.me</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', width: WIDTH, height: 590, marginRight: 64, padding: '40px 34px 34px', background: '#f1ede2', color: INK }}>
          <div style={{ display: 'flex', fontSize: receipt.length > 16 ? 34 : 44, fontWeight: 600, letterSpacing: -1.4, whiteSpace: 'nowrap' }}>{receipt}</div>
          <div style={{ display: 'flex', height: 3, marginTop: 24, marginBottom: 16, background: INK }} />
          {rows.slice(0, 3).map((row) => (
            <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '20px 0', fontFamily: 'Geist Mono', fontSize: 24 }}>
              <span style={{ color: DIM }}>{row.label}</span><span>{row.value}</span>
            </div>
          ))}
          <div style={{ display: 'flex', height: 70, marginTop: 'auto', justifyContent: 'space-between' }}>
            {bars.map((w, i) => <div key={i} style={{ display: 'flex', width: w, height: 70, background: INK }} />)}
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: await geistFonts() },
  );
}
