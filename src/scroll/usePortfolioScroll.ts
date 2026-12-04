import { useCallback, useLayoutEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import 'lenis/dist/lenis.css';
import type { ProjectOrigin } from './projectOrigin';
import { pageBackDestination, type PageOrigin } from './pageOrigin';

let smoother: Lenis | null = null;
let locked = false;
let lockCount = 0;
let overflowBeforeLock = '';

// Public navigation uses the existing document scroller, including its easing.
export function scrollPortfolioTo(top: number, immediate = false) {
  if (locked) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (smoother) {
    smoother.resize();
    smoother.scrollTo(top, { immediate: reduced || immediate });
  } else window.scrollTo({ top, behavior: reduced || immediate ? 'instant' : 'smooth' });
}

export function lockPageScroll() {
  const root = document.documentElement;
  if (lockCount === 0) overflowBeforeLock = root.style.overflow;
  lockCount += 1;
  locked = true;
  smoother?.stop();
  root.style.overflow = 'hidden';
  let released = false;
  return () => {
    if (released) return;
    released = true;
    lockCount -= 1;
    if (lockCount > 0) return;
    locked = false;
    root.style.overflow = overflowBeforeLock;
    smoother?.start();
  };
}

function jumpTo(top: number) {
  smoother?.resize();
  if (smoother) smoother.scrollTo(top, { immediate: true, force: true });
  else window.scrollTo({ top, left: 0, behavior: 'instant' });
}

function categoryAnchor() {
  return location.pathname === '/projects' && ['#building-software', '#creative-design'].includes(location.hash) ? location.hash.slice(1) : null;
}

function categoryTarget(id: string) {
  const section = document.getElementById(id);
  if (!section) return null;
  const pin = ScrollTrigger.getAll().find(trigger => trigger.trigger === section && trigger.vars.pin);
  if (pin) return pin.start; // Existing pin offset keeps the entire heading visible.
  const header = document.querySelector<HTMLElement>('.mobile-sidebar-bar');
  const overlay = header && getComputedStyle(header).display !== 'none' ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
  const padding = Math.max(16, Math.min(28, innerHeight * .025));
  return Math.max(0, section.getBoundingClientRect().top + scrollY - overlay - padding);
}

// One document scroller, shared by every route. Native touch/reduced-motion fallback.
export function usePortfolioScroll(pathname: string, setPathname: Dispatch<SetStateAction<string>>) {
  const positions = useRef(new Map<string, number>());
  const key = useRef('');
  const pending = useRef<number | null>(null);
  const pendingCategory = useRef<string | null>(null);
  const handledLocation = useRef(location.href);
  const restoring = useRef(false);
  const [revision, setRevision] = useState(0);
  const locationKey = () => crypto.randomUUID();

  useLayoutEffect(() => {
    const desktop = matchMedia('(min-width: 901px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let dispose = () => {};
    const configure = () => {
      dispose();
      if (!desktop.matches) return;
      try {
        const lenis = new Lenis({
          autoRaf: false,
          stopInertiaOnNavigate: true,
          syncTouch: false,
          anchors: true,
          // Keep sidebar, swipe galleries and other nested scroll areas native.
          prevent: node => node.hasAttribute('data-native-scroll'),
        });
        smoother = lenis;
        if (locked) lenis.stop();
        const tick = (seconds: number) => lenis.raf(seconds * 1000);
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add(tick);
        dispose = () => {
          gsap.ticker.remove(tick);
          lenis.off('scroll', ScrollTrigger.update);
          lenis.destroy();
          smoother = null;
          dispose = () => {};
        };
      } catch { smoother = null; }
    };
    configure();
    desktop.addEventListener('change', configure);
    const refresh = () => smoother?.resize();
    ScrollTrigger.addEventListener('refresh', refresh);
    return () => {
      desktop.removeEventListener('change', configure);
      ScrollTrigger.removeEventListener('refresh', refresh);
      dispose();
    };
  }, []);

  useLayoutEffect(() => {
    const previousRestoration = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    key.current = history.state?.portfolioScrollKey || locationKey();
    history.replaceState({ ...history.state, portfolioScrollKey: key.current }, '');
    const stored = history.state?.portfolioScrollTop;
    positions.current.set(key.current, typeof stored === 'number' ? stored : window.scrollY);
    const anchor = categoryAnchor();
    if (anchor && (history.state?.portfolioCategoryPending || typeof stored !== 'number')) {
      pending.current = 0; pendingCategory.current = anchor; restoring.current = true;
      document.documentElement.dataset.projectCategoryPending = 'true';
    } else if (typeof stored === 'number') { pending.current = stored; restoring.current = true; }
    if (anchor && pending.current !== null) document.documentElement.dataset.projectCategoryPending = 'true';
    let lastWrite = 0;
    const persist = () => {
      if (!restoring.current) history.replaceState({ ...history.state, portfolioScrollTop: window.scrollY }, '');
    };
    const save = () => {
      if (restoring.current) return;
      positions.current.set(key.current, window.scrollY);
      // Mobile Safari rate-limits History API writes.
      if (performance.now() - lastWrite >= 500) { lastWrite = performance.now(); persist(); }
    };
    const onPop = () => {
      const anchor = categoryAnchor();
      const nativeHashEntry = anchor && (history.state?.portfolioScrollKey === key.current || !history.state?.portfolioScrollKey);
      key.current = nativeHashEntry ? locationKey() : history.state?.portfolioScrollKey || locationKey();
      const stored = nativeHashEntry ? undefined : positions.current.get(key.current) ?? history.state?.portfolioScrollTop;
      pendingCategory.current = anchor && (nativeHashEntry || history.state?.portfolioCategoryPending || typeof stored !== 'number') ? anchor : null;
      pending.current = stored ?? 0;
      if (nativeHashEntry) {
        const previous = new URL(handledLocation.current);
        history.replaceState({ ...history.state, portfolioScrollKey: key.current, portfolioScrollTop: 0, portfolioCategoryPending: true, pageOrigin: { route: previous.pathname + previous.search + previous.hash, depth: 1 } }, '');
      }
      if (anchor) document.documentElement.dataset.projectCategoryPending = 'true';
      else delete document.documentElement.dataset.projectCategoryPending;
      handledLocation.current = location.href;
      restoring.current = true;
      setPathname(location.pathname.replace(/\/$/, '') || '/');
      setRevision(value => value + 1);
    };
    const onHash = () => { if (handledLocation.current !== location.href) onPop(); };
    window.addEventListener('scroll', save, { passive: true });
    window.addEventListener('popstate', onPop);
    window.addEventListener('hashchange', onHash);
    window.addEventListener('pagehide', persist);
    return () => {
      history.scrollRestoration = previousRestoration;
      window.removeEventListener('scroll', save);
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('pagehide', persist);
    };
  }, [setPathname]);

  useLayoutEffect(() => {
    if (pending.current === null) return;
    const target = pending.current;
    const anchor = pendingCategory.current;
    pending.current = null;
    pendingCategory.current = null;
    if (anchor) document.documentElement.dataset.projectCategoryPending = 'true';
    restoring.current = true;
    let frame = 0, tries = 0, stable = 0, previousHeight = 0;
    const restore = () => {
      // Lazy route code and responsive GSAP pin spacers must exist before either
      // anchor positioning or saved project scroll positions can be restored.
      if (pathname === '/projects' && document.querySelector<HTMLElement>('.projects-showcase')?.dataset.projectScrollReady !== 'true') {
        frame = requestAnimationFrame(restore); return;
      }
      const height = document.documentElement.scrollHeight;
      stable = height === previousHeight ? stable + 1 : 0;
      previousHeight = height;
      if (++tries < 180 && (height - innerHeight < target - 2 || stable < 3 || !document.querySelector('h1'))) {
        frame = requestAnimationFrame(restore); return;
      }
      ScrollTrigger.refresh();
      const destination = anchor ? categoryTarget(anchor) : target;
      jumpTo(destination ?? target);
      ScrollTrigger.update();
      restoring.current = false;
      delete document.documentElement.dataset.projectCategoryPending;
      if (anchor) {
        const heading = document.getElementById(anchor)?.querySelector('h2');
        if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
      }
      history.replaceState({ ...history.state, portfolioScrollTop: window.scrollY, portfolioCategoryPending: false }, '');
      positions.current.set(key.current, window.scrollY);
      window.dispatchEvent(new Event('portfolio:scroll-restored'));
    };
    frame = requestAnimationFrame(restore);
    return () => cancelAnimationFrame(frame);
  }, [pathname, revision]);

  return useCallback((path: string) => {
    if (path === '@page-back') {
      const back = pageBackDestination();
      if (back.depth > 0 && back.depth < history.length) { history.go(-back.depth); return; }
      path = back.path;
    }
    if (path === '@project-back') {
      const origin = history.state?.projectOrigin as ProjectOrigin | undefined;
      if (origin?.depth && origin.depth < history.length) { history.go(-origin.depth); return; }
      path = origin?.route || '/projects';
    }
    const destination = new URL(path, location.origin);
    const anchor = destination.pathname === '/projects' && ['#building-software', '#creative-design'].includes(destination.hash) ? destination.hash.slice(1) : null;
    positions.current.set(key.current, window.scrollY);
    history.replaceState({ ...history.state, portfolioScrollTop: window.scrollY }, '');
    let origin: ProjectOrigin | undefined;
    if (destination.pathname.startsWith('/projects/')) {
      const activeId = document.querySelector('.project-navigation a[aria-current]')?.getAttribute('href')?.replace('#showcase-', '');
      const activeSection = activeId ? document.getElementById(`showcase-${activeId}`)?.closest('.showcase-section') : null;
      origin = { key: key.current, route: location.pathname + location.search + location.hash, top: window.scrollY, depth: 1,
          projectId: activeId, category: activeSection?.getAttribute('aria-labelledby') || undefined };
    }
    if (location.pathname + location.search + location.hash !== destination.pathname + destination.search + destination.hash) {
      key.current = locationKey();
      const pageOrigin: PageOrigin | undefined = destination.pathname === '/links' || destination.pathname === '/blog' || destination.pathname.startsWith('/blog/') || anchor ? { route: location.pathname + location.search + location.hash, depth: 1 } : undefined;
      history.pushState({ portfolioScrollKey: key.current, portfolioScrollTop: 0, projectOrigin: origin, pageOrigin, portfolioCategoryPending: Boolean(anchor) }, '', path);
    }
    restoring.current = true;
    pending.current = 0;
    pendingCategory.current = anchor;
    handledLocation.current = location.href;
    if (anchor) document.documentElement.dataset.projectCategoryPending = 'true';
    else delete document.documentElement.dataset.projectCategoryPending;
    jumpTo(0); // Cancel outgoing wheel momentum before changing the route.
    setPathname(destination.pathname);
    setRevision(value => value + 1);
  }, [setPathname]);
}
