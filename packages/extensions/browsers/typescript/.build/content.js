"use strict";
(() => {
  // src/content/pages.ts
  var NYT_HOST = "www.nytimes.com";
  function normalizedGamePath(pathname) {
    const path = pathname.replace(/\/+$/, "") || "/";
    return path === "/games/wordle/index.html" ? "/games/wordle" : path;
  }
  function gameFromUrl(url) {
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      return null;
    }
    if (parsed.protocol !== "https:" || parsed.hostname !== NYT_HOST) return null;
    const path = normalizedGamePath(parsed.pathname);
    if (path === "/games/wordle") return "wordle";
    if (path === "/games/connections") return "connections";
    if (path === "/games/strands") return "strands";
    return null;
  }

  // src/lib/api.ts
  function todayIsoDate(now = /* @__PURE__ */ new Date()) {
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }
  function normalizeWord(word) {
    return word.trim().toLowerCase().replace(/\s+/g, " ");
  }
  function firstDefinition(definition) {
    const first = definition?.results?.find((result) => result.definition)?.definition;
    return first ?? definition?.error ?? "No definition found";
  }

  // src/lib/render.ts
  function escapeHtml(value) {
    return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;");
  }
  function definitionText(definitions, word) {
    return firstDefinition(definitions[normalizeWord(word)]);
  }
  function definedWord(word, definitions) {
    return `<li><strong>${escapeHtml(word)}</strong><small>${escapeHtml(definitionText(definitions, word))}</small></li>`;
  }
  function renderWordle(puzzle, definitions) {
    return `
    <section class="game-wordle">
      <p class="eyebrow">Wordle</p>
      <h2>${escapeHtml(puzzle.solution.toUpperCase())}</h2>
      <p>${escapeHtml(definitionText(definitions, puzzle.solution))}</p>
      <p class="meta">Puzzle #${escapeHtml(puzzle.days_since_launch ?? puzzle.id)} \xB7 ${escapeHtml(puzzle.editor ?? "Unknown editor")}</p>
    </section>`;
  }
  function renderStrands(puzzle, definitions) {
    const words = [...puzzle.themeWords, puzzle.spangram];
    return `
    <section class="game-strands">
      <p class="eyebrow">Strands</p>
      <h2>${escapeHtml(puzzle.clue)}</h2>
      <p class="meta">Spangram: <strong>${escapeHtml(puzzle.spangram)}</strong></p>
      <ul class="words">${words.map((word) => definedWord(word, definitions)).join("")}</ul>
      <details><summary>Starting board</summary><pre>${escapeHtml(puzzle.startingBoard.join("\n"))}</pre></details>
    </section>`;
  }
  function renderConnections(puzzle, definitions) {
    return `
    <section class="game-connections">
      <p class="eyebrow">Connections</p>
      <h2>16 words, 4 categories</h2>
      ${puzzle.categories.map(
      (category) => `
            <section class="category">
              <h3>${escapeHtml(category.title)}</h3>
              <ul class="words">
                ${category.cards.slice().sort((a, b) => a.position - b.position).map((card) => definedWord(card.content, definitions)).join("")}
              </ul>
            </section>`
    ).join("")}
    </section>`;
  }
  function renderGamePayload(payload) {
    if (payload.game === "wordle") return renderWordle(payload.puzzle, payload.definitions);
    if (payload.game === "strands") return renderStrands(payload.puzzle, payload.definitions);
    return renderConnections(payload.puzzle, payload.definitions);
  }

  // src/content/index.ts
  var HOST_ID = "nyt-games-companion-panel";
  function sendMessage(message) {
    const browserRuntime = globalThis.browser?.runtime;
    if (browserRuntime) return browserRuntime.sendMessage(message);
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage(message, (response) => {
        const error = chrome.runtime.lastError;
        if (error) reject(new Error(error.message));
        else resolve(response);
      });
    });
  }
  var PANEL_CSS = `
  * { box-sizing: border-box; }
  .launcher {
    width: 46px;
    height: 46px;
    padding: 0;
    border: 0;
    border-radius: 12px;
    background: transparent;
    cursor: pointer;
  }
  .launcher img {
    display: block;
    width: 46px;
    height: 46px;
    border-radius: 12px;
    box-shadow: 0 10px 28px rgba(0,0,0,.3);
  }
  .panel {
    width: min(390px, calc(100vw - 32px));
    max-height: min(680px, calc(100vh - 32px));
    overflow: auto;
    border: 1px solid #dbe2ea;
    border-radius: 18px;
    background: rgba(255,255,255,.98);
    color: #17202a;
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
    border-bottom: 1px solid #e6ebf1;
    background: rgba(255,255,255,.96);
    backdrop-filter: blur(10px);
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
  function nodesFromHtml(html) {
    const parsed = new DOMParser().parseFromString(html, "text/html");
    return Array.from(parsed.body.childNodes);
  }
  function statusParagraph(className, message) {
    const paragraph = document.createElement("p");
    paragraph.className = className;
    paragraph.textContent = message;
    return paragraph;
  }
  function gameTitle(game) {
    if (game === "wordle") return "Wordle Companion";
    if (game === "strands") return "Strands Companion";
    return "Connections Companion";
  }
  function mountCompanionPanel(game) {
    document.getElementById(HOST_ID)?.remove();
    const host = document.createElement("div");
    host.id = HOST_ID;
    host.style.cssText = "all:initial;position:fixed;right:16px;bottom:16px;z-index:2147483647;display:block";
    const shadow = host.attachShadow({ mode: "open" });
    const iconUrl = typeof chrome === "undefined" ? "icons/icon-128.png" : chrome.runtime.getURL("icons/icon-128.png");
    shadow.replaceChildren(
      ...nodesFromHtml(`
      <style>${PANEL_CSS}</style>
      <button class="launcher" type="button" aria-label="Open NYT Games Companion"><img src="${iconUrl}" alt="" /></button>
      <section class="panel" hidden aria-label="${escapeHtml(gameTitle(game))}">
        <header class="header">
          <strong>${escapeHtml(gameTitle(game))}</strong>
          <button type="button" data-action="reload" aria-label="Reload answers">\u21BB</button>
          <button type="button" data-action="close" aria-label="Close companion">\xD7</button>
        </header>
        <div class="content"></div>
      </section>`)
    );
    shadow.querySelector(".content")?.replaceChildren(
      statusParagraph("loading", "Open the companion to load today\u2019s puzzle.")
    );
    const launcher = shadow.querySelector(".launcher");
    const panel = shadow.querySelector(".panel");
    const content = shadow.querySelector(".content");
    let loaded = false;
    let loading = null;
    async function load() {
      if (loading) return loading;
      content.replaceChildren(statusParagraph("loading", "Loading puzzle answers and definitions\u2026"));
      loading = (async () => {
        try {
          const response = await sendMessage({ type: "load-game", game, date: todayIsoDate() });
          if (!response?.ok || !response.payload) throw new Error(response?.error ?? "Unable to load puzzle");
          content.replaceChildren(...nodesFromHtml(renderGamePayload(response.payload)));
          loaded = true;
        } catch (error) {
          content.replaceChildren(statusParagraph("error", error instanceof Error ? error.message : String(error)));
        } finally {
          loading = null;
        }
      })();
      return loading;
    }
    launcher.addEventListener("click", () => {
      launcher.hidden = true;
      panel.hidden = false;
      if (!loaded) void load();
    });
    panel.addEventListener("click", (event) => {
      const action = event.target.closest("button")?.dataset.action;
      if (action === "close") {
        panel.hidden = true;
        launcher.hidden = false;
      }
      if (action === "reload") {
        loaded = false;
        void load();
      }
    });
    document.documentElement.appendChild(host);
    return host;
  }
  var boot = (url = location.href) => {
    const game = gameFromUrl(url);
    if (!game) return null;
    return mountCompanionPanel(game);
  };
  void boot();
})();
//# sourceMappingURL=content.js.map
