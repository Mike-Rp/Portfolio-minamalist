import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type MouseEvent } from 'react';
import { createPortal } from 'react-dom';
import certificates from '../content/certifications.json';
import MagicBento, { type MagicBentoItem } from './reactbits/MagicBento';
import ScrollReveal from './ScrollReveal';
import { lockPageScroll } from '../scroll/usePortfolioScroll';
import './CertificationsPage.css';

type Certificate = typeof certificates[number];
function subscribeTheme(update: () => void) {
  const observer = new MutationObserver(update);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => observer.disconnect();
}
function CertificateIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 18H4V3h16v10M8 7h8M8 11h5" /><circle cx="18" cy="16" r="3" /><path d="m16 19-1 4 3-1 3 1-1-4" /></svg>; }
function CertificateViewer({ certificate, onClose, trigger }: { certificate: Certificate; onClose: () => void; trigger: HTMLElement | null }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current!;
    const unlock = lockPageScroll();
    dialog.showModal();
    return () => { dialog.close(); unlock(); if (trigger?.isConnected) trigger.focus({ preventScroll: true }); };
  }, [trigger]);
  return createPortal(<dialog ref={dialogRef} className="certificate-viewer" aria-labelledby="certificate-viewer-title" data-native-scroll onCancel={event => { event.preventDefault(); onClose(); }} onClick={event => {
    if (event.target !== event.currentTarget) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
  }}>
    <div className="certificate-viewer-header"><div><h2 id="certificate-viewer-title">{certificate.title}</h2><p>{certificate.issuer}{certificate.date ? ` · ${certificate.date}` : ''}</p><p>{certificate.credentialType}</p></div><button type="button" className="certificate-close" aria-label="Close certificate preview" onClick={onClose} autoFocus>×</button></div>
    {certificate.imagePath && <img className="certificate-full-image" src={certificate.imagePath} alt={`${certificate.title} certificate issued to Mikhail Respicio`} />}
    <div className="certificate-viewer-actions">
      {certificate.documentPath && <a href={certificate.documentPath} target="_blank" rel="noopener noreferrer">Open certificate file ↗</a>}
      {certificate.originalUrl && <a href={certificate.originalUrl} target="_blank" rel="noopener noreferrer">Open original certificate ↗</a>}
      {certificate.verificationUrl && <a href={certificate.verificationUrl} target="_blank" rel="noopener noreferrer">Verify Certificate ↗</a>}
      {certificate.credentialId && <p>Credential ID: {certificate.credentialId}</p>}
    </div>
  </dialog>, document.body);
}

export default function CertificationsPage({ reduced }: { reduced: boolean }) {
  const theme = useSyncExternalStore(subscribeTheme, () => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  const [selected, setSelected] = useState<Certificate | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const open = (certificate: Certificate, event: MouseEvent<HTMLElement>) => { trigger.current = event.currentTarget; setSelected(certificate); };
  const surface = { '--mb-surface': 'var(--surface-bg)', '--mb-shadow': 'none', '--mb-ink': 'var(--color-ink)', '--mb-muted': 'var(--color-muted)', '--mb-edge': 'var(--color-line)', '--mb-focus': 'var(--color-ink)', '--mb-glow-alpha': '.3', '--mb-spot-alpha': '.035', gridAutoRows: 'minmax(260px, auto)' } as CSSProperties;
  return <div className="certifications-content">
    <p className="certifications-intro">A collection of certifications and learning milestones across software development, technology, and creative design.</p>
    {([['development', 'Development & Technology'], ['design', 'Design & Creative Arts']] as const).map(([category, title]) => {
      const records = certificates.filter(c => c.category === category).sort((a,b) => Number(b.featured)-Number(a.featured));
      const items: MagicBentoItem[] = records.map(certificate => ({ id: certificate.id, title: certificate.title, colSpan: certificate.featured ? 2 : 1, rowSpan: 1,
        onClick: certificate.imagePath || certificate.documentPath || certificate.verificationUrl ? event => open(certificate, event) : undefined,
        content: <div className="certificate-card-content">
          <div className="certificate-card-meta"><CertificateIcon /><span>{certificate.credentialType}</span>{certificate.imagePath && <svg className="certificate-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13" /></svg>}</div>
          <div className="certificate-thumbnail">{certificate.imagePath ? <img src={certificate.imagePath} alt="" loading="lazy" /> : <><CertificateIcon /><span>Certificate image unavailable</span></>}</div>
          <div className="certificate-card-copy"><h3>{certificate.title}</h3><p>{certificate.issuer}</p>{certificate.date && <time>{certificate.date}</time>}</div>
        </div>
      }));
      return <section className="certificate-category" key={category} aria-labelledby={`certificates-${category}`}>
        <ScrollReveal><h2 id={`certificates-${category}`}>{title}<span>{String(records.length).padStart(2,'0')}</span></h2></ScrollReveal>
        <MagicBento items={items} columns={2} rowHeight={260} gap={16} radius={16} theme={theme} glowColor={theme === 'dark' ? '#d4d4d8' : '#71717a'} enableBorderGlow enableSpotlight spotlightRadius={250} enableStars={false} enableTilt={false} enableMagnetism={false} clickEffect textAutoHide={false} intro disableAnimations={reduced} className="certificate-bento" style={surface} />
      </section>;
    })}
    {selected && <CertificateViewer certificate={selected} trigger={trigger.current} onClose={() => setSelected(null)} />}
  </div>;
}
