import { footerLinks } from '../content/socialLinks';
import './PortfolioFooter.css';

export default function PortfolioFooter() {
  return <footer className="portfolio-global-footer">
    <span>© {new Date().getFullYear()} Mikhail Respicio</span>
    <nav aria-label="Footer social links">{footerLinks.map(link => <a key={link.label} href={link.href} target={link.href.startsWith('https://') ? '_blank' : undefined} rel={link.href.startsWith('https://') ? 'noopener noreferrer' : undefined}>{link.label}</a>)}</nav>
  </footer>;
}
