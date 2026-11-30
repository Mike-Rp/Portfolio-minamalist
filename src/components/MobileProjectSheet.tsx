import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { PortfolioProject } from '../projectData';
import { lockPageScroll } from '../scroll/usePortfolioScroll';

type Props = {
  id: string;
  active: string;
  groups: { label: string; projects: PortfolioProject[] }[];
  renderLogo: (project: PortfolioProject) => ReactNode;
  trigger: HTMLButtonElement | null;
  onDismiss: (projectId?: string) => void;
};

export default function MobileProjectSheet({ id, active, groups, renderLogo, trigger, onDismiss }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const release = useRef<(() => void) | null>(null);
  const pending = useRef<string | undefined>(undefined);
  const finished = useRef(false);
  const [selected, setSelected] = useState<string>();
  const [closing, setClosing] = useState(false);
  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    dialogRef.current?.close();
    release.current?.();
    release.current = null;
    if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    // The scroll lock is released before the existing project navigator runs.
    onDismiss(pending.current);
  }, [onDismiss, trigger]);
  const requestClose = (projectId?: string) => {
    if (closing) return;
    pending.current = projectId;
    if (projectId) setSelected(projectId);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) finish();
    else setClosing(true);
  };

  useEffect(() => {
    const dialog = dialogRef.current!;
    dialog.showModal();
    const root = document.documentElement;
    const previousGutter = root.style.scrollbarGutter;
    root.style.scrollbarGutter = 'stable';
    const unlock = lockPageScroll();
    release.current = () => { unlock(); root.style.scrollbarGutter = previousGutter; };
    const list = listRef.current;
    const selected = list?.querySelector<HTMLElement>('[aria-current]');
    if (list && selected) list.scrollTop = Math.max(0, selected.offsetTop - list.clientHeight / 2 + selected.offsetHeight / 2);
    return () => {
      dialog.close();
      release.current?.();
      release.current = null;
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [trigger]);

  useEffect(() => {
    if (!closing) return;
    // Fallback for interrupted CSS animations; never leave the page scroll-locked.
    const timer = setTimeout(finish, 320);
    return () => clearTimeout(timer);
  }, [closing, finish]);

  return createPortal(<dialog ref={dialogRef} id={id} className="project-bottom-sheet" data-closing={closing || undefined} data-native-scroll aria-labelledby={`${id}-title`} onKeyDown={event => {
    if (event.key !== 'Tab') return;
    const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'));
    const first = buttons[0], last = buttons[buttons.length - 1];
    if (event.shiftKey && (document.activeElement === first || !event.currentTarget.contains(document.activeElement))) {
      event.preventDefault(); last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault(); first?.focus();
    }
  }} onCancel={event => {
    event.preventDefault(); requestClose();
  }} onClick={event => {
    if (event.target !== event.currentTarget) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) requestClose();
  }} onAnimationEnd={event => {
    if (closing && event.target === event.currentTarget) finish();
  }}>
    <div className="project-sheet-handle" aria-hidden="true" />
    <header className="project-sheet-header"><h2 id={`${id}-title`}>Jump to project</h2><button type="button" autoFocus aria-label="Close project navigation" onClick={() => requestClose()}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6" /></svg></button></header>
    <div ref={listRef} className="project-sheet-list" data-native-scroll>
      <nav aria-label="Choose a project">{groups.map(group => <section className="project-sheet-group" key={group.label}>
        <h3>{group.label}</h3>
        <ul>{group.projects.map(project => <li key={project.id}><button type="button" aria-current={(selected || active) === project.id ? 'location' : undefined} onClick={() => requestClose(project.id)} disabled={closing}>
          {renderLogo(project)}<span>{project.navigationLabel}</span>
          {(selected || active) === project.id && <svg className="project-sheet-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6" /></svg>}
        </button></li>)}</ul>
      </section>)}</nav>
    </div>
  </dialog>, document.body);
}
