import type { CSSProperties } from 'react';
import { sectionTitles, skillGroups } from '@/lib/portfolio-data';
import { Reveal } from '@/src/shared/components/Reveal';
import { SectionHeading } from '@/src/shared/components/SectionHeading';
import { skillIcons } from './skill-icons';
import './inventory.css';

export function InventorySection() {
  return (
    <section className="inventory-section" id="skills" aria-labelledby="skills-title">
      <div className="inventory-content">
        <SectionHeading id="skills-title" {...sectionTitles.skills} />
        <div className="inventory-bags">
          {skillGroups.map(({ label, skills }, index) => (
            <article className="inventory-bag pixel-panel" key={label}>
              <header className="inventory-bag-heading">
                <span className="inventory-bag-number pixel-notch" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3>{label}</h3>
              </header>
              <Reveal as="ul" className="inventory-slots" effect="slots">
                {skills.map((skill, slot) => {
                  const SkillIcon = skillIcons[skill];

                  return (
                    <li key={skill} style={{ '--i': slot } as CSSProperties}>
                      <button
                        className="inventory-slot"
                        type="button"
                        aria-label={skill}
                        data-label={skill}
                      >
                        <SkillIcon aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </Reveal>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
