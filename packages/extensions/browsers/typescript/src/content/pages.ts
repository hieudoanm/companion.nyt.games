import type { GameName } from '../lib/api.js';

export const NYT_HOST = 'www.nytimes.com';

export const TARGET_PATHS = [
  '/games/wordle',
  '/games/connections',
  '/games/strands',
] as const;

function normalizedGamePath(pathname: string): string {
  const path = pathname.replace(/\/+$/, '') || '/';
  return path === '/games/wordle/index.html' ? '/games/wordle' : path;
}

export function gameFromUrl(url: string): GameName | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:' || parsed.hostname !== NYT_HOST) return null;
  const path = normalizedGamePath(parsed.pathname);
  if (path === '/games/wordle') return 'wordle';
  if (path === '/games/connections') return 'connections';
  if (path === '/games/strands') return 'strands';
  return null;
}

export const isTargetUrl = (url: string): boolean => gameFromUrl(url) !== null;
