export type Pull = {
  repo: string;
  number: number;
  title: string;
  created: string;
  merged: string | null;
};

export type PullFeed = { merged: Pull[]; open: Pull[] };

export function prKey(p: Pick<Pull, 'repo' | 'number'>) {
  return p.repo + '#' + p.number;
}

export function prUrl(p: Pull) {
  return 'https://github.com/' + p.repo + '/pull/' + p.number;
}

// Pin the original nine to their illustrated slots while they're in the matching state.
const featured = {
  merged: ['c-ares/c-ares#1519', 'meta/zstd#5202', 'getsentry/symbol-collector#266', 'LedgerHQ/device-sdk-ts#2117', 'blindpaylabs/blindpay-node#77'],
  open: ['x402-foundation/x402#3444', 'nih-at/libzip#721', 'PostHog/posthog#150496', 'AOMediaCodec/libavif#3532'],
};

export function orderFeed(feed: PullFeed): PullFeed {
  const seen = new Set<string>();
  function sort(status: keyof PullFeed) {
    const rank = (p: Pull) => featured[status].indexOf(prKey(p)) + 1 || Infinity;
    return feed[status].filter((p) => {
      if (seen.has(prKey(p))) return false;
      seen.add(prKey(p));
      return true;
    }).sort((a, b) => rank(a) - rank(b) || (b.merged ?? b.created).localeCompare(a.merged ?? a.created));
  }
  return { merged: sort('merged'), open: sort('open') };
}

export function shortName({ repo }: Pull) {
  const [owner, name] = repo.split('/');
  const labels: Record<string, string> = {
    getsentry: 'Sentry', LedgerHQ: 'Ledger', blindpaylabs: 'BlindPay',
    meta: 'meta/zstd', PostHog: 'PostHog',
  };
  return labels[owner] ?? (name.length > 10 ? name.slice(0, 9) + '…' : name);
}
