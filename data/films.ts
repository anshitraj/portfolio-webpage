import { getProject, railor } from './projects';
import type { LaunchFilm } from './types';

function video(slug: string, duration: string): LaunchFilm {
  const project = getProject(slug);
  if (!project?.video?.poster || !project.video.caption) throw Error(`Missing film details for ${slug}`);
  const { src, poster, caption } = project.video;
  return { title: project.title, duration, src, poster, caption };
}

function railorCut(id: string, title: string, duration: string, caption: string): LaunchFilm {
  const base = `/projects/railor/${id}`;
  return {
    title, duration, caption, src: `${base}.mp4`, poster: `${base}.jpg`,
    subtitles: id === 'pro' ? `${base}.vtt` : undefined,
  };
}

export const filmGroups = [
  {
    label: 'Launches',
    films: [
      railor.films[0],
      video('webcoin-labs', '0:54'),
      {
        title: 'Arc Pass launch', duration: '0:40', src: '/projects/arc-pass/launch.mp4',
        poster: '/projects/arc-pass/launch.jpg',
        caption: 'The Founder Pass and Builder Pass launch for the Webcoin Labs community.',
      },
      railorCut('send-home', 'Send more home', '0:45', 'The cost of a transfer, from exchange rate to recipient payout.'),
      railorCut('pro', 'Railor Pro', '1:06', 'A launch cut covering provider matching, rate alerts and pricing tools.'),
      ...railor.films.slice(1),
    ],
  },
  {
    label: 'Short films',
    films: [
      railorCut('pulse', 'Railor · Pulse', '0:07', 'From the mobile calculator to the global route map.'),
      railorCut('brand', 'Railor · Brand', '0:08', 'An identity study with currency symbols and kinetic type.'),
      railorCut('pink', 'Railor · Pink', '0:08', 'A floral take on comparing currencies, providers and fees.'),
      railorCut('flash', 'Railor · Flash', '0:08', 'A mobile comparison in eight seconds.'),
      railorCut('short', 'Railor · Cutdown', '0:15', 'The transfer comparison launch in fifteen seconds.'),
    ],
  },
  {
    label: 'Engineering',
    films: [
      video('solana-trading-bot', '0:15'), video('ledger-signscope', '0:15'),
      video('algebra', '0:38'), video('railor-pay', '0:53'), video('ledger-agent-firewall', '1:57'),
      video('arc-pass', '0:58'), video('arcpay', '1:06'), video('omniclaw', '1:36'),
      video('agentic-api-economy', '5:01'),
    ],
  },
];

export const filmCount = filmGroups.reduce((sum, group) => sum + group.films.length, 0);

/** Prefer the curated case-study playlist when the gallery also has alternate cuts. */
export function projectFilms(slug: string): LaunchFilm[] {
  return getProject(slug)?.films ?? filmGroups.flatMap(group =>
    group.films.filter(film => film.src.startsWith('/projects/' + slug + '/'))
  );
}
