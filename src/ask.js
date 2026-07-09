// Calls our own backend brain (/api/ask). Until the Phase 2 backend is running,
// the endpoint may be absent — in that case we return a friendly echo so the
// full UI loop (submit → answer → speak) can be exercised in Phase 1.

export async function ask(question) {
  try {
    const res = await fetch('/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question }),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      throw new Error(`/api/ask ${res.status}: ${detail.slice(0, 200)}`);
    }

    const data = await res.json();
    if (!data?.answer) throw new Error('No answer in response.');
    return data.answer;
  } catch (err) {
    // Phase-1 fallback: no backend yet (dev server has no /api routes).
    // eslint-disable-next-line no-console
    console.warn('[ask] backend unavailable, using echo stub:', err?.message ?? err);
    return `(${'stub'}) You asked: "${question}". Once the Phase 2 backend is running, I'll answer this from Shmuel's CV and projects.`;
  }
}
