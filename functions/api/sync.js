// Cloudflare Pages Function  →  /api/sync?id=<کد همگام‌سازی>
const json = (o, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export async function onRequest({ request, env }) {
  const id = new URL(request.url).searchParams.get('id') || '';
  if (!/^[A-Za-z0-9-]{16,64}$/.test(id)) return json({ error: 'bad id' }, 400);

  if (request.method === 'GET') {
    const row = await env.DB.prepare('SELECT data, ts FROM backups WHERE id = ?').bind(id).first();
    if (!row) return json({ error: 'not found' }, 404);
    return json({ ts: row.ts, data: JSON.parse(row.data) });
  }

  if (request.method === 'PUT') {
    const text = await request.text();
    if (text.length > 1_000_000) return json({ error: 'too large' }, 413);
    let body;
    try { body = JSON.parse(text); } catch { return json({ error: 'bad json' }, 400); }
    if (!Number.isFinite(body.ts) || !body.data || typeof body.data.cars !== 'object') return json({ error: 'bad payload' }, 400);

    // فقط اگر جدیدتر باشد جایگزین می‌شود
    await env.DB.prepare(
      `INSERT INTO backups (id, data, ts) VALUES (?1, ?2, ?3)
       ON CONFLICT(id) DO UPDATE SET data = excluded.data, ts = excluded.ts WHERE excluded.ts > backups.ts`
    ).bind(id, JSON.stringify(body.data), body.ts).run();
    return json({ ok: true });
  }

  return json({ error: 'method not allowed' }, 405);
}
