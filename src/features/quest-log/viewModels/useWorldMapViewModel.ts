import { useEffect, useState } from 'react';
import {
  buildQuests,
  defaultQuestIndex,
  filterForHash,
  selectionForFilter,
  type Region,
  type RegionFilter,
} from '../models/quest';

const quests = buildQuests();

function initialFilter(): RegionFilter {
  return filterForHash(window.location.hash) ?? 'all';
}

/** World map state: the selected quest and the region filter shared by the map and the log. */
export function useWorldMapViewModel() {
  const [filter, setFilterState] = useState<RegionFilter>(initialFilter);
  const [selected, setSelected] = useState(() =>
    selectionForFilter(quests, defaultQuestIndex(quests), initialFilter()),
  );

  const setFilter = (next: RegionFilter) => {
    setFilterState(next);
    setSelected((current) => selectionForFilter(quests, current, next));
  };

  // `#education` and `#experience` links opened while the page is up switch the filter too.
  useEffect(() => {
    const onHash = () => {
      const next = filterForHash(window.location.hash);
      if (!next) return;
      setFilterState(next);
      setSelected((current) => selectionForFilter(quests, current, next));
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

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
