import { describe, expect, it } from 'vitest';
import { repositoryUrl, siteName, siteTagline, siteUrl } from '../site';

describe('site constants', () => {
  it('exposes the repository URL', () => {
    expect(repositoryUrl).toBe('https://github.com/hieudoanm/@companion.nyt.games/workspace');
  });

  it('defaults the site URL to GitHub Pages', () => {
    expect(siteUrl).toBe('https://hieudoanm.github.io/@companion.nyt.games/workspace');
  });

  it('exposes name and tagline', () => {
    expect(siteName).toBe('NYT Games Companion');
    expect(siteTagline).toContain('NYT Games');
  });
});
