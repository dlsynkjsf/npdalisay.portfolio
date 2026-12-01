import { TopoLayer } from '@/src/components/background/TopoLayer';
import { ProjectCard } from '@/src/components/projects/ProjectCard';
import { Reveal } from '@/src/components/shared/Reveal';
import { experience, projects } from '@/lib/portfolio-data';

export function WorkSection() {
  return (
    <section className="paper-section work-section" aria-labelledby="work-title">
      <TopoLayer />
      <Reveal className="work-heading" effect="print">
        <h2 id="work-title">Experience &amp; Projects</h2>
        <p>Open a card for the project story.</p>
      </Reveal>

      <div className="work-grid">
        <div className="experience-panel" id="experience-legacy">
          <Reveal className="experience-timeline" effect="rail">
            {experience.map((item, index) => (
              <Reveal
                className="experience-item"
                effect="pin"
                key={`${item.organization}-${item.role}`}
                delay={0.12 + index * 0.12}
              >
                <time>{item.period}</time>
                <span className="experience-pin" aria-hidden="true" />
                <div>
                  <h4>{item.role}</h4>
                  <p>{item.organization}</p>
                  <small>{item.detail}</small>
                </div>
              </Reveal>
            ))}
          </Reveal>
        </div>

        <div className="projects-panel" id="projects">
          <p className="projects-note">Open a card for the project story.</p>
          <div className="projects-grid">
            {projects.map((project, index) => (
              <Reveal
                effect="stamp"
                key={project.number}
                className={index === 0 ? 'project-feature-wrap' : undefined}
                delay={(index % 2) * 0.1}
              >
                <ProjectCard project={project} featured={index === 0} />
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
