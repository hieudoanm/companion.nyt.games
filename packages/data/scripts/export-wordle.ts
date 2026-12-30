import { readFileSync, writeFileSync } from 'node:fs';

interface WordsDoc {
  results: { data: string[] };
}

const raw = readFileSync(new URL('../src/words.json', import.meta.url), 'utf8');
const doc = JSON.parse(raw) as WordsDoc;

const words = doc.results.data.filter((w) => /^[a-z]{5}$/.test(w)).sort();

writeFileSync(
  new URL('../src/wordle-words.json', import.meta.url),
  JSON.stringify(words) + '\n'
);
console.log(`exported ${words.length} five-letter words -> src/wordle-words.json`);
