import site from '../src/seo/site.json' with { type: 'json' };

export const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const paragraph = text => `<p style="margin:0 0 20px;line-height:1.7;color:#45454c">${text}</p>`;
// Incoming delivery for this professional mailbox was confirmed by the owner.
export const professionalInbox = 'contact@mail.respiciomikhail.site';
function senderIdentity(configuredFrom) {
  const address = (configuredFrom?.match(/<([^<>]+)>$/)?.[1] || configuredFrom || '').trim().toLowerCase();
  // A private address must never become a public From/Reply-To accidentally.
  if (address !== professionalInbox || /[\r\n]/.test(configuredFrom)) {
    throw Object.assign(new Error('Contact is temporarily unavailable. Please try again later.'), { status: 503 });
  }
  return `${site.name} <${address}>`;
}

function messageHtml(message) {
  // <br> works even in clients that ignore white-space. Invisible break
  // opportunities keep unusually long tokens within classic Outlook tables;
  // the plain-text alternative always retains the original message verbatim.
  return message.replace(/\r\n?/g, '\n').split('\n').map(line => line.split(/(\s+)/u).map(token => {
    const characters = Array.from(token);
    if (characters.length <= 48) return escapeHtml(token);
    const chunks = [];
    for (let i = 0; i < characters.length; i += 32) chunks.push(escapeHtml(characters.slice(i, i + 32).join('')));
    return chunks.join('&#8203;');
  }).join('')).join('<br />');
}

function confirmation(data) {
  const home = site.origin + '/';
  const portrait = new URL(site.profileImage, home).href;
  const domain = new URL(home).hostname.replace(/^www\./, '');
  const year = new Date().getUTCFullYear();
  const footer = `You're receiving this email because your address was entered in the contact form on ${domain}. If this wasn't you, you can safely ignore this message.`;
  const socials = site.sameAs.filter(url => /^https:\/\/(?:www\.)?github\.com\//.test(url));
  const button = `<!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${home}" style="height:46px;v-text-anchor:middle;width:190px;" arcsize="50%" strokecolor="#111113" fillcolor="#111113"><w:anchorlock/><center style="color:#ffffff;font-family:Arial,sans-serif;font-size:14px;font-weight:bold;">Explore my portfolio</center></v:roundrect><![endif]--><!--[if !mso]><!--><a href="${home}" style="display:inline-block;border:1px solid #111113;border-radius:999px;background-color:#111113;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;line-height:20px;padding:13px 22px;text-align:center;">Explore my portfolio</a><!--<![endif]-->`;
  const image = `<!--[if mso]><v:oval xmlns:v="urn:schemas-microsoft-com:vml" style="width:56px;height:56px;" stroked="f"><v:fill type="frame" src="${portrait}" /></v:oval><![endif]--><!--[if !mso]><!--><img src="${portrait}" width="56" height="56" alt="Mikhail Respicio" style="display:block;width:56px;height:56px;border:0;border-radius:50%;object-fit:cover;" /><!--<![endif]-->`;
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="x-apple-disable-message-reformatting"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>Got your message — ${escapeHtml(site.name)}</title></head>
<body bgcolor="#f5f5f4" style="margin:0;padding:0;background-color:#f5f5f4;color:#111113;font-family:Figtree,'Segoe UI',Arial,Helvetica,sans-serif;-webkit-text-size-adjust:100%;">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">Thanks for reaching out. I've received your message.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f5f5f4" style="width:100%;border-collapse:collapse;"><tr><td align="center" style="padding:28px 12px;">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" align="center"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;table-layout:fixed;border-collapse:separate;"><tr><td bgcolor="#f0f0ee" style="padding:5px;border:1px solid #e2e2df;border-radius:26px;background-color:#f0f0ee;box-shadow:inset 0 1px 0 #ffffff,0 2px 4px #11111308,0 14px 36px #1111130a;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="width:100%;table-layout:fixed;border-collapse:separate;border:1px solid #e6e6e3;border-radius:21px;background-color:#ffffff;"><tr><td style="padding:30px 24px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;table-layout:fixed;border-collapse:collapse;">
<tr><td style="padding:0 0 30px;font-size:16px;font-weight:600;line-height:22px;letter-spacing:-0.3px;"><a href="${home}" style="color:#111113;text-decoration:none;">${escapeHtml(site.name)}.</a></td></tr>
<tr><td style="padding:0 0 18px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="8" style="width:8px;vertical-align:middle;"><div style="width:8px;height:8px;background-color:#2f9e5b;border-radius:50%;font-size:1px;line-height:8px;">&nbsp;</div></td><td style="padding-left:8px;font-size:12px;line-height:18px;color:#6e6e73;">Message received</td></tr></table></td></tr>
<tr><td style="padding:0 0 18px;"><h1 style="margin:0;font-size:28px;line-height:35px;letter-spacing:-0.6px;font-weight:600;color:#111113;">Thanks for reaching out.</h1></td></tr>
<tr><td style="padding:0 0 26px;font-size:15px;line-height:25px;color:#4a4a4f;overflow-wrap:anywhere;word-wrap:break-word;">Hey, ${escapeHtml(data.firstName)}! I've received your message. Thank you for taking the time to connect with me. I'll be in touch personally.</td></tr>
<tr><td style="padding:0 0 10px;font-size:12px;font-weight:600;line-height:18px;color:#6e6e73;">Your message:</td></tr>
<tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f6f6f4" style="width:100%;table-layout:fixed;border-collapse:separate;background-color:#f6f6f4;border:1px solid #ebebea;border-radius:14px;"><tr><td style="padding:17px 18px;font-size:14px;line-height:24px;color:#4a4a4f;white-space:pre-wrap;overflow-wrap:anywhere;word-wrap:break-word;">${messageHtml(data.message)}</td></tr></table></td></tr>
<tr><td style="padding:24px 0 28px;font-size:14px;line-height:23px;color:#6e6e73;">Have anything else to share? Simply reply to this email to continue the conversation.</td></tr>
<tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;table-layout:fixed;"><tr><td width="56" valign="top" style="width:56px;vertical-align:top;">${image}</td><td width="12" style="width:12px;">&nbsp;</td><td valign="middle" style="vertical-align:middle;overflow-wrap:anywhere;"><p style="margin:0;font-size:14px;font-weight:600;line-height:21px;color:#111113;">${escapeHtml(site.name)}</p><p style="margin:2px 0 0;font-size:12px;line-height:19px;color:#6e6e73;">Software Developer &amp; Creative Designer<br />Based in the Philippines</p></td></tr></table></td></tr>
<tr><td style="padding:28px 0 0;">${button}</td></tr>
${socials.length ? `<tr><td style="padding-top:22px;font-size:12px;line-height:18px;color:#6e6e73;">${socials.map(url => `<a href="${escapeHtml(url)}" style="color:#6e6e73;text-decoration:underline;">GitHub</a>`).join(' &nbsp;·&nbsp; ')}</td></tr>` : ''}
</table></td></tr></table></td></tr>
<tr><td style="padding:20px 16px 0;text-align:center;font-size:11px;line-height:18px;color:#6e6e73;overflow-wrap:anywhere;">${escapeHtml(footer)}<br /><br />© ${year} ${escapeHtml(site.name)}.</td></tr></table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>`;
  const text = `${site.name}.\nMessage received\n\nThanks for reaching out.\n\nHey, ${data.firstName}! I've received your message. Thank you for taking the time to connect with me. I'll be in touch personally.\n\nYour message:\n\n${data.message}\n\nHave anything else to share? Simply reply to this email to continue the conversation.\n\n${site.name}\nSoftware Developer & Creative Designer\nBased in the Philippines\n\nExplore my portfolio: ${home}${socials.length ? '\n\nGitHub: ' + socials.join('\n') : ''}\n\n${footer}\n\n© ${year} ${site.name}.`;
  return { html, text };
}
function layout(title, content) {
  return `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta charset="utf-8"><title>${escapeHtml(title)}</title></head><body style="margin:0;background:#f5f5f4;color:#171719;font-family:Figtree,Arial,sans-serif"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td style="padding:32px 16px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;margin:auto;background:#fff;border:1px solid #e3e3e5;border-radius:16px"><tr><td style="padding:32px"><a href="${site.origin}" style="color:#171719;text-decoration:none;font-size:15px;font-weight:600">${site.name}</a><hr style="border:0;border-top:1px solid #e6e6e8;margin:24px 0"><h1 style="font-size:25px;line-height:1.25;letter-spacing:-.02em;margin:0 0 24px">${escapeHtml(title)}</h1>${content}<hr style="border:0;border-top:1px solid #e6e6e8;margin:28px 0 20px"><a href="${site.origin}" style="font-size:12px;color:#686870;text-decoration:none">${site.origin.replace('https://', '')}</a></td></tr></table></td></tr></table></body></html>`;
}
export function contactEmails(data, from, inbox) {
  const name = `${data.firstName} ${data.lastName}`;
  const sender = senderIdentity(from);
  return {
    inquiry: {
      from: sender, to: [inbox], reply_to: data.email,
      subject: `Portfolio inquiry from ${name}`,
      text: `New portfolio inquiry\n\nFrom: ${name}\nEmail: ${data.email}\n\n${data.message}`,
      html: layout('A new conversation', paragraph(`<strong>${escapeHtml(name)}</strong><br>${escapeHtml(data.email)}`) + `<div style="white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.7;color:#45454c">${escapeHtml(data.message)}</div>`),
    },
    confirmation: {
      from: sender, to: [data.email], reply_to: professionalInbox,
      subject: `Got your message — ${site.name}`,
      ...confirmation(data),
    },
  };
}
