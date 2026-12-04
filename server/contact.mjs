import { createHmac, timingSafeEqual } from 'node:crypto';
import { isIP } from 'node:net';
import site from '../src/seo/site.json' with { type: 'json' };
import { contactEmails } from './contact-email.mjs';

const WINDOW = 10 * 60_000;
const MAX_AGE = 2 * 60 * 60_000;
const MAX_BODY = 12_000;
const emailPattern = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/;
const validEmail = s => typeof s === 'string' && s.length <= 254 && emailPattern.test(s);
const json = (body, status = 200, extra = {}) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...extra } });
const fail = (message, status) => Object.assign(new Error(message), { status });
const mac = (secret, value) => createHmac('sha256', secret).update(value).digest('hex');

function originAllowed(request, env) {
  const origin = request.headers.get('origin');
  const url = new URL(request.url);
  const local = env.NODE_ENV !== 'production' && ['localhost', '127.0.0.1'].includes(url.hostname);
  // Production accepts the canonical website only, not arbitrary Vercel previews.
  const sameSiteGet = request.method === 'GET' && !origin && request.headers.get('sec-fetch-site') === 'same-origin' && (url.origin === site.origin || local);
  return sameSiteGet || origin === site.origin || (local && origin === url.origin);
}
function clientIp(request, env) {
  // Vercel overwrites this header at its trusted edge. Never trust x-forwarded-for.
  const ip = request.headers.get('x-vercel-forwarded-for')?.trim();
  if (ip && isIP(ip)) return ip;
  if (env.NODE_ENV !== 'production') return '127.0.0.1';
  throw fail('Contact is temporarily unavailable. Please try again later.', 503);
}
function config(env) {
  const { RESEND_API_KEY: secret, CONTACT_FROM_EMAIL: from, CONTACT_TO_EMAIL: inbox } = env;
  const senderAddress = from?.match(/<([^<>]+)>$/)?.[1] || from;
  if (!secret || !validEmail(senderAddress) || !validEmail(inbox) || /[\r\n]/.test(from)) throw fail('Contact is temporarily unavailable. Please try again later.', 503);
  return { secret, from, inbox };
}
async function limitedJson(request) {
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) throw fail('Please submit the contact form as JSON.', 415);
  if (Number(request.headers.get('content-length')) > MAX_BODY) throw fail('Your message is too large.', 413);
  const reader = request.body?.getReader();
  if (!reader) throw fail('Please complete the contact form.', 400);
  let size = 0; const chunks = [];
  try {
    while (true) { const { done, value } = await reader.read(); if (done) break; size += value.length; if (size > MAX_BODY) { await reader.cancel(); throw fail('Your message is too large.', 413); } chunks.push(Buffer.from(value)); }
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch (error) { if (error.status) throw error; throw fail('Please submit a valid contact form.', 400); }
  finally { reader.releaseLock(); }
}
export function validateContact(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw fail('Please complete the contact form.', 400);
  const allowed = ['firstName', 'lastName', 'email', 'message', 'website', 'ticket'];
  if (Object.keys(body).some(k => !allowed.includes(k))) throw fail('Unexpected form fields.', 400);
  if (typeof body.website !== 'string' || body.website !== '') throw fail('The form could not be submitted.', 400);
  const result = {};
  for (const key of ['firstName', 'lastName']) {
    const value = body[key];
    if (typeof value !== 'string' || value.length > 80 || !value.trim() || /[\p{Cc}\p{Cf}<>]/u.test(value) || !/\p{L}/u.test(value)) throw fail('Please enter a valid first and last name (up to 80 characters each).', 400);
    result[key] = value.normalize('NFC').trim().replace(/\s+/g, ' ');
  }
  if (typeof body.email !== 'string' || !validEmail(body.email.trim())) throw fail('Please enter a valid email address.', 400);
  result.email = body.email.trim().toLowerCase();
  if (typeof body.message !== 'string' || body.message.trim().length < 10 || body.message.length > 5000 || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(body.message)) throw fail('Please enter a message between 10 and 5,000 characters.', 400);
  result.message = body.message.normalize('NFC').replace(/\r\n?/g, '\n').trim();
  return result;
}

// Dependencies are injectable for tests; the deployed entry point supplies none.
export function createContactHandler({ env = process.env, fetchEmail = fetch, now = Date.now, log = console } = {}) {
  return async request => {
    if (!['GET', 'POST'].includes(request.method)) return json({ message: 'Method not allowed.' }, 405, { Allow: 'GET, POST' });
    if (!originAllowed(request, env)) return json({ message: 'Please use the contact form on this website.' }, 403);
    try {
      const { secret, from, inbox } = config(env);
      const ip = clientIp(request, env);
      if (request.method === 'GET') {
        const issued = now(); const payload = String(issued);
        return json({ ticket: `${payload}.${mac(secret, `contact-ticket:${ip}:${payload}`)}` });
      }
      const body = await limitedJson(request);
      const data = validateContact(body);
      if (typeof body.ticket !== 'string' || !/^\d{13}\.[a-f0-9]{64}$/.test(body.ticket)) throw fail('Please reload the form and try again.', 400);
      const [issuedString, signature] = body.ticket.split('.');
      const expected = mac(secret, `contact-ticket:${ip}:${issuedString}`);
      if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) throw fail('Please reload the form and try again.', 400);
      const age = now() - Number(issuedString);
      if (age < 2000) throw fail('Please take a moment to complete the form, then try again.', 400);
      if (age > MAX_AGE) throw fail('Your form session expired. Reload the page before sending.', 400);
      // Provider-backed delivery gate shared across ALL serverless instances.
      // One distinct inquiry per IP / ten-minute bucket. Identical retries reuse
      // the same Resend receipt for 24h, including after ambiguous timeouts.
      // Signed tickets expire before that receipt; no process-local rate store.
      const gate = mac(secret, `contact-gate:${ip}:${Math.floor(Number(issuedString) / WINDOW)}`);
      const emails = contactEmails(data, from, inbox);
      async function send(payload, kind) {
        let response;
        try { response = await fetchEmail('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json', 'Idempotency-Key': `contact/${kind}/${gate}` }, body: JSON.stringify(payload), signal: AbortSignal.timeout(10_000) }); }
        catch { throw fail('Delivery could not be confirmed. Please retry this same message.', 503); }
        const result = await response.json().catch(() => ({}));
        if (response.status === 409 && result.name === 'invalid_idempotent_request') throw fail('A different message was already submitted recently from this connection. Please wait 10 minutes before sending another.', 429);
        if (!response.ok || !result.id) {
          // Never log email content, addresses, keys, or provider response bodies.
          log.error('Contact email request failed', { kind, status: response.status });
          throw fail('Email is temporarily unavailable. Please retry this same message.', 503);
        }
        log.info?.('Contact email accepted by Resend', { kind, emailId: result.id });
      }
      await send(emails.inquiry, 'inquiry');
      try { await send(emails.confirmation, 'confirmation'); }
      catch {
        log.error('Contact confirmation pending; inquiry accepted');
        return json({ status: 'confirmation_pending', message: 'Your message was sent to my inbox. The confirmation email could not be sent yet. You can retry the confirmation below without resending your inquiry.' }, 202);
      }
      return json({ status: 'sent', message: 'Thank you! Your message was sent, and a confirmation email is on its way. Please check your inbox or spam folder.' });
    } catch (error) {
      if (!error.status) log.error('Contact request failed unexpectedly');
      return json({ message: error.status ? error.message : 'Contact is temporarily unavailable. Please try again later.' }, error.status || 503, error.status === 429 ? { 'Retry-After': '600' } : {});
    }
  };
}
