import ProjectBackLink from './ProjectBackLink';
import ProjectJourneySection from './ProjectJourney';
import { lazy, Suspense, useState, type ReactNode } from 'react';
import { allCreativeProjects, getProjectShortDescription, type PortfolioProject } from '../projectData';
import { skillGroups } from '../content/skills';
import ProjectVideoCover from './ProjectVideoCover';
import ThemedProjectImage from './ThemedProjectImage';
import ScrollReveal from './ScrollReveal';
import './StackSkillsPage.css';
import './ProjectDetailPage.css';
import './ComputerSocietyShowcase.css';
import './internship-saver/InternshipSaverPresentation.css';

const DevugPresentation = lazy(() => import('./devug/DevugPresentation'));
const HuddlePresentation = lazy(() => import('./huddle/HuddlePresentation'));
const InternshipSaverPresentation = lazy(() => import('./internship-saver/InternshipSaverPresentation'));
const BloomHavenCaseStudy = lazy(() => import('./BloomHavenCaseStudy'));
const IceaShowcase = lazy(() => import('./IceaShowcase'));
const ComputerSocietyShowcase = lazy(() => import('./ComputerSocietyShowcase'));

type Props = { project: PortfolioProject; navigate: (path: string) => void };
function Image({ src, alt, cover = false, dimensions, priority = false }: { src: string | null; alt: string; cover?: boolean; dimensions?: {width: number; height: number}; priority?: boolean }) {
  const [failed, setFailed] = useState(false);
  return src && !failed ? <img src={src} alt={alt} width={dimensions?.width} height={dimensions?.height} loading={cover ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} onError={() => setFailed(true)} />
    : <div className="project-detail-placeholder" role="img" aria-label={`${alt} unavailable`}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="3" y="4" width="18" height="14" rx="2" /><path d="M8 21h8m-4-3v3" /></svg><span>Project preview coming soon</span></div>;
}
function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className="project-detail-section"><ScrollReveal><h2>{title}</h2>{children}</ScrollReveal></section>;
}
function List({ title, items }: { title: string; items?: string[] }) {
  return items?.length ? <Section title={title}><BulletList items={items} /></Section> : null;
}
const clean = (text: string) => text.replace(/<!--[\s\S]*$/, '').replace('Individual contribution boundaries are not specified in the source.', '').trim();
const arrow = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 19 19 5M8 5h11v11" /></svg>;

function Paragraphs({ items }: { items: string[] }) { return <>{items.map(text => <p key={text}>{text}</p>)}</>; }
function BulletList({ items }: { items: string[] }) { return <ul className="project-detail-bullets">{items.map(text => <li key={text}>{text}</li>)}</ul>; }
export default function ProjectDetailPage({ project, navigate }: Props) {
  const details = project.details;
  const study = project.caseStudy;
  const interactive = project.id === 'computer-society' && !!project.lanyard;
  const description = getProjectShortDescription(project);
  const liveUrl = project.projectUrl && /^https?:\/\//.test(project.projectUrl) ? project.projectUrl : null;
  const client = project.internshipMedia ? project.client : project.client || (project.logo ? { name: project.productName || project.name, subtitle: project.projectType || project.category, logo: project.logo } : undefined);
  const visitUrl = client?.url && /^https?:\/\//.test(client.url) ? client.url : liveUrl;
  const content = project.detailContent;
  const overview = content?.overview ?? [clean(project.about || project.description), clean(project.credits || '')].filter(Boolean);
  const features = content?.features ?? details?.features ?? [];
  const highlights = content?.highlights ?? [...(details?.contributions || []), ...(details?.deliverables || [])];
  const knownSkills = new Map(skillGroups.flatMap(group => group.skills).map(skill => [skill.name, skill]));
  const builtWith = content?.builtWith ?? [...new Set([...project.technologies, ...(details?.tools || [])])].map(name => ({ ...knownSkills.get(name === 'CSS' ? 'CSS3' : name), name }));
  if (project.id === 'bloom-haven') return <Suspense fallback={<article className="portfolio-page" aria-label="Loading Bloom Haven case study" />}><BloomHavenCaseStudy project={project} navigate={navigate} /></Suspense>;
  return <article className={`portfolio-page project-detail-page${interactive ? ' computer-society-detail' : ''}${project.id === '10buildline' ? ' buildline-detail' : ''}${project.devugMedia ? ' devug-detail' : ''}${project.huddleMedia ? ' huddle-detail' : ''}${project.internshipMedia ? ' internship-saver-detail' : ''}`}>
    <header className="portfolio-page-header project-detail-header">
      <ProjectBackLink navigate={navigate} />
      {interactive && <Suspense fallback={<div className="computer-society-showcase" aria-label="Loading Computer Society showcase" />}><ComputerSocietyShowcase project={project} /></Suspense>}
      <ScrollReveal>{project.internshipMedia ? <div className="internship-saver-title">{project.logo && <img src={project.logo} width={48} height={48} alt="" />}<h1 tabIndex={-1}>{project.name}</h1></div> : <h1 tabIndex={-1}>{study?.title || project.name}</h1>}
      {description && <p className="project-detail-intro">{description}</p>}
      {project.fullTitle && <p className="project-detail-intro">{project.fullTitle}</p>}
      </ScrollReveal>
    </header>
    {client ? <div className="project-detail-client">
      {client.logo && <img src={client.logo} alt="" width={36} height={36} />}
      <div className="project-detail-client-copy"><span>{client.name}</span>{client.subtitle && <small>{client.subtitle}</small>}</div>
      {project.devugMedia || project.huddleMedia ? <div className="project-detail-client-actions">{visitUrl && <a className="project-detail-text-link" href={visitUrl} target="_blank" rel="noopener noreferrer">Visit{arrow}</a>}{project.repositoryUrl && <a className="project-detail-text-link" href={project.repositoryUrl} target="_blank" rel="noopener noreferrer">GitHub{arrow}</a>}</div> : visitUrl && <a className="project-detail-text-link" href={visitUrl} target="_blank" rel="noopener noreferrer">{project.id === 'impostor-game' ? 'View Live Project' : 'Visit'}{arrow}</a>}
      {project.id === '10buildline' && project.repositoryUrl && <a className="project-detail-text-link" href={project.repositoryUrl} target="_blank" rel="noopener noreferrer">GitHub{arrow}</a>}
    </div> : liveUrl && <div className="project-detail-client"><a className="project-detail-text-link" href={liveUrl} target="_blank" rel="noopener noreferrer">Visit{arrow}</a></div>}
    {!interactive && !project.devugMedia && !project.huddleMedia && <div className="project-detail-cover">{project.videoCover ? <ProjectVideoCover key={project.id} cover={project.videoCover} name={project.name} /> : project.internshipMedia && project.coverImage ? <ThemedProjectImage src={project.coverImage} darkSrc={project.coverImageDark} width={project.coverDimensions?.width} height={project.coverDimensions?.height} alt={project.coverAlt || `${project.name} cover`} loading="eager" fetchPriority="high" /> : <Image key={project.coverImage || project.imagePath} src={project.coverImage || project.imagePath} alt={project.coverAlt || `${project.name} cover`} dimensions={project.coverDimensions} cover />}</div>}
    {project.devugMedia && <Suspense fallback={<div style={{ aspectRatio: '16 / 9' }} aria-label="Loading Devug presentation" />}><DevugPresentation media={project.devugMedia} /></Suspense>}
    {project.huddleMedia && <Suspense fallback={<div style={{ aspectRatio: '16 / 9' }} aria-label="Loading Huddle presentation" />}><HuddlePresentation media={project.huddleMedia} /></Suspense>}
    {project.internshipMedia && <Suspense fallback={<div style={{ aspectRatio: '16 / 9' }} aria-label="Loading Internship Saver presentation" />}><InternshipSaverPresentation media={project.internshipMedia} /></Suspense>}
    {overview.length > 0 && <Section title="Overview"><Paragraphs items={overview} /></Section>}
    {project.detailSections?.map(section => <Section key={section.title} title={section.title}><Paragraphs items={section.paragraphs} />{section.items?.length ? <BulletList items={section.items} /> : null}</Section>)}
    {project.id === 'icea' && project.iceaMedia && <Suspense fallback={null}><IceaShowcase media={project.iceaMedia} /></Suspense>}
    {content?.featureLimitations?.length ? <Section title="Features"><h3>Implemented</h3><BulletList items={features} /><h3 className="project-detail-limitations-heading">Planned or partially implemented</h3><BulletList items={content.featureLimitations} /></Section> : <List title="Features" items={features} />}
    <List title={content?.highlightsTitle || (project.id === '10buildline' ? 'Project Milestones' : 'Highlights')} items={highlights} />
    {project.id === 'impostor-game' && <Section title="Application showcase"><div className="project-detail-gallery">{project.gallery.map(src => <a key={src} href={src} data-image-gallery-link><img src={src} alt="Find the Impostor live application landing screen" loading="lazy" /></a>)}</div></Section>}
    {builtWith.length > 0 && <Section title={allCreativeProjects.some(item => item.id === project.id) ? 'Designed With' : 'Built With'}>{content?.builtWithLabel && <p className="project-detail-presentation-label">{content.builtWithLabel}</p>}<ul className="stack-skills-tags">{builtWith.map(item => <li className="stack-skills-tag" key={item.name}>{item.icon && <img src={item.icon} className={item.ink ? 'is-ink' : undefined} alt="" width={18} height={18} loading="lazy" />}<span>{item.name}</span></li>)}</ul></Section>}

    {project.journey && <ProjectJourneySection journey={project.journey} />}
  </article>;
}
