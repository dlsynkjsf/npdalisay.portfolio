import { education, experience, sectionTitles } from '@/lib/portfolio-data';
import { Reveal } from '@/src/shared/components/Reveal';
import { SectionHeading } from '@/src/shared/components/SectionHeading';
import { isCurrentQuest } from '../models/quest';
import './quest-log.css';

type QuestEntry = {
  period: string;
  title: string;
  subtitle: string;
  detail: string;
};

const training = education.map(({ period, program, school, detail }) => ({
  period,
  title: program,
  subtitle: school,
  detail,
}));

const missions = experience.map(({ period, role, organization, detail }) => ({
  period,
  title: role,
  subtitle: organization,
  detail,
}));

function QuestPanel({ id, entries }: { id: 'education' | 'experience'; entries: QuestEntry[] }) {
  const headingId = `${id}-title`;

  return (
    <section className="quest-panel pixel-panel" id={id} aria-labelledby={headingId}>
      <SectionHeading id={headingId} {...sectionTitles[id]} level={3} />
      <Reveal as="ol" className="quest-trail pixel-trail" effect="trail">
        {entries.map(({ period, title, subtitle, detail }) => {
          const current = isCurrentQuest(period);

          return (
            <Reveal as="li" className="quest-entry" effect="checkpoint" key={`${period}-${title}`}>
              <span
                className={current ? 'quest-marker quest-marker--current' : 'quest-marker'}
                aria-hidden="true"
              >
                {current ? null : '✓'}
              </span>
              <div className="quest-meta">
                <time>{period}</time>
                {id === 'experience' && current && (
                  <span className="quest-badge pixel-notch">Current quest</span>
                )}
              </div>
              <h4>{title}</h4>
              <p>{subtitle}</p>
              <small>{detail}</small>
            </Reveal>
          );
        })}
      </Reveal>
    </section>
  );
}

export function QuestLog() {
  return (
    <section className="quest-section" id="quests" aria-labelledby="quests-title">
      <div className="quest-content">
        <SectionHeading id="quests-title" {...sectionTitles.quests} level={2} />
        <div className="quest-panels">
          <QuestPanel id="education" entries={training} />
          <QuestPanel id="experience" entries={missions} />
        </div>
      </div>
    </section>
  );
}
