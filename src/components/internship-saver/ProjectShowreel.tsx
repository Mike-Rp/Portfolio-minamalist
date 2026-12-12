import type { InternshipSaverMedia } from '../../projectData';
import ProjectVideoCover from '../ProjectVideoCover';

export default function ProjectShowreel({ video }: { video: InternshipSaverMedia['showreel'] }) {
  return <section className="internship-saver-showreel" aria-label="Internship Saver animated presentation">
    <ProjectVideoCover cover={video} name="Internship Saver presentation" dimensions={{ width: 1920, height: 1080 }} preload="metadata" replay />
  </section>;
}
