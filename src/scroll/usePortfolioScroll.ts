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

// One document scroller, shared by every route. Native touch/reduced-motion fallback.
export function usePortfolioScroll(pathname: string, setPathname: Dispatch<SetStateAction<string>>) {
  const positions = useRef(new Map<string, number>());
  const key = useRef('');
  const pending = useRef<number | null>(null);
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
    if (typeof stored === 'number') { pending.current = stored; restoring.current = true; }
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
      key.current = history.state?.portfolioScrollKey || locationKey();
      pending.current = positions.current.get(key.current) ?? history.state?.portfolioScrollTop ?? 0;
      restoring.current = true;
      setPathname(location.pathname.replace(/\/$/, '') || '/');
      setRevision(value => value + 1);
    };
    window.addEventListener('scroll', save, { passive: true });
    window.addEventListener('popstate', onPop);
    window.addEventListener('pagehide', persist);
    return () => {
      history.scrollRestoration = previousRestoration;
      window.removeEventListener('scroll', save);
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('pagehide', persist);
    };
  }, [setPathname]);

  useLayoutEffect(() => {
    if (pending.current === null) return;
    const target = pending.current;
    pending.current = null;
    restoring.current = true;
    let frame = 0, tries = 0, stable = 0, previousHeight = 0;
    const restore = () => {
      const height = document.documentElement.scrollHeight;
      stable = height === previousHeight ? stable + 1 : 0;
      previousHeight = height;
      if (++tries < 180 && (height - innerHeight < target - 2 || stable < 3 || !document.querySelector('h1'))) {
        frame = requestAnimationFrame(restore); return;
      }
      ScrollTrigger.refresh();
      jumpTo(target);
      restoring.current = false;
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
      const pageOrigin: PageOrigin | undefined = destination.pathname === '/links' ? { route: location.pathname + location.search + location.hash, depth: 1 } : undefined;
      history.pushState({ portfolioScrollKey: key.current, portfolioScrollTop: 0, projectOrigin: origin, pageOrigin }, '', path);
    }
    restoring.current = true;
    pending.current = 0;
    jumpTo(0); // Cancel outgoing wheel momentum before changing the route.
    setPathname(destination.pathname);
    setRevision(value => value + 1);
  }, [setPathname]);
}
