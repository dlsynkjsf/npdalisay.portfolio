import { useEffect, useState } from 'react';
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

function initialState(): MapState {
  const start = defaultQuestIndex(quests);
  return (
    deepLink(quests, start, window.location.hash) ?? {
      filter: 'all',
      selected: start,
    }
  );
}

/** World map state: the selected quest and the region filter shared by the map and the log. */
export function useWorldMapViewModel() {
  const [{ filter, selected }, setState] = useState<MapState>(initialState);

  const setFilter = (next: RegionFilter) =>
    setState((current) => ({
      filter: next,
      selected: selectionForFilter(quests, current.selected, next),
    }));

  // `#education` and `#experience` links opened while the page is up update the map too.
  useEffect(() => {
    const onHash = () =>
      setState(
        (current) =>
          deepLink(quests, current.selected, window.location.hash) ?? current,
      );
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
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
    quest: quests[selected],
    selected,
    filter,
    setFilter,
    selectQuest,
  };
}
