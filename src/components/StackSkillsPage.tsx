import { skillGroups } from '../content/skills';
import ScrollReveal from './ScrollReveal';
import './StackSkillsPage.css';

export default function StackSkillsPage() {
  return <div className="stack-skills-content">
    <p className="stack-skills-intro">The tools, technologies, and creative disciplines I use to design, develop, and bring ideas to life.</p>
    {skillGroups.map(group => <section className="stack-skills-category" aria-labelledby={`skills-${group.category.toLowerCase().replace(/[^a-z]+/g, '-')}`} key={group.category}>
      <ScrollReveal>
        <h2 id={`skills-${group.category.toLowerCase().replace(/[^a-z]+/g, '-')}`}>{group.category}</h2>
        <ul className="stack-skills-tags">{group.skills.map(skill => <li className="stack-skills-tag" key={skill.name}>
          {skill.icon && <img src={skill.icon} className={skill.ink ? 'is-ink' : undefined} alt="" aria-hidden="true" width="18" height="18" loading="lazy" />}
          <span>{skill.name}</span>
        </li>)}</ul>
      </ScrollReveal>
    </section>)}
  </div>;
}
