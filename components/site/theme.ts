import type { Lens } from '@/data/receipts';

/** The switch turns the light on and off: Engineering is day, GTM is night. */
export type Theme = 'light' | 'dark';
export const THEME: Record<Lens, Theme> = { eng: 'light', gtm: 'dark' };
export const PAPER: Record<Theme, string> = { light: '#fafaf7', dark: '#0c0d0c' };

/**
 * Runs in the head, before anything is drawn. The two home pages always have
 * their own theme, and every other page keeps the last one.
 */
export const THEME_SCRIPT = `(function(){var t={'/':'light','/gtm':'dark'}[location.pathname];try{t?sessionStorage.theme=t:t=sessionStorage.theme}catch(e){}document.documentElement.dataset.theme=t==='dark'?t:'light'})()`;

export const currentTheme = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', PAPER[theme]);
  try { sessionStorage.theme = theme; } catch { /* Storage can be blocked. The page still changes. */ }
}

/** Night spreads out of the sun, and shrinks back into it. `then` runs once the new theme is on the page. */
export function turnTheme(theme: Theme, x: number, y: number, r: number, then: () => void) {
  const apply = () => { applyTheme(theme); then(); };
  if (currentTheme() === theme || !document.startViewTransition) return apply();
  const root = document.documentElement, night = theme === 'dark';
  root.dataset.turn = theme;
  const turn = document.startViewTransition(apply);
  const small = `circle(${r}px at ${x}px ${y}px)`, big = `circle(${Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)))}px at ${x}px ${y}px)`;
  turn.ready.then(() => root.animate(
    { clipPath: night ? [small, big] : [big, small] },
    { duration: night ? 1000 : 1300, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'both', pseudoElement: `::view-transition-${night ? 'new' : 'old'}(root)` },
  )).catch(() => {});
}
