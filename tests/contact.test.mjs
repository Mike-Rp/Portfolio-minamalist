import test from 'node:test';
import assert from 'node:assert/strict';
import { createContactHandler } from '../server/contact.mjs';
import { mockDelivery } from '../scripts/contact-mock.mjs';
import { contactEmails, professionalInbox } from '../server/contact-email.mjs';

const origin = 'https://www.respiciomikhail.site';
const env = { NODE_ENV: 'production', RESEND_API_KEY: 'mock-secret-not-a-real-key', CONTACT_FROM_EMAIL: 'Mikhail Respicio <contact@mail.respiciomikhail.site>', CONTACT_TO_EMAIL: 'owner@example.com' };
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
  assert.equal(b.reply_to, professionalInbox); assert.deepEqual(b.to, [fields.email]);
  assert(a.html.includes('&lt;script&gt;')); assert(!a.html.includes('<script>')); assert(b.html.includes('&lt;script&gt;')); assert(!b.html.includes('<script>'));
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

test('public confirmation uses named professional sender and verified professional Reply-To only', () => {
  const privateInbox = 'private-owner@gmail.com';
  for (const from of [professionalInbox, `Old Display Name <${professionalInbox}>`]) {
    const emails = contactEmails(fields, from, privateInbox);
    assert.equal(emails.confirmation.from, `Mikhail Respicio <${professionalInbox}>`);
    assert.equal(emails.inquiry.from, `Mikhail Respicio <${professionalInbox}>`);
    assert.equal(emails.confirmation.reply_to, professionalInbox);
    assert(!JSON.stringify(emails.confirmation).includes(privateInbox));
    assert.deepEqual(emails.inquiry.to, [privateInbox]);
    assert.equal(emails.inquiry.reply_to, fields.email);
  }
  assert.throws(() => contactEmails(fields, privateInbox, privateInbox), { status: 503 });
});

test('confirmation quotes actual message safely, keeps line breaks, and has plain-text fallback', () => {
  const message = 'First line\n\n<script>alert("safe")</script>\n<img src=x onerror=alert(1)>\n& "quotes"';
  const email = contactEmails({ ...fields, firstName: '<script>name</script>', message }, professionalInbox, env.CONTACT_TO_EMAIL).confirmation;
  assert(email.html.includes('&lt;script&gt;name&lt;/script&gt;'));
  assert(email.html.includes('First line<br /><br />&lt;script&gt;'));
  assert(!email.html.includes('<script>')); assert(!/<img[^>]*onerror/.test(email.html));
  assert(email.text.includes(message));
  assert.equal(email.subject, 'Got your message — Mikhail Respicio');
  assert(email.html.includes('Thanks for reaching out.'));
  assert(email.html.includes('Message received'));
});

test('long messages have break opportunities, absolute portrait URL and only verified social links', () => {
  const message = 'X'.repeat(5000);
  const email = contactEmails({ ...fields, message }, professionalInbox, env.CONTACT_TO_EMAIL).confirmation;
  assert(email.html.includes('&#8203;')); assert(email.html.includes('table-layout:fixed'));
  assert(email.html.includes('overflow-wrap:anywhere')); assert(email.text.includes(message));
  const images = [...email.html.matchAll(/src="([^"]+)"/g)].map(m => m[1]);
  assert(images.length > 0); assert(images.every(url => url === origin + '/seo/profile.png'));
  assert(email.html.includes('https://github.com/Mike-Rp')); assert(!email.html.includes('linkedin.com'));
  assert(email.html.includes(`© ${new Date().getUTCFullYear()} Mikhail Respicio.`));
  assert(email.html.includes('v:roundrect')); assert(email.html.includes('role="presentation"'));
  assert(Buffer.byteLength(email.html) < 102_400);
});

test('misconfigured private sender fails closed without sending either email', async () => {
  const f = fixture(); const body = await prepared(f);
  const handler = createContactHandler({ env: { ...env, CONTACT_FROM_EMAIL: 'private-owner@gmail.com' }, now: () => Number(body.ticket.split('.')[0]) + 3000, fetchEmail: f.delivery.fetch, log: { error() {} } });
  const response = await handler(f.request('POST', body));
  assert.equal(response.status, 503); assert.equal(f.delivery.deliveries.length, 0);
  assert(!(await response.text()).includes('gmail.com'));
});
