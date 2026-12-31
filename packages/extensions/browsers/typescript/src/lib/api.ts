export const WORDS_API_WHEN = '2026-12-29T23:15:33.676Z';
export const WORDS_API_ENCRYPTED =
  '8cfdb18ce723919be89807bdec58bfbcaeb32e0936f891b8';

export type GameName = 'wordle' | 'strands' | 'connections';

export interface WordlePuzzle {
  id: number;
  solution: string;
  print_date: string;
  days_since_launch?: number;
  editor?: string;
}

export interface StrandsPuzzle {
  status: string;
  id: number;
  printDate: string;
  themeWords: string[];
  editor?: string;
  constructors?: string;
  spangram: string;
  clue: string;
  startingBoard: string[];
  solutions?: string[];
}

export interface ConnectionsCard {
  content: string;
  position: number;
}

export interface ConnectionsCategory {
  title: string;
  cards: ConnectionsCard[];
}

export interface ConnectionsPuzzle {
  status: string;
  id: number;
  print_date: string;
  editor?: string;
  categories: ConnectionsCategory[];
  stream?: string;
  tags?: string[];
}

export interface WordsApiResult {
  definition?: string;
  partOfSpeech?: string;
  synonyms?: string[];
  typeOf?: string[];
  inCategory?: string[];
  examples?: string[];
  [key: string]: unknown;
}

export interface WordsApiDefinition {
  word: string;
  results?: WordsApiResult[];
  syllables?: {
    count: number;
    list: string[];
  };
  pronunciation?: unknown;
  frequency?: number;
  notFound?: boolean;
  error?: string;
}

export interface WordsApiWordList {
  query?: Record<string, unknown>;
  results: {
    total: number;
    data: string[];
  };
}

export type DefinitionMap = Record<string, WordsApiDefinition>;

export interface GamePayload {
  game: GameName;
  date: string;
  puzzle: WordlePuzzle | StrandsPuzzle | ConnectionsPuzzle;
  definitions: DefinitionMap;
}

export interface AllGamesPayload {
  date: string;
  wordle: WordlePuzzle;
  strands: StrandsPuzzle;
  connections: ConnectionsPuzzle;
  definitions: DefinitionMap;
}

export function todayIsoDate(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function normalizeWord(word: string): string {
  return word.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function nytGameUrl(game: GameName, date: string): string {
  return `https://www.nytimes.com/svc/${game}/v2/${date}.json`;
}

export function wordsApiUrl(
  path = '',
  query: Record<string, string> = {}
): string {
  const url = new URL(`https://www.wordsapi.com/mashape/words${path}`);
  url.searchParams.set('when', WORDS_API_WHEN);
  url.searchParams.set('encrypted', WORDS_API_ENCRYPTED);
  for (const [key, value] of Object.entries(query))
    url.searchParams.set(key, value);
  return url.toString();
}

export function allWordsUrl(limit = 1_000_000): string {
  return wordsApiUrl('', { limit: String(limit) });
}

export function definitionUrl(word: string): string {
  return wordsApiUrl(`/${encodeURIComponent(normalizeWord(word))}`);
}

async function fetchJson<T>(input: string | URL): Promise<T> {
  const response = await fetch(input, {
    headers: {
      accept: 'application/json',
    },
  });
  if (!response.ok) {
    const url = typeof input === 'string' ? input : input.toString();
    throw new Error(`Request failed (${response.status}) for ${url}`);
  }
  return response.json() as Promise<T>;
}

export function fetchWordle(date = todayIsoDate()): Promise<WordlePuzzle> {
  return fetchJson<WordlePuzzle>(nytGameUrl('wordle', date));
}

export function fetchStrands(date = todayIsoDate()): Promise<StrandsPuzzle> {
  return fetchJson<StrandsPuzzle>(nytGameUrl('strands', date));
}

export function fetchConnections(
  date = todayIsoDate()
): Promise<ConnectionsPuzzle> {
  return fetchJson<ConnectionsPuzzle>(nytGameUrl('connections', date));
}

export function fetchNytGame(game: GameName, date = todayIsoDate()) {
  if (game === 'wordle') return fetchWordle(date);
  if (game === 'strands') return fetchStrands(date);
  return fetchConnections(date);
}

export async function fetchDefinition(
  word: string
): Promise<WordsApiDefinition> {
  const normalized = normalizeWord(word);
  const response = await fetch(definitionUrl(normalized), {
    headers: {
      accept: 'application/json',
    },
  });
  if (response.status === 404) {
    return {
      word: normalized,
      results: [],
      notFound: true,
      error: 'No WordsAPI definition found',
    };
  }
  if (!response.ok) {
    throw new Error(
      `WordsAPI definition request failed (${response.status}) for ${normalized}`
    );
  }
  return response.json() as Promise<WordsApiDefinition>;
}

export async function fetchAllWords(
  limit = 1_000_000
): Promise<WordsApiWordList> {
  const payload = await fetchJson<WordsApiWordList>(allWordsUrl(limit));
  return {
    query: payload.query,
    results: {
      total: payload.results?.total ?? payload.results?.data?.length ?? 0,
      data: payload.results?.data ?? [],
    },
  };
}

export function connectionsWords(puzzle: ConnectionsPuzzle): string[] {
  return puzzle.categories
    .flatMap((category) => category.cards)
    .sort((a, b) => a.position - b.position)
    .map((card) => card.content);
}

export function strandsAnswerWords(puzzle: StrandsPuzzle): string[] {
  return [...puzzle.themeWords, puzzle.spangram];
}

export function firstDefinition(
  definition: WordsApiDefinition | undefined
): string {
  const first = definition?.results?.find(
    (result) => result.definition
  )?.definition;
  return first ?? definition?.error ?? 'No definition found';
}

export async function mapWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  mapper: (item: T) => Promise<R>
): Promise<R[]> {
  const output: R[] = new Array(items.length);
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

export async function definitionsFor(words: string[]): Promise<DefinitionMap> {
  const unique = [...new Set(words.map(normalizeWord))];
  const definitions = await mapWithConcurrency(unique, 4, fetchDefinition);
  return Object.fromEntries(
    definitions.map((definition) => [definition.word, definition])
  );
}

function answerWordsFor(
  game: GameName,
  puzzle: WordlePuzzle | StrandsPuzzle | ConnectionsPuzzle
): string[] {
  if (game === 'wordle') return [(puzzle as WordlePuzzle).solution];
  if (game === 'strands') return strandsAnswerWords(puzzle as StrandsPuzzle);
  return connectionsWords(puzzle as ConnectionsPuzzle);
}

export async function loadGame(
  game: GameName,
  date = todayIsoDate()
): Promise<GamePayload> {
  const puzzle = await fetchNytGame(game, date);
  const definitions = await definitionsFor(answerWordsFor(game, puzzle));
  return { game, date, puzzle, definitions };
}

export async function loadAllGames(
  date = todayIsoDate()
): Promise<AllGamesPayload> {
  const [wordle, strands, connections] = await Promise.all([
    fetchWordle(date),
    fetchStrands(date),
    fetchConnections(date),
  ]);
  const definitions = await definitionsFor([
    wordle.solution,
    ...strandsAnswerWords(strands),
    ...connectionsWords(connections),
  ]);
  return { date, wordle, strands, connections, definitions };
}
