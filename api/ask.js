// Vercel-style serverless RAG endpoint (also used by the local dev server,
// scripts/dev-api.mjs). Thin adapter over the shared brain in _lib/brain.mjs.
//
// POST /api/ask  { "question": "..." }  ->  { "answer": "..." }
//
// Server-side env: ANTHROPIC_API_KEY, VOYAGE_API_KEY, optional ANSWER_MODEL.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { answerQuestion } from './_lib/brain.mjs';

// Load the knowledge base once per cold start (plain-Node file read).
let knowledge = null;
try {
  const file = join(dirname(fileURLToPath(import.meta.url)), '_data', 'knowledge.json');
  knowledge = JSON.parse(readFileSync(file, 'utf8'));
} catch (err) {
  // eslint-disable-next-line no-console
  console.warn('[api/ask] knowledge.json not loaded — run `npm run ingest`.', err?.message ?? err);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || 'local';
  const body = typeof req.body === 'string' ? safeParse(req.body) : req.body || {};

  const { status, body: payload } = await answerQuestion({ question: body.question, ip, knowledge });
  return res.status(status).json(payload);
}

function safeParse(s) {
  try {
    return JSON.parse(s);
  } catch {
    return {};
  }
}
