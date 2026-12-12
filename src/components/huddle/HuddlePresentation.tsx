import type { HuddleMedia } from '../../projectData';
import ProjectVideoCover from '../ProjectVideoCover';
import HuddleMobileLoop from './HuddleMobileLoop';
import './HuddlePresentation.css';

export default function HuddlePresentation({ media }: { media: HuddleMedia }) {
  return <div className="huddle-presentation">
    <section aria-label="Huddle animated presentation" className="huddle-video">
      <ProjectVideoCover cover={media.video} name="Huddle presentation" replay dimensions={{ width: 1920, height: 1080 }} preload="metadata" />
    </section>
    <section className="project-detail-section" aria-labelledby="huddle-desktop-heading">
      <h2 id="huddle-desktop-heading">Desktop showcase</h2>
      <div className="huddle-gallery huddle-gallery-desktop" data-image-gallery>
        {media.desktop.map(item => <figure key={item.image}>
          <a href={item.original} data-image-gallery-link aria-label={`Enlarge Huddle ${item.title}`}><img src={item.image} width={item.width} height={item.height} alt={item.alt} loading="lazy" decoding="async" /></a>
          <figcaption>{item.title}</figcaption>
        </figure>)}
      </div>
    </section>
    <HuddleMobileLoop items={media.mobile} />
  </div>;
}
