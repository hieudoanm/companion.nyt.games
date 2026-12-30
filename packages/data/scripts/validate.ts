import { readFileSync } from 'node:fs';

interface WordsDoc {
  query: { limit: string; page: number };
  results: { total: number; data: string[] };
}

const raw = readFileSync(new URL('../src/words.json', import.meta.url), 'utf8');
const doc = JSON.parse(raw) as WordsDoc;

const errors: string[] = [];
const data = doc.results.data;

if (!Array.isArray(data)) errors.push('results.data is not an array');
if (data.length !== doc.results.total)
  errors.push(`data length ${data.length} != total ${doc.results.total}`);

const seen = new Set<string>();
let duplicates = 0;
let outOfOrder = 0;
for (let i = 0; i < data.length; i++) {
  const word = data[i];
  if (typeof word !== 'string' || word.length === 0)
    errors.push(`entry ${i} is not a non-empty string`);
  if (seen.has(word)) duplicates++;
  seen.add(word);
  if (i > 0 && data[i - 1] > word) outOfOrder++;
}

const fiveLetter = data.filter((w) => /^[a-z]{5}$/.test(w)).length;

console.log(
  JSON.stringify({ entries: data.length, duplicates, outOfOrder, fiveLetter }, null, 2)
);

if (errors.length > 0) {
  for (const error of errors) console.error(`ERROR: ${error}`);
  process.exit(1);
}
console.log('valid');
