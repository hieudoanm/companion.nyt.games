import { describe, expect, it } from 'vitest';
import {
  gameFromUrl,
  isTargetUrl,
  NYT_HOST,
  TARGET_PATHS,
} from '@/content/pages';

describe('gameFromUrl', () => {
  it('detects each supported game', () => {
    expect(gameFromUrl('https://www.nytimes.com/games/wordle')).toBe('wordle');
    expect(gameFromUrl('https://www.nytimes.com/games/wordle/index.html')).toBe(
      'wordle'
    );
    expect(gameFromUrl('https://www.nytimes.com/games/connections')).toBe(
      'connections'
    );
    expect(gameFromUrl('https://www.nytimes.com/games/strands')).toBe(
      'strands'
    );
  });

  it('accepts trailing slashes and query strings', () => {
    expect(isTargetUrl('https://www.nytimes.com/games/wordle/')).toBe(true);
    expect(isTargetUrl('https://www.nytimes.com/games/strands?x=1')).toBe(true);
  });

  it('rejects other pages, hosts, schemes, and malformed URLs', () => {
    expect(isTargetUrl('https://www.nytimes.com/games')).toBe(false);
    expect(isTargetUrl('https://www.nytimes.com/games/wordle-archive')).toBe(
      false
    );
    expect(isTargetUrl('https://example.com/games/wordle')).toBe(false);
    expect(isTargetUrl('http://www.nytimes.com/games/wordle')).toBe(false);
    expect(isTargetUrl('not a url')).toBe(false);
  });

  it('exposes the expected host and paths', () => {
    expect(NYT_HOST).toBe('www.nytimes.com');
    expect(TARGET_PATHS).toEqual([
      '/games/wordle',
      '/games/connections',
      '/games/strands',
    ]);
  });
});
