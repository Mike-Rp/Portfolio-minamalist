import { useCallback, useLayoutEffect, useRef, type Dispatch, type SetStateAction } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import 'lenis/dist/lenis.css';

let smoother: Lenis | null = null;
let locked = false;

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
  const previous = root.style.overflow;
  locked = true;
  smoother?.stop();
  root.style.overflow = 'hidden';
  return () => {
    locked = false;
    root.style.overflow = previous;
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
    positions.current.set(key.current, window.scrollY);
    const save = () => positions.current.set(key.current, window.scrollY);
    const onPop = () => {
      key.current = history.state?.portfolioScrollKey || locationKey();
      pending.current = positions.current.get(key.current) ?? 0;
      setPathname(location.pathname.replace(/\/$/, '') || '/');
      // Also handle same-page history entries.
      jumpTo(pending.current);
    };
    window.addEventListener('scroll', save, { passive: true });
    window.addEventListener('popstate', onPop);
    return () => {
      history.scrollRestoration = previousRestoration;
      window.removeEventListener('scroll', save);
      window.removeEventListener('popstate', onPop);
    };
  }, [setPathname]);

  useLayoutEffect(() => {
    if (pending.current === null) return;
    const target = pending.current;
    pending.current = null;
    jumpTo(target);
    const frame = requestAnimationFrame(() => { jumpTo(target); ScrollTrigger.refresh(); });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return useCallback((path: string) => {
    const destination = new URL(path, location.origin);
    positions.current.set(key.current, window.scrollY);
    if (location.pathname + location.hash !== destination.pathname + destination.hash) {
      key.current = locationKey();
      history.pushState({ portfolioScrollKey: key.current }, '', path);
    }
    pending.current = 0;
    jumpTo(0); // Cancel outgoing wheel momentum before changing the route.
    setPathname(destination.pathname);
  }, [setPathname]);
}
