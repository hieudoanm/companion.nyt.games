import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const apiMocks = vi.hoisted(() => ({
  definitionsFor: vi.fn(),
  fetchAllWords: vi.fn(),
  fetchConnections: vi.fn(),
  fetchDefinition: vi.fn(),
  fetchStrands: vi.fn(),
  fetchWordle: vi.fn(),
  loadAllGames: vi.fn(),
}));

vi.mock('@/lib/api', async (importActual) => {
  const actual = await importActual<typeof import('@/lib/api')>();
  return {
    ...actual,
    definitionsFor: apiMocks.definitionsFor,
    fetchAllWords: apiMocks.fetchAllWords,
    fetchConnections: apiMocks.fetchConnections,
    fetchDefinition: apiMocks.fetchDefinition,
    fetchStrands: apiMocks.fetchStrands,
    fetchWordle: apiMocks.fetchWordle,
    loadAllGames: apiMocks.loadAllGames,
    todayIsoDate: () => '2026-12-29',
  };
});

import { main } from '@/cli';

const wordle = {
  id: 1,
  solution: 'imply',
  print_date: '2026-12-29',
};
const strands = {
  status: 'OK',
  id: 2,
  printDate: '2026-12-29',
  themeWords: ['VIRTUE'],
  spangram: 'MORALFIBER',
  clue: 'The good stuff',
  startingBoard: ['ABC'],
};
const connections = {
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
const definitions = {
  imply: { word: 'imply', results: [{ definition: 'suggest' }] },
  virtue: { word: 'virtue', results: [{ definition: 'moral excellence' }] },
  moralfiber: { word: 'moralfiber', results: [{ definition: 'character' }] },
  cherry: { word: 'cherry', results: [{ definition: 'a red fruit' }] },
  apple: { word: 'apple', results: [{ definition: 'a round fruit' }] },
};
const allGames = {
  date: '2026-12-29',
  wordle,
  strands,
  connections,
  definitions,
};

let originalArgv: string[];
let logs: string[];
let errors: string[];
let logSpy: ReturnType<typeof vi.spyOn>;
let errorSpy: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  originalArgv = process.argv;
  logs = [];
  errors = [];
  logSpy = vi
    .spyOn(console, 'log')
    .mockImplementation((value = '') => logs.push(String(value)));
  errorSpy = vi
    .spyOn(console, 'error')
    .mockImplementation((value = '') => errors.push(String(value)));
  apiMocks.fetchWordle.mockResolvedValue(wordle);
  apiMocks.fetchStrands.mockResolvedValue(strands);
  apiMocks.fetchConnections.mockResolvedValue(connections);
  apiMocks.fetchDefinition.mockImplementation(async (word: string) => ({
    word: word.trim().toLowerCase(),
    results: [{ definition: 'mock definition' }],
  }));
  apiMocks.definitionsFor.mockImplementation(async (words: string[]) =>
    Object.fromEntries(
      words.map((word) => [
        word.toLowerCase(),
        definitions[word.toLowerCase() as keyof typeof definitions] ?? {
          word: word.toLowerCase(),
          results: [{ definition: 'mock definition' }],
        },
      ])
    )
  );
  apiMocks.loadAllGames.mockResolvedValue(allGames);
  apiMocks.fetchAllWords.mockResolvedValue({
    results: { total: 2, data: ['apple', 'cherry'] },
  });
});

afterEach(() => {
  process.argv = originalArgv;
  logSpy.mockRestore();
  errorSpy.mockRestore();
  vi.clearAllMocks();
});

async function runCli(args: string[]) {
  logs = [];
  process.argv = ['node', 'nyt-companion', ...args];
  await main();
  return logs.join('\n');
}

describe('CLI', () => {
  it('prints usage for help and rejects unknown commands', async () => {
    await expect(runCli(['--help'])).resolves.toContain(
      'nyt-companion today [YYYY-MM-DD] [--json]'
    );
    await expect(runCli(['bogus'])).rejects.toThrow('Unknown command: bogus');
  });

  it('prints definitions in text and JSON modes', async () => {
    await expect(runCli(['define', 'galois', 'theory'])).resolves.toBe(
      'galois theory: mock definition'
    );
    const json = await runCli(['define', 'imply', '--json']);
    expect(JSON.parse(json)).toMatchObject({
      word: 'imply',
      results: [{ definition: 'mock definition' }],
    });
    await expect(runCli(['define'])).rejects.toThrow(
      'define requires a word or phrase'
    );
  });

  it('prints Wordle in text and JSON modes', async () => {
    await expect(runCli(['wordle', '2026-12-01'])).resolves.toBe(
      '2026-12-01: IMPLY — mock definition'
    );
    expect(apiMocks.fetchWordle).toHaveBeenCalledWith('2026-12-01');
    const json = await runCli(['wordle', '--json']);
    expect(JSON.parse(json).wordle).toMatchObject({ solution: 'imply' });
    expect(apiMocks.fetchWordle).toHaveBeenLastCalledWith('2026-12-29');
  });

  it('prints Strands in text and JSON modes', async () => {
    const text = await runCli(['strands', '2026-12-01']);
    expect(text).toContain('2026-12-01: The good stuff');
    expect(text).toContain('Spangram: MORALFIBER');
    const json = await runCli(['strands', '--json']);
    expect(JSON.parse(json).strands).toMatchObject({ spangram: 'MORALFIBER' });
  });

  it('prints Connections in text and JSON modes', async () => {
    const text = await runCli(['connections', '2026-12-01']);
    expect(text).toContain('Fruit');
    expect(text).toContain('CHERRY — a red fruit');
    const json = await runCli(['connections', '--json']);
    expect(JSON.parse(json).connections).toMatchObject({ id: 3 });
  });

  it('prints all games for today in text and JSON modes', async () => {
    const text = await runCli(['today', '2026-12-01']);
    expect(text).toContain('NYT Games Companion — 2026-12-29');
    expect(text).toContain('IMPLY — suggest');
    expect(text).toContain('VIRTUE — moral excellence');
    expect(text).toContain('APPLE — a round fruit');
    expect(apiMocks.loadAllGames).toHaveBeenCalledWith('2026-12-01');

    const json = await runCli(['today', '--json']);
    expect(JSON.parse(json)).toMatchObject({ date: '2026-12-29' });
    expect(apiMocks.loadAllGames).toHaveBeenLastCalledWith('2026-12-29');
  });

  it('downloads the word list to a requested JSON file', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'nyt-companion-'));
    try {
      const output = join(directory, 'nested', 'words.json');
      const text = await runCli(['download-words', output]);
      expect(text).toContain('Stored 2 words');
      expect(JSON.parse(await readFile(output, 'utf8'))).toEqual({
        results: { total: 2, data: ['apple', 'cherry'] },
      });
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });
});
