import type { ReactNode } from 'react';
import { experience } from '../content/experience';
import AnimatedContent from './reactbits/AnimatedContent';
import './ExperienceTimeline.css';

// Match the portfolio's existing inline SVG icon system; no extra icon dependency.
const icons: Record<string, ReactNode> = {
  'telegram-mini-app': <><path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-16-2 20" /></>,
  'computer-society': <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /><circle cx="9" cy="7" r="4" /></>,
  casinodrop: <><rect x="3" y="7" width="18" height="14" rx="2" /><path d="M8 7V3h8v4M3 12a20 20 0 0 0 18 0M12 12v3" /></>,
  'stream-design': <><path d="M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1.5-3.3 1.5 1.5 0 0 1 1.2-2.5H18a3 3 0 0 0 3-3.2A9 9 0 0 0 12 3Z" /><circle cx="7.5" cy="10" r=".75" /><circle cx="11" cy="7" r=".75" /><circle cx="16" cy="8" r=".75" /><circle cx="6.5" cy="14" r=".75" /></>,
  'video-editor': <><rect x="3" y="5" width="12" height="14" rx="2" /><path d="m15 10 6-4v12l-6-4" /></>,
};

export default function ExperienceTimeline() {
  return <section className="experience-timeline-section" aria-label="Professional experience timeline">
    <p className="experience-timeline-intro">My experience across software development, graphic design, and creative work.</p>
    <ol className="experience-timeline">
      {experience.map(item => <li className="experience-timeline-entry" key={item.id}>
        <AnimatedContent className="experience-timeline-reveal" distance={20} direction="vertical" duration={0.65} ease="power3.out" initialOpacity={0} animateOpacity scale={1} blur={0} once>
          <div className="experience-timeline-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{icons[item.id]}</svg></div>
          <div className="experience-timeline-copy">
            <p className="experience-timeline-period">{item.startYear === item.endYear ? item.startYear : `${item.startYear}–${item.endYear}`}</p>
            <h2>{item.role}</h2>
            <p className="experience-timeline-organization">{item.organization}{item.employmentType ? ` · ${item.employmentType}` : ''}</p>
            <ul>{item.responsibilities.map(responsibility => <li key={responsibility}>{responsibility}</li>)}</ul>
          </div>
        </AnimatedContent>
      </li>)}
    </ol>
  </section>;
}
