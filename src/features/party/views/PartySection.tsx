import type { KeyboardEvent } from 'react';
import { sectionTitles, type PartyMember } from '@/lib/portfolio-data';
import { Dialogue } from '@/src/shared/components/Dialogue';
import { PixelLogoTile } from '@/src/shared/components/PixelLogoTile';
import { PixelSprite } from '@/src/shared/components/PixelSprite';
import { SectionBanner } from '@/src/shared/components/SectionBanner';
import { useMediaQuery } from '@/src/shared/hooks/useMediaQuery';
import {
  MEMBERS,
  PASEO_PAL,
  PASEO_TILE,
  slotLabel,
  toolName,
} from '../models/party-members';
import { usePartyViewModel } from '../viewModels/usePartyViewModel';
import './party.css';

function Tile({ member, scale }: { member: PartyMember; scale: number }) {
  return member.id === 'paseo' ? (
    <PixelSprite rows={PASEO_TILE} palette={PASEO_PAL} scale={scale} />
  ) : (
    <PixelLogoTile mark={member.id} size={16} scale={scale} />
  );
}

/** Up and Down move between the bench bars. */
function onBarKey(event: KeyboardEvent<HTMLButtonElement>) {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  event.preventDefault();
  const list = event.currentTarget.parentElement!;
  const bars = [...list.querySelectorAll<HTMLElement>('button')];
  const i = bars.indexOf(document.activeElement as HTMLElement);
  bars[
    (i + (event.key === 'ArrowDown' ? 1 : -1) + bars.length) % bars.length
  ]?.focus();
}

/** Choose your party: a summary card for the selected AI, the others benched on the right. */
export function PartySection() {
  const narrow = useMediaQuery('(max-width: 720px)');
  // The card stacks above the list from 900px down.
  const stacked = useMediaQuery('(max-width: 900px)');
  const { selected, slot, others, card, list, select, announcement } =
    usePartyViewModel();

  return (
    <section
      id="party"
      data-zone="server"
      className="screen"
      aria-labelledby="party-title"
    >
      <div className="screen-inner">
        <SectionBanner id="party-title" {...sectionTitles.party} />
        <div className="pk-screen">
          <div className="pk-main">
            <article
              ref={card}
              className="pk-card"
              aria-label={`Selected: ${selected.name}`}
            >
              <div className="pk-head" aria-hidden="true">
                <span>{slotLabel(slot)}</span>
                <span className="pk-pips">
                  {MEMBERS.map(({ id }) => (
                    <i
                      key={id}
                      className={id === selected.id ? 'on' : undefined}
                    />
                  ))}
                </span>
              </div>
              <span className="pk-tile">
                <Tile member={selected} scale={narrow ? 4 : 6} />
              </span>
              <h3 className="pk-name">{selected.name}</h3>
              <div className="pk-body">
                <dl className="pk-stats">
                  <div>
                    <dt>ROLE</dt>
                    <dd>
                      <span className="pk-role">
                        {selected.role.toUpperCase()}
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt>TOOL</dt>
                    <dd>{toolName(selected)}</dd>
                  </div>
                </dl>
                <div className="pk-notes">
                  <span className="pk-notes-h" aria-hidden="true">
                    NOTES
                  </span>
                  <p className="pk-desc">{selected.line}</p>
                </div>
              </div>
            </article>
            <fieldset className="pk-list" ref={list}>
              <legend className="sr-only">Party members</legend>
              {others.map((member, i) => (
                <button
                  key={member.id}
                  type="button"
                  className="pk-bar"
                  onKeyDown={onBarKey}
                  aria-label={`Select ${member.name}`}
                  onClick={(event) =>
                    select(member.id, i, stacked && event.detail > 0)
                  }
                >
                  <span className="pk-bar-tile">
                    <Tile member={member} scale={narrow ? 3 : 4} />
                  </span>
                  <span className="pk-bar-text">
                    <b>{member.name}</b>
                    {member.via && <small>via {member.via}</small>}
                  </span>
                  <span className="type-badge pk-right">
                    {member.role.toUpperCase()}
                  </span>
                </button>
              ))}
            </fieldset>
            <output className="sr-only" aria-live="polite">
              {announcement}
            </output>
          </div>
          <div className="pk-dialogue">
            <Dialogue speaker="GUIDE" text="Choose a party member." />
          </div>
        </div>
      </div>
    </section>
  );
}
