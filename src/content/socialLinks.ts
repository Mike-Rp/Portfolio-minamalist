import identity from '../seo/site.json' with { type: 'json' };

export type LinkItem = { id: string; label: string; href: string; detail: string; icon: 'facebook' | 'telegram' | 'dribbble' | 'linkedin' | 'github' | 'mail' | 'links' };
// Official addresses live once in site.json, shared with Person.sameAs.
const profile = (hostname: string) => identity.sameAs.find(url => new URL(url).hostname.replace(/^www\./, '') === hostname);
function profileLink(hostname: string, label: string, icon: LinkItem['icon']): LinkItem[] {
  const href = profile(hostname);
  if (!href) return [];
  const handle = new URL(href).pathname.split('/').filter(Boolean).at(-1) || label;
  return [{ id: icon, label, href, icon, detail: `@${handle}` }];
}
export const SOCIAL_LINKS: LinkItem[] = [...profileLink('facebook.com', 'Facebook', 'facebook'), ...profileLink('t.me', 'Telegram', 'telegram'), ...profileLink('dribbble.com', 'Dribbble', 'dribbble')];
export const COMMUNITY_LINKS: LinkItem[] = [];
export const WORK_LINKS: LinkItem[] = [
  ...profileLink('linkedin.com', 'LinkedIn', 'linkedin'),
  ...profileLink('github.com', 'GitHub', 'github'),
  ...(identity.contactEmail ? [{ id: 'email', label: 'Email', href: `https://mail.google.com/mail/?view=cm&fs=1&to=${identity.contactEmail}`, detail: identity.contactEmail, icon: 'mail' as const }] : []),
];
export const linkGroups = [
  { title: 'Social', items: SOCIAL_LINKS },
  { title: 'Work', items: WORK_LINKS },
  { title: 'Community', items: COMMUNITY_LINKS },
];
export const officialLinks = linkGroups.flatMap(group => group.items);
export const footerLinks = ['email', 'github', 'linkedin', 'facebook', 'telegram'].flatMap(id => officialLinks.filter(link => link.id === id));
