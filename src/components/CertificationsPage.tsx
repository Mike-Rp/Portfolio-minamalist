import { useSyncExternalStore, type CSSProperties } from 'react';
import certificates from '../content/certifications.json';
import MagicBento, { type MagicBentoItem } from './reactbits/MagicBento';
import ScrollReveal from './ScrollReveal';
import './CertificationsPage.css';

function subscribeTheme(update: () => void) {
  const observer = new MutationObserver(update);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => observer.disconnect();
}
function CertificateIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 18H4V3h16v10M8 7h8M8 11h5" /><circle cx="18" cy="16" r="3" /><path d="m16 19-1 4 3-1 3 1-1-4" /></svg>; }
export default function CertificationsPage({ reduced }: { reduced: boolean }) {
  const theme = useSyncExternalStore(subscribeTheme, () => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  const surface = { '--mb-surface': 'var(--surface-bg)', '--mb-shadow': 'none', '--mb-ink': 'var(--color-ink)', '--mb-muted': 'var(--color-muted)', '--mb-edge': 'var(--color-line)', '--mb-focus': 'var(--color-ink)', '--mb-glow-alpha': '.3', '--mb-spot-alpha': '.035', gridAutoRows: 'auto' } as CSSProperties;
  return <div className="certifications-content">
    <p className="certifications-intro">A collection of certifications and learning milestones across software development, technology, and creative design.</p>
    {([['development', 'Development & Technology'], ['design', 'Design & Creative Arts']] as const).map(([category, title]) => {
      const records = certificates.filter(c => c.category === category).sort((a,b) => Number(b.featured)-Number(a.featured));
      const items: MagicBentoItem[] = records.map(certificate => ({ id: certificate.id, title: certificate.title, colSpan: certificate.featured ? 2 : 1, rowSpan: 1,
        href: certificate.imagePath || certificate.documentPath || certificate.verificationUrl || certificate.originalUrl || certificate.url || certificate.sourceUrl,
        target: '_blank', rel: 'noopener noreferrer',
        content: <div className="certificate-card-content">
          <div className="certificate-card-meta"><CertificateIcon /><span>{certificate.credentialType}</span>{<svg className="certificate-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13" /></svg>}</div>
          <div className="certificate-card-copy"><h3>{certificate.title}</h3><p>{certificate.issuer}</p>{certificate.date && <time>{certificate.date}</time>}</div>
        </div>
      }));
      return <section className="certificate-category" key={category} aria-labelledby={`certificates-${category}`}>
        <ScrollReveal><h2 id={`certificates-${category}`}>{title}<span>{String(records.length).padStart(2,'0')}</span></h2></ScrollReveal>
        <MagicBento items={items} columns={2} rowHeight={140} gap={16} radius={16} theme={theme} glowColor={theme === 'dark' ? '#d4d4d8' : '#71717a'} enableBorderGlow enableSpotlight spotlightRadius={250} enableStars={false} enableTilt={false} enableMagnetism={false} clickEffect textAutoHide={false} intro disableAnimations={reduced} className="certificate-bento" style={surface} />
      </section>;
    })}
  </div>;
}
