import { useEffect, useRef, useState } from 'react';
import { MEMBERS } from '../models/party-members';

type MemberId = (typeof MEMBERS)[number]['id'];

/** Party screen: the selected member leads; the rest wait in the list. */
export function usePartyViewModel() {
  const [selectedId, setSelectedId] = useState<MemberId>(MEMBERS[0].id);
  const [announcement, setAnnouncement] = useState('');
  const card = useRef<HTMLElement>(null);
  const list = useRef<HTMLFieldSetElement>(null);
  const pending = useRef<{ index: number; reveal: boolean } | null>(null);
  const slot = MEMBERS.findIndex(({ id }) => id === selectedId);
  const others = MEMBERS.filter(({ id }) => id !== selectedId);

  // The picked bar leaves the list; keep focus on whichever bar now sits in its place.
  // A tap on a phone also scrolls the new leader's card into view, since it sits above the list.
  useEffect(() => {
    const next = pending.current;
    if (!next) return;
    pending.current = null;
    if (next.reveal) card.current?.scrollIntoView({ block: 'start' });
    const bars = list.current?.querySelectorAll<HTMLElement>('button');
    bars?.[Math.min(next.index, bars.length - 1)]?.focus({
      preventScroll: next.reveal,
    });
  }, [selectedId]);

  /** `reveal` is for pointer picks on stacked layouts; keyboard picks keep the focused bar in view. */
  const select = (id: MemberId, listIndex: number, reveal: boolean) => {
    pending.current = { index: listIndex, reveal };
    setSelectedId(id);
    const member = MEMBERS.find((m) => m.id === id);
    if (member) setAnnouncement(`${member.name} now leads the party.`);
  };

  return {
    selected: MEMBERS[slot],
    slot,
    others,
    card,
    list,
    select,
    announcement,
  };
}
