import { useCallback, useEffect, useRef, useState } from 'react';
import type { DevugImage, DevugMedia } from '../../projectData';
import { Showcase } from './Showcase';
import './DevugPresentation.css';

function GalleryImage({ item }: { item: DevugImage }) {
  return <figure>
    <a href={item.original} data-image-gallery-link aria-label={`Enlarge ${item.title}`}>
      <img src={item.image} alt={item.alt} width={item.width} height={item.height} loading="lazy" decoding="async" />
    </a>
    <figcaption>{item.title}</figcaption>
  </figure>;
}

export default function DevugPresentation({ media }: { media: DevugMedia }) {
  const host = useRef<HTMLDivElement>(null);
  const time = useRef(0);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(!document.hidden);
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const rememberTime = useCallback((value: number) => { time.current = value; }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(host.current!);
    const visibility = () => setPageVisible(!document.hidden);
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const motion = () => setReduced(query.matches);
    document.addEventListener('visibilitychange', visibility);
    query.addEventListener('change', motion);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', visibility);
      query.removeEventListener('change', motion);
    };
  }, []);

  return <div className="devug-media">
    <section aria-label="Devug animated presentation">
      <div ref={host} className="devug-player">
        {visible && pageVisible
          ? <Showcase key={String(reduced)} screens={media.screens} autoPlay={!reduced} loop controls startAt={time.current} onTime={rememberTime} />
          : <div className="devug-player-placeholder" aria-label="Presentation paused outside the viewport" />}
      </div>
    </section>
    <section className="project-detail-section" aria-labelledby="devug-desktop-heading">
      <h2 id="devug-desktop-heading">Desktop showcase</h2>
      <div className="devug-desktop-gallery" data-image-gallery>{media.desktop.map(item => <GalleryImage key={item.image} item={item} />)}</div>
    </section>
    <section className="project-detail-section" aria-labelledby="devug-mobile-heading">
      <h2 id="devug-mobile-heading">Mobile showcase</h2>
      <div className="devug-mobile-gallery" data-image-gallery data-native-scroll tabIndex={0} role="region" aria-label="Mobile screenshots, scroll horizontally">{media.mobile.map(item => <GalleryImage key={item.image} item={item} />)}</div>
    </section>
  </div>;
}
