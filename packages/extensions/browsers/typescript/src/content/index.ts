import { gameFromUrl } from './pages.js';
import { todayIsoDate, type GameName, type GamePayload } from '../lib/api.js';
import { escapeHtml, renderGamePayload } from '../lib/render.js';

const HOST_ID = 'nyt-games-companion-panel';

interface CompanionResponse {
  ok: boolean;
  payload?: GamePayload;
  error?: string;
}

function sendMessage(message: unknown): Promise<CompanionResponse> {
  const browserRuntime = (
    globalThis as typeof globalThis & {
      browser?: {
        runtime?: {
          sendMessage: (value: unknown) => Promise<CompanionResponse>;
        };
      };
    }
  ).browser?.runtime;
  if (browserRuntime) return browserRuntime.sendMessage(message);

  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(message, (response: CompanionResponse) => {
      const error = chrome.runtime.lastError;
      if (error) reject(new Error(error.message));
      else resolve(response);
    });
  });
}

const PANEL_CSS = `
  * { box-sizing: border-box; }
  .launcher {
    width: 46px;
    height: 46px;
    padding: 0;
    border: 1px solid #dadce0;
    border-radius: 12px;
    background: #fff;
    box-shadow: 0 10px 28px rgba(0,0,0,.18);
    cursor: pointer;
  }
  .launcher:hover {
    background: #f8f9fa;
  }
  .launcher:focus-visible {
    outline: 2px solid #1a73e8;
    outline-offset: 2px;
  }
  .launcher img {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: 11px;
  }
  .panel {
    width: min(390px, calc(100vw - 40px));
    max-height: min(680px, calc(100vh - 40px));
    overflow: auto;
    border: 1px solid #dadce0;
    border-radius: 18px;
    background: #fff;
    color: #202124;
    box-shadow: 0 18px 50px rgba(0,0,0,.28);
    font: 14px/1.45 system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  }
  .panel[hidden], .launcher[hidden] { display: none; }
  .header {
    position: sticky;
    top: 0;
    z-index: 1;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 14px;
    border-bottom: 1px solid #e8eaed;
    background: #fff;
  }
  .header strong { flex: 1; font-size: 14px; }
  .header button {
    border: 0;
    border-radius: 999px;
    padding: 6px 9px;
    background: #edf2f7;
    color: #17202a;
    cursor: pointer;
    font: 700 12px system-ui, sans-serif;
  }
  .content { padding: 14px; }
  .content h2 { margin: 2px 0 8px; font-size: 24px; line-height: 1.1; letter-spacing: -.02em; }
  .content h3 { margin: 14px 0 6px; font-size: 12px; line-height: 1.25; text-transform: uppercase; letter-spacing: .06em; }
  .eyebrow { margin: 0 0 6px; color: #4f46e5; font-size: 11px; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; }
  .meta { color: #687386; font-size: 12px; }
  .words { display: grid; gap: 7px; margin: 8px 0; padding: 0; list-style: none; }
  .words li { padding-bottom: 7px; border-bottom: 1px solid #edf1f5; }
  .words strong { display: block; font-size: 13px; letter-spacing: .04em; }
  .words small { display: block; margin-top: 2px; color: #687386; font-size: 11px; line-height: 1.35; }
  pre { overflow: auto; padding: 8px; border-radius: 8px; background: #f3f5f7; font-size: 12px; }
  details { margin-top: 10px; }
  summary { cursor: pointer; color: #315fbd; font-weight: 700; }
  .loading, .error { margin: 0; padding: 10px; border-radius: 10px; }
  .loading { background: #f1f5f9; color: #526071; }
  .error { background: #fff1f2; color: #be123c; }
`;

function nodesFromHtml(html: string): Node[] {
  const parsed = new DOMParser().parseFromString(html, 'text/html');
  return Array.from(parsed.body.childNodes);
}

function statusParagraph(
  className: string,
  message: string
): HTMLParagraphElement {
  const paragraph = document.createElement('p');
  paragraph.className = className;
  paragraph.textContent = message;
  return paragraph;
}

function gameTitle(game: GameName): string {
  if (game === 'wordle') return 'Wordle Companion';
  if (game === 'strands') return 'Strands Companion';
  return 'Connections Companion';
}

export function mountCompanionPanel(game: GameName): HTMLElement {
  document.getElementById(HOST_ID)?.remove();
  const host = document.createElement('div');
  host.id = HOST_ID;
  host.style.cssText =
    'all:initial;position:fixed;top:20px;right:20px;z-index:2147483647;display:block';
  const shadow = host.attachShadow({ mode: 'open' });
  const iconUrl =
    typeof chrome === 'undefined'
      ? 'icons/icon-128.png'
      : chrome.runtime.getURL('icons/icon-128.png');
  const style = document.createElement('style');
  style.textContent = PANEL_CSS;
  shadow.replaceChildren(
    style,
    ...nodesFromHtml(`
      <button class="launcher" type="button" aria-label="Open NYT Games Companion"><img src="${iconUrl}" alt="" /></button>
      <section class="panel" hidden aria-label="${escapeHtml(gameTitle(game))}">
        <header class="header">
          <strong>${escapeHtml(gameTitle(game))}</strong>
          <button type="button" data-action="reload" aria-label="Reload answers">↻</button>
          <button type="button" data-action="close" aria-label="Close companion">×</button>
        </header>
        <div class="content"></div>
      </section>`)
  );
  shadow
    .querySelector<HTMLElement>('.content')
    ?.replaceChildren(
      statusParagraph('loading', 'Open the companion to load today’s puzzle.')
    );

  const launcher = shadow.querySelector<HTMLButtonElement>('.launcher')!;
  const panel = shadow.querySelector<HTMLElement>('.panel')!;
  const content = shadow.querySelector<HTMLElement>('.content')!;
  let loaded = false;
  let loading: Promise<void> | null = null;

  async function load(): Promise<void> {
    if (loading) return loading;
    content.replaceChildren(
      statusParagraph('loading', 'Loading puzzle answers and definitions…')
    );
    loading = (async () => {
      try {
        const response = await sendMessage({
          type: 'load-game',
          game,
          date: todayIsoDate(),
        });
        if (!response?.ok || !response.payload)
          throw new Error(response?.error ?? 'Unable to load puzzle');
        content.replaceChildren(
          ...nodesFromHtml(renderGamePayload(response.payload))
        );
        loaded = true;
      } catch (error) {
        content.replaceChildren(
          statusParagraph(
            'error',
            error instanceof Error ? error.message : String(error)
          )
        );
      } finally {
        loading = null;
      }
    })();
    return loading;
  }

  launcher.addEventListener('click', () => {
    launcher.hidden = true;
    panel.hidden = false;
    if (!loaded) void load();
  });
  panel.addEventListener('click', (event) => {
    const action = (event.target as HTMLElement).closest<HTMLButtonElement>(
      'button'
    )?.dataset.action;
    if (action === 'close') {
      panel.hidden = true;
      launcher.hidden = false;
    }
    if (action === 'reload') {
      loaded = false;
      void load();
    }
  });

  document.documentElement.appendChild(host);
  return host;
}

export const boot = (url: string = location.href): HTMLElement | null => {
  const game = gameFromUrl(url);
  if (!game) return null;
  return mountCompanionPanel(game);
};

void boot();
