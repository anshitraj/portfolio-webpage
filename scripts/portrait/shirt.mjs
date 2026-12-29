// Draws a clean shirt over the painted body, and keeps only the neck from it.   node shirt.mjs <work folder>
// Reads l_body.png, writes shirt.png. Coordinates are the 1000 x 1029 of the finished picture.
import sharp from 'sharp';

const [, , work] = process.argv;
const W = 1000, H = 1029;
const MID = 505;
const flip = `transform="translate(${MID * 2} 0) scale(-1 1)"`;

const V = 'M352 690 L352 752 C366 822 418 912 505 1012 C592 912 644 822 658 752 L658 690 Z';
const HALF = 'M505 1029 L505 1006 C420 905 372 826 352 742 C338 752 318 762 292 771 C214 796 118 800 52 838 C16 860 -6 896 -20 940 L-20 1029 Z';
const LEAF = 'M350 716 C336 722 318 736 306 758 C300 806 318 878 352 946 C364 934 392 926 430 930 C396 872 366 806 350 716 Z';
const STAND = 'M350 716 C360 800 420 906 505 1008 L505 1029 L488 1029 C410 930 352 826 338 728 Z';

const weave = (id, turn, x) => `<pattern id="${id}" width="46" height="68" patternUnits="userSpaceOnUse" patternTransform="translate(${x} 0) rotate(${turn})">
  <rect width="46" height="68" fill="#1b1e22"/>
  <path d="M23 3L43 34L23 65L3 34Z" fill="#24282d" stroke="#4c545c" stroke-width="2.4"/>
  <path d="M23 20L32 34L23 48L14 34Z" fill="#67717a"/>
</pattern>`;

const half = (id) => `
  <path d="${HALF}" fill="url(#${id})"/>
  <g clip-path="url(#half)">
    <path d="M60 1029 C92 960 98 900 84 838 L40 838 L-20 900 L-20 1029Z" fill="#0b0d0f" opacity=".42"/>
    <path d="M84 838 C98 900 92 960 60 1029 L70 1029 C104 960 110 900 96 836Z" fill="#0b0d0f" opacity=".75"/>
    <path d="M292 771 C262 850 268 940 300 1029 L352 1029 C318 940 306 850 306 760Z" fill="#0b0d0f" opacity=".5"/>
    <path d="M150 806 C196 850 214 930 206 1029 L226 1029 C236 930 214 846 172 802Z" fill="#0b0d0f" opacity=".34"/>
    <path d="M-20 940 C-6 896 16 860 52 838 C118 800 214 796 292 771 L294 782 C216 808 124 812 60 848 C26 868 4 904 -10 946Z" fill="#aab4b8" opacity=".5"/>
  </g>
  <path d="${LEAF}" transform="translate(5 9)" fill="#08090b" opacity=".6"/>
  <path d="${STAND}" fill="#121417"/>
  <path d="${LEAF}" fill="#2b3036"/>
  <path d="M306 758 C300 806 318 878 352 946 C364 934 392 926 430 930" fill="none" stroke="#8d979c" stroke-width="3" stroke-linejoin="round"/>
  <path d="M317 766 C314 812 329 872 357 929 C372 921 390 917 408 918" fill="none" stroke="#58616a" stroke-width="2" stroke-dasharray="7 5"/>
  <path d="M350 716 C366 806 396 872 430 930" fill="none" stroke="#0c0e10" stroke-width="4"/>`;

const shirt = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>${weave('left', 14, 0)}${weave('right', 14, 0)}<clipPath id="half"><path d="${HALF}"/></clipPath></defs>
  <g>${half('left')}</g>
  <g ${flip}>${half('right')}</g>
</svg>`;

// Skin tones from the painting fill the part of the V that the old collar covered.
const under = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs><linearGradient id="s" x1="0" y1="780" x2="0" y2="1010" gradientUnits="userSpaceOnUse"><stop stop-color="#b87850"/><stop offset=".55" stop-color="#d99c72"/><stop offset="1" stop-color="#e3ab82"/></linearGradient></defs>
  <path d="${V}" fill="url(#s)"/></svg>`;
const OLD = 'M352 690 L362 756 C376 850 392 930 425 1000 L500 1000 C498 960 506 934 540 908 C600 884 646 840 655 772 L655 690 Z';
const keep = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><filter id="b"><feGaussianBlur stdDeviation="5"/></filter><path d="${OLD}" fill="#fff" filter="url(#b)"/></svg>`;
const inside = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><path d="${V}" fill="#fff"/></svg>`;

const body = await sharp(`${work}/l_body.png`).resize(W, H, { fit: 'fill' }).png().toBuffer();
const painted = await sharp(body).composite([{ input: Buffer.from(keep), blend: 'dest-in' }]).png().toBuffer();
const skin = await sharp(Buffer.from(under)).composite([{ input: painted }]).png().toBuffer();
// Above the V the old picture carries the neck on under the chin.
const neck = await sharp(skin).composite([{ input: Buffer.from(inside), blend: 'dest-in' }]).png().toBuffer();
await sharp(neck).composite([{ input: Buffer.from(shirt) }]).png().toFile(`${work}/shirt.png`);
