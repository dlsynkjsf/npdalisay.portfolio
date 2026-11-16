import type { CSSProperties } from 'react';
import { Reveal } from '@/src/components/shared/Reveal';
import { skillIcons } from '@/src/components/skills/skill-icons';
import { education, skillGroups } from '@/lib/portfolio-data';

export function SkillsEducation() {
  return (
    <div className="skills-education-grid">
      <div id="skills">
        <Reveal className="subsection-heading" effect="print">
          <h3>Skills &amp; tools</h3>
        </Reveal>
        <div className="skill-groups">
          {skillGroups.map((group, index) => (
            <Reveal
              className="skill-group-wrap"
              effect="list"
              key={group.label}
              delay={index * 0.05}
            >
              <article className="skill-group">
                <header>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <h4>{group.label}</h4>
                </header>
                <ul>
                  {group.skills.map((skill, skillIndex) => {
                    const SkillIcon = skillIcons[skill];

                    return (
                      <li key={skill} style={{ '--i': skillIndex } as CSSProperties}>
                        <button
                          className="skill-icon"
                          type="button"
                          data-label={skill}
                          aria-label={skill}
                        >
                          <SkillIcon aria-hidden="true" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
      </div>

      <div className="education-panel">
        <Reveal className="subsection-heading" effect="print">
          <h3>Education</h3>
        </Reveal>
        <Reveal className="education-timeline" effect="rail">
          {education.map((item, index) => (
            <Reveal
              className="education-item"
              effect="pin"
              key={item.school}
              delay={0.12 + index * 0.14}
            >
              <time>{item.period}</time>
              <span className="timeline-pin" aria-hidden="true" />
              <div>
                <h4>{item.school}</h4>
                <p>{item.program}</p>
                <small>{item.detail}</small>
              </div>
            </Reveal>
          ))}
        </Reveal>
      </div>
    </div>
  );
}
