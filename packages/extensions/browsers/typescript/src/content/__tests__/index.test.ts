import { afterEach, describe, expect, it } from 'vitest';
import { boot, mountCompanionPanel } from '@/content/index';

const HOST_ID = 'nyt-games-companion-panel';

afterEach(() => {
  document.getElementById(HOST_ID)?.remove();
});

describe('mountCompanionPanel', () => {
  it('mounts a collapsed companion launcher', () => {
    const host = mountCompanionPanel('wordle');
    expect(host.parentElement).toBe(document.documentElement);
    expect(host.style.position).toBe('fixed');
    expect(host.style.top).toBe('20px');
    expect(host.style.right).toBe('20px');

    const shadow = host.shadowRoot!;
    const launcher = shadow.querySelector<HTMLButtonElement>('.launcher');
    const panel = shadow.querySelector<HTMLElement>('.panel');
    expect(launcher?.querySelector('img')?.getAttribute('src')).toContain('icons/icon-128.png');
    const css = shadow.querySelector('style')?.textContent ?? '';
    expect(css).toMatch(/\.launcher\s*\{[^}]*background:\s*#fff/);
    expect(css).toMatch(/\.panel\s*\{[^}]*background:\s*#fff/);
    expect(panel?.hidden).toBe(true);
    expect(panel?.textContent).toContain('Wordle Companion');
  });

  it('replaces an existing panel', () => {
    mountCompanionPanel('wordle');
    mountCompanionPanel('strands');
    expect(document.querySelectorAll(`#${HOST_ID}`)).toHaveLength(1);
    expect(document.getElementById(HOST_ID)?.shadowRoot?.textContent).toContain(
      'Strands Companion'
    );
  });
});

describe('boot', () => {
  it('mounts on a supported game URL', () => {
    const host = boot('https://www.nytimes.com/games/wordle/index.html');
    expect(host).not.toBeNull();
    expect(document.getElementById(HOST_ID)).toBe(host);
  });

  it('does nothing outside the supported games', () => {
    expect(boot('https://www.nytimes.com/games')).toBeNull();
    expect(document.getElementById(HOST_ID)).toBeNull();
  });
});
