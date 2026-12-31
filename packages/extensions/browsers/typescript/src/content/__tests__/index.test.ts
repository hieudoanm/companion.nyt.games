import { afterEach, describe, expect, it, vi } from 'vitest';
import { boot, mountCompanionPanel } from '@/content/index';
import type { GamePayload } from '@/lib/api';

const HOST_ID = 'nyt-games-companion-panel';

afterEach(() => {
  document.getElementById(HOST_ID)?.remove();
  vi.unstubAllGlobals();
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
    expect(launcher?.querySelector('img')?.getAttribute('src')).toContain(
      'icons/icon-128.png'
    );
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

const payload: GamePayload = {
  game: 'wordle',
  date: '2026-12-29',
  puzzle: {
    id: 1,
    solution: 'imply',
    print_date: '2026-12-29',
  },
  definitions: {
    imply: { word: 'imply', results: [{ definition: 'suggest' }] },
  },
};

async function settle() {
  await new Promise((resolve) => setTimeout(resolve, 0));
  await new Promise((resolve) => setTimeout(resolve, 0));
}

describe('companion panel interactions', () => {
  it('opens, loads, closes and reloads through the browser promise runtime', async () => {
    const sendMessage = vi.fn(async () => ({ ok: true, payload }));
    vi.stubGlobal('browser', { runtime: { sendMessage } });

    const host = mountCompanionPanel('wordle');
    const shadow = host.shadowRoot!;
    const launcher = shadow.querySelector<HTMLButtonElement>('.launcher')!;
    const panel = shadow.querySelector<HTMLElement>('.panel')!;
    const content = shadow.querySelector<HTMLElement>('.content')!;

    launcher.click();
    expect(launcher.hidden).toBe(true);
    expect(panel.hidden).toBe(false);
    await vi.waitFor(() => expect(content.textContent).toContain('IMPLY'));
    expect(sendMessage).toHaveBeenCalledWith({
      type: 'load-game',
      game: 'wordle',
      date: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
    });

    shadow.querySelector<HTMLButtonElement>('[data-action="close"]')!.click();
    expect(panel.hidden).toBe(true);
    expect(launcher.hidden).toBe(false);

    shadow.querySelector<HTMLButtonElement>('[data-action="reload"]')!.click();
    await settle();
    expect(sendMessage).toHaveBeenCalledTimes(2);
  });

  it('shows backend errors returned by the runtime', async () => {
    vi.stubGlobal('browser', {
      runtime: {
        sendMessage: vi.fn(async () => ({
          ok: false,
          error: 'backend unavailable',
        })),
      },
    });
    const host = mountCompanionPanel('connections');
    const shadow = host.shadowRoot!;
    shadow.querySelector<HTMLButtonElement>('.launcher')!.click();
    await vi.waitFor(() =>
      expect(shadow.querySelector('.error')?.textContent).toBe(
        'backend unavailable'
      )
    );
  });

  it('supports the Chrome callback runtime and reports lastError', async () => {
    const runtime: {
      lastError?: { message: string };
      getURL: (path: string) => string;
      sendMessage: unknown;
    } = {
      getURL: (path) => `chrome-extension://test/${path}`,
      sendMessage: vi.fn((_message, callback: (response: unknown) => void) => {
        runtime.lastError = { message: 'runtime disconnected' };
        callback(undefined);
        delete runtime.lastError;
      }),
    };
    vi.stubGlobal('chrome', { runtime });
    const host = mountCompanionPanel('strands');
    const shadow = host.shadowRoot!;
    expect(
      shadow.querySelector<HTMLImageElement>('.launcher img')?.src
    ).toContain('chrome-extension://test/icons/icon-128.png');

    shadow.querySelector<HTMLButtonElement>('.launcher')!.click();
    await vi.waitFor(() =>
      expect(shadow.querySelector('.error')?.textContent).toBe(
        'runtime disconnected'
      )
    );
  });

  it('deduplicates concurrent loads while one is already running', async () => {
    let release!: (value: { ok: boolean; payload: GamePayload }) => void;
    const pending = new Promise<{ ok: boolean; payload: GamePayload }>(
      (resolve) => {
        release = resolve;
      }
    );
    const sendMessage = vi.fn(() => pending);
    vi.stubGlobal('browser', { runtime: { sendMessage } });
    const host = mountCompanionPanel('wordle');
    const shadow = host.shadowRoot!;
    const launcher = shadow.querySelector<HTMLButtonElement>('.launcher')!;

    launcher.click();
    launcher.hidden = false;
    launcher.click();
    expect(sendMessage).toHaveBeenCalledTimes(1);
    release({ ok: true, payload });
    await vi.waitFor(() =>
      expect(shadow.querySelector('.content')?.textContent).toContain('IMPLY')
    );
  });
});
