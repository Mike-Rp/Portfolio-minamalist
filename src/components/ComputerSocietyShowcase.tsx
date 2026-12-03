import { useEffect, useState } from 'react';
import type { PortfolioProject } from '../projectData';
import Lanyard from './reactbits/Lanyard';
import DriftWall from './reactbits/DriftWall';

function usePreference(query: string) {
  const [matches, setMatches] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const media = matchMedia(query);
    const update = () => setMatches(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);
  return matches;
}

export default function ComputerSocietyShowcase({ project }: { project: PortfolioProject }) {
  const mobile = usePreference('(max-width: 700px)');
  const reduced = usePreference('(prefers-reduced-motion: reduce)');
  const [unsupported, setUnsupported] = useState(false);
  const [back, setBack] = useState(false);
  const artwork = project.interactiveGallery || [];
  if (!project.lanyard) return null;
  return <div className="computer-society-showcase" aria-label="Interactive Computer Society design showcase">
    <div className="computer-society-lanyard">
      {unsupported ? <button type="button" className="computer-society-card-fallback" onClick={() => setBack(value => !value)} aria-label={`Show ${back ? 'front' : 'back'} of Computer Society card`}><img src={back ? project.lanyard.backImage : project.lanyard.frontImage} alt={`Computer Society card ${back ? 'back' : 'front'}`} /></button>
        : <Lanyard {...project.lanyard} orientation="portrait" imageFit="contain" finish="glossy" metal="silver" size={.6} strapLength={.26} strapWidth={.65} damping={.7} elasticity={.4} breeze={reduced ? 0 : .12} intro={!reduced} onUnsupported={() => setUnsupported(true)} />}
    </div>
    <div className={`computer-society-drift${reduced ? ' is-reduced' : ''}`}>
      {reduced ? <div className="computer-society-static-gallery" aria-label="Computer Society artwork" data-native-scroll>{artwork.map(item => <a key={item.href} href={item.href} target="_blank" rel="noopener noreferrer"><img src={item.image} alt={item.title} loading="lazy" width={150} height={150} /></a>)}</div>
        : <DriftWall items={artwork} columns={mobile ? 2 : 3} tileWidth={mobile ? 135 : 150} tileHeight={mobile ? 180 : 200} gap={12} radius={8} tilt={mobile ? 8 : 16} turn={mobile ? -6 : -14} perspective={1200} depth={mobile ? 40 : 100} speed={24} direction="up" variance={.35} parallax={mobile ? 0 : .4} pauseOnHover lift={40} fade={.35} dim={.9} grayscale={false} overlayColor="transparent" />}
    </div>
  </div>;
}
