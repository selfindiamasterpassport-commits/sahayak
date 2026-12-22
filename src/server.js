import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { findSchemes } from './engine.js';
import { loadSchemes } from './schemes.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const docsDir = path.resolve(here, '..', 'docs');
const schemes = loadSchemes();
const PORT = Number(process.env.PORT ?? 4173);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

function send(res, status, body, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

async function readBody(req) {
  let data = '';
  for await (const chunk of req) {
    data += chunk;
    if (data.length > 100_000) throw new Error('Body too large');
  }
  return data ? JSON.parse(data) : {};
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    if (req.method === 'GET' && url.pathname === '/api/schemes') {
      return send(res, 200, schemes);
    }
    if (req.method === 'POST' && url.pathname === '/api/match') {
      const profile = await readBody(req);
      const { eligible, possible } = findSchemes(schemes, profile);
      return send(res, 200, { eligible, possible });
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return send(res, 405, { error: 'Method not allowed' });
    }

    let pathname = decodeURIComponent(url.pathname);
    if (pathname === '/') pathname = '/index.html';
    const file = path.resolve(docsDir, '.' + pathname);
    if (!file.startsWith(docsDir + path.sep) || !existsSync(file)) {
      return send(res, 404, { error: 'Not found' });
    }
    const ext = path.extname(file).toLowerCase();
    return send(res, 200, readFileSync(file), MIME[ext] ?? 'application/octet-stream');
  } catch (err) {
    return send(res, 400, { error: err.message });
  }
});

server.listen(PORT, () => {
  console.log(`Sahayak running at http://localhost:${PORT}`);
});
