// Voyage AI embeddings + cosine similarity.
// Anthropic has no embeddings API, so we use Voyage (its recommended partner)
// for retrieval. Shared by scripts/ingest.mjs (build-time) and api/ask.js (runtime).

const VOYAGE_URL = 'https://api.voyageai.com/v1/embeddings';
export const EMBED_MODEL = process.env.VOYAGE_MODEL || 'voyage-3.5';

// Embed an array of strings. `inputType` is 'document' when indexing content and
// 'query' when embedding a user question — Voyage optimizes each differently.
export async function embed(texts, inputType = 'document') {
  const key = process.env.VOYAGE_API_KEY;
  if (!key) throw new Error('VOYAGE_API_KEY is not set.');

  const res = await fetch(VOYAGE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({ input: texts, model: EMBED_MODEL, input_type: inputType }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Voyage embeddings ${res.status}: ${detail.slice(0, 300)}`);
  }

  const data = await res.json();
  // Voyage returns results in request order.
  return data.data.map((d) => d.embedding);
}

export async function embedOne(text, inputType = 'query') {
  const [vec] = await embed([text], inputType);
  return vec;
}

export function cosineSimilarity(a, b) {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  if (na === 0 || nb === 0) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

// Return the top-k most similar chunks to a query vector.
export function topK(queryVec, chunks, k = 4) {
  return chunks
    .map((chunk) => ({ chunk, score: cosineSimilarity(queryVec, chunk.vector) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}
