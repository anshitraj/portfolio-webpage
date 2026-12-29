import { LOGOS, type LogoId } from '@/data/logos';
import s from './logos.module.css';

/** Square brand tiles. The line beside them already says the name, so they stay silent to screen readers. */
export function Logos({ ids }: { ids?: readonly LogoId[] }) {
  if (!ids?.length) return null;
  return (
    <span className={s.logos} aria-hidden>
      {ids.map((id) => {
        const logo: { name: string; src: string; tile?: string; fill?: true } = LOGOS[id];
        return (
          <span key={id} title={logo.name} data-fill={logo.fill} style={logo.tile ? { background: logo.tile } : undefined}>
            {/* Tiny local marks. The optimiser would only add a request. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logo.src} alt="" width={24} height={24} data-soon loading="lazy" decoding="async" />
          </span>
        );
      })}
    </span>
  );
}
