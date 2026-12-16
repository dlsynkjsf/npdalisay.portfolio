import { sectionTitles } from '@/lib/portfolio-data';
import { ArcadeWindow } from '@/src/shared/components/ArcadeWindow';
import { SectionBanner } from '@/src/shared/components/SectionBanner';
import { SAVE_SLOTS, type SaveSlot } from '../models/save-slots';
import { ContactForm } from './ContactForm';
import './contact.css';

function linkProps(kind: SaveSlot['kind']) {
  if (kind === 'external') return { target: '_blank', rel: 'noreferrer' };
  if (kind === 'download') return { download: true };
  return {};
}

/** Save game: contact links as save slots, and the message form as a new save. */
export function ContactSection() {
  return (
    <section
      id="contact"
      data-zone="save"
      className="screen"
      aria-labelledby="contact-title"
    >
      <div className="screen-inner">
        <SectionBanner id="contact-title" {...sectionTitles.contact} />
        <div className="save-grid">
          <ArcadeWindow title="Select a save slot" className="slots-win">
            <ul className="save-list">
              {SAVE_SLOTS.map((slot) => (
                <li key={slot.n}>
                  <a
                    className="save-row"
                    href={slot.href}
                    {...linkProps(slot.kind)}
                  >
                    <span className="cursor" aria-hidden="true">
                      ▶
                    </span>
                    <span className="slot-no">SLOT {slot.n}</span>
                    <span className="save-txt">
                      <b>{slot.label}</b>
                      <small>{slot.value}</small>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </ArcadeWindow>
          <ArcadeWindow title="New Message" tone="ink" className="msg">
            <ContactForm />
          </ArcadeWindow>
        </div>
      </div>
    </section>
  );
}
