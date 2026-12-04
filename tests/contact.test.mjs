import test from 'node:test';
import assert from 'node:assert/strict';
import { createContactHandler } from '../server/contact.mjs';
import { mockDelivery } from '../scripts/contact-mock.mjs';

const origin = 'https://www.respiciomikhail.site';
const env = { NODE_ENV: 'production', RESEND_API_KEY: 'mock-secret-not-a-real-key', CONTACT_FROM_EMAIL: 'Mikhail Respicio <contact@example.com>', CONTACT_TO_EMAIL: 'owner@example.com' };
const fields = { firstName: 'Anne-Marie', lastName: "O'Connor", email: 'visitor@example.com', message: 'Hello! I would love to discuss a project.', website: '' };
function fixture() {
  let clock = 1_800_000_000_000;
  const delivery = mockDelivery();
  const options = { env, now: () => clock, fetchEmail: delivery.fetch, log: { error() {} } };
  let handler = createContactHandler(options);
  const request = (method, body, headers = {}) => new Request(origin + '/api/contact', { method, headers: { origin, 'x-vercel-forwarded-for': '203.0.113.9', 'content-type': 'application/json', ...headers }, ...(method === 'POST' ? { body: typeof body === 'string' ? body : JSON.stringify(body) } : {}) });
  return { delivery, request, run: (...args) => handler(request(...args)), advance(ms) { clock += ms; }, coldStart() { handler = createContactHandler(options); } };
}
async function prepared(f) { const r = await f.run('GET'); assert.equal(r.status, 200); const { ticket } = await r.json(); f.advance(3000); return { ...fields, ticket }; }

test('sends inquiry and confirmation to fixed destinations with correct reply-to and escaped HTML', async () => {
  const f = fixture(); const data = await prepared(f); data.message += '\n<script>alert("test")</script>';
  const r = await f.run('POST', data); assert.equal(r.status, 200); assert.equal((await r.json()).status, 'sent');
  assert.equal(f.delivery.deliveries.length, 2);
  const [a, b] = f.delivery.deliveries.map(d => d.payload);
  assert.deepEqual(a.to, [env.CONTACT_TO_EMAIL]); assert.equal(a.reply_to, fields.email);
  assert.equal(b.reply_to, env.CONTACT_TO_EMAIL); assert.deepEqual(b.to, [fields.email]);
  assert(a.html.includes('&lt;script&gt;')); assert(!a.html.includes('<script>')); assert(!b.html.includes('alert'));
  assert.equal(a.from, env.CONTACT_FROM_EMAIL);
});
test('deduplicates retries and rate limits different messages across cold starts', async () => {
  const f = fixture(); const body = await prepared(f);
  assert.equal((await f.run('POST', body)).status, 200); f.coldStart();
  assert.equal((await f.run('POST', body)).status, 200); assert.equal(f.delivery.deliveries.length, 2);
  const rejected = await f.run('POST', { ...body, message: 'A different message that must be rate limited.' });
  assert.equal(rejected.status, 429); assert.equal(rejected.headers.get('retry-after'), '600'); assert.equal(f.delivery.deliveries.length, 2);
  f.advance(600_000); const next = await prepared(f);
  assert.equal((await f.run('POST', { ...next, message: 'Another message after the rate window.' })).status, 200);
});
test('confirmation failure never resends original inquiry; retry finishes only missing email', async () => {
  const f = fixture(); const body = await prepared(f); f.delivery.failConfirmation(true);
  const partial = await f.run('POST', body); assert.equal(partial.status, 202); assert.equal((await partial.json()).status, 'confirmation_pending');
  assert.equal(f.delivery.deliveries.length, 1); f.coldStart(); f.delivery.failConfirmation(false);
  assert.equal((await f.run('POST', body)).status, 200); assert.equal(f.delivery.deliveries.length, 2);
});
test('retry after timeout following provider acceptance does not duplicate the inquiry', async () => {
  const f = fixture(); const body = await prepared(f); let interrupted = false;
  const handler = createContactHandler({ env, now: () => Number(body.ticket.split('.')[0]) + 3000, log: { error() {} }, fetchEmail: async (...args) => {
    const receipt = await f.delivery.fetch(...args);
    if (!interrupted) { interrupted = true; throw new Error('Response lost after provider acceptance'); }
    return receipt;
  } });
  assert.equal((await handler(f.request('POST', body))).status, 503);
  assert.equal(f.delivery.deliveries.length, 1);
  assert.equal((await handler(f.request('POST', body))).status, 200);
  assert.equal(f.delivery.deliveries.length, 2);
});
test('rejects validation failures, honeypots, email injection, unexpected recipients, malformed and oversized bodies', async () => {
  const f = fixture(); const body = await prepared(f);
  for (const change of [{ firstName: '' }, { lastName: '\r\nBcc: bad' }, { email: 'bad\r\n@example.com' }, { email: 42 }, { message: 'short' }, { message: 'a'.repeat(5001) }, { website: 'bot' }, { to: 'attacker@example.com' }]) assert.equal((await f.run('POST', { ...body, ...change })).status, 400);
  assert.equal((await f.run('POST', '{')).status, 400);
  assert.equal((await f.run('POST', 'a'.repeat(12001))).status, 413);
  assert.equal((await f.run('POST', body, { 'content-type': 'text/plain' })).status, 415);
  assert.equal(f.delivery.deliveries.length, 0);
});
test('enforces origin, method, signed IP-bound timing tickets and expiry', async () => {
  const f = fixture(); const body = await prepared(f);
  assert.equal((await f.run('POST', body, { origin: 'https://attacker.example' })).status, 403);
  assert.equal((await f.run('DELETE')).status, 405);
  assert.equal((await f.run('POST', { ...body, ticket: 'invalid' })).status, 400);
  assert.equal((await f.run('POST', body, { 'x-vercel-forwarded-for': '203.0.113.10' })).status, 400);
  const fresh = await (await f.run('GET')).json();
  assert.equal((await f.run('POST', { ...body, ticket: fresh.ticket })).status, 400);
  f.advance(2 * 60 * 60_000 + 1);
  assert.equal((await f.run('POST', body)).status, 400); assert.equal(f.delivery.deliveries.length, 0);
});
test('same-origin browser GET without Origin works; cross-site GET does not', async () => {
  const f = fixture(); const request = new Request(origin + '/api/contact', { headers: { 'sec-fetch-site': 'same-origin', 'x-vercel-forwarded-for': '203.0.113.9' } });
  const handler = createContactHandler({ env }); assert.equal((await handler(request)).status, 200);
  assert.equal((await handler(new Request(origin + '/api/contact', { headers: { 'sec-fetch-site': 'cross-site' } }))).status, 403);
  assert.equal((await f.run('POST', await prepared(f), { 'x-vercel-forwarded-for': '' })).status, 503);
});
test('missing credentials and provider failures never produce fake success or leak secrets', async () => {
  const f = fixture(); const body = await prepared(f);
  for (const fetchEmail of [async () => { throw Error('private details'); }, async () => Response.json({ message: 'secret provider detail' }, { status: 500 })]) {
    const handler = createContactHandler({ env, now: () => Number(body.ticket.split('.')[0]) + 3000, fetchEmail, log: { error() {} } });
    const r = await handler(f.request('POST', body)); assert.equal(r.status, 503); const text = await r.text(); assert(!text.includes('secret')); assert(!text.includes('private'));
  }
  const missing = createContactHandler({ env: { NODE_ENV: 'production' } });
  assert.equal((await missing(f.request('POST', body))).status, 503);
});
