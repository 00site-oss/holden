import { handle } from '../../api/_core.js';

export default async (request) => {
  const headers = { 'content-type': 'application/json', 'cache-control': 'no-store' };
  if (request.method !== 'POST') return new Response('{"error":"POST only"}', { status: 405, headers });
  let body = null;
  try { body = await request.json(); } catch (e) {}
  const ip = (request.headers.get('x-nf-client-connection-ip') || request.headers.get('x-forwarded-for') || '').split(',')[0].trim();
  const r = await handle({ body, ip, origin: request.headers.get('origin') });
  return new Response(JSON.stringify(r.json), { status: r.status, headers });
};
