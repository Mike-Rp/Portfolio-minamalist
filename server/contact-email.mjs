import site from '../src/seo/site.json' with { type: 'json' };

export const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const paragraph = text => `<p style="margin:0 0 20px;line-height:1.7;color:#45454c">${text}</p>`;
function layout(title, content) {
  return `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta charset="utf-8"><title>${escapeHtml(title)}</title></head><body style="margin:0;background:#f5f5f4;color:#171719;font-family:Figtree,Arial,sans-serif"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td style="padding:32px 16px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;margin:auto;background:#fff;border:1px solid #e3e3e5;border-radius:16px"><tr><td style="padding:32px"><a href="${site.origin}" style="color:#171719;text-decoration:none;font-size:15px;font-weight:600">${site.name}</a><hr style="border:0;border-top:1px solid #e6e6e8;margin:24px 0"><h1 style="font-size:25px;line-height:1.25;letter-spacing:-.02em;margin:0 0 24px">${escapeHtml(title)}</h1>${content}<hr style="border:0;border-top:1px solid #e6e6e8;margin:28px 0 20px"><a href="${site.origin}" style="font-size:12px;color:#686870;text-decoration:none">${site.origin.replace('https://', '')}</a></td></tr></table></td></tr></table></body></html>`;
}
export function contactEmails(data, from, inbox) {
  const name = `${data.firstName} ${data.lastName}`;
  return {
    inquiry: {
      from, to: [inbox], reply_to: data.email,
      subject: `Portfolio inquiry from ${name}`,
      text: `New portfolio inquiry\n\nFrom: ${name}\nEmail: ${data.email}\n\n${data.message}`,
      html: layout('A new conversation', paragraph(`<strong>${escapeHtml(name)}</strong><br>${escapeHtml(data.email)}`) + `<div style="white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.7;color:#45454c">${escapeHtml(data.message)}</div>`),
    },
    confirmation: {
      from, to: [data.email], reply_to: inbox,
      subject: 'Thank you for contacting Mikhail Respicio',
      text: `Hi ${data.firstName},\n\nThank you for contacting me. Your message has reached my portfolio inbox. I appreciate you taking the time to get in touch.\n\nIf you would like to add anything, you can reply directly to this email.\n\nBest,\nMikhail Respicio\n${site.origin}`,
      // Do not echo arbitrary visitor messages or links into an autoresponder.
      html: layout('Thank you for reaching out', paragraph(`Hi ${escapeHtml(data.firstName)},`) + paragraph('Thank you for contacting me. Your message has reached my portfolio inbox. I appreciate you taking the time to get in touch.') + paragraph('If you would like to add anything, you can reply directly to this email.') + paragraph('Best,<br><strong>Mikhail Respicio</strong>')),
    },
  };
}
