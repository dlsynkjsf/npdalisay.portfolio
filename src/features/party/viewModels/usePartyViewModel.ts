import { useState } from 'react';
import { MEMBERS } from '../models/party-members';

type MemberId = (typeof MEMBERS)[number]['id'];

export function usePartyViewModel() {
  const [selectedId, select] = useState<MemberId | null>(null);
  const slot =
    selectedId === null
      ? 0
      : MEMBERS.findIndex((member) => member.id === selectedId);
  const selected = MEMBERS[slot];
  return {
    slot,
    others: MEMBERS.filter((member) => member.id !== selected.id),
    select,
    announcement:
      selectedId === null ? '' : `${selected.name} now leads the party.`,
  };
}
