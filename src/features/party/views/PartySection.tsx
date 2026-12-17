import { useLayoutEffect, useRef, type KeyboardEvent } from 'react';
import { sectionTitles, type PartyMember } from '@/lib/portfolio-data';
import { Dialogue } from '@/src/shared/components/Dialogue';
import { PixelLogoTile } from '@/src/shared/components/PixelLogoTile';
import { PixelSprite } from '@/src/shared/components/PixelSprite';
import { SectionBanner } from '@/src/shared/components/SectionBanner';
import { StableStack } from '@/src/shared/components/StableStack';
import { TypeText } from '@/src/shared/components/TypeText';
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

/** One summary card; the stack renders one per member so the box never resizes between picks. */
function MemberCard({
  member,
  index,
  narrow,
  active,
}: {
  member: PartyMember;
  index: number;
  narrow: boolean;
  active: boolean;
}) {
  return (
    <article
      className="pk-card"
      aria-label={active ? `Selected: ${member.name}` : undefined}
    >
      <div className="pk-head" aria-hidden="true">
        <span>{slotLabel(index)}</span>
        <span className="pk-pips">
          {MEMBERS.map(({ id }) => (
            <i key={id} className={id === member.id ? 'on' : undefined} />
          ))}
        </span>
      </div>
      <span className="pk-tile">
        <Tile member={member} scale={narrow ? 4 : 6} />
      </span>
      <h3 className="pk-name">{member.name}</h3>
      <div className="pk-body">
        <dl className="pk-stats">
          <div>
            <dt>ROLE</dt>
            <dd>
              <span className="pk-role">{member.role.toUpperCase()}</span>
            </dd>
          </div>
          <div>
            <dt>TOOL</dt>
            <dd>{toolName(member)}</dd>
          </div>
        </dl>
        <div className="pk-notes">
          <span className="pk-notes-h" aria-hidden="true">
            NOTES
          </span>
          <p className="pk-desc">
            <TypeText text={member.line} play={active} />
          </p>
        </div>
      </div>
    </article>
  );
}

/** Choose your party: a summary card for the selected AI, the others benched on the right. */
export function PartySection() {
  const narrow = useMediaQuery('(max-width: 720px)');
  // The card stacks above the list from 900px down.
  const stacked = useMediaQuery('(max-width: 900px)');
  const { slot, others, select, announcement } = usePartyViewModel();
  const card = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLFieldSetElement>(null);
  const pending = useRef<{ index: number; reveal: boolean } | null>(null);

  // The selected bar leaves the list. Keep keyboard focus on the bar that takes its place.
  useLayoutEffect(() => {
    const next = pending.current;
    if (!next) return;
    pending.current = null;
    if (next.reveal) card.current?.scrollIntoView({ block: 'start' });
    list.current
      ?.querySelectorAll('button')
      [next.index]?.focus({ preventScroll: next.reveal });
  }, [slot]);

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
          <div className="pk-main" data-boot-item>
            <StableStack
              ref={card}
              className="pk-card-stack"
              items={MEMBERS}
              active={slot}
              render={(member, on) => (
                <MemberCard
                  member={member}
                  index={MEMBERS.indexOf(member)}
                  narrow={narrow}
                  active={on}
                />
              )}
            />
            <fieldset className="pk-list" ref={list}>
              <legend className="sr-only">Party members</legend>
              {others.map((member, i) => (
                <button
                  key={member.id}
                  type="button"
                  className="pk-bar"
                  onKeyDown={onBarKey}
                  aria-label={`Select ${member.name}`}
                  onClick={(event) => {
                    pending.current = {
                      index: i,
                      reveal: stacked && event.detail > 0,
                    };
                    select(member.id);
                  }}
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
          <div className="pk-dialogue" data-boot-item>
            <Dialogue speaker="GUIDE" text="Choose a party member." />
          </div>
        </div>
      </div>
    </section>
  );
}
