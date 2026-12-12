import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { creativeProjects, softwareProjects, getProjectShortDescription, type PortfolioProject } from '../projectData';
import ProjectNavigation, { type ProjectScrollBindings } from './ProjectNavigation';
import ProjectVideoCover from './ProjectVideoCover';
import ThemedProjectImage from './ThemedProjectImage';
import './ProjectsShowcase.css';
import { scrollPortfolioTo } from '../scroll/usePortfolioScroll';

gsap.registerPlugin(ScrollTrigger);
const number = (value: number) => String(value).padStart(2, '0');

function Preview({ project, index, design = false }: { project: PortfolioProject; index: number; design?: boolean }) {
  const [failedSources, setFailedSources] = useState<string[]>([]);
  const source = [project.coverImage, project.imagePath].find(path => path && !failedSources.includes(path));
  return <div className={`showcase-preview${design ? ' is-design' : ''}${project.coverImage ? ' has-cover' : ''}`}>
    {project.videoCover ? <ProjectVideoCover cover={project.videoCover} name={project.name} /> : source && project.coverImageDark
      ? <ThemedProjectImage src={source} darkSrc={project.coverImageDark} alt={project.coverAlt || `${project.name} preview`} width={project.coverDimensions?.width} height={project.coverDimensions?.height} loading="lazy" style={{objectFit: 'contain', objectPosition: project.imagePosition}} onError={() => setFailedSources(previous => [...previous, source])} /> : source
      ? <img src={source} width={project.coverDimensions?.width} height={project.coverDimensions?.height} alt={project.coverAlt || `${project.name} preview`} style={{ objectFit: source === project.coverImage ? 'contain' : project.imageFit as CSSProperties['objectFit'], objectPosition: project.imagePosition }} loading="lazy" onError={() => setFailedSources(previous => [...previous, source])} />
      : <div className={`showcase-placeholder tone-${index % 6}`} role="img" aria-label={`${project.name} ${design ? 'artwork' : 'project'} placeholder`}>
        {design
          ? <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="26" height="22" rx="2" /><circle cx="11" cy="12" r="2" /><path d="m5 24 8-8 5 5 4-4 6 6" /></svg>
          : <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="26" height="20" rx="2" /><path d="M3 10h26M13 28h6M16 25v3" /></svg>}
        <small>{design ? 'Image placeholder' : 'Project preview'}</small>
      </div>}
  </div>;
}

function ProjectCard({ project, index, design = false, navigate }: { project: PortfolioProject; index: number; design?: boolean; navigate: (path: string) => void }) {
  const destination = project.detailPageUrl!;
  const description = getProjectShortDescription(project);
  const tags = design
    ? project.detailContent?.builtWith?.map(tool => tool.name) ?? [...new Set([...project.technologies, ...(project.details?.tools || [])])]
    : project.technologies;
  const label = <>View Project <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 19 19 5M8 5h11v11" /></svg></>;
  return <article className={`software-showcase-card${design ? ' creative-project-card' : ''}`} id={`showcase-${project.id}`} aria-labelledby={`project-${project.id}`}>
    <Preview project={project} index={index} design={design} />
    <div className="software-showcase-body">
      <div className="showcase-card-heading"><h3 id={`project-${project.id}`}>{project.name}</h3><span className="showcase-number">{number(index + 1)} / {number(design ? creativeProjects.length : softwareProjects.length)}</span></div>
      {design && <p className="showcase-category">{project.category}</p>}
      {description && <p className="showcase-description">{description}</p>}
      <div className="showcase-card-bottom">
        <ul className="showcase-tags" aria-label={design ? 'Design tools' : 'Technologies'}>{tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
        <a className="showcase-project-action" href={destination} onClick={event => {
          if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          event.preventDefault(); navigate(destination);
        }}>{label}</a>
      </div>
    </div>
  </article>;
}

function SectionHeading({ design = false }: { design?: boolean }) {
  return <div className="showcase-section-heading"><h2 id={design ? 'design-showcase-title' : 'software-showcase-title'}><span>{design ? '02' : '01'}</span><span aria-hidden="true">—</span> {design ? 'Creative Design & UI/UX' : 'Building Software'} <span className="showcase-count">({number(design ? creativeProjects.length : softwareProjects.length)})</span></h2></div>;
}

export default function ProjectsShowcase({ navigate }: { navigate: (path: string) => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const softwareRef = useRef<HTMLElement>(null);
  const designRef = useRef<HTMLElement>(null);
  const bindings = useRef<ProjectScrollBindings>(new Map());
  const [layoutRevision, setLayoutRevision] = useState(0);
  useLayoutEffect(() => {
    const id = location.hash.slice(1);
    if (!id.startsWith('showcase-')) return;
    let restoreFrame = 0;
    const frame = requestAnimationFrame(() => {
      restoreFrame = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        const card = document.getElementById(id);
        if (!card) return;
        const binding = bindings.current.get(id.slice('showcase-'.length));
        scrollPortfolioTo(binding ? binding.target() : card.getBoundingClientRect().top + window.scrollY - 96, true);
      });
    });
    return () => { cancelAnimationFrame(frame); cancelAnimationFrame(restoreFrame); };
  }, []);

  useEffect(() => {
    const resize = () => setLayoutRevision(value => value + 1);
    const root = rootRef.current;
    const sidebar = document.querySelector<HTMLElement>('.sidebar');
    let width = root?.clientWidth;
    let sidebarWidth = sidebar?.getBoundingClientRect().width;
    let disposed = false;
    // Sidebar expansion can resize the showcase without a window resize event.
    // Watch width only: pin-spacer height updates must never retrigger this loop.
    const observer = new ResizeObserver(() => {
      const nextWidth = root?.clientWidth;
      const nextSidebarWidth = sidebar?.getBoundingClientRect().width;
      const shifted = nextSidebarWidth !== sidebarWidth;
      sidebarWidth = nextSidebarWidth;
      if (nextWidth !== width) { width = nextWidth; resize(); }
      else if (shifted) ScrollTrigger.refresh();
    });
    if (root) observer.observe(root);
    if (sidebar) observer.observe(sidebar);
    if (document.fonts.status === 'loading') {
      void document.fonts.ready.then(() => { if (!disposed) resize(); });
    }
    window.addEventListener('resize', resize);
    return () => { disposed = true; observer.disconnect(); window.removeEventListener('resize', resize); };
  }, []);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const sections = [softwareRef.current, designRef.current];
    if (!root || sections.some(section => !section)) return;
    delete root.dataset.projectScrollReady;
    const media = gsap.matchMedia();
    media.add('(min-width: 901px) and (min-height: 650px) and (prefers-reduced-motion: no-preference)', () => {
      const context = gsap.context(() => {}, root);
      const enhanced: HTMLElement[] = [];
      const timelines: gsap.core.Timeline[] = [];
      context.add(() => {
        sections.forEach((section, groupIndex) => {
          if (!section) return;
          const projects = groupIndex ? creativeProjects : softwareProjects;
          const cards = Array.from(section.querySelectorAll<HTMLElement>('.software-showcase-card'));
          const deck = section.querySelector<HTMLElement>('.software-showcase-list')!;
          const height = Math.max(...cards.map(card => card.offsetHeight));
          const headingHeight = section.querySelector<HTMLElement>('.showcase-section-heading')!.offsetHeight;
          const viewportHeight = window.innerHeight;
          const padding = Math.max(16, Math.min(28, viewportHeight * .025));
          const mobileHeader = document.querySelector<HTMLElement>('.mobile-sidebar-bar');
          const overlayTop = mobileHeader && getComputedStyle(mobileHeader).display !== 'none'
            ? Math.max(0, mobileHeader.getBoundingClientRect().bottom) : 0;
          const inset = overlayTop + padding;
          const headingGap = Math.max(20, Math.min(32, viewportHeight * .03));
          const layerHeadroom = 3 * 14;
          const minimumTop = inset + headingHeight + headingGap + layerHeadroom;
          const maximumTop = viewportHeight - padding - height;
          // Shift the stack below its heading when centering leaves too little room.
          // Fall back only when the complete card cannot fit inside the viewport.
          if (minimumTop > maximumTop) return;
          const restingTop = Math.max(minimumTop, (overlayTop + viewportHeight - height) / 2);
          const restY = (card: HTMLElement) => (height - card.offsetHeight) / 2;
          const entryY = () => window.innerHeight + padding - restingTop;
          try {
            section.style.setProperty('--stack-stage-height', `${viewportHeight - inset - padding}px`);
            section.style.setProperty('--stack-deck-top', `${restingTop - inset}px`);
            deck.style.height = `${height}px`;
            section.classList.add('is-scroll-stack');
            enhanced.push(section);
            cards.forEach((card, index) => gsap.set(card, { zIndex: index + 1, y: index ? entryY() : restY(card) }));
            const activate = (index: number) => cards.forEach((card, i) => { card.inert = i !== index; });
            activate(0);
            const timeline = gsap.timeline({ scrollTrigger: {
              trigger: section, start: () => `top top+=${inset}`, end: () => `+=${window.innerHeight * .9 * cards.length}`,
              // Lenis already smooths wheel input; keep exact, linear scroll linkage
              // rather than stacking a second long catch-up delay on navigation jumps.
              pin: true, scrub: true, invalidateOnRefresh: true,
              onUpdate: self => activate(Math.min(cards.length - 1, Math.floor(self.progress * (cards.length - .6)))),
            } });
            timelines.push(timeline);
            cards.slice(1).forEach((card, i) => {
              const index = i + 1;
              // Preserve the existing 40% hold / 60% entrance and 14px layering.
              timeline.fromTo(card, { y: entryY }, { y: () => restY(card), duration: .6, ease: 'none' }, index - .6);
              cards.slice(0, index).forEach((previous, j) => {
                const depth = Math.min(index - j, 3);
                timeline.to(previous, { y: () => restY(previous) - 14 * depth, scale: 1 - .025 * depth, duration: .6, ease: 'none' }, index - .6);
              });
            });
            timeline.to({}, { duration: .4 });
            if (groupIndex === 0) {
              // Before pinning, keep the first card 28px below its heading instead
              // of applying the viewport-centered pinned offset immediately.
              gsap.fromTo(deck, { top: headingHeight + 28 - restY(cards[0]) }, {
                top: restingTop - inset, ease: 'none',
                scrollTrigger: {
                  trigger: section, start: 0, end: () => Math.max(1, timeline.scrollTrigger!.start),
                  scrub: true, invalidateOnRefresh: true,
                },
              });
            }
            projects.forEach((project, index) => bindings.current.set(project.id, {
              end: () => timeline.scrollTrigger!.end,
              // Land inside the fully visible hold interval, never on an incoming card.
              target: () => {
                const trigger = timeline.scrollTrigger!;
                return trigger.start + (index + .18) / timeline.duration() * (trigger.end - trigger.start);
              },
              active: () => {
                const trigger = timeline.scrollTrigger!;
                const progress = (window.scrollY - trigger.start) / (trigger.end - trigger.start);
                return progress >= 0 && progress <= 1 && Math.min(cards.length - 1, Math.floor(progress * timeline.duration())) === index;
              },
            }));
          } catch {
            timelines.forEach(timeline => { timeline.scrollTrigger?.kill(); timeline.kill(); });
            bindings.current.clear();
            enhanced.forEach(section => {
              section.classList.remove('is-scroll-stack');
              section.style.removeProperty('--stack-stage-height');
              section.style.removeProperty('--stack-deck-top');
              section.querySelector<HTMLElement>('.software-showcase-list')?.style.removeProperty('height');
            });
            root.querySelectorAll<HTMLElement>('.software-showcase-card').forEach(card => { card.inert = false; });
            gsap.set(root.querySelectorAll('.software-showcase-card'), { clearProps: 'transform,zIndex' });
          }
        });
      });
      const refresh = () => ScrollTrigger.refresh();
      const images = Array.from(root.querySelectorAll('img'));
      images.forEach(image => { image.addEventListener('load', refresh); image.addEventListener('error', refresh); });
      const frame = requestAnimationFrame(refresh);
      return () => {
        cancelAnimationFrame(frame);
        images.forEach(image => { image.removeEventListener('load', refresh); image.removeEventListener('error', refresh); });
        bindings.current.clear();
        context.revert();
        enhanced.forEach(section => {
          section.classList.remove('is-scroll-stack');
          section.style.removeProperty('--stack-stage-height');
          section.style.removeProperty('--stack-deck-top');
          section.querySelector<HTMLElement>('.software-showcase-list')?.style.removeProperty('height');
        });
        root.querySelectorAll<HTMLElement>('.software-showcase-card').forEach(card => { card.inert = false; });
      };
    });
    let disposed = false;
    let readyFrame = 0;
    const ready = () => {
      if (disposed) return;
      readyFrame = requestAnimationFrame(() => {
        if (disposed) return;
        ScrollTrigger.refresh();
        root.dataset.projectScrollReady = 'true';
      });
    };
    if (document.fonts.status === 'loading') void document.fonts.ready.then(ready);
    else ready();
    return () => { disposed = true; cancelAnimationFrame(readyFrame); delete root.dataset.projectScrollReady; media.revert(); };
  }, [layoutRevision]);

  return <div ref={rootRef} className="projects-showcase" aria-label="Portfolio projects">
    <ProjectNavigation showcaseRef={rootRef} bindings={bindings} />
    <section id="building-software" ref={softwareRef} className="showcase-section software-section" aria-labelledby="software-showcase-title">
      <SectionHeading /><div className="software-showcase-list">{softwareProjects.map((project, index) => <ProjectCard key={project.id} project={project} index={index} navigate={navigate} />)}</div>
    </section>
    <section id="creative-design" ref={designRef} className="showcase-section creative-section" aria-labelledby="design-showcase-title">
      <SectionHeading design />
      <div className="software-showcase-list">{creativeProjects.map((project, index) => <ProjectCard key={project.id} project={project} index={index} navigate={navigate} design />)}</div>
    </section>
  </div>;
}
