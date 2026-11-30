import { useEffect, useId, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { experience, type ExperienceEntry } from '../content/experience';
import ScrollReveal from './ScrollReveal';
import './ExperienceRows.css';

function ExperienceRow({ item }: { item: ExperienceEntry }) {
  const [expanded, setExpanded] = useState(false);
  const detailsId = useId();
  const hiddenCount = Math.max(0, item.responsibilities.length - 1);
  const period = item.startYear === item.endYear ? String(item.startYear) : `${item.startYear}–${item.endYear}`;

  useEffect(() => {
    // Refresh measurements after the CSS height transition, without replaying entrances.
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 320);
    return () => window.clearTimeout(timer);
  }, [expanded]);

  return <article className="work-entry">
    <header className="work-heading">
      <h3>{item.role}<span className="work-organization"> <span aria-hidden="true">·</span> {item.organization}{item.employmentType ? ` (${item.employmentType})` : ''}</span></h3>
      <span className="work-period">{period}</span>
    </header>
    {item.responsibilities[0] && <ul className="work-bullets"><li>{item.responsibilities[0]}</li></ul>}
    {hiddenCount > 0 && <>
      <div id={detailsId} className={`work-details${expanded ? ' is-expanded' : ''}`} aria-hidden={!expanded} inert={!expanded}>
        <div className="work-details-inner"><ul className="work-bullets">{item.responsibilities.slice(1).map(responsibility => <li key={responsibility}>{responsibility}</li>)}</ul></div>
      </div>
      <button className="work-more" type="button" aria-expanded={expanded} aria-controls={detailsId} aria-label={expanded ? `Show fewer responsibilities for ${item.role}` : `Show ${hiddenCount} more ${hiddenCount === 1 ? 'responsibility' : 'responsibilities'} for ${item.role}`} onClick={() => setExpanded(value => !value)}>{expanded ? 'Show less' : `+ ${hiddenCount} more`}</button>
    </>}
  </article>;
}

export default function ExperienceRows({ limit }: { limit?: number }) {
  return <ScrollReveal className="work-list" stagger={0.06}>{experience.slice(0, limit).map(item => <ExperienceRow key={item.id} item={item} />)}</ScrollReveal>;
}

