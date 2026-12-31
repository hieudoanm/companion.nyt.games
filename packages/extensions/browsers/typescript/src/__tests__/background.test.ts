import { beforeAll, describe, expect, it, vi } from 'vitest';

const apiMocks = vi.hoisted(() => ({
  fetchAllWords: vi.fn(),
  fetchDefinition: vi.fn(),
  loadGame: vi.fn(),
  todayIsoDate: vi.fn(() => '2026-12-29'),
}));

vi.mock('@/lib/api', () => apiMocks);

type Listener = (
  message: Record<string, unknown>,
  sender: unknown,
  sendResponse: (response: unknown) => void
) => boolean;

let listener: Listener | undefined;

beforeAll(async () => {
  vi.stubGlobal('chrome', {
    runtime: {
      onMessage: {
        addListener: vi.fn((candidate: Listener) => {
          listener = candidate;
        }),
      },
    },
  });
  await import('@/background');
});

async function invoke(message: Record<string, unknown>) {
  expect(listener).toBeDefined();
  const sendResponse = vi.fn();
  expect(listener!(message, {}, sendResponse)).toBe(true);
  await vi.waitFor(() => expect(sendResponse).toHaveBeenCalled());
  return sendResponse.mock.calls[0][0] as {
    ok: boolean;
    payload?: unknown;
    error?: string;
  };
}

describe('background message listener', () => {
  it('loads a game with an explicit date', async () => {
    const payload = { game: 'wordle' };
    apiMocks.loadGame.mockResolvedValueOnce(payload);
    await expect(
      invoke({ type: 'load-game', game: 'wordle', date: '2026-12-01' })
    ).resolves.toEqual({ ok: true, payload });
    expect(apiMocks.loadGame).toHaveBeenCalledWith('wordle', '2026-12-01');
  });

  it('uses today when the load-game date is absent', async () => {
    apiMocks.loadGame.mockResolvedValueOnce({ game: 'strands' });
    await invoke({ type: 'load-game', game: 'strands' });
    expect(apiMocks.loadGame).toHaveBeenCalledWith('strands', '2026-12-29');
  });

  it('defines a word and coerces missing input to an empty string', async () => {
    apiMocks.fetchDefinition.mockResolvedValue({ word: 'imply' });
    await expect(
      invoke({ type: 'define', word: 'imply' })
    ).resolves.toMatchObject({
      ok: true,
    });
    await invoke({ type: 'define' });
    expect(apiMocks.fetchDefinition).toHaveBeenNthCalledWith(1, 'imply');
    expect(apiMocks.fetchDefinition).toHaveBeenNthCalledWith(2, '');
  });

  it('returns all words', async () => {
    const payload = { results: { total: 1, data: ['imply'] } };
    apiMocks.fetchAllWords.mockResolvedValueOnce(payload);
    await expect(invoke({ type: 'all-words' })).resolves.toEqual({
      ok: true,
      payload,
    });
  });

  it('reports unknown messages and handler failures', async () => {
    await expect(invoke({ type: 'other' })).resolves.toEqual({
      ok: false,
      error: 'Unknown companion message: other',
    });

    apiMocks.loadGame.mockRejectedValueOnce(new Error('network down'));
    await expect(
      invoke({ type: 'load-game', game: 'wordle' })
    ).resolves.toEqual({ ok: false, error: 'network down' });

    apiMocks.fetchDefinition.mockRejectedValueOnce('plain failure');
    await expect(invoke({ type: 'define', word: 'imply' })).resolves.toEqual({
      ok: false,
      error: 'plain failure',
    });
  });
});
