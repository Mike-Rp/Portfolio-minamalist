import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import { createContactHandler } from '../server/contact.mjs';
import { mockDelivery } from './contact-mock.mjs';

const mock = process.argv.includes('--mock');
const env = mock ? { NODE_ENV: 'development', RESEND_API_KEY: 'local-test-not-a-real-key', CONTACT_FROM_EMAIL: 'Mikhail Respicio <preview@example.com>', CONTACT_TO_EMAIL: 'inbox@example.com' } : { ...process.env, NODE_ENV: 'development' };
const transport = mockDelivery();
const handler = createContactHandler({ env, ...(mock ? { fetchEmail: transport.fetch } : {}) });
createServer(async (req, res) => {
  if (req.url !== '/api/contact') { res.writeHead(404).end(); return; }
  try {
    // The Vite proxy preserves the original localhost origin. The preview API
    // is bound to loopback only and cannot be used as a public mail relay.
    const origin = req.headers.origin || req.headers.referer;
    const localOrigin = origin ? new URL(origin).origin : 'http://127.0.0.1:5173';
    const request = new Request(localOrigin + req.url, { method: req.method, headers: req.headers, ...(req.method !== 'GET' && req.method !== 'HEAD' ? { body: Readable.toWeb(req), duplex: 'half' } : {}) });
    let response = await handler(request);
    if (mock) {
      const body = await response.json();
      response = Response.json({ ...body, mock: true }, { status: response.status, headers: response.headers });
    }
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch { res.writeHead(500).end('Local API error'); }
}).listen(3001, '127.0.0.1', () => console.log(`Local contact API: http://127.0.0.1:3001 (${mock ? 'MOCK delivery — no email sent' : 'real delivery using local server environment'})`));
