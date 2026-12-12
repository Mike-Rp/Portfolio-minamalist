import type { InternshipSaverMedia } from '../../projectData';
import ProjectShowreel from './ProjectShowreel';

export default function InternshipSaverPresentation({ media }: { media: InternshipSaverMedia }) {
  return <div className="internship-saver-media">
    <ProjectShowreel video={media.showreel} />
    {(['desktop', 'mobile'] as const).map(kind => <section className="project-detail-section" key={kind} aria-labelledby={`internship-saver-${kind}-heading`}>
      <h2 id={`internship-saver-${kind}-heading`}>{kind === 'desktop' ? 'Desktop showcase' : 'Mobile showcase'}</h2>
      <div className={`internship-saver-gallery internship-saver-gallery-${kind}`} data-image-gallery>
        {media[kind].map(item => <figure key={item.image}>
          <a href={item.original} data-image-gallery-link aria-label={`Enlarge Internship Saver ${item.title}`}><img src={item.image} alt={item.alt} width={item.width} height={item.height} loading="lazy" decoding="async" /></a>
          <figcaption>{item.title}</figcaption>
        </figure>)}
      </div>
    </section>)}
  </div>;
}
