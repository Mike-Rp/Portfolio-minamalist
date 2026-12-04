import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'node:http';
import { contactEmails, professionalInbox } from '../server/contact-email.mjs';

// Local samples only: no environment variables, credentials, or Resend requests.
const sample = {
  firstName: 'Alex', lastName: 'Visitor', email: 'alex@example.com',
  message: "Hi Mikhail,\n\nI'd love to discuss a website project with you. Your combination of development and design caught my attention.\n\nWould you be open to a conversation?\n\nThanks,\nAlex",
};
const inbox = 'private-inbox@example.com';
const normal = contactEmails(sample, professionalInbox, inbox);
const long = contactEmails({ ...sample, message: ('A longer message to check mobile email wrapping.\n\n' + 'A thoughtful project introduction. '.repeat(60) + '\n\n' + 'LongUnbrokenText'.repeat(220)).slice(0, 5000) }, professionalInbox, inbox).confirmation;
const escaped = contactEmails({ ...sample, message: 'Literal markup should appear as text:\n<script>alert("not executable")</script>\n<img src=x onerror=alert(1)>\n\nAmpersands & quotes: "hello".' }, professionalInbox, inbox).confirmation;
const directory = path.resolve('node_modules/.cache/contact-email-preview');
fs.mkdirSync(directory, { recursive: true });
const headers = { from: normal.confirmation.from, to: normal.confirmation.to, reply_to: normal.confirmation.reply_to, subject: normal.confirmation.subject, note: 'Local preview only. No emails are sent.' };
const files = {
  'confirmation.html': normal.confirmation.html,
  'confirmation.txt': normal.confirmation.text,
  'headers.json': JSON.stringify(headers, null, 2),
  'long-message.html': long.html,
  'escaping-check.html': escaped.html,
};
for (const [name, content] of Object.entries(files)) fs.writeFileSync(path.join(directory, name), content);
console.log(`Local email previews generated: ${directory}`);
if (process.argv.includes('--serve')) {
  const routes = { '/': 'confirmation.html', '/confirmation': 'confirmation.html', '/plain-text': 'confirmation.txt', '/headers': 'headers.json', '/long-message': 'long-message.html', '/escaping-check': 'escaping-check.html' };
  createServer((request, response) => {
    if (!['GET', 'HEAD'].includes(request.method)) { response.writeHead(405, { Allow: 'GET, HEAD' }).end(); return; }
    const file = routes[new URL(request.url, 'http://localhost').pathname];
    if (!file) { response.writeHead(404).end('Not found'); return; }
    const type = file.endsWith('.html') ? 'text/html' : file.endsWith('.json') ? 'application/json' : 'text/plain';
    response.writeHead(200, { 'Content-Type': `${type}; charset=utf-8`, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    response.end(request.method === 'HEAD' ? undefined : files[file]);
  }).listen(4184, '127.0.0.1', () => console.log('Email design preview: http://127.0.0.1:4184/ (no email delivery)'));
}
