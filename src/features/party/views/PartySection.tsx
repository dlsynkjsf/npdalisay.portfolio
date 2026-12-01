import {
  commandCenter,
  party,
  partyTerminologyNote,
  sectionTitles,
} from '@/lib/portfolio-data';
import { PixelLogoTile } from '@/src/shared/components/PixelLogoTile';
import { Reveal } from '@/src/shared/components/Reveal';
import { SectionHeading } from '@/src/shared/components/SectionHeading';
import { PaseoGlyph } from './PaseoGlyph';
import './party.css';

export function PartySection() {
  return (
    <section className="party-section" id="party" aria-labelledby="party-title">
      <div className="party-content">
        <SectionHeading id="party-title" {...sectionTitles.party} />
        <ul className="party-roster">
          {party.map(({ id, name, via, role, line }, index) => {
            if (id === 'paseo') return null;

            return (
              <Reveal
                as="li"
                className="party-card pixel-panel"
                effect="pop"
                delay={index * 0.06}
                key={id}
              >
                <PixelLogoTile
                  className="party-tile"
                  mark={id}
                  size={22}
                  scale={3}
                />
                <div className="party-identity">
                  <h3 className="party-name">{name}</h3>
                  {via && <p className="party-via">via {via}</p>}
                </div>
                <p className="party-role pixel-notch">{role}</p>
                <p className="party-line">{line}</p>
              </Reveal>
            );
          })}
        </ul>
        <Reveal className="party-command" effect="fade">
          <div className="party-banner">
            <div className="party-console pixel-notch">
              <PaseoGlyph />
            </div>
            <div>
              <h3 className="party-name">{commandCenter.name}</h3>
              <p className="party-command-role">{commandCenter.role}</p>
            </div>
            <p className="party-line">{commandCenter.line}</p>
          </div>
          <p className="party-note">{partyTerminologyNote}</p>
        </Reveal>
      </div>
    </section>
  );
}
