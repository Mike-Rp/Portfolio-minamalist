import { linkGroups, type LinkItem } from '../content/socialLinks';
import './LinksPage.css';

// Icon paths and row structure ported from the supplied portfolio-skill.md.
function SocialIcon({ name }: { name: LinkItem['icon'] }) {
  if (name === 'dribbble') return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M8 2.8c4.6 6 7.2 11.8 8.6 18.1M2.3 9.5c7 .5 13.1-1.4 17.1-5.1M5.3 19.4c3.3-6.5 8.7-9 16.4-6.5" /></svg>;
  if (name === 'telegram') return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m22 3-7 18-4-7-9-4L22 3ZM11 14 22 3M11 14v6l4-3" /></svg>;
  if (name === 'github') return <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" /></svg>;
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {name === 'facebook' ? <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      : name === 'linkedin' ? <><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" /><rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" /></>
        : name === 'links' ? <><path d="m10 13 4-4M8 16l-2 2a4 4 0 0 1-6-6l4-4M16 8l2-2a4 4 0 0 1 6 6l-4 4" /></>
          : <><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 5L2 7" /></>}
  </svg>;
}
function Arrow() { return <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 11l6-6M6 5h5v5" /></svg>; }
function LinkRows({ title, items }: { title: string; items: LinkItem[] }) {
  if (!items.length) return null;
  return <section className="links-group" aria-labelledby={`links-${title.toLowerCase()}`}>
    <h2 id={`links-${title.toLowerCase()}`}>{title}</h2>
    <div>{items.map(link => <a key={link.id} className="links-row" href={link.href} target={link.href.startsWith('https://') ? '_blank' : undefined} rel={link.href.startsWith('https://') ? 'noopener noreferrer' : undefined}>
      <span className="links-icon"><SocialIcon name={link.icon} /></span>
      <span className="links-row-body"><span className="links-row-title">{link.label}</span><span className="links-row-sub">{link.detail}</span></span>
      <span className="links-row-arrow"><Arrow /></span>
    </a>)}</div>
  </section>;
}

export default function LinksPage({ navigate }: { navigate: (path: string) => void }) {
  const back = { path: '/', label: 'Home' };
  return <div className="portfolio-page links-page">
    <header className="links-header">
      <a href={back.path} className="links-back" onClick={event => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault(); navigate('/');
      }}><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13 8H3M7 4L3 8l4 4" /></svg>{back.label}</a>
      <h1 tabIndex={-1}>Links</h1>
      <p>Where to find me online.</p>
    </header>
    {linkGroups.map(group => <LinkRows key={group.title} {...group} />)}
  </div>;
}
