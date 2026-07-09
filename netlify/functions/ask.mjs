// Netlify Function (v2) RAG endpoint — thin adapter over the shared brain.
// Routed to /api/ask via the redirect in netlify.toml so the client's
// fetch('/api/ask') works unchanged in production.
//
// The knowledge base is imported statically so Netlify's esbuild bundler
// inlines it into the function at build time (no runtime file reads).
//
// Server-side env (set in Netlify dashboard): ANTHROPIC_API_KEY, VOYAGE_API_KEY,
// optional ANSWER_MODEL.

import { answerQuestion } from '../../api/_lib/brain.mjs';
// esbuild (Netlify's function bundler) inlines this JSON import at build time,
// so the knowledge base ships inside the function — no runtime file reads.
import knowledge from '../../api/_data/knowledge.json';

export default async function handler(req, context) {
  if (req.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405, { Allow: 'POST' });
  }

  let body = {};
  try {
    body = await req.json();
  } catch {
    // leave body empty → brain returns a 400 for the missing question
  }

  const ip =
    context?.ip ||
    req.headers.get('x-nf-client-connection-ip') ||
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'local';

  const { status, body: payload } = await answerQuestion({ question: body.question, ip, knowledge });
  return json(payload, status);
}

function json(obj, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json', ...extraHeaders },
  });
}
