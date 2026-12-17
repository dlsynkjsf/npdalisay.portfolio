import { useState } from 'react';
import { skillGroups } from '@/lib/portfolio-data';

/** Item shop selection: which bag tab is open and which slot is highlighted. */
export function useItemShopViewModel() {
  const [bag, setBagIndex] = useState(0);
  const [slot, setSlot] = useState(0);
  const group = skillGroups[bag];
  const setBag = (index: number) => {
    setBagIndex(index);
    setSlot(0);
  };
  return {
    bags: skillGroups,
    bag,
    setBag,
    group,
    slot,
    setSlot,
    item: group.skills[slot] ?? group.skills[0],
  };
}
