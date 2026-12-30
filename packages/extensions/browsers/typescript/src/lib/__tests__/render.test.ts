import { describe, expect, it } from 'vitest';
import { renderConnections, renderStrands, renderWordle } from '@/lib/render';
import type { ConnectionsPuzzle, StrandsPuzzle, WordlePuzzle } from '@/lib/api';

const definitions = {
  imply: { word: 'imply', results: [{ definition: 'have as a logical consequence' }] },
  virtue: { word: 'virtue', results: [{ definition: 'moral excellence' }] },
  cherry: { word: 'cherry', results: [{ definition: 'a red fruit' }] }
};

describe('renderers', () => {
  it('renders the Wordle answer and definition', () => {
    const puzzle = { solution: 'imply', id: 1, days_since_launch: 2019, editor: 'Tracy Bennett' } as WordlePuzzle;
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
      startingBoard: ['ABC']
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
          cards: [{ content: 'CHERRY', position: 0 }]
        }
      ]
    } as ConnectionsPuzzle;
    const html = renderConnections(puzzle, definitions);
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain('a red fruit');
  });
});
