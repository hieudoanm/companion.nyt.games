"use strict";
(() => {
  // src/lib/api.ts
  var WORDS_API_WHEN = "2026-12-29T23:15:33.676Z";
  var WORDS_API_ENCRYPTED = "8cfdb18ce723919be89807bdec58bfbcaeb32e0936f891b8";
  function todayIsoDate(now = /* @__PURE__ */ new Date()) {
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }
  function normalizeWord(word) {
    return word.trim().toLowerCase().replace(/\s+/g, " ");
  }
  function nytGameUrl(game, date) {
    return `https://www.nytimes.com/svc/${game}/v2/${date}.json`;
  }
  function wordsApiUrl(path = "", query = {}) {
    const url = new URL(`https://www.wordsapi.com/mashape/words${path}`);
    url.searchParams.set("when", WORDS_API_WHEN);
    url.searchParams.set("encrypted", WORDS_API_ENCRYPTED);
    for (const [key, value] of Object.entries(query)) url.searchParams.set(key, value);
    return url.toString();
  }
  function allWordsUrl(limit = 1e6) {
    return wordsApiUrl("", { limit: String(limit) });
  }
  function definitionUrl(word) {
    return wordsApiUrl(`/${encodeURIComponent(normalizeWord(word))}`);
  }
  async function fetchJson(input) {
    const response = await fetch(input, {
      headers: {
        accept: "application/json"
      }
    });
    if (!response.ok) {
      const url = typeof input === "string" ? input : input.toString();
      throw new Error(`Request failed (${response.status}) for ${url}`);
    }
    return response.json();
  }
  function fetchWordle(date = todayIsoDate()) {
    return fetchJson(nytGameUrl("wordle", date));
  }
  function fetchStrands(date = todayIsoDate()) {
    return fetchJson(nytGameUrl("strands", date));
  }
  function fetchConnections(date = todayIsoDate()) {
    return fetchJson(nytGameUrl("connections", date));
  }
  function fetchNytGame(game, date = todayIsoDate()) {
    if (game === "wordle") return fetchWordle(date);
    if (game === "strands") return fetchStrands(date);
    return fetchConnections(date);
  }
  async function fetchDefinition(word) {
    const normalized = normalizeWord(word);
    const response = await fetch(definitionUrl(normalized), {
      headers: {
        accept: "application/json"
      }
    });
    if (response.status === 404) {
      return {
        word: normalized,
        results: [],
        notFound: true,
        error: "No WordsAPI definition found"
      };
    }
    if (!response.ok) {
      throw new Error(`WordsAPI definition request failed (${response.status}) for ${normalized}`);
    }
    return response.json();
  }
  async function fetchAllWords(limit = 1e6) {
    const payload = await fetchJson(allWordsUrl(limit));
    return {
      query: payload.query,
      results: {
        total: payload.results?.total ?? payload.results?.data?.length ?? 0,
        data: payload.results?.data ?? []
      }
    };
  }
  function connectionsWords(puzzle) {
    return puzzle.categories.flatMap((category) => category.cards).sort((a, b) => a.position - b.position).map((card) => card.content);
  }
  function strandsAnswerWords(puzzle) {
    return [...puzzle.themeWords, puzzle.spangram];
  }
  async function mapWithConcurrency(items, concurrency, mapper) {
    const output = new Array(items.length);
    let index = 0;
    await Promise.all(
      Array.from({ length: Math.min(concurrency, items.length) }, async () => {
        while (index < items.length) {
          const current = index++;
          output[current] = await mapper(items[current]);
        }
      })
    );
    return output;
  }
  async function definitionsFor(words) {
    const unique = [...new Set(words.map(normalizeWord))];
    const definitions = await mapWithConcurrency(unique, 4, fetchDefinition);
    return Object.fromEntries(definitions.map((definition) => [definition.word, definition]));
  }
  function answerWordsFor(game, puzzle) {
    if (game === "wordle") return [puzzle.solution];
    if (game === "strands") return strandsAnswerWords(puzzle);
    return connectionsWords(puzzle);
  }
  async function loadGame(game, date = todayIsoDate()) {
    const puzzle = await fetchNytGame(game, date);
    const definitions = await definitionsFor(answerWordsFor(game, puzzle));
    return { game, date, puzzle, definitions };
  }

  // src/background.ts
  function errorMessage(error) {
    return error instanceof Error ? error.message : String(error);
  }
  async function handleMessage(message) {
    if (message.type === "load-game") {
      const game = message.game;
      const date = typeof message.date === "string" ? message.date : todayIsoDate();
      return loadGame(game, date);
    }
    if (message.type === "define") {
      return fetchDefinition(String(message.word ?? ""));
    }
    if (message.type === "all-words") {
      return fetchAllWords();
    }
    throw new Error(`Unknown companion message: ${String(message.type)}`);
  }
  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    handleMessage(message).then((payload) => sendResponse({ ok: true, payload })).catch((error) => sendResponse({ ok: false, error: errorMessage(error) }));
    return true;
  });
})();
//# sourceMappingURL=background.js.map
