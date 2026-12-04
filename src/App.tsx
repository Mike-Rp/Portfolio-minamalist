import { applySeo } from './seo/applySeo';
import BackToTop from './components/BackToTop';
import ImageLightbox from './components/ImageLightbox';
import ContactPopover from './components/ContactPopover';
import PortfolioFooter from './components/PortfolioFooter';
import { lockPageScroll, usePortfolioScroll } from './scroll/usePortfolioScroll';
import { lazy, Suspense, useEffect, useRef, useState, type RefObject } from 'react';
import HalftoneReveal from './components/reactbits/HalftoneReveal';
import SplitText from './components/reactbits/SplitText';
import CountUp from './components/reactbits/CountUp';
import ClickSpark from './components/reactbits/ClickSpark';
import PortfolioActionButton from './components/PortfolioActionButton';
import DayNightToggle from './components/DayNightToggle';
import SidebarFooterActions from './components/SidebarFooterActions';
import AnimatedList from './components/reactbits/AnimatedList';
import HomepageSections from './components/HomepageSections';
import { footerLinks, officialLinks } from './content/socialLinks';
import ScrollReveal from './components/ScrollReveal';
import siteIdentity from './seo/site.json';
const profilePhoto = siteIdentity.profileImage;
import { portraitDitherMask } from './components/portraitDither';

const PortfolioPages = lazy(() => import('./components/PortfolioPages'));

const portraitIntroOnThisLoad = window.location.pathname === '/';
let portraitIntroUsed = false;

const resumeUrl = '/resume/Mikhail_Respicio_Resume.pdf?v=296bd9d07b10';

type SidebarItem = { label: string; href?: string; icon: string; external?: boolean };
const portfolioNavigation: SidebarItem[] = [
  { label: 'More about me', href: '/about', icon: 'about' },
  { label: 'Projects', href: '/projects', icon: 'projects' },
  { label: 'Experience', href: '/experience', icon: 'experience' },
  { label: 'Stack', href: '/stack', icon: 'stack' },
  { label: 'Certifications', href: '/certifications', icon: 'certifications' },
];
const exploreNavigation: SidebarItem[] = [
  { label: 'Blog', icon: 'blog', href: '/blog' },
  { label: 'Links', href: '/links', icon: 'links' },
];
const portfolioLabels = portfolioNavigation.map(item => item.label);
const exploreLabels = exploreNavigation.map(item => item.label);

function SidebarIcon({ name }: { name: string }) {
  const paths: Record<string, React.ReactNode> = {
    home: <><path d="m2.5 8 5.5-5 5.5 5v5.5H2.5z" /><path d="M6 13.5V9h4v4.5" /></>,
    blog: <><rect x="3" y="2" width="10" height="12" rx="1.5" /><path d="M5.5 5.25h5M5.5 8h5M5.5 10.75h3.5" /></>,
    links: <path d="M6.5 9.5l3-3M7 4.5l1-1a2.8 2.8 0 014 4l-1 1M9 11.5l-1 1a2.8 2.8 0 01-4-4l1-1" />,
    about: <><circle cx="8" cy="5" r="2.25" /><path d="M3.25 13.25c.5-2.5 2.1-3.75 4.75-3.75s4.25 1.25 4.75 3.75" /></>,
    projects: <><rect x="2" y="2.5" width="5" height="5" rx=".7" /><rect x="9" y="2.5" width="5" height="5" rx=".7" /><rect x="2" y="9.5" width="5" height="4" rx=".7" /><rect x="9" y="9.5" width="5" height="4" rx=".7" /></>,
    experience: <><rect x="2" y="5" width="12" height="8" rx="1" /><path d="M5.5 5V3.5h5V5M2 8.5c4 2 8 2 12 0" /></>,
    stack: <><path d="m8 2 6 3.2-6 3.2-6-3.2zM2 8l6 3.2L14 8M2 10.8 8 14l6-3.2" /></>,
    certifications: <><circle cx="8" cy="6" r="3.5" /><path d="m5.7 9-1 5 3.3-1.8 3.3 1.8-1-5" /></>,
    github: <><path d="M5.2 12.8c-2.1.5-2.1-1.1-3.1-1.4m9.8 1.4v-2.1c0-.7.1-1.1.5-1.5 1.5-.2 2.6-.9 2.6-3.3 0-.8-.3-1.5-.8-2.1.1-.5.1-1.2-.2-1.8 0 0-.7-.2-2.2.8a8.4 8.4 0 0 0-4.1 0c-1.5-1-2.2-.8-2.2-.8-.3.6-.3 1.3-.2 1.8-.5.6-.8 1.3-.8 2.1 0 2.4 1.1 3.1 2.6 3.3.4.4.5.8.5 1.5v2.1" /></>,
    facebook: <path d="M10.8 2H9a3 3 0 0 0-3 3v2H4v3h2v4h3v-4h2l.5-3H9V5a.7.7 0 0 1 .7-.7h1.1z" />,
    linkedin: <><rect x="2" y="2" width="12" height="12" rx="1.5" /><path d="M5 7v4M5 5v.1M8 11V7m0 1.2c.5-.8 1-1.2 1.9-1.2 1.3 0 1.7.9 1.7 2.2V11" /></>,
  };
  return <svg className="sidebar-nav-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  return reduced;
}

function DocumentIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M5 2.75h9l5 5v13.5H5z" strokeLinejoin="round" /><path d="M14 2.75v5h5M8 12h8M8 16h8" strokeLinecap="round" /></svg>;
}

function MailIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="1.5" /><path d="m3 6 9 7 9-7" strokeLinejoin="round" /></svg>;
}

function Sidebar({ onContact, contactOpen, contactTrigger, collapsed, onToggleCollapse, pathname, navigate }: { onContact: () => void; contactOpen: boolean; contactTrigger: RefObject<HTMLButtonElement | null>; collapsed: boolean; onToggleCollapse: () => void; pathname: string; navigate: (path: string) => void }) {
  const navigationPath = pathname.startsWith('/projects/') ? '/projects' : pathname.startsWith('/blog/') ? '/blog' : pathname;
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const closeMobileNavigation = (restoreFocus = true) => {
    if (!open) return;
    setOpen(false);
    if (restoreFocus) requestAnimationFrame(() => triggerRef.current?.focus());
  };

  useEffect(() => {
    if (!open) return;
    const unlockScroll = lockPageScroll();
    closeRef.current?.focus({ preventScroll: true });
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      } else if (event.key === 'Tab') {
        const controls = [...(sidebarRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? [])];
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    const desktop = matchMedia('(min-width: 1200px)');
    const closeOnDesktop = () => { if (desktop.matches) setOpen(false); };
    desktop.addEventListener('change', closeOnDesktop);
    window.addEventListener('keydown', closeOnEscape);
    return () => { desktop.removeEventListener('change', closeOnDesktop); window.removeEventListener('keydown', closeOnEscape); unlockScroll(); };
  }, [open]);

  const navigationGroup = (label: string, items: SidebarItem[]) => (
    <div className="sidebar-nav-group">
      <p className="sidebar-group-label">{label}</p>
      <AnimatedList items={items === portfolioNavigation ? portfolioLabels : exploreLabels} selectedIndex={items.findIndex(item => item.href === navigationPath)} selectOnClick={false} frame={false} showGradients={false} displayScrollbar={false} enableArrowNavigation={false} selectOnHover={false} animation="slide" animateOnce stagger={0.035} width="100%" maxHeight="none" gap={2} className="sidebar-list" renderItem={(_, index) => {
        const item = items[index];
        const content = <><SidebarIcon name={item.icon} /><span className="sidebar-item-label">{item.label}</span>{item.href === '/links' && <span className="sidebar-link-count">{String(officialLinks.length).padStart(2, '0')}</span>}</>;
        return item.href
          ? <a className={`nav-item${navigationPath === item.href ? ' is-current' : ''}`} href={item.href} title={collapsed ? item.label : undefined} aria-label={item.label} aria-current={navigationPath === item.href ? 'page' : undefined} target={item.external ? '_blank' : undefined} rel={item.external ? 'noopener noreferrer' : undefined} onClick={event => { if (!item.external && !event.ctrlKey && !event.metaKey && !event.shiftKey && event.button === 0) { event.preventDefault(); navigate(item.href!); closeMobileNavigation(false); } }}>{content}</a>
          : <span className="nav-item is-pending" aria-disabled="true" title={`${item.label} is planned for a future phase`}>{content}</span>;
      }} />
    </div>
  );

  return (
    <>
      <div className="mobile-sidebar-bar">
        <button ref={triggerRef} className="menu-toggle" type="button" aria-label="Open navigation" aria-expanded={open} aria-controls="primary-navigation" onClick={() => setOpen(true)}><span /><span /><span /></button>
        <a className="sidebar-brand" href="/" onClick={event => { event.preventDefault(); navigate('/'); closeMobileNavigation(false); }}>Mikhail Respicio<span className="brand-dot">.</span></a>
      </div>
      {open && <button className="sidebar-backdrop" type="button" tabIndex={-1} aria-label="Close navigation backdrop" onClick={() => closeMobileNavigation()} />}
      <aside ref={sidebarRef} className={`sidebar${open ? ' is-open' : ''}${collapsed ? ' is-collapsed' : ''}`}>
        <div className="sidebar-panel">
          <div className="sidebar-heading">
            <a className="sidebar-brand" href="/" onClick={event => { event.preventDefault(); navigate('/'); closeMobileNavigation(false); }}>Mikhail Respicio<span className="brand-dot">.</span></a>
            <button className="sidebar-collapse" type="button" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!collapsed} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={onToggleCollapse}><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="1.75" y="2.25" width="12.5" height="11.5" rx="2" /><path d="M6 2.5v11M9.5 6.25 7.75 8l1.75 1.75" /></svg></button>
            <button ref={closeRef} className="sidebar-close" type="button" aria-label="Close navigation" onClick={() => { setOpen(false); triggerRef.current?.focus(); }}>×</button>
          </div>
          <button ref={contactTrigger} className={`sidebar-contact${contactOpen || pathname === '/contact' ? ' is-current' : ''}`} type="button" aria-label="Contact" aria-haspopup="dialog" aria-expanded={contactOpen} aria-controls="global-contact-popover" title={collapsed ? 'Contact' : undefined} onClick={() => { closeMobileNavigation(false); onContact(); }}><MailIcon /><span>Contact</span></button>
          <nav id="primary-navigation" className="sidebar-nav" data-native-scroll aria-label="Sidebar navigation">
            {navigationGroup('Portfolio', portfolioNavigation)}
            <div className="sidebar-nav-divider" role="separator" />
            {navigationGroup('Explore', exploreNavigation)}
          </nav>
          <div className="sidebar-foot"><p className="sidebar-caption">GMT+8</p><SidebarFooterActions><DayNightToggle /><span className="sidebar-foot-divider" aria-hidden="true" />{footerLinks.filter(link => link.id === 'email' || link.id === 'linkedin').map(link => <a key={link.id} className="sidebar-foot-icon" href={link.href} aria-label={link.label} target={link.href.startsWith('https://') ? '_blank' : undefined} rel={link.href.startsWith('https://') ? 'noopener noreferrer' : undefined}>{link.icon === 'mail' ? <MailIcon /> : <SidebarIcon name={link.icon} />}</a>)}</SidebarFooterActions></div>
        </div>
      </aside>
    </>
  );
}

function MobileHomeControls() {
  const email = footerLinks.find(link => link.label === 'Email');
  const linkedin = footerLinks.find(link => link.label === 'LinkedIn');
  return <div className="mobile-home-controls" aria-label="Theme and social links">
    <p className="sidebar-caption">GMT+8</p>
    <div className="sidebar-foot-actions"><DayNightToggle />
      {email ? <a className="sidebar-foot-icon" href={email.href} target="_blank" rel="noopener noreferrer" aria-label="Email"><MailIcon /></a>
        : <button className="sidebar-foot-icon" type="button" aria-label="Email unavailable" disabled><MailIcon /></button>}
      {linkedin ? <a className="sidebar-foot-icon" href={linkedin.href} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><SidebarIcon name="linkedin" /></a>
        : <button className="sidebar-foot-icon" type="button" aria-label="LinkedIn unavailable" title="LinkedIn URL not configured" disabled><SidebarIcon name="linkedin" /></button>}
    </div>
  </div>;
}

function ProfilePhoto({ reduced }: { reduced: boolean }) {
  const [active, setActive] = useState(false);
  const [suppressHover, setSuppressHover] = useState(false);
  const [entranceDone, setEntranceDone] = useState(() => reduced || !portraitIntroOnThisLoad || portraitIntroUsed);
  const imageRef = useRef<HTMLImageElement>(null);
  const effectRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const frameRef = useRef(0);
  const cancelledRef = useRef(false);

  const finishEntrance = () => {
    cancelledRef.current = true;
    if (timerRef.current) clearTimeout(timerRef.current);
    cancelAnimationFrame(frameRef.current);
    if (effectRef.current) effectRef.current.style.maskImage = 'none';
    setEntranceDone(true);
  };

  useEffect(() => {
    if (entranceDone || reduced) return;
    portraitIntroUsed = true;
    cancelledRef.current = false;
    const image = imageRef.current;
    const effect = effectRef.current;
    if (!image || !effect) return;
    effect.style.maskImage = 'linear-gradient(transparent, transparent)';
    const begin = () => {
      if (cancelledRef.current) return;
      timerRef.current = setTimeout(() => {
        const width = Math.ceil(effect.clientWidth);
        const height = Math.ceil(effect.clientHeight);
        if (!width || !height) { finishEntrance(); return; }
        const start = performance.now();
        const draw = (now: number) => {
          if (cancelledRef.current) return;
          const progress = Math.min(1, (now - start) / 700);
          effect.style.maskImage = portraitDitherMask(progress, width, height);
          if (progress < 1) frameRef.current = requestAnimationFrame(draw);
          else finishEntrance();
        };
        frameRef.current = requestAnimationFrame(draw);
      }, 1800);
    };
    if (image.complete && image.naturalWidth) begin();
    else image.addEventListener('load', begin, { once: true });
    return () => {
      cancelledRef.current = true;
      if (timerRef.current) clearTimeout(timerRef.current);
      cancelAnimationFrame(frameRef.current);
      image.removeEventListener('load', begin);
    };
  }, []);

  useEffect(() => { if (reduced && !entranceDone) finishEntrance(); }, [reduced]);
  return (
    <button type="button" className={`profile-photo${active ? ' is-active' : ''}${entranceDone ? '' : ' is-entering'}`} aria-label={active ? 'Show profile photo in black and white' : 'Show profile photo in color'} aria-pressed={active} onPointerMove={event => { if (event.pointerType === 'mouse') setSuppressHover(false); }} onClick={() => { if (!entranceDone) finishEntrance(); setSuppressHover(active); setActive(value => !value); }}>
      <img ref={imageRef} src={profilePhoto} alt="Mikhail Respicio taking a mirror portrait" width="307" height="291" fetchPriority="high" />
      {!reduced && <div ref={effectRef} className="photo-effect-mask"><HalftoneReveal src={profilePhoto} fullReveal={active} suppressHover={suppressHover} fit="cover" mode="mono" shape="dot" cellSize={4} dotScale={0.72} halftoneStrength={0.08} inkColor="#111111" paperColor="#f5f5f5" contrast={1.06} brightness={0.09} invert={false} roughness={0} misregistration={0} revealRadius={150} softness={0.38} linger={0.9} reverse={false} wander={false} clickBurst={false} intro={false} className="photo-effect" /></div>}
    </button>
  );
}

function Statistic({ value, suffix, label, href, pending = false, navigate, reduced }: { value: number; suffix: string; label: string; href?: string; pending?: boolean; navigate: (path: string) => void; reduced: boolean }) {
  const content = <>
      <div className="statistic-value" aria-label={`${value}${suffix}`}>
        {reduced ? <span>{value}</span> : <CountUp to={value} duration={1.35} easing="easeOut" trigger="view" />}
        <span>{suffix}</span>
      </div>
      <p className="statistic-label">{label}</p>
      <svg className="statistic-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13" /></svg>
    </>;
  return href
    ? <a className="statistic is-interactive" href={href} onClick={event => { if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey) return; event.preventDefault(); navigate(href); }}>{content}</a>
    : pending ? <button className="statistic" type="button" disabled title="Details not yet available">{content}</button>
    : <div className="statistic">{content}</div>;
}

export default function App() {
  const reduced = useReducedMotion();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const contactTrigger = useRef<HTMLButtonElement>(null);
  const [pathname, setPathname] = useState(() => window.location.pathname.replace(/\/$/, '') || '/');
  const previousPathname = useRef(pathname);
  const navigate = usePortfolioScroll(pathname, setPathname);
  const openResume = () => { if (resumeUrl) window.open(resumeUrl, '_blank', 'noopener,noreferrer'); };



  useEffect(() => { applySeo(pathname); }, [pathname]);
  useEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    const focusHeading = () => {
      const heading = document.querySelector<HTMLElement>('.portfolio-page h1, #hero-title');
      if (!heading) return false;
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      return true;
    };
    if (focusHeading()) return;
    const observer = new MutationObserver(() => { if (focusHeading()) observer.disconnect(); });
    observer.observe(document.querySelector('.main-page-body') || document.body, { childList: true, subtree: true });
    const timeout = setTimeout(() => observer.disconnect(), 3000);
    return () => { observer.disconnect(); clearTimeout(timeout); };
  }, [pathname]);


  return (
    <>
    <ClickSpark sparkColor="currentColor" sparkSize={7} sparkRadius={25} sparkCount={6} sparkWidth={1.4} duration={420} cooldown={600} easing="ease-out" shape="line" randomness={0.1} glow={0} ring={false} layer="front" layerZIndex={30} disabled={reduced} ignoreSelector=".theme-toggle">
    <div className={`site-shell${sidebarCollapsed ? ' sidebar-is-collapsed' : ''}`}>
      <Sidebar onContact={() => {
        if (!contactOpen && document.querySelector('dialog[open]')) return;
        setContactOpen(value => !value);
      }} contactOpen={contactOpen} contactTrigger={contactTrigger} collapsed={sidebarCollapsed} onToggleCollapse={() => setSidebarCollapsed(value => !value)} pathname={pathname} navigate={navigate} />
      <main id={pathname === '/' ? 'home' : undefined} className="main-content">
        <div className="main-page-body">
        {pathname === '/' ? <>
        <section className="hero" aria-labelledby="hero-title">
          <div className="profile-introduction">
            <MobileHomeControls />
            <ProfilePhoto reduced={reduced} />
            <div className="intro-copy">
              <div className="name-row">
                <h1 id="hero-title" tabIndex={-1}>Mikhail Respicio</h1>
                {resumeUrl && <div className="resume-desktop">
                  <PortfolioActionButton variant="resume" reducedMotion={reduced} onClick={openResume} aria-label="View Resume">
                    <DocumentIcon /><span className="resume-label">View Resume</span>
                  </PortfolioActionButton>
                </div>}
              </div>
              <p className="roles">Software Developer <span aria-hidden="true">·</span> UI/UX Designer<br />Graphic Designer</p>
              {resumeUrl && <div className="resume-mobile">
                <PortfolioActionButton variant="resume" reducedMotion={reduced} onClick={openResume} aria-label="View Resume">
                  <DocumentIcon /><span>View Resume</span>
                </PortfolioActionButton>
              </div>}
              <div className="biography">
                <p>I'm a developer who enjoys turning ideas into <strong>useful, well-designed digital experiences</strong> that make everyday tasks easier.</p>
                <p>I enjoy exploring new technologies, designing in <span className="biography-tool"><strong>Figma</strong><span role="img" aria-label="Figma logo" className="biography-figma"><img src="/icons/figma.svg" alt="" width="16" height="16" /></span></span>, and using <strong><span className="biography-ai-tool">AI <span className="biography-ai-icons" role="img" aria-label="Codex, ChatGPT, Claude, and Gemini logos"><img src="/icons/codex.svg" alt="" width="16" height="16" /><img src="/icons/chatgpt.svg" alt="" width="16" height="16" /><img src="/icons/claude.svg" alt="" width="16" height="16" /><img src="/icons/gemini.svg" alt="" width="16" height="16" /></span></span> to improve my development workflow</strong>. I like experimenting, solving problems, and finding better ways to bring ideas to life.</p>
              </div>
              <div className="hero-action-row">
                <a href="/about" className="about-link" onClick={event => { if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey) return; event.preventDefault(); navigate('/about'); }}>
                  <span className="about-arrow" aria-hidden="true">↓</span>
                  {reduced ? <span>More about me</span> : <SplitText text="More about me" tag="span" splitType="words" effect="fade" from={{ opacity: 0.55 }} to={{ opacity: 1 }} duration={0.35} delay={0.05} trigger="load" textAlign="left" />}
                </a>
              </div>
            </div>
          </div>

          <ScrollReveal className="statistics" aria-label="Portfolio statistics">
            <Statistic value={5} suffix={'+\u00a0yrs'} label="Creative Design" href="/projects#creative-design" navigate={navigate} reduced={reduced} />
            <Statistic value={2} suffix={'+\u00a0yrs'} label="Building Software" href="/projects#building-software" navigate={navigate} reduced={reduced} />
            <Statistic value={2} suffix="×" label="Hackathon Winner" href="/blog/hackathon-journey" navigate={navigate} reduced={reduced} />
          </ScrollReveal>
        </section>
        <HomepageSections navigate={navigate} />
        </> : <Suspense fallback={<div className="portfolio-page" aria-busy="true" aria-label="Loading page" />}><PortfolioPages pathname={pathname} navigate={navigate} reduced={reduced} /></Suspense>}
        </div>
        <PortfolioFooter />
        <ImageLightbox />
        <BackToTop />
        <ContactPopover open={contactOpen} trigger={contactTrigger} onClose={() => setContactOpen(false)} pathname={pathname} />
      </main>
    </div>
    </ClickSpark>
    </>
  );
}
