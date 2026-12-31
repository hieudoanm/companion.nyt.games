import { describe, expect, it } from 'vitest';
import {
  escapeHtml,
  renderConnections,
  renderGamePayload,
  renderStrands,
  renderWordle,
} from '@/lib/render';
import type {
  ConnectionsPuzzle,
  GamePayload,
  StrandsPuzzle,
  WordlePuzzle,
} from '@/lib/api';

const definitions = {
  imply: {
    word: 'imply',
    results: [{ definition: 'have as a logical consequence' }],
  },
  virtue: { word: 'virtue', results: [{ definition: 'moral excellence' }] },
  cherry: { word: 'cherry', results: [{ definition: 'a red fruit' }] },
};

describe('renderers', () => {
  it('renders the Wordle answer and definition', () => {
    const puzzle = {
      solution: 'imply',
      id: 1,
      days_since_launch: 2019,
      editor: 'Tracy Bennett',
    } as WordlePuzzle;
    const html = renderWordle(puzzle, definitions);
    expect(html).toContain('IMPLY');
    expect(html).toContain('logical consequence');
    expect(html).toContain('Puzzle #2019');
  });

  it('renders Strands words and spangram', () => {
    const puzzle = {
      clue: 'The good stuff',
      themeWords: ['VIRTUE'],
      spangram: 'MORALFIBER',
      startingBoard: ['ABC'],
    } as StrandsPuzzle;
    const html = renderStrands(puzzle, definitions);
    expect(html).toContain('The good stuff');
    expect(html).toContain('MORALFIBER');
    expect(html).toContain('moral excellence');
  });

  it('escapes rendered puzzle data', () => {
    const puzzle = {
      categories: [
        {
          title: '<script>',
          cards: [{ content: 'CHERRY', position: 0 }],
        },
      ],
    } as ConnectionsPuzzle;
    const html = renderConnections(puzzle, definitions);
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain('a red fruit');
  });
});

describe('renderGamePayload', () => {
  it('dispatches to every game renderer', () => {
    const wordle = {
      game: 'wordle',
      date: '2026-12-29',
      puzzle: { id: 7, solution: 'imply', print_date: '2026-12-29' },
      definitions,
    } as unknown as GamePayload;
    expect(renderGamePayload(wordle)).toContain('game-wordle');

    const strands = {
      game: 'strands',
      date: '2026-12-29',
      puzzle: {
        clue: 'The good stuff',
        themeWords: ['VIRTUE'],
        spangram: 'MORALFIBER',
        startingBoard: ['ABC'],
      },
      definitions,
    } as unknown as GamePayload;
    expect(renderGamePayload(strands)).toContain('game-strands');

    const connections = {
      game: 'connections',
      date: '2026-12-29',
      puzzle: {
        categories: [
          { title: 'Fruit', cards: [{ content: 'CHERRY', position: 1 }] },
        ],
      },
      definitions,
    } as unknown as GamePayload;
    expect(renderGamePayload(connections)).toContain('game-connections');
  });

  it('uses fallback metadata and escapes empty values', () => {
    const puzzle = {
      solution: 'imply',
      id: 42,
      print_date: '2026-12-29',
    } as WordlePuzzle;
    const html = renderWordle(puzzle, {});
    expect(html).toContain('Puzzle #42');
    expect(html).toContain('Unknown editor');
    expect(escapeHtml(null)).toBe('');
    expect(escapeHtml('<a href="x">\'\'')).toBe(
      '&lt;a href=&quot;x&quot;&gt;&#039;&#039;'
    );
  });
});
