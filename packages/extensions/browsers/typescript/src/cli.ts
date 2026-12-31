import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  connectionsWords,
  definitionsFor,
  fetchAllWords,
  fetchConnections,
  fetchDefinition,
  fetchStrands,
  fetchWordle,
  firstDefinition,
  loadAllGames,
  normalizeWord,
  strandsAnswerWords,
  todayIsoDate,
  type AllGamesPayload,
} from './lib/api.js';

function usage(): string {
  return `Usage:
  nyt-companion today [YYYY-MM-DD] [--json]
  nyt-companion wordle [YYYY-MM-DD] [--json]
  nyt-companion strands [YYYY-MM-DD] [--json]
  nyt-companion connections [YYYY-MM-DD] [--json]
  nyt-companion define <word-or-phrase> [--json]
  nyt-companion download-words [output-json-file]

Examples:
  nyt-companion today
  nyt-companion connections 2026-12-29
  nyt-companion define "galois theory"
  nyt-companion download-words packages/data/src/words.json`;
}

function isDate(value: string | undefined): boolean {
  return Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value));
}

function defaultWordsFile(): string {
  const moduleDir = dirname(fileURLToPath(import.meta.url));
  const packageDir = resolve(moduleDir, '..');
  return resolve(packageDir, '../../../data/src/words.json');
}

function definitionText(
  definitions: AllGamesPayload['definitions'],
  word: string
): string {
  return firstDefinition(definitions[normalizeWord(word)]);
}

function printText(payload: AllGamesPayload): void {
  const { wordle, strands, connections, definitions } = payload;
  console.log(`NYT Games Companion — ${payload.date}`);
  console.log('\nWordle');
  console.log(
    `  ${wordle.solution.toUpperCase()} — ${definitionText(definitions, wordle.solution)}`
  );
  console.log('\nStrands');
  console.log(`  Clue: ${strands.clue}`);
  console.log(`  Spangram: ${strands.spangram}`);
  for (const word of strands.themeWords) {
    console.log(`  ${word} — ${definitionText(definitions, word)}`);
  }
  console.log('\nConnections');
  for (const category of connections.categories) {
    console.log(`  ${category.title}`);
    for (const card of [...category.cards].sort(
      (a, b) => a.position - b.position
    )) {
      console.log(
        `    ${card.content} — ${definitionText(definitions, card.content)}`
      );
    }
  }
}

export async function main(): Promise<void> {
  const [command, ...args] = process.argv
    .slice(2)
    .filter((arg) => arg !== '--');
  if (!command || command === '--help' || command === '-h') {
    console.log(usage());
    return;
  }

  const json = args.includes('--json');
  const cleanArgs = args.filter((arg) => arg !== '--json');
  const date = isDate(cleanArgs[0]) ? cleanArgs[0] : todayIsoDate();

  if (command === 'download-words') {
    const requested =
      cleanArgs[0] && !isDate(cleanArgs[0]) ? cleanArgs[0] : defaultWordsFile();
    const output = resolve(requested);
    const words = await fetchAllWords();
    await mkdir(dirname(output), { recursive: true });
    await writeFile(output, `${JSON.stringify(words, null, 2)}\n`, 'utf8');
    console.log(
      `Stored ${words.results.data.length.toLocaleString()} words in ${output}`
    );
    return;
  }

  if (command === 'define') {
    const word = cleanArgs.join(' ');
    if (!word) throw new Error('define requires a word or phrase');
    const definition = await fetchDefinition(word);
    if (json) console.log(JSON.stringify(definition, null, 2));
    else console.log(`${definition.word}: ${firstDefinition(definition)}`);
    return;
  }

  if (command === 'wordle') {
    const wordle = await fetchWordle(date);
    const definition = await fetchDefinition(wordle.solution);
    const payload = { wordle, definition };
    if (json) console.log(JSON.stringify(payload, null, 2));
    else
      console.log(
        `${date}: ${wordle.solution.toUpperCase()} — ${firstDefinition(definition)}`
      );
    return;
  }

  if (command === 'strands') {
    const strands = await fetchStrands(date);
    const definitions = await definitionsFor(strandsAnswerWords(strands));
    const payload = { strands, definitions };
    if (json) console.log(JSON.stringify(payload, null, 2));
    else {
      console.log(`${date}: ${strands.clue}`);
      console.log(`Spangram: ${strands.spangram}`);
      console.log(`Theme words: ${strands.themeWords.join(', ')}`);
    }
    return;
  }

  if (command === 'connections') {
    const connections = await fetchConnections(date);
    const definitions = await definitionsFor(connectionsWords(connections));
    const payload = { connections, definitions };
    if (json) console.log(JSON.stringify(payload, null, 2));
    else {
      console.log(`${date}`);
      for (const category of connections.categories) {
        console.log(category.title);
        for (const card of category.cards) {
          console.log(
            `  ${card.content} — ${definitionText(definitions, card.content)}`
          );
        }
      }
    }
    return;
  }

  if (command === 'today') {
    const payload = await loadAllGames(date);
    if (json) console.log(JSON.stringify(payload, null, 2));
    else printText(payload);
    return;
  }

  throw new Error(`Unknown command: ${command}\n\n${usage()}`);
}

const directRun = process.argv[1]
  ? resolve(process.argv[1]) === fileURLToPath(import.meta.url)
  : false;

if (directRun) {
  void main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
