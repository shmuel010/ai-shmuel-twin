// Minimal local API server for development — runs the same api/ask.js handler
// without needing a Vercel account. Vite proxies /api → this server (port 3001).
// Start it with:  npm run dev:api   (and `npm run dev` in another terminal),
// or just `npm run dev` which starts both.
//
// Loads .env via node --env-file-if-exists (see package.json script).

import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const handler = (await import(join(here, '..', 'api', 'ask.js'))).default;
const PORT = process.env.DEV_API_PORT || 3001;

createServer(async (req, res) => {
  // Adapt Node's http req/res to the Vercel-style handler contract.
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (obj) => {
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(obj));
    return res;
  };

  if (req.url !== '/api/ask') {
    return res.status(404).json({ error: 'Not found' });
  }

  const chunks = [];
  for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks).toString('utf8');
  req.body = raw ? safeParse(raw) : {};

  try {
    await handler(req, res);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('[dev-api]', err?.message ?? err);
    if (!res.writableEnded) res.status(500).json({ error: 'Internal error' });
  }
}).listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`[dev-api] /api/ask listening on http://localhost:${PORT}`);
});

function safeParse(s) {
  try {
    return JSON.parse(s);
  } catch {
    return {};
  }
}
