// Draws the camera keychain sticker on the back of the phone.
//   node keychain.mjs <sticker.svg>
// Open the SVG in Chrome with a clear background, take a picture of it, and
// save that as public/figure/keychain.webp. The leather is an SVG filter, too
// slow to run live on a phone that turns.
import { writeFileSync } from 'node:fs';

const steel = (d, w) => `<g fill="none" stroke-linecap="round"><path d="${d}" stroke="#4d4a43" stroke-width="${w + 5}"/><path d="${d}" stroke="#a9a498" stroke-width="${w}"/><path d="${d}" stroke="#f3efe3" stroke-width="${w * 0.3}" transform="translate(-1.5 -2)"/></g>`;
const circle = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
const link = (x, y, turn, rx = 33, ry = 20) => `<g transform="translate(${x} ${y}) rotate(${turn})">${steel(`M${-rx} 0a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0`, 8)}</g>`;

const BIG = circle(232, 200, 158);
const SMALL = circle(162, 376, 136);
const SHELL = 'M14 0H222Q236 0 242 -14L246 -20Q250 -28 264 -28H476Q490 -28 490 -14V321Q490 335 476 335H14Q0 335 0 321V14Q0 0 14 0Z';
const CAMERA = 'translate(335 378) rotate(-7 245 167)';
const ribs = Array.from({ length: 13 }, (_, i) => `<path d="M${155 + i * 6.4} -19V0" stroke="#0b0b0c" stroke-width="2.4"/>`).join('');

const cut = `<g fill="#f6f3ea" stroke="#f6f3ea" stroke-width="46" stroke-linejoin="round" stroke-linecap="round">
  <path d="${BIG}"/><path d="${SMALL}"/><path d="M300 345L330 480"/>
  <g transform="${CAMERA}"><path d="${SHELL}"/><path d="M70 -14H238M-16 66H506"/></g></g>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 890 790" width="890" height="790">
<defs>
  <linearGradient id="plate" x2="0" y2="1"><stop offset="0" stop-color="#55575a"/><stop offset=".18" stop-color="#36383a"/><stop offset="1" stop-color="#232426"/></linearGradient>
  <linearGradient id="side" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".09" stop-color="#fff" stop-opacity=".05"/><stop offset=".7" stop-opacity="0"/><stop offset="1" stop-opacity=".5"/></linearGradient>
  <linearGradient id="barrel" x2="1" y2="1"><stop offset="0" stop-color="#5d6064"/><stop offset=".45" stop-color="#26282a"/><stop offset="1" stop-color="#0d0e0f"/></linearGradient>
  <radialGradient id="glass" cx=".4" cy=".32" r=".75"><stop offset="0" stop-color="#7d8794"/><stop offset=".35" stop-color="#2d333b"/><stop offset="1" stop-color="#050607"/></radialGradient>
  <filter id="leather" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feTurbulence type="turbulence" baseFrequency=".045 .06" numOctaves="3" seed="8"/><feDiffuseLighting surfaceScale="7" lighting-color="#8a8e93"><feDistantLight azimuth="235" elevation="42"/></feDiffuseLighting><feComponentTransfer><feFuncR type="linear" slope=".95" intercept="-.17"/><feFuncG type="linear" slope=".95" intercept="-.17"/><feFuncB type="linear" slope=".97" intercept="-.17"/></feComponentTransfer><feComposite in2="SourceGraphic" operator="in"/></filter>
  <filter id="drop" x="-.1" y="-.1" width="1.2" height="1.25"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#141a16" flood-opacity=".4"/></filter>
</defs>
<g filter="url(#drop)">${cut}</g>
${steel(BIG, 12)}${steel(circle(236, 203, 146), 5)}
${link(190, 312, 38)}${link(224, 350, 82)}${link(214, 402, 116)}${link(176, 436, 14)}${link(152, 470, 66)}
${steel('M224 250A136 136 0 1 0 296 402', 10)}
${link(312, 362, 70, 30, 18)}
<g transform="${CAMERA}">
  <circle cx="-8" cy="66" r="19" fill="#2b2d2f" stroke="#0e0f10" stroke-width="5"/><circle cx="498" cy="62" r="19" fill="#2b2d2f" stroke="#0e0f10" stroke-width="5"/>
  <rect x="68" y="-15" width="52" height="20" rx="5" fill="#2c2e30" stroke="#0e0f10" stroke-width="4"/>
  <rect x="150" y="-21" width="88" height="26" rx="4" fill="#4a4d50" stroke="#0e0f10" stroke-width="4"/>${ribs}
  <path d="${SHELL}" fill="url(#plate)" stroke="#0e0f10" stroke-width="6"/>
  <path d="M10 6H224Q240 5 247 -9L250 -15Q254 -21 266 -21H474" fill="none" stroke="#8d9195" stroke-width="3" stroke-linecap="round" opacity=".8"/>
  <path d="M3 78H487V308H3Z" fill="#000" filter="url(#leather)"/>
  <path d="M3 78H487M3 308H487" stroke="#0e0f10" stroke-width="4"/><path d="M4 83H486M4 313H486" stroke="#6b6f73" stroke-width="2" opacity=".7"/>
  <rect x="126" y="24" width="68" height="32" rx="4" fill="#1c1d1f" stroke="#5b5e61" stroke-width="3"/>
  <circle cx="288" cy="14" r="16" fill="#2b2d2f" stroke="#0e0f10" stroke-width="4"/><path d="M279 8A12 12 0 0 1 293 4" stroke="#a0a4a8" stroke-width="3" fill="none" stroke-linecap="round"/>
  <rect x="382" y="-12" width="86" height="70" rx="5" fill="#1a1b1d" stroke="#5b5e61" stroke-width="3"/><circle cx="420" cy="24" r="17" fill="#c9cf5c" stroke="#0e0f10" stroke-width="4"/><circle cx="425" cy="19" r="6" fill="#fbfbe6"/>
  <circle cx="176" cy="200" r="16" fill="#232527" stroke="#0b0c0d" stroke-width="4"/><path d="M167 194A12 12 0 0 1 181 190" stroke="#a0a4a8" stroke-width="3" fill="none" stroke-linecap="round"/>
  <circle cx="350" cy="201" r="117" fill="url(#barrel)" stroke="#0b0c0d" stroke-width="6"/>
  <circle cx="350" cy="201" r="96" fill="none" stroke="#0b0c0d" stroke-width="4"/><path d="M262 163A96 96 0 0 1 330 107" fill="none" stroke="#b6babf" stroke-width="5" stroke-linecap="round"/>
  <circle cx="350" cy="201" r="76" fill="#0b0c0d" stroke="#9d9680" stroke-width="13"/><circle cx="350" cy="201" r="76" fill="none" stroke="#5c574a" stroke-width="3" stroke-dasharray="3 5"/>
  <circle cx="350" cy="201" r="60" fill="url(#glass)"/><path d="M311 178A46 46 0 0 1 343 156" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".85"/><circle cx="375" cy="231" r="7" fill="#fff" opacity=".35"/>
  <path d="${SHELL}" fill="url(#side)"/>
</g>
${link(306, 478, 84, 34, 14)}
</svg>`;
writeFileSync(process.argv[2], svg);
