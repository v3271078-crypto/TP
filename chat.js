const MODEL = process.env.TP_MODEL || 'gemini-2.5-flash';
const hits = new Map();
const accounts = () => (process.env.TP_ACCOUNTS || '').split(',').map(x => x.trim()).filter(Boolean)
  .map(x => { const i = x.indexOf(':'); return { u: x.slice(0, i).toLowerCase(), p: x.slice(i + 1) }; });
const check = a => {
  if (!a || !a.u) return null;
  const u = String(a.u).trim().toLowerCase();
  return accounts().find(x => x.u === u && x.p === String(a.p)) || null;
};
const limited = (key, max) => {
  const now = Date.now(), h = (hits.get(key) || []).filter(t => now - t < 36e5);
  h.push(now); hits.set(key, h); return h.length > max;
};
const toMsg = m => {
  const text = String(m.content || '').slice(0, 8000);
  if (m.role === 'assistant') return { role: 'model', parts: [{ text }] };
  const parts = [{ text }];
  if (m.image) parts.unshift({ inlineData: { mimeType: 'image/jpeg', data: m.image } });
  return { role: 'user', parts };
};
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  const b = req.body || {};
  if (b.action === 'login') {
    const a = check(b);
    if (!a) return res.status(401).json({ ok: false });
    return res.json({ ok: true, u: a.u, n: a.u[0].toUpperCase() + a.u.slice(1) });
  }
  const acc = check(b.auth);
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0] || 'x';
  if (limited(acc ? 'a:' + acc.u : 'g:' + ip, acc ? 300 : 15)) return res.status(429).json({ error: 'limit' });
  const msgs = (b.messages || []).slice(-20).map(toMsg);
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  if (!msgs.length) return res.status(400).json({ error: 'empty' });
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + MODEL + ':generateContent', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: String(b.system || '').slice(0, 4000) }] },
        contents: msgs,
        generationConfig: { maxOutputTokens: acc && b.deep ? 4000 : 2000 }
      })
    });
    const j = await r.json();
    if (r.status === 429) return res.status(429).json({ error: 'quota' });
    if (!r.ok) return res.status(502).json({ error: 'upstream', detail: (j.error && j.error.message) || '' });
    const text = ((j.candidates || [])[0]?.content?.parts || []).map(p => p.text || '').join('');
    res.json({ text: text || 'Maaf, TP tidak bisa menjawab itu. Coba pertanyaan lain.' });
  } catch (e) { res.status(500).json({ error: 'server' }); }
};
