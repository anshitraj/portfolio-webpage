/** Bars derived from the text, so each project always prints the same code. */
export function Barcode({ value }: { value: string }) {
  const bars: { x: number; w: number }[] = [];
  let seed = [...value].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
  let x = 0;
  while (x < 196) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    const w = 1 + ((seed >>> 16) % 4);
    bars.push({ x, w });
    x += w + 1 + ((seed >>> 20) % 3);
  }
  return (
    <svg viewBox={`0 0 ${x} 36`} width="100%" height="36" preserveAspectRatio="none" fill="currentColor" aria-hidden>
      {bars.map((bar) => <rect key={bar.x} x={bar.x} width={bar.w} height="36" />)}
    </svg>
  );
}
