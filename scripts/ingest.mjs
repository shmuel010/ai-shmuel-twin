// Build-time ingestion: read content/*.md, chunk, embed via Voyage, and write
// api/_data/knowledge.json (chunk text + vector + source). Re-run after editing
// content:  npm run ingest
//
// Requires VOYAGE_API_KEY in the environment (e.g. via a .env file + your shell,
// or `VOYAGE_API_KEY=... npm run ingest`).

import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';
import { embed } from '../api/_lib/voyage.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = join(here, '..');
const CONTENT_DIR = join(ROOT, 'content');
const OUT_DIR = join(ROOT, 'api', '_data');
const OUT_FILE = join(OUT_DIR, 'knowledge.json');

// Collect all .md files under content/, recursively.
function markdownFiles(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...markdownFiles(full));
    else if (name.endsWith('.md')) out.push(full);
  }
  return out;
}

// Split a document into reasonably-sized chunks. We split on markdown headings,
// then further split long sections on blank lines, targeting ~800 chars/chunk.
function chunkMarkdown(text) {
  const sections = text.split(/\n(?=#{1,6}\s)/); // keep the heading with its body
  const chunks = [];
  const MAX = 800;

  for (const section of sections) {
    const trimmed = section.trim();
    if (!trimmed) continue;
    if (trimmed.length <= MAX) {
      chunks.push(trimmed);
      continue;
    }
    // Long section: pack paragraphs up to MAX chars.
    let buf = '';
    for (const para of trimmed.split(/\n\s*\n/)) {
      if ((buf + '\n\n' + para).length > MAX && buf) {
        chunks.push(buf.trim());
        buf = para;
      } else {
        buf = buf ? `${buf}\n\n${para}` : para;
      }
    }
    if (buf.trim()) chunks.push(buf.trim());
  }
  return chunks;
}

async function main() {
  const files = markdownFiles(CONTENT_DIR);
  if (files.length === 0) {
    console.error(`No markdown found under ${CONTENT_DIR}. Add content and retry.`);
    process.exit(1);
  }

  const records = [];
  for (const file of files) {
    const source = relative(ROOT, file);
    const raw = readFileSync(file, 'utf8');
    for (const text of chunkMarkdown(raw)) {
      records.push({ source, text });
    }
  }

  console.log(`Embedding ${records.length} chunks from ${files.length} file(s)…`);

  // Embed in batches to stay within request limits.
  const BATCH = 96;
  for (let i = 0; i < records.length; i += BATCH) {
    const batch = records.slice(i, i + BATCH);
    const vectors = await embed(
      batch.map((r) => r.text),
      'document'
    );
    batch.forEach((r, j) => {
      r.vector = vectors[j];
    });
    console.log(`  embedded ${Math.min(i + BATCH, records.length)}/${records.length}`);
  }

  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(OUT_FILE, JSON.stringify({ model: process.env.VOYAGE_MODEL || 'voyage-3.5', chunks: records }, null, 2));
  console.log(`Wrote ${records.length} chunks → ${relative(ROOT, OUT_FILE)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
