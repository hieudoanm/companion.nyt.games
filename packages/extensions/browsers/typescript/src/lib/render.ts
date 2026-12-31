import {
  firstDefinition,
  normalizeWord,
  type ConnectionsPuzzle,
  type DefinitionMap,
  type GamePayload,
  type StrandsPuzzle,
  type WordlePuzzle,
} from './api.js';

export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function definitionText(definitions: DefinitionMap, word: string): string {
  return firstDefinition(definitions[normalizeWord(word)]);
}

function definedWord(word: string, definitions: DefinitionMap): string {
  return `<li><strong>${escapeHtml(word)}</strong><small>${escapeHtml(definitionText(definitions, word))}</small></li>`;
}

export function renderWordle(
  puzzle: WordlePuzzle,
  definitions: DefinitionMap
): string {
  return `
    <section class="game-wordle">
      <p class="eyebrow">Wordle</p>
      <h2>${escapeHtml(puzzle.solution.toUpperCase())}</h2>
      <p>${escapeHtml(definitionText(definitions, puzzle.solution))}</p>
      <p class="meta">Puzzle #${escapeHtml(puzzle.days_since_launch ?? puzzle.id)} · ${escapeHtml(puzzle.editor ?? 'Unknown editor')}</p>
    </section>`;
}

export function renderStrands(
  puzzle: StrandsPuzzle,
  definitions: DefinitionMap
): string {
  const words = [...puzzle.themeWords, puzzle.spangram];
  return `
    <section class="game-strands">
      <p class="eyebrow">Strands</p>
      <h2>${escapeHtml(puzzle.clue)}</h2>
      <p class="meta">Spangram: <strong>${escapeHtml(puzzle.spangram)}</strong></p>
      <ul class="words">${words.map((word) => definedWord(word, definitions)).join('')}</ul>
      <details><summary>Starting board</summary><pre>${escapeHtml(puzzle.startingBoard.join('\n'))}</pre></details>
    </section>`;
}

export function renderConnections(
  puzzle: ConnectionsPuzzle,
  definitions: DefinitionMap
): string {
  return `
    <section class="game-connections">
      <p class="eyebrow">Connections</p>
      <h2>16 words, 4 categories</h2>
      ${puzzle.categories
        .map(
          (category) => `
            <section class="category">
              <h3>${escapeHtml(category.title)}</h3>
              <ul class="words">
                ${category.cards
                  .slice()
                  .sort((a, b) => a.position - b.position)
                  .map((card) => definedWord(card.content, definitions))
                  .join('')}
              </ul>
            </section>`
        )
        .join('')}
    </section>`;
}

export function renderGamePayload(payload: GamePayload): string {
  if (payload.game === 'wordle')
    return renderWordle(payload.puzzle as WordlePuzzle, payload.definitions);
  if (payload.game === 'strands')
    return renderStrands(payload.puzzle as StrandsPuzzle, payload.definitions);
  return renderConnections(
    payload.puzzle as ConnectionsPuzzle,
    payload.definitions
  );
}
