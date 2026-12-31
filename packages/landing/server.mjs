import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  fetchConnections,
  fetchDefinition,
  fetchStrands,
  fetchWordle,
  fetchAllWords,
  loadAllGames,
  todayIsoDate,
} from '../extensions/browsers/typescript/dist/lib/api.js';

const port = Number(process.env.PORT ?? 4173);
const packageDir = dirname(fileURLToPath(import.meta.url));
const publicDir = join(packageDir, 'public');
const dataDir = resolve(packageDir, '../data/src');
const wordsFile = join(dataDir, 'words.json');
const cache = new Map();

async function loadGames(date) {
  const key = `games:${date}`;
  if (!cache.has(key)) cache.set(key, await loadAllGames(date));
  return cache.get(key);
}

async function downloadWords() {
  const payload = await fetchAllWords();
  await mkdir(dataDir, { recursive: true });
  await writeFile(wordsFile, `${JSON.stringify(payload)}\n`, 'utf8');
  return payload;
}

async function wordsStatus({ includeWords = false, refresh = false, download = false } = {}) {
  if (refresh || (download && !existsSync(wordsFile))) await downloadWords();
  if (!existsSync(wordsFile)) return { exists: false, file: wordsFile };
  const parsed = JSON.parse(await readFile(wordsFile, 'utf8'));
  const data = parsed.results?.data ?? [];
  if (includeWords) return { exists: true, file: wordsFile, ...parsed };
  return {
    exists: true,
    file: wordsFile,
    query: parsed.query,
    total: parsed.results?.total ?? data.length,
    count: data.length,
    firstWords: data.slice(0, 5),
    lastWords: data.slice(-5),
  };
}

function sendJson(response, status, payload) {
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'access-control-allow-origin': '*',
  });
  response.end(JSON.stringify(payload));
}

function sendError(response, error) {
  const status = error?.status && error.status < 500 ? error.status : 500;
  sendJson(response, status, { error: error instanceof Error ? error.message : String(error) });
}

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

async function serveStatic(response, pathname) {
  const requested = pathname === '/' ? '/index.html' : pathname;
  const filePath = normalize(join(publicDir, requested));
  if (!filePath.startsWith(publicDir)) {
    response.writeHead(403);
    response.end('Forbidden');
    return;
  }
  try {
    const content = await readFile(filePath);
    response.writeHead(200, {
      'content-type': mimeTypes[extname(filePath)] ?? 'application/octet-stream',
      'cache-control': 'no-store',
    });
    response.end(content);
  } catch {
    response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    response.end('Not found');
  }
}

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url ?? '/', `http://${request.headers.host ?? 'localhost'}`);
    const requestedDate = url.searchParams.get('date') ?? '';
    const date = /^\d{4}-\d{2}-\d{2}$/.test(requestedDate) ? requestedDate : todayIsoDate();

    if (url.pathname === '/api/games') {
      sendJson(response, 200, await loadGames(date));
      return;
    }
    if (url.pathname === '/api/wordle') {
      sendJson(response, 200, await fetchWordle(date));
      return;
    }
    if (url.pathname === '/api/strands') {
      sendJson(response, 200, await fetchStrands(date));
      return;
    }
    if (url.pathname === '/api/connections') {
      sendJson(response, 200, await fetchConnections(date));
      return;
    }
    if (url.pathname === '/api/define') {
      const word = url.searchParams.get('word') ?? '';
      if (!word.trim()) throw new Error('Missing word query parameter');
      sendJson(response, 200, await fetchDefinition(word));
      return;
    }
    if (url.pathname === '/api/words') {
      sendJson(
        response,
        200,
        await wordsStatus({
          includeWords: url.searchParams.get('include') === '1',
          refresh: url.searchParams.get('refresh') === '1',
          download: url.searchParams.get('download') === '1',
        }),
      );
      return;
    }

    await serveStatic(response, decodeURIComponent(url.pathname));
  } catch (error) {
    sendError(response, error);
  }
});

server.listen(port, () => {
  console.log(`NYT Games Companion listening at http://localhost:${port}`);
});
