import { describe, expect, it } from 'vitest';
import {
  allWordsUrl,
  connectionsWords,
  definitionUrl,
  firstDefinition,
  normalizeWord,
  nytGameUrl,
  strandsAnswerWords,
  todayIsoDate,
  type ConnectionsPuzzle,
  type StrandsPuzzle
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
    expect(definitionUrl('Galois   Theory')).toContain('/words/galois%20theory');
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
            { content: 'EARLY', position: 1 }
          ]
        }
      ]
    } as ConnectionsPuzzle;
    expect(connectionsWords(puzzle)).toEqual(['EARLY', 'LATE']);
  });

  it('combines Strands theme words and spangram', () => {
    const puzzle = {
      themeWords: ['ONE', 'TWO'],
      spangram: 'SPANGRAM'
    } as StrandsPuzzle;
    expect(strandsAnswerWords(puzzle)).toEqual(['ONE', 'TWO', 'SPANGRAM']);
  });

  it('returns the first available definition', () => {
    expect(firstDefinition({ word: 'test', results: [{ definition: 'a check' }] })).toBe('a check');
    expect(firstDefinition({ word: 'test', results: [] })).toBe('No definition found');
  });

  it('formats a local ISO date', () => {
    expect(todayIsoDate(new Date(2026, 11, 29))).toBe('2026-12-29');
  });
});
