import {
  fetchAllWords,
  fetchDefinition,
  loadGame,
  todayIsoDate,
  type GameName,
} from './lib/api.js';

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

async function handleMessage(
  message: Record<string, unknown>
): Promise<unknown> {
  if (message.type === 'load-game') {
    const game = message.game as GameName;
    const date =
      typeof message.date === 'string' ? message.date : todayIsoDate();
    return loadGame(game, date);
  }
  if (message.type === 'define') {
    return fetchDefinition(String(message.word ?? ''));
  }
  if (message.type === 'all-words') {
    return fetchAllWords();
  }
  throw new Error(`Unknown companion message: ${String(message.type)}`);
}

chrome.runtime.onMessage.addListener(
  (message: Record<string, unknown>, _sender, sendResponse) => {
    handleMessage(message)
      .then((payload) => sendResponse({ ok: true, payload }))
      .catch((error) =>
        sendResponse({ ok: false, error: errorMessage(error) })
      );
    return true;
  }
);
