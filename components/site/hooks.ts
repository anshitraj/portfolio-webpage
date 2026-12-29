'use client';

import { useSyncExternalStore } from 'react';

function useMedia(query: string, server: boolean) {
  return useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia(query);
      media.addEventListener('change', notify);
      return () => media.removeEventListener('change', notify);
    },
    () => window.matchMedia(query).matches,
    () => server,
  );
}

export const useReducedMotion = () => useMedia('(prefers-reduced-motion: reduce)', false);
/** One column, no paper. Matches the 900px breakpoint in the receipt styles. */
export const useNarrow = () => useMedia('(max-width: 900px)', false);

const minute = () => {
  const now = new Date();
  return `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;
};
const everySecond = (notify: () => void) => {
  const id = window.setInterval(notify, 1000);
  return () => window.clearInterval(id);
};

/** The visitor's own clock. Prints 9:41 until the browser takes over. */
export const useClock = () => useSyncExternalStore(everySecond, minute, () => '9:41');

const today = () => new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
export const useToday = () => useSyncExternalStore(everySecond, today, () => '');
