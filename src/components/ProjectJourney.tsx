import type { ProjectJourney } from '../projectData';
import ScrollReveal from './ScrollReveal';
import './ProjectJourney.css';
export default function ProjectJourneySection({ journey }: { journey: ProjectJourney }) {
 return <section className="project-journey" aria-labelledby="project-journey-title">
  <ScrollReveal><p className="journey-eyebrow">{journey.label}</p><h2 id="project-journey-title">{journey.heading}</h2><p className="journey-subtitle">{journey.subtitle}</p></ScrollReveal>
  <ol className="journey-milestones" data-image-gallery>{journey.milestones.map((milestone,index) => <li key={milestone.title} className={`journey-milestone journey-${milestone.tone}`}><span className="journey-number" aria-hidden="true">{String(index+1).padStart(2,'0')}</span><ScrollReveal><p className="journey-eyebrow">{milestone.label}</p><h3>{milestone.title}</h3>{milestone.organizer && <p className="journey-organizer">{milestone.organizer}</p>}{milestone.status && <p className="journey-status"><span aria-hidden="true"/>{milestone.status}</p>}<figure><a href={milestone.original} aria-label={`Enlarge photograph: ${milestone.alt}`}><img src={milestone.image} alt={milestone.alt} width={milestone.width} height={milestone.height} loading="lazy" decoding="async" /></a></figure><div className="journey-copy">{milestone.paragraphs.map(paragraph=><p key={paragraph}>{paragraph}</p>)}</div></ScrollReveal></li>)}</ol>
 </section>;
}
