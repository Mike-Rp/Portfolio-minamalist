import { usePageExpansion } from '../scroll/usePageExpansion';
import ContributionCalendar from './ContributionCalendar';
import ExperiencePreview from './ExperienceRows';
import { useEffect, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { experience, projects, stack } from '../homepageData';
import ScrollReveal from './ScrollReveal';
import ThemedProjectImage from './ThemedProjectImage';

type ContributionDay = { date: string; count: number; level: number };
type ContributionData = { days: ContributionDay[]; total: number };
const contributionUrl = 'https://github-contributions-api.jogruber.de/v4/Mike-Rp?y=last';
const cacheKey = 'mikhail-github-contributions-v1';

function SectionHeading({ id, children, count }: { id: string; children: string; count?: number }) {
  return <div className="editorial-heading"><h2 id={id}>{children}</h2>{count !== undefined && <span>{String(count).padStart(2, '0')}</span>}</div>;
}

function ExperienceSection() {
  const [expanded, toggleExpanded] = usePageExpansion('home-experience');
  useEffect(() => {
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(frame);
  }, [expanded]);
  return <section className="editorial-section" aria-labelledby="experience-title">
    <ScrollReveal>
    <SectionHeading id="experience-title" count={experience.length}>Experience</SectionHeading>
    <div id="experience-list">
      <ExperiencePreview limit={expanded ? experience.length : 3} />
    </div>
    <button className="editorial-more" type="button" aria-expanded={expanded} aria-controls="experience-list" onClick={toggleExpanded}>{expanded ? 'Show less' : `+ ${experience.length - 3} more`}</button>
    <div className="education-block">
      <h3 className="editorial-subheading">Education</h3>
      <div className="experience-row"><div><h4>BS Information Technology</h4><p>STI College</p></div><time>2023</time></div>
    </div>
    </ScrollReveal>
  </section>;
}

function ProjectArrow() {
  return <svg className="featured-project-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 19 19 5M8 5h11v11" /></svg>;
}

function ProjectsSection({ navigate }: { navigate: (path: string) => void }) {
  const [expanded, toggleExpanded] = usePageExpansion('home-projects');
  useEffect(() => {
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(frame);
  }, [expanded]);
  const shown = expanded ? projects : projects.slice(0, 3);
  const follow = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault(); navigate(href);
  };
  return <section className="editorial-section homepage-projects" aria-labelledby="projects-title">
    <ScrollReveal>
    <div className="editorial-heading featured-projects-heading"><h2 id="projects-title">Featured Projects</h2><a href="/projects" onClick={event => follow(event, '/projects')}>View All Projects <ProjectArrow /></a></div>
    <div id="projects-list">
      {shown.map((project, index) => <a href={project.detailPageUrl} onClick={event => follow(event, project.detailPageUrl)} className={`project-row${!expanded && index === 2 ? ' is-preview' : ''}`} key={project.id}>
        <div className="project-thumb" aria-hidden={project.thumbnailAlt ? undefined : true}>{project.thumbnailImage && (project.thumbnailImageDark ? <ThemedProjectImage src={project.thumbnailImage} darkSrc={project.thumbnailImageDark} srcSet={project.thumbnailImage2x ? `${project.thumbnailImage} 1x, ${project.thumbnailImage2x} 2x` : undefined} alt={project.thumbnailAlt || ''} width={600} height={400} loading="lazy" decoding="async" /> : <img src={project.thumbnailImage} alt="" width={72} height={48} loading="lazy" decoding="async" />)}</div>
        <div className="project-copy"><h3>{project.title}</h3>{project.description && <p>{project.description}</p>}</div>
        <ProjectArrow />
      </a>)}
    </div>
    <button className="editorial-more" type="button" aria-expanded={expanded} aria-controls="projects-list" onClick={toggleExpanded}>{expanded ? 'Show less' : `+ ${projects.length - 3} more`}</button>
    </ScrollReveal>
  </section>;
}

function StackSection() {
  return <section className="editorial-section" aria-labelledby="stack-title">
    <ScrollReveal>
    <SectionHeading id="stack-title">Stack and Skills</SectionHeading>
    <div>{stack.map(group => <div className="stack-row" key={group.category}><h3>{group.category}</h3><p>{group.skills.join(', ')}</p></div>)}</div>
    </ScrollReveal>
  </section>;
}

function validContributionData(value: unknown): ContributionData | null {
  if (!value || typeof value !== 'object') return null;
  const input = value as { contributions?: unknown; total?: { lastYear?: unknown } };
  if (!Array.isArray(input.contributions) || typeof input.total?.lastYear !== 'number') return null;
  const days = input.contributions.filter((day): day is ContributionDay =>
    typeof day?.date === 'string' && typeof day?.count === 'number' && typeof day?.level === 'number');
  return days.length >= 300 ? { days, total: input.total.lastYear } : null;
}

function ContributionsSection() {
  const [data, setData] = useState<ContributionData | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading');

  useEffect(() => {
    const controller = new AbortController();
    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey) || 'null') as { saved?: number; data?: ContributionData } | null;
      if (cached?.saved && Date.now() - cached.saved < 12 * 60 * 60 * 1000 && cached.data) {
        setData(cached.data);
        setStatus('ready');
        return () => controller.abort();
      }
    } catch { /* Ignore an invalid cache entry. */ }
    fetch(contributionUrl, { signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error('Contribution request failed'); return response.json() as Promise<unknown>; })
      .then(value => {
        const parsed = validContributionData(value);
        if (!parsed) throw new Error('Invalid contribution data');
        setData(parsed);
        setStatus('ready');
        try { localStorage.setItem(cacheKey, JSON.stringify({ saved: Date.now(), data: parsed })); } catch { /* Storage is optional. */ }
      })
      .catch(error => { if (error instanceof Error && error.name !== 'AbortError') setStatus('unavailable'); });
    return () => controller.abort();
  }, []);

  return <section className="editorial-section" aria-labelledby="github-title">
    <ScrollReveal>
    <div className="editorial-heading"><h2 id="github-title">GitHub Contributions</h2><a href="https://github.com/Mike-Rp" target="_blank" rel="noopener noreferrer">View GitHub ↗</a></div>
    {status === 'ready' && data ? <ContributionCalendar days={data.days} total={data.total} /> : <p className="contribution-status" role="status">{status === 'loading' ? 'Loading contribution activity…' : 'Contribution activity is unavailable right now.'}</p>}
    </ScrollReveal>
  </section>;
}

export default function HomepageSections({ navigate }: { navigate: (path: string) => void }) {
  return <div className="homepage-sections"><ExperienceSection /><ProjectsSection navigate={navigate} /><StackSection /><ContributionsSection /></div>;
}
