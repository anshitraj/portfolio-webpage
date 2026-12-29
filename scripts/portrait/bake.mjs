// Shrinks both layers and writes them as WebP.   node bake.mjs <work folder> <out folder>
import sharp from 'sharp';

const [, , work, out] = process.argv;
for (const [from, to, quality] of [['head.svg', 'portrait-head', 80], ['shirt.png', 'portrait-body', 78]]) {
  const info = await sharp(`${work}/${from}`, { unlimited: true }).resize(1000, 1029, { fit: 'fill' }).webp({ quality, alphaQuality: 80, effort: 6 }).toFile(`${out}/${to}.webp`);
  console.log(to, Math.round(info.size / 1024), 'KB');
}
