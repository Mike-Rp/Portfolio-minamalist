import { useEffect, useRef, useState } from 'react';
import type { PortfolioProject } from '../projectData';
import './ProjectVideoCover.css';

export default function ProjectVideoCover({ cover, name, replay = false, dimensions, preload = 'none' }: { cover: NonNullable<PortfolioProject['videoCover']>; name: string; replay?: boolean; dimensions?: {width: number; height: number}; preload?: 'none' | 'metadata' }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const visible = useRef(false);
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [manualPaused, setManualPaused] = useState(false);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => { setReduced(query.matches); setStarted(false); };
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || failed) return;
    const card = video.closest('.software-showcase-card');
    const sync = () => {
      const allowed = visible.current && !document.hidden && !card?.hasAttribute('inert');
      if (!allowed || manualPaused || (reduced && !started)) { video.pause(); return; }
      // Attach the source only when playback is needed; reduced motion loads just the poster.
      if (!video.hasAttribute('src')) video.src = cover.src;
      void video.play().catch(() => { /* Autoplay restrictions leave the manual play control available. */ });
    };
    const observer = new IntersectionObserver(([entry]) => { visible.current = entry.isIntersecting; sync(); }, { threshold: 0 });
    observer.observe(video);
    const activeObserver = new MutationObserver(sync);
    if (card) activeObserver.observe(card, { attributes: true, attributeFilter: ['inert'] });
    document.addEventListener('visibilitychange', sync);
    sync();
    return () => { observer.disconnect(); activeObserver.disconnect(); document.removeEventListener('visibilitychange', sync); video.pause(); };
  }, [cover.src, reduced, manualPaused, started, failed]);

  return <div className="project-video-cover">
    {failed ? <img src={cover.poster} width={dimensions?.width} height={dimensions?.height} alt={`${name} cover`} /> : <video ref={videoRef} width={dimensions?.width} height={dimensions?.height} poster={cover.poster} preload={preload} autoPlay={!reduced && !manualPaused} muted={muted} loop playsInline aria-label={`${name} video cover`} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setFailed(true)} />}
    {!failed && <div className="project-video-controls">
      <button type="button" aria-label={playing ? 'Pause cover video' : 'Play cover video'} title={playing ? 'Pause video' : 'Play video'} onClick={() => {
        setManualPaused(playing); setStarted(true);
        const video = videoRef.current;
        if (!playing && video) {
          if (!video.hasAttribute('src')) video.src = cover.src;
          void video.play().catch(() => {});
        }
      }}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{playing ? <path d="M9 5v14M15 5v14" /> : <path d="m8 5 11 7-11 7Z" />}</svg>
      </button>
      {replay && <button type="button" aria-label="Replay presentation" onClick={() => {
        const video = videoRef.current;
        if (!video) return;
        setManualPaused(false); setStarted(true);
        if (!video.hasAttribute('src')) video.src = cover.src;
        video.currentTime = 0;
        void video.play().catch(() => {});
      }}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 11a9 9 0 1 1 2.5 7M3 4v7h7" /></svg></button>}
      {cover.hasAudio && <button type="button" aria-label={muted ? 'Unmute cover video' : 'Mute cover video'} aria-pressed={!muted} title={muted ? 'Unmute video' : 'Mute video'} onClick={() => setMuted(value => !value)}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m11 5-6 4H2v6h3l6 4Z" />{muted ? <path d="m17 9 5 6m0-6-5 6" /> : <path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" />}</svg>
      </button>}
    </div>}
  </div>;
}
