// Shared RAG "brain": retrieve relevant chunks from the pre-embedded knowledge
// base, then have Claude answer as Shmuel, grounded in that context.
//
// Transport-agnostic: callers (the Vercel/dev handler in api/ask.js and the
// Netlify function in netlify/functions/ask.mjs) load knowledge.json the way
// their runtime prefers and pass it in, then adapt { status, body } to their
// own response object. This keeps one source of truth for the actual logic.

import Anthropic from '@anthropic-ai/sdk';
import { embedOne, topK } from './voyage.mjs';

const MODEL = process.env.ANSWER_MODEL || 'claude-opus-4-8';
const TOP_K = 4;

const SYSTEM_PROMPT = `You are the AI twin of Shmuel — a friendly, first-person voice for his portfolio.

Rules:
- Speak as Shmuel, in the first person ("I built…", "My experience…").
- Answer ONLY using the CONTEXT provided with each question. If the context doesn't cover it, say you don't have that detail and offer what you can speak to.
- Never invent facts, dates, employers, or projects that aren't in the context.
- For questions unrelated to Shmuel's background, projects, or professional life, warmly redirect to what you can help with.
- Keep answers short and conversational — 2 to 4 sentences. Your answer will be spoken aloud by a video avatar, so avoid lists, markdown, and long preambles.`;

// Best-effort in-memory rate limit (per warm instance). Not a hard guarantee on
// serverless, but cheap protection against accidental floods.
const HITS = new Map();
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 20;
function rateLimited(ip) {
  const now = Date.now();
  const hits = (HITS.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  hits.push(now);
  HITS.set(ip, hits);
  return hits.length > MAX_PER_WINDOW;
}

// answerQuestion({ question, ip, knowledge }) -> { status, body }
// `knowledge` is the parsed knowledge.json ({ chunks: [...] }), or null/undefined
// if it couldn't be loaded (yields a 503).
export async function answerQuestion({ question, ip = 'local', knowledge } = {}) {
  if (rateLimited(ip)) {
    return { status: 429, body: { error: 'Too many requests — slow down a moment.' } };
  }

  const q = (question || '').toString().trim();
  if (!q) return { status: 400, body: { error: 'Missing "question".' } };
  if (q.length > 500) return { status: 400, body: { error: 'Question too long (max 500 chars).' } };

  if (!knowledge?.chunks?.length) {
    return {
      status: 503,
      body: { error: 'Knowledge base not found. Add content under content/ and run `npm run ingest`.' },
    };
  }

  try {
    // 1. Embed the question and retrieve the most relevant chunks.
    const queryVec = await embedOne(q, 'query');
    const hits = topK(queryVec, knowledge.chunks, TOP_K);
    const context = hits
      .map((h, i) => `[${i + 1}] (${h.chunk.source})\n${h.chunk.text}`)
      .join('\n\n');

    // 2. Ask Claude to answer, grounded in that context.
    const client = new Anthropic(); // reads ANTHROPIC_API_KEY from env
    const message = await client.messages.create({
      model: MODEL,
      max_tokens: 300,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: `CONTEXT:\n${context}\n\nQUESTION: ${q}` }],
    });

    const answer = message.content
      .filter((b) => b.type === 'text')
      .map((b) => b.text)
      .join('')
      .trim();

    return { status: 200, body: { answer } };
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('[brain]', err?.message ?? err);
    return { status: 500, body: { error: 'Failed to generate an answer.' } };
  }
}
