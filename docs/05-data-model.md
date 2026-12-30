# 05 — Data model

All state in `storage.local`, versioned by a schema key.

## Entities

- **Result** — one completed (or failed) daily puzzle: game id, date key (NYT
  daily date), outcome, guess count or time, timestamp recorded
- **Streak** — derived per game: current run length, best run, last-played date
  key
- **Stats** — derived aggregates per game: played, won, win rate, guess
  distribution (Wordle), average time (Mini)

## Invariants

- Results are keyed by game + NYT daily date — replays never double-count
- Streaks are derived, never stored — recomputed from results
- Schema version bump requires a migration; user data is never dropped
