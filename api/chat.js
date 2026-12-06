import { handle } from './_core.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.status(405).json({ error: 'POST only' }); return; }
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const r = await handle({ body: req.body, ip, origin: req.headers.origin });
  res.status(r.status).json(r.json);
}
