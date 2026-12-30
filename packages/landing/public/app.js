const gamesEl = document.querySelector('#games');
const statusEl = document.querySelector('#status');
const dateInput = document.querySelector('#date');
const dateForm = document.querySelector('#date-form');
const wordsStatusEl = document.querySelector('#words-status');
const defineForm = document.querySelector('#define-form');
const defineInput = document.querySelector('#define-input');
const definitionResult = document.querySelector('#definition-result');

function todayIsoDate() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function definitionFor(definitions, word) {
  const entry = definitions?.[word.toLowerCase()];
  const definition = entry?.results?.find((result) => result.definition)?.definition;
  return definition ?? entry?.error ?? 'No definition found';
}

function wordItem(word, definition) {
  return `<li><strong>${escapeHtml(word)}</strong><small>${escapeHtml(definition)}</small></li>`;
}

function renderGames(payload) {
  const { wordle, strands, connections, definitions } = payload;
  const wordleDefinition = definitionFor(definitions, wordle.solution);
  const strandsWords = [...strands.themeWords, strands.spangram];
  gamesEl.innerHTML = `
    <article class="panel game-card wordle">
      <p class="eyebrow">Wordle</p>
      <h2>Today’s word</h2>
      <span class="answer">${escapeHtml(wordle.solution.toUpperCase())}</span>
      <p class="muted">${escapeHtml(wordleDefinition)}</p>
      <p class="muted">Puzzle #${escapeHtml(wordle.days_since_launch ?? wordle.id)} · Editor: ${escapeHtml(wordle.editor ?? 'Unknown')}</p>
      <details><summary>Raw puzzle data</summary><pre>${escapeHtml(JSON.stringify(wordle, null, 2))}</pre></details>
    </article>

    <article class="panel game-card strands">
      <p class="eyebrow">Strands</p>
      <h2>${escapeHtml(strands.clue)}</h2>
      <p class="muted">Spangram: <strong>${escapeHtml(strands.spangram)}</strong></p>
      <ul class="word-list">
        ${strandsWords.map((word) => wordItem(word, definitionFor(definitions, word))).join('')}
      </ul>
      <details><summary>Starting board</summary><pre>${escapeHtml(strands.startingBoard.join('\n'))}</pre></details>
    </article>

    <article class="panel game-card connections">
      <p class="eyebrow">Connections</p>
      <h2>16 words, 4 categories</h2>
      ${connections.categories
        .map(
          (category) => `
        <section class="category">
          <h3>${escapeHtml(category.title)}</h3>
          <ul class="word-list">
            ${category.cards
              .slice()
              .sort((a, b) => a.position - b.position)
              .map((card) => wordItem(card.content, definitionFor(definitions, card.content)))
              .join('')}
          </ul>
        </section>`,
        )
        .join('')}
    </article>`;
}

async function fetchJson(url) {
  const response = await fetch(url);
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error ?? `Request failed (${response.status})`);
  return payload;
}

async function loadGames() {
  const date = dateInput.value || todayIsoDate();
  statusEl.textContent = `Loading puzzles for ${date}…`;
  statusEl.classList.remove('error');
  gamesEl.innerHTML = '';
  try {
    const payload = await fetchJson(`/api/games?date=${encodeURIComponent(date)}`);
    renderGames(payload);
    statusEl.textContent = `Loaded puzzles for ${date}. Spoilers are visible below.`;
  } catch (error) {
    statusEl.textContent = error.message;
    statusEl.classList.add('error');
  }
}

async function updateWordsStatus(url = '/api/words') {
  wordsStatusEl.textContent = 'Checking local word list…';
  try {
    const payload = await fetchJson(url);
    if (!payload.exists) {
      wordsStatusEl.textContent = 'No local word list yet.';
      return;
    }
    wordsStatusEl.textContent = `${Number(payload.count).toLocaleString()} words stored in ${payload.file}. Last fetched ${new Date(payload.fetchedAt).toLocaleString()}.`;
  } catch (error) {
    wordsStatusEl.textContent = error.message;
  }
}

dateForm.addEventListener('submit', (event) => {
  event.preventDefault();
  loadGames();
});

document
  .querySelector('#download-words')
  .addEventListener('click', () => updateWordsStatus('/api/words?download=1'));
document
  .querySelector('#refresh-words')
  .addEventListener('click', () => updateWordsStatus('/api/words?refresh=1'));

defineForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const word = defineInput.value.trim();
  if (!word) return;
  definitionResult.textContent = `Looking up ${word}…`;
  try {
    const payload = await fetchJson(`/api/define?word=${encodeURIComponent(word)}`);
    definitionResult.textContent = JSON.stringify(payload, null, 2);
  } catch (error) {
    definitionResult.textContent = error.message;
  }
});

dateInput.value = todayIsoDate();
loadGames();
updateWordsStatus();
