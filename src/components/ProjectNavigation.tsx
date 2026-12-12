import { useEffect, useId, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LayoutGroup, motion, useReducedMotion } from 'motion/react';
import { creativeProjects, softwareProjects, type PortfolioProject } from '../projectData';
import { scrollPortfolioTo } from '../scroll/usePortfolioScroll';
import './ProjectNavigation.css';
import MobileProjectSheet from './MobileProjectSheet';

export type ProjectScrollBinding = { target: () => number; active: () => boolean; end: () => number };
export type ProjectScrollBindings = Map<string, ProjectScrollBinding>;
const groups = [
  { label: 'Building Software', projects: softwareProjects },
  { label: 'Creative Design & UI/UX', projects: creativeProjects },
];
const projects = groups.flatMap(group => group.projects);

function ProjectLogo({ project, source = project.navigationIcon || project.logo }: { project: PortfolioProject; source?: string | null }) {
  const [failed, setFailed] = useState(false);
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark');
  useEffect(() => {
    if (!project.navigationIconDark) return;
    const sync = () => setDark(document.documentElement.dataset.theme === 'dark');
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    sync();
    return () => observer.disconnect();
  }, [project.navigationIconDark]);
  const themedSource = dark && project.navigationIconDark ? project.navigationIconDark : source;
  return themedSource && !failed
    ? <img src={themedSource} alt="" width={24} height={24} style={project.navigationIcon ? { filter: 'none', opacity: 1, borderRadius: 0 } : undefined} onError={() => setFailed(true)} />
    : <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {project.category === 'Building Software'
        ? <><rect x="3" y="4" width="18" height="14" rx="2" /><path d="M9 21h6m-3-3v3m-2-13-3 3 3 3m4-6 3 3-3 3" /></>
        : <><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8" cy="8" r="1.5" /><path d="m4 18 6-6 4 4 3-3 4 4" /></>}
    </svg>;
}

export default function ProjectNavigation({ showcaseRef, bindings }: {
  showcaseRef: RefObject<HTMLDivElement | null>;
  bindings: RefObject<ProjectScrollBindings>;
}) {
  const [active, setActive] = useState(projects[0].id);
  const [visible, setVisible] = useState(false);
  const [placement, setPlacement] = useState({ floating: false, left: 16 });
  const [sheetOpen, setSheetOpen] = useState(false);
  const [selectorLift, setSelectorLift] = useState(0);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const selectedTarget = useRef<number | null>(null);
  const selectionTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const sheetId = useId();
  const reducedMotion = useReducedMotion();
  useEffect(() => { if (placement.floating || !visible) setSheetOpen(false); }, [placement.floating, visible]);
  useEffect(() => {
    const root = showcaseRef.current;
    if (!root) return;
    const sidebar = document.querySelector<HTMLElement>('.sidebar');
    const position = () => {
      const rect = root.getBoundingClientRect();
      const sidebarRight = innerWidth > 900 && sidebar ? sidebar.getBoundingClientRect().right : 0;
      const floating = innerWidth > 900 && rect.left - 145 - 12 >= sidebarRight + 8;
      const left = floating ? rect.left - 145 - 12 : Math.max(12, Math.min(innerWidth - 252, rect.right - 240));
      setPlacement(previous => previous.floating === floating && Math.abs(previous.left - left) < 1 ? previous : { floating, left });
    };
    const track = () => {
      const rect = root.getBoundingClientRect();
      const compact = root.querySelector<HTMLElement>('.project-navigation.is-selector');
      if (compact) {
        // Lift above card actions without hiding the focused selector. The CSS
        // bottom inset remains constant; only its visual translation changes.
        const bottom = innerHeight - (parseFloat(getComputedStyle(compact).bottom) || 16);
        const left = compact.getBoundingClientRect().left;
        const lift = Array.from(root.querySelectorAll<HTMLElement>('.showcase-project-action')).reduce((maximum, action) => {
          if (action.closest('[inert]')) return maximum;
          const bounds = action.getBoundingClientRect();
          const intersects = bounds.bottom > bottom - 52 && bounds.top < bottom && bounds.right > left && bounds.left < left + 232;
          return intersects ? Math.max(maximum, bottom - bounds.top + 8) : maximum;
        }, 0);
        setSelectorLift(Math.ceil(lift));
      } else setSelectorLift(0);
      const last = bindings.current.get(projects[projects.length - 1].id);
      const finished = last
        ? window.scrollY >= Math.min(last.end(), document.documentElement.scrollHeight - innerHeight) - 1
        : rect.bottom < innerHeight - 96;
      setVisible(!finished && rect.top < innerHeight * .65 && rect.bottom > innerHeight * .45);
      if (selectedTarget.current !== null) {
        clearTimeout(selectionTimer.current);
        if (Math.abs(window.scrollY - selectedTarget.current) > 2) {
          // Keep the clicked destination selected while the existing scroller travels.
          // Resume tracking once scrolling settles, including native scroll fallbacks.
          selectionTimer.current = setTimeout(() => { selectedTarget.current = null; track(); }, 180);
          return;
        }
        selectedTarget.current = null;
      }
      const pinned = projects.find(project => bindings.current.get(project.id)?.active());
      if (pinned) { setActive(pinned.id); return; }
      // Native/reduced-motion layout: track the card nearest the upper reading area.
      const readingLine = innerHeight * .32;
      const section = [...root.querySelectorAll<HTMLElement>('.showcase-section')].filter(element => element.getBoundingClientRect().top <= readingLine).at(-1);
      const sectionProjects = section?.id === 'creative-design' ? groups[1].projects : groups[0].projects;
      let current = sectionProjects[0].id;
      for (const project of sectionProjects) {
        const element = document.getElementById(`showcase-${project.id}`);
        if (element && element.getBoundingClientRect().top <= readingLine) current = project.id;
      }
      setActive(current);
    };
    position();
    // Read existing timeline ranges; a second trigger would measure the parent
    // before nested pin spacers finish refreshing and can stop tracking too early.
    const refresh = () => { position(); track(); };
    const interrupt = (event: Event) => {
      if (event instanceof KeyboardEvent && !['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) return;
      if (event.type === 'pointerdown' && event.target instanceof Element && event.target.closest('.project-navigation')) return;
      selectedTarget.current = null;
      clearTimeout(selectionTimer.current);
    };
    window.addEventListener('wheel', interrupt, { passive: true });
    window.addEventListener('touchstart', interrupt, { passive: true });
    window.addEventListener('keydown', interrupt);
    window.addEventListener('pointerdown', interrupt);
    window.addEventListener('scroll', track, { passive: true });
    window.addEventListener('portfolio:scroll-restored', track);
    const observer = new ResizeObserver(position);
    observer.observe(root);
    if (sidebar) observer.observe(sidebar);
    window.addEventListener('resize', position);
    ScrollTrigger.addEventListener('refresh', refresh);
    track();
    return () => {
      observer.disconnect(); window.removeEventListener('resize', position);
      window.removeEventListener('scroll', track);
      window.removeEventListener('portfolio:scroll-restored', track);
      ScrollTrigger.removeEventListener('refresh', refresh);
      clearTimeout(selectionTimer.current);
      window.removeEventListener('wheel', interrupt);
      window.removeEventListener('touchstart', interrupt);
      window.removeEventListener('keydown', interrupt);
      window.removeEventListener('pointerdown', interrupt);
    };
  }, [showcaseRef, bindings]);

  const navigate = (id: string) => {
    const binding = bindings.current.get(id);
    const card = document.getElementById(`showcase-${id}`);
    if (!card) return;
    const target = binding ? binding.target() : card.getBoundingClientRect().top + window.scrollY - (innerWidth <= 900 ? 96 : 32);
    if (placement.floating) {
      setActive(id);
      selectedTarget.current = Math.max(0, Math.min(target, document.documentElement.scrollHeight - innerHeight));
      clearTimeout(selectionTimer.current);
      selectionTimer.current = setTimeout(() => { selectedTarget.current = null; }, 500);
    }
    scrollPortfolioTo(Math.max(0, target));
  };

  const activeProject = projects.find(project => project.id === active) || projects[0];
  return <><motion.nav layoutRoot layoutScroll className={`project-navigation ${placement.floating ? 'is-floating' : 'is-selector'}`} style={{ left: placement.floating ? placement.left : '50%', '--project-selector-lift': `${selectorLift}px` } as CSSProperties} aria-label="Project navigation" hidden={!visible} data-native-scroll>
    {placement.floating ? <LayoutGroup id={`${sheetId}-desktop`}>{groups.map(group => <div className="project-navigation-group" key={group.label}>
      <p>{group.label}</p>
      <ul>{group.projects.map(project => <li key={project.id}><a href={`#showcase-${project.id}`} aria-current={active === project.id ? 'location' : undefined} onClick={event => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        // Lenis also handles document anchors; this link already supplies its mapped
        // timeline target, so prevent a second scroll to the pinned element itself.
        event.stopPropagation();
        navigate(project.id);
      }} aria-label={project.navigationLabel}>
        {active === project.id && <motion.div className="project-navigation-active" layoutId="active-project" aria-hidden="true" initial={false} transition={{ layout: { duration: reducedMotion ? 0 : .16, ease: [.2, .8, .2, 1] } }} />}
        <ProjectLogo key={project.logo || project.id} project={project} /><span>{project.navigationLabel}</span>
      </a></li>)}</ul>
    </div>)}</LayoutGroup> : <button ref={triggerRef} type="button" className="project-navigation-selector" aria-haspopup="dialog" aria-expanded={sheetOpen} aria-controls={sheetId} onClick={() => setSheetOpen(true)}>
      <ProjectLogo key={activeProject.logo || activeProject.id} project={activeProject} />
      <span className="project-selector-copy"><span>Jump to project</span><strong>{activeProject.navigationLabel}</strong></span>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6" /></svg>
    </button>}
  </motion.nav>
    {sheetOpen && !placement.floating && visible && <MobileProjectSheet id={sheetId} active={active} groups={groups} renderLogo={project => <ProjectLogo project={project} />} trigger={triggerRef.current} onDismiss={id => {
      setSheetOpen(false);
      if (id) { setActive(id); navigate(id); }
    }} />}
  </>;
}
