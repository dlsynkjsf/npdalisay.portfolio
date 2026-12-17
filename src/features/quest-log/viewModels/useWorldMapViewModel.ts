import { useCallback, useState } from 'react';
import {
  buildQuests,
  deepLink,
  defaultQuestIndex,
  selectionForFilter,
  type Region,
  type RegionFilter,
} from '../models/quest';

const quests = buildQuests();

type MapState = { filter: RegionFilter; selected: number };

function initialState(hash: string): MapState {
  const start = defaultQuestIndex(quests);
  return (
    deepLink(quests, start, hash) ?? {
      filter: 'all',
      selected: start,
    }
  );
}

/** World map state: the selected quest and the region filter shared by the map and the log. */
export function useWorldMapViewModel(initialHash: string) {
  const [{ filter, selected }, setState] = useState(() =>
    initialState(initialHash),
  );

  const setFilter = (next: RegionFilter) =>
    setState((current) => ({
      filter: next,
      selected: selectionForFilter(quests, current.selected, next),
    }));

  const followHash = useCallback((hash: string) => {
    setState((current) => deepLink(quests, current.selected, hash) ?? current);
  }, []);

  /** Picking a node outside the filter switches the filter to its region. */
  const selectQuest = (index: number, region: Region) =>
    setState((current) => ({
      filter:
        current.filter !== 'all' && current.filter !== region
          ? region
          : current.filter,
      selected: index,
    }));

  return {
    quests,
    followHash,
    selected,
    filter,
    setFilter,
    selectQuest,
  };
}
