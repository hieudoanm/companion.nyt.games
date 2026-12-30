# data

Word lists for the NYT Games Companion.

## Contents

- `src/words.json` — the WordsAPI master dictionary (~325k entries), fetched
  from the mashape words endpoint. Shape: `{ query, results: { total, data: string[] } }`.

## Scripts

- `pnpm validate` — checks structure, duplicates, sorting invariants
- `pnpm export:wordle` — distils lowercase a–z five-letter words to
  `src/wordle-words.json` (valid guesses list for Wordle-style validation)

## Notes

The raw dataset includes entries with punctuation, digits and multi-word
phrases — consumers must filter, never assume clean single words.
