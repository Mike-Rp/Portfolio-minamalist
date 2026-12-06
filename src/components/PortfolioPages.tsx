import StackSkillsPage from './StackSkillsPage';
import ExperienceTimeline from './ExperienceTimeline';
import CertificationsPage from './CertificationsPage';
import ExperienceRows from './ExperienceRows';
import PhotoStack, { type StackPhoto } from './PhotoStack';
import aboutContent from '../content/about.json';
import ProjectsShowcase from './ProjectsShowcase';
import ScrollReveal from './ScrollReveal';
import ProjectDetailPage from './ProjectDetailPage';
import { getProjectBySlug } from '../projectData';
import ContactForm from './ContactForm';
import LinksPage from './LinksPage';
import BlogPage from './BlogPage';
import { visiblePosts } from '../blogData';

type Props = { pathname: string; navigate: (path: string) => void; reduced: boolean };

function InternalLink({ href, children, navigate, className }: { href: string; children: React.ReactNode; navigate: Props['navigate']; className?: string }) {
  return <a href={href} className={className} onClick={event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    navigate(href);
  }}>{children}</a>;
}

function PageFrame({ title, children, navigate, className }: { title: string; children: React.ReactNode; navigate: Props['navigate']; className?: string }) {
  const back = { path: '/', label: 'Home' };
  return <div className={`portfolio-page${className ? ` ${className}` : ''}`}>
    <header className="portfolio-page-header">
      <InternalLink href={back.path} navigate={navigate} className="page-back"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m12 5-7 7 7 7M5 12h14" /></svg>{back.label}</InternalLink>
      <h1 tabIndex={-1}>{title}</h1>
    </header>
    {children}
  </div>;
}


function Education() {
  return <section className="page-section" aria-labelledby="education-page-title"><ScrollReveal><h2 id="education-page-title">Education</h2><div className="experience-row"><div><h3>BS Information Technology</h3><p>STI College</p></div><time>2023</time></div></ScrollReveal></section>;
}

const aboutPhotos = aboutContent.photos as StackPhoto[];

function AboutPage({ navigate }: { navigate: Props['navigate'] }) {
  return <div className="portfolio-page about-page">
    <header className="portfolio-page-header">
      <InternalLink href="/" navigate={navigate} className="about-home-link"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m12 5-7 7 7 7M5 12h14" /></svg>Home</InternalLink>
      <h1 tabIndex={-1}>More about me</h1>
    </header>
    <ScrollReveal><PhotoStack photos={aboutPhotos} preview /></ScrollReveal>
    <section className="about-copy" aria-label="About Mikhail Respicio">
      <ScrollReveal>
      <div className="about-identity"><h2>Mikhail Respicio</h2><p>Software Developer · UI/UX Designer · Graphic Designer</p></div>
      {aboutContent.biography.map((paragraph,index) => <p key={index}>{paragraph.parts.map((part,i) => 'emphasis' in part && part.emphasis ? <strong key={i}>{part.text}</strong> : part.text)}</p>)}
      <InternalLink href="/contact" navigate={navigate} className="about-contact-link">Get in touch</InternalLink>
      </ScrollReveal>
    </section>
    <section className="page-section about-experience" aria-labelledby="about-experience-title"><ScrollReveal><h2 id="about-experience-title">Experience</h2></ScrollReveal><ExperienceRows /></section>
    <Education />
  </div>;
}

export default function PortfolioPages({ pathname, navigate, reduced }: Props) {
  if (pathname === '/blog') return <BlogPage navigate={navigate} />;
  const post = visiblePosts.find(post => pathname === `/blog/${post.slug}`);
  if (post) return <BlogPage navigate={navigate} post={post} />;
  if (pathname === '/links') return <LinksPage navigate={navigate} />;
  if (pathname === '/about') return <AboutPage navigate={navigate} />;

  if (pathname === '/projects') return <PageFrame title="Projects" navigate={navigate} className="projects-page">
    <ProjectsShowcase navigate={navigate} />
  </PageFrame>;

  if (pathname.startsWith('/projects/')) {
    const project = getProjectBySlug(pathname.slice('/projects/'.length));
    return project ? <ProjectDetailPage key={project.id} project={project} navigate={navigate} />
      : <PageFrame title="Project not found" navigate={navigate}><p className="page-empty">This project is unavailable.</p><InternalLink href="/projects" navigate={navigate} className="page-back">Back to Projects</InternalLink></PageFrame>;
  }

  if (pathname === '/experience') return <PageFrame title="Experience" navigate={navigate} className="experience-timeline-page">
    <ExperienceTimeline />
    <Education />
  </PageFrame>;

  if (pathname === '/stack') return <PageFrame title="Stack & Skills" navigate={navigate} className="stack-skills-page"><StackSkillsPage /></PageFrame>;

  if (pathname === '/certifications') return <PageFrame title="Certifications" navigate={navigate}><CertificationsPage reduced={reduced} /></PageFrame>;

  if (pathname === '/contact') return <PageFrame title="Contact" navigate={navigate} className="contact-page">
    <ContactForm />
  </PageFrame>;

  return <PageFrame title="Page not found" navigate={navigate}><p className="page-empty">This page is not available.</p></PageFrame>;
}
