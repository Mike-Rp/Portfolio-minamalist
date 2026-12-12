import { useEffect, useRef, useState } from 'react';
import type { HuddleMedia } from '../../projectData';

const SPEED = 18; // pixels per second; both copies share the exact same sequence width.

export default function HuddleMobileLoop({ items }: { items: HuddleMedia['mobile'] }) {
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const sequence = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(!document.hidden);
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const measure = () => {
      const width = sequence.current?.getBoundingClientRect().width;
      if (width) track.current?.style.setProperty('--huddle-loop-duration', `${width / SPEED}s`);
    };
    const resize = new ResizeObserver(measure);
    resize.observe(sequence.current!);
    measure();
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(viewport.current!);
    const visibility = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', visibility);
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const motion = () => setReduced(query.matches);
    query.addEventListener('change', motion);
    return () => {
      resize.disconnect(); observer.disconnect();
      document.removeEventListener('visibilitychange', visibility);
      query.removeEventListener('change', motion);
    };
  }, []);

  return <section className="project-detail-section huddle-mobile-loop" aria-labelledby="huddle-mobile-heading" data-running={visible && pageVisible && !paused && !reduced}>
    <div className="huddle-mobile-heading"><h2 id="huddle-mobile-heading">Mobile showcase</h2>
      {!reduced && <button type="button" className="huddle-loop-toggle" aria-label={paused ? 'Play mobile showcase' : 'Pause mobile showcase'} aria-pressed={paused} onClick={() => setPaused(value => !value)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paused ? <path d="m8 5 11 7-11 7Z" /> : <path d="M9 5v14M15 5v14" />}</svg></button>}
    </div>
    <div ref={viewport} className="huddle-loop-window" data-image-gallery onPointerDownCapture={event => {
      if ((event.target as Element).closest('a')) setPaused(true);
    }} onKeyDownCapture={event => {
      if (event.key === 'Enter' && (event.target as Element).closest('a')) setPaused(true);
    }} onFocusCapture={event => {
      // Bring a keyboard-focused original fully into view without a horizontal scroller.
      if (reduced) return;
      const figure = (event.target as HTMLElement).closest<HTMLElement>('[data-loop-copy="original"] figure');
      const animation = track.current?.getAnimations()[0];
      if (figure && animation) animation.currentTime = figure.offsetLeft / SPEED * 1000;
    }}>
      <div ref={track} className="huddle-mobile-track">
        {([false, true] as const).map(copy => <div ref={copy ? undefined : sequence} className="huddle-loop-group" key={String(copy)} data-loop-copy={copy ? 'duplicate' : 'original'} aria-hidden={copy || undefined}>
          {items.map(item => <figure key={item.image}>
            <a href={item.original} data-image-gallery-link aria-label={`Enlarge Huddle ${item.title}`} tabIndex={copy ? -1 : undefined}><img src={item.image} width={item.width} height={item.height} alt={copy ? '' : item.alt} loading="lazy" decoding="async" /></a>
            <figcaption>{item.title}</figcaption>
          </figure>)}
        </div>)}
      </div>
    </div>
  </section>;
}
