import { Fragment } from 'react';
import { BriefcaseBusiness, Mail, MapPin } from 'lucide-react';
import {
  aboutCopy,
  heroCopy,
  personal,
  sectionTitles,
} from '@/lib/portfolio-data';
import { Reveal } from '@/src/shared/components/Reveal';
import { SectionHeading } from '@/src/shared/components/SectionHeading';
import { ABOUT_EMPHASIS, splitEmphasis } from '../models/emphasis';
import { PlayerCard } from './PlayerCard';
import './profile.css';

const facts = [
  {
    label: 'Email',
    value: personal.email,
    href: `mailto:${personal.email}`,
    icon: Mail,
  },
  { label: 'Based in', value: personal.location, icon: MapPin },
  { label: 'Status', value: personal.availability, icon: BriefcaseBusiness },
];

export function ProfileSection() {
  return (
    <section
      className="player-section"
      id="about"
      aria-labelledby="about-title"
    >
      <div className="player-content">
        <SectionHeading id="about-title" {...sectionTitles.about} />
        <p className="player-lede">
          {heroCopy.ledeBefore}
          <strong>{heroCopy.ledeStrong}</strong>
          {heroCopy.ledeAfter}
        </p>
        <div className="player-layout">
          <Reveal className="player-card-wrap" effect="pop">
            <PlayerCard />
          </Reveal>
          <div className="player-details">
            <Reveal className="player-copy" effect="fade">
              {aboutCopy.map((paragraph) => (
                <p key={paragraph}>
                  {splitEmphasis(paragraph, ABOUT_EMPHASIS).map(
                    ({ text, strong }, index) =>
                      strong ? (
                        <strong key={index}>{text}</strong>
                      ) : (
                        <Fragment key={index}>{text}</Fragment>
                      ),
                  )}
                </p>
              ))}
              <blockquote className="player-motto pixel-notch">
                {heroCopy.motto}
              </blockquote>
            </Reveal>
            <dl className="player-stats pixel-panel">
              {facts.map(({ label, value, href, icon: Icon }) => (
                <div className="player-stat" key={label}>
                  <dt>
                    <Icon aria-hidden="true" />
                    {label}
                  </dt>
                  <dd>{href ? <a href={href}>{value}</a> : value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
