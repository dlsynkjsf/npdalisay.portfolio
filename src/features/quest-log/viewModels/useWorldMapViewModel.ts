import { useState } from 'react';
import {
  buildQuests,
  defaultQuestIndex,
  selectionForFilter,
  type Region,
  type RegionFilter,
} from '../models/quest';

/** World map state: the selected quest and the region filter shared by the map and the log. */
const quests = buildQuests();

export function useWorldMapViewModel() {
  const [selected, setSelected] = useState(() => defaultQuestIndex(quests));
  const [filter, setFilterState] = useState<RegionFilter>('all');

  const setFilter = (next: RegionFilter) => {
    setFilterState(next);
    setSelected((current) => selectionForFilter(quests, current, next));
  };

  /** Picking a node outside the filter switches the filter to its region. */
  const selectQuest = (index: number, region: Region) => {
    if (filter !== 'all' && filter !== region) setFilterState(region);
    setSelected(index);
  };

  return {
    quests,
    quest: quests[selected],
    selected,
    filter,
    setFilter,
    selectQuest,
  };
}
