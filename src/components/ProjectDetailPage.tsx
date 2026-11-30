import { useState, type ReactNode } from 'react';
import { creativeProjects, selectedProjects, softwareProjects, type PortfolioProject } from '../projectData';
import './ProjectDetailPage.css';

type Props = { project: PortfolioProject; navigate: (path: string) => void };
function Link({ href, navigate, children, className = 'showcase-project-action' }: { href: string; navigate: Props['navigate']; children: ReactNode; className?: string }) {
  return <a className={className} href={href} onClick={event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault(); navigate(href);
  }}>{children}</a>;
}
function Image({ src, alt, cover = false }: { src: string | null; alt: string; cover?: boolean }) {
  const [failed, setFailed] = useState(false);
  return src && !failed ? <img src={src} alt={alt} loading={cover ? 'eager' : 'lazy'} onError={() => setFailed(true)} />
    : <div className="project-detail-placeholder" role="img" aria-label={`${alt} unavailable`}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="3" y="4" width="18" height="14" rx="2" /><path d="M8 21h8m-4-3v3" /></svg><span>Project preview coming soon</span></div>;
}
function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className="project-detail-section"><h2>{title}</h2>{children}</section>;
}
function List({ title, items }: { title: string; items?: string[] }) {
  return items?.length ? <Section title={title}><ul>{items.map((item, index) => <li key={index}>{item}</li>)}</ul></Section> : null;
}
const clean = (text: string) => text.replace(/<!--[\s\S]*$/, '').replace('Individual contribution boundaries are not specified in the source.', '').trim();
const arrow = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 19 19 5M8 5h11v11" /></svg>;

export default function ProjectDetailPage({ project, navigate }: Props) {
  const software = softwareProjects.some(item => item.id === project.id);
  const categoryProjects = software ? softwareProjects : creativeProjects;
  const index = selectedProjects.findIndex(item => item.id === project.id);
  const previous = selectedProjects[index - 1], next = selectedProjects[index + 1];
  const details = project.details;
  const gallery = [...new Set(project.gallery.length ? project.gallery : project.imagePath ? [project.imagePath] : [])];
  const tools = [...new Set([...project.technologies, ...(details?.tools || [])])];
  const links = [
    { label: 'Live website', href: project.projectUrl },
    { label: 'GitHub repository', href: project.repositoryUrl },
    { label: 'Figma prototype', href: details?.prototypeUrl },
  ].filter((link): link is { label: string; href: string } => Boolean(link.href && /^https?:\/\//.test(link.href)));
  return <article className="portfolio-page project-detail-page">
    <header className="portfolio-page-header project-detail-header">
      <Link href={`/projects#showcase-${project.id}`} navigate={navigate} className="page-back"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m12 5-7 7 7 7M5 12h14" /></svg>Back to Projects</Link>
      <p className="project-detail-eyebrow">{software ? 'Building Software' : 'Creative Design & UI/UX'} <span>{String(categoryProjects.findIndex(item => item.id === project.id) + 1).padStart(2, '0')} / {String(categoryProjects.length).padStart(2, '0')}</span></p>
      <div className="project-detail-title">{project.logo && <img src={project.logo} alt="" width={48} height={48} />}<h1 tabIndex={-1}>{project.name}</h1></div>
      {project.description && <p className="project-detail-intro">{project.description}</p>}
    </header>
    <div className="project-detail-cover"><Image key={project.coverImage || project.imagePath} src={project.coverImage || project.imagePath} alt={`${project.name} cover`} cover /></div>
    <Section title="Project information"><dl>
      <div><dt>Category</dt><dd>{project.category}</dd></div>
      {project.role && <div><dt>My role</dt><dd>{project.role}</dd></div>}
      {details?.year && <div><dt>Year</dt><dd>{details.year}</dd></div>}
    </dl>{tools.length > 0 && <div className="project-detail-tools"><h3>{software ? 'Technologies & tools' : 'Design tools'}</h3><ul>{tools.map(tool => <li key={tool}>{tool}</li>)}</ul></div>}</Section>
    {clean(project.about) && <Section title="About the project"><p>{clean(project.about)}</p></Section>}
    {details?.purpose && <Section title={software ? 'Project purpose' : 'Design objective'}><p>{details.purpose}</p></Section>}
    {(details?.problem || details?.solution) && <Section title="Problem & solution">{details.problem && <p>{details.problem}</p>}{details.solution && <p>{details.solution}</p>}</Section>}
    <List title="My contributions" items={details?.contributions} />
    <List title={software ? 'Key features' : 'Design highlights'} items={details?.features} />
    <List title={software ? 'Development process' : 'Creative process'} items={details?.process} />
    <List title="Design deliverables" items={details?.deliverables} />
    {gallery.length > 0 && <Section title="Project gallery"><div className="project-detail-gallery">{gallery.map((src, i) => <a key={src} href={src} target="_blank" rel="noopener noreferrer" aria-label={`Open ${project.name} image ${i + 1} at full size`}><Image src={src} alt={`${project.name} — image ${i + 1}`} /></a>)}</div></Section>}
    {project.credits && clean(project.credits) && <Section title="Collaborators & attribution"><p>{clean(project.credits)}</p></Section>}
    {links.length > 0 && <Section title="Explore the project"><div className="project-detail-actions">{links.map(link => <a className="showcase-project-action" key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">{link.label}{arrow}</a>)}</div></Section>}
    {!project.description && !project.about && <p className="project-detail-coming">More project details coming soon.</p>}
    <nav className="project-detail-pagination" aria-label="Previous and next project">
      <div>{previous && <Link href={previous.detailPageUrl!} navigate={navigate}><span><small>Previous project</small>{previous.navigationLabel}</span></Link>}</div>
      <div>{next && <Link href={next.detailPageUrl!} navigate={navigate}><span><small>Next project</small>{next.navigationLabel}</span>{arrow}</Link>}</div>
    </nav>
  </article>;
}
