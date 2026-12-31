import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  allWordsUrl,
  connectionsWords,
  definitionUrl,
  definitionsFor,
  fetchAllWords,
  fetchConnections,
  fetchDefinition,
  fetchNytGame,
  fetchStrands,
  fetchWordle,
  firstDefinition,
  loadAllGames,
  loadGame,
  mapWithConcurrency,
  normalizeWord,
  nytGameUrl,
  strandsAnswerWords,
  todayIsoDate,
  type ConnectionsPuzzle,
  type StrandsPuzzle,
  type WordlePuzzle,
} from '@/lib/api';

describe('URL helpers', () => {
  it('builds NYT game URLs', () => {
    expect(nytGameUrl('wordle', '2026-12-29')).toBe(
      'https://www.nytimes.com/svc/wordle/v2/2026-12-29.json'
    );
    expect(nytGameUrl('strands', '2026-12-29')).toBe(
      'https://www.nytimes.com/svc/strands/v2/2026-12-29.json'
    );
    expect(nytGameUrl('connections', '2026-12-29')).toBe(
      'https://www.nytimes.com/svc/connections/v2/2026-12-29.json'
    );
  });

  it('builds signed WordsAPI URLs', () => {
    expect(allWordsUrl()).toContain('limit=1000000');
    expect(definitionUrl('Galois   Theory')).toContain(
      '/words/galois%20theory'
    );
  });
});

describe('word helpers', () => {
  it('normalizes case and whitespace', () => {
    expect(normalizeWord('  Galois   THEORY ')).toBe('galois theory');
  });

  it('sorts Connections cards by position', () => {
    const puzzle = {
      categories: [
        {
          title: 'A',
          cards: [
            { content: 'LATE', position: 9 },
            { content: 'EARLY', position: 1 },
          ],
        },
      ],
    } as ConnectionsPuzzle;
    expect(connectionsWords(puzzle)).toEqual(['EARLY', 'LATE']);
  });

  it('combines Strands theme words and spangram', () => {
    const puzzle = {
      themeWords: ['ONE', 'TWO'],
      spangram: 'SPANGRAM',
    } as StrandsPuzzle;
    expect(strandsAnswerWords(puzzle)).toEqual(['ONE', 'TWO', 'SPANGRAM']);
  });

  it('returns the first available definition', () => {
    expect(
      firstDefinition({ word: 'test', results: [{ definition: 'a check' }] })
    ).toBe('a check');
    expect(firstDefinition({ word: 'test', results: [] })).toBe(
      'No definition found'
    );
  });

  it('formats a local ISO date', () => {
    expect(todayIsoDate(new Date(2026, 11, 29))).toBe('2026-12-29');
  });
});

const wordlePuzzle: WordlePuzzle = {
  id: 1,
  solution: 'imply',
  print_date: '2026-12-29',
};
const strandsPuzzle: StrandsPuzzle = {
  status: 'OK',
  id: 2,
  printDate: '2026-12-29',
  themeWords: ['VIRTUE'],
  spangram: 'MORALFIBER',
  clue: 'The good stuff',
  startingBoard: ['ABC'],
};
const connectionsPuzzle: ConnectionsPuzzle = {
  status: 'OK',
  id: 3,
  print_date: '2026-12-29',
  categories: [
    {
      title: 'Fruit',
      cards: [
        { content: 'CHERRY', position: 2 },
        { content: 'APPLE', position: 1 },
      ],
    },
  ],
};

const jsonResponse = (payload: unknown, status = 200) =>
  ({
    ok: status >= 200 && status < 300,
    status,
    json: async () => payload,
  }) as Response;

function installFetchMock() {
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.includes('/svc/wordle/')) return jsonResponse(wordlePuzzle);
    if (url.includes('/svc/strands/')) return jsonResponse(strandsPuzzle);
    if (url.includes('/svc/connections/'))
      return jsonResponse(connectionsPuzzle);
    if (url.includes('wordsapi.com') && url.includes('limit=')) {
      return jsonResponse({ results: { total: 2, data: ['apple', 'cherry'] } });
    }
    if (url.includes('wordsapi.com')) {
      const word = decodeURIComponent(
        url.split('/words/')[1]?.split('?')[0] ?? ''
      );
      return jsonResponse({
        word,
        results: [{ definition: `${word} definition` }],
      });
    }
    throw new Error(`Unexpected fetch: ${url}`);
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('network API helpers', () => {
  it('fetches each NYT game from its typed endpoint', async () => {
    const fetchMock = installFetchMock();
    await expect(fetchWordle('2026-12-29')).resolves.toEqual(wordlePuzzle);
    await expect(fetchStrands('2026-12-29')).resolves.toEqual(strandsPuzzle);
    await expect(fetchConnections('2026-12-29')).resolves.toEqual(
      connectionsPuzzle
    );
    await expect(fetchNytGame('wordle', '2026-12-29')).resolves.toEqual(
      wordlePuzzle
    );
    await expect(fetchNytGame('strands', '2026-12-29')).resolves.toEqual(
      strandsPuzzle
    );
    await expect(fetchNytGame('connections', '2026-12-29')).resolves.toEqual(
      connectionsPuzzle
    );
    expect(String(vi.mocked(fetchMock).mock.calls[0][0])).toContain(
      '/svc/wordle/v2/2026-12-29.json'
    );
  });

  it('raises a useful error for failed puzzle requests', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({}, 503))
    );
    await expect(fetchWordle('2026-12-29')).rejects.toThrow(
      'Request failed (503)'
    );
  });

  it('returns a structured miss for an unknown definition', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({}, 404))
    );
    await expect(fetchDefinition('Missing Word')).resolves.toMatchObject({
      word: 'missing word',
      notFound: true,
      results: [],
    });
  });

  it('raises a useful error for failed definition requests', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({}, 500))
    );
    await expect(fetchDefinition('imply')).rejects.toThrow(
      'WordsAPI definition request failed (500) for imply'
    );
  });

  it('normalizes malformed word-list responses', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({ results: {} }))
    );
    await expect(fetchAllWords()).resolves.toEqual({
      query: undefined,
      results: { total: 0, data: [] },
    });
  });

  it('fetches the complete word list', async () => {
    installFetchMock();
    await expect(fetchAllWords(25)).resolves.toEqual({
      query: undefined,
      results: { total: 2, data: ['apple', 'cherry'] },
    });
  });
});

describe('definition orchestration', () => {
  it('maps work with concurrency while preserving input order', async () => {
    const running: number[] = [];
    let active = 0;
    let peak = 0;
    const output = await mapWithConcurrency(
      [1, 2, 3, 4, 5],
      2,
      async (item) => {
        active += 1;
        peak = Math.max(peak, active);
        running.push(item);
        await new Promise((resolve) => setTimeout(resolve, 6 - item));
        active -= 1;
        return item * 10;
      }
    );
    expect(output).toEqual([10, 20, 30, 40, 50]);
    expect(running).toHaveLength(5);
    expect(peak).toBeLessThanOrEqual(2);
  });

  it('deduplicates normalized words before fetching definitions', async () => {
    const fetchMock = installFetchMock();
    const definitions = await definitionsFor([' Apple ', 'APPLE', 'cherry']);
    expect(Object.keys(definitions)).toEqual(['apple', 'cherry']);
    expect(definitions.apple.results?.[0]?.definition).toBe('apple definition');
    expect(
      fetchMock.mock.calls.filter(([input]) =>
        String(input).includes('wordsapi.com')
      )
    ).toHaveLength(2);
  });

  it('loads each game with definitions for its answer words', async () => {
    installFetchMock();
    const wordle = await loadGame('wordle', '2026-12-29');
    expect(wordle.game).toBe('wordle');
    expect(wordle.definitions.imply).toBeDefined();

    const strands = await loadGame('strands', '2026-12-29');
    expect(strands.definitions.virtue).toBeDefined();
    expect(strands.definitions.moralfiber).toBeDefined();

    const connections = await loadGame('connections', '2026-12-29');
    expect(connections.definitions.apple).toBeDefined();
    expect(connections.definitions.cherry).toBeDefined();
  });

  it('loads all games and merges their definitions', async () => {
    installFetchMock();
    const payload = await loadAllGames('2026-12-29');
    expect(payload.date).toBe('2026-12-29');
    expect(payload.wordle).toEqual(wordlePuzzle);
    expect(payload.strands).toEqual(strandsPuzzle);
    expect(payload.connections).toEqual(connectionsPuzzle);
    expect(Object.keys(payload.definitions)).toEqual(
      expect.arrayContaining([
        'imply',
        'virtue',
        'moralfiber',
        'cherry',
        'apple',
      ])
    );
  });
});
