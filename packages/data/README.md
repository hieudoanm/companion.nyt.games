# @@companion.nyt.games/workspace/data

WordsAPI data for the NYT Games Companion.

- `src/words.json` — raw master dictionary response shaped as `{ query, results: { total, data } }`.
- `src/wordle-words.json` — sorted lowercase a–z five-letter words distilled from the master list.

```sh
pnpm validate
pnpm export:wordle
```

The raw dataset includes punctuation, digits, and multi-word phrases. Consumers must filter it rather than assuming clean single words.
