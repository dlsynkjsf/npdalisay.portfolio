import { useEffect, useRef, useState } from 'react';
import { MEMBERS } from '../models/party-members';

/** Party screen: the selected member leads; the rest wait in the list. */
export function usePartyViewModel() {
  const [selectedId, setSelectedId] = useState(MEMBERS[0].id);
  const list = useRef<HTMLFieldSetElement>(null);
  const refocus = useRef<number | null>(null);
  const slot = MEMBERS.findIndex(({ id }) => id === selectedId);
  const others = MEMBERS.filter(({ id }) => id !== selectedId);

  // The picked bar leaves the list; keep focus on whichever bar now sits in its place.
  useEffect(() => {
    if (refocus.current === null) return;
    const bars = list.current?.querySelectorAll<HTMLElement>('button');
    bars?.[Math.min(refocus.current, bars.length - 1)]?.focus();
    refocus.current = null;
  }, [selectedId]);

  const select = (id: (typeof MEMBERS)[number]['id'], listIndex: number) => {
    refocus.current = listIndex;
    setSelectedId(id);
  };

  return { selected: MEMBERS[slot], slot, others, list, select };
}
