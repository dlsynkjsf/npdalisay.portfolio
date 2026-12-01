import { projects, sectionTitles } from '@/lib/portfolio-data';
import { Reveal } from '@/src/shared/components/Reveal';
import { SectionHeading } from '@/src/shared/components/SectionHeading';
import { StageCard } from './StageCard';
import './projects.css';

export function LevelSelect() {
  return (
    <section className="stage-section" id="projects" aria-labelledby="projects-title">
      <div className="stage-content">
        <SectionHeading id="projects-title" {...sectionTitles.projects} />
        <ul className="stage-grid">
          {projects.map((project, index) => (
            <Reveal as="li" className="stage-slot" effect="pop" delay={index * 0.06} key={project.number}>
              <StageCard project={project} />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
