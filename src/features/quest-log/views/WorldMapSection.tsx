import { useEffect, useRef, useState } from 'react';
import { sectionTitles } from '@/lib/portfolio-data';
import { ArcadeWindow } from '@/src/shared/components/ArcadeWindow';
import { Dialogue } from '@/src/shared/components/Dialogue';
import { SectionBanner } from '@/src/shared/components/SectionBanner';
import {
  REGIONS,
  TALL_MAP,
  WIDE_MAP,
  type Region,
  type RegionFilter,
} from '../models/quest';
import { useWorldMapViewModel } from '../viewModels/useWorldMapViewModel';
import { drawMap } from './map-renderer';
import './quest-log.css';

/** Below this map width the regions stack as horizontal bands. Laptops from 981px (about 490px of map) keep the wide map. */
const TALL_BELOW = 440;
const regionOf = (id: Region) => REGIONS.find((r) => r.id === id)!;

function Filters({
  filter,
  setFilter,
  className,
}: {
  filter: RegionFilter;
  setFilter: (f: RegionFilter) => void;
  className: string;
}) {
  const items: { id: RegionFilter; label: string }[] = [
    { id: 'all', label: 'ALL' },
    ...REGIONS.map((r) => ({ id: r.id, label: r.tab })),
  ];
  return (
    <fieldset className={`q-tabs ${className}`}>
      <legend className="sr-only">Filter quests by region</legend>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-pressed={filter === item.id}
          className="tab"
          onClick={() => setFilter(item.id)}
        >
          {item.label}
        </button>
      ))}
    </fieldset>
  );
}

/** World map: work, org work and education as regions on an overworld map, with a quest log beside it. */
export function WorldMapSection() {
  const { quests, quest, selected, filter, setFilter, selectQuest } =
    useWorldMapViewModel();
  const [tall, setTall] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const layout = tall ? TALL_MAP : WIDE_MAP;
  // The observer fires once on observe and again on every resize; it re-subscribes when the filter changes.
  useEffect(() => {
    const el = box.current!;
    const observer = new ResizeObserver(() => {
      const isTall = el.clientWidth < TALL_BELOW;
      setTall(isTall);
      if (canvas.current)
        drawMap(
          canvas.current,
          isTall ? TALL_MAP : WIDE_MAP,
          isTall ? 3 : 4,
          filter,
        );
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [filter]);

  const shown = REGIONS.filter((r) => filter === 'all' || filter === r.id);
  const dim = (region: Region) =>
    filter !== 'all' && filter !== region ? ' dim' : '';

  return (
    <section
      id="quests"
      data-zone="campus"
      className="screen"
      aria-labelledby="quests-title"
    >
      {/* Legacy deep-link targets, pinned to the section top so they land like #quests. */}
      <span id="experience" className="anchor" />
      <span id="education" className="anchor" />
      <div className="screen-inner">
        <SectionBanner id="quests-title" {...sectionTitles.quests} />
        <Filters
          filter={filter}
          setFilter={setFilter}
          className="mobile-tabs"
        />
        <div className="quest-grid">
          <div className="quest-main">
            <ArcadeWindow title="World Map" className="map-win">
              <div className={`map${tall ? ' tall' : ''}`} ref={box}>
                <canvas
                  ref={canvas}
                  className="map-canvas"
                  aria-hidden="true"
                />
                {REGIONS.map((r) => (
                  <span
                    key={r.id}
                    className={`plate-r ${r.id}${dim(r.id)}`}
                    style={{
                      left: `${layout[r.id].label[0] * 100}%`,
                      top: `${layout[r.id].label[1] * 100}%`,
                    }}
                    aria-hidden="true"
                  >
                    {r.name}
                  </span>
                ))}
                {quests.map((q, i) => {
                  const [u, v] = layout[q.region].nodes[q.n - 1];
                  return (
                    <button
                      key={q.id}
                      type="button"
                      className={`node ${q.region}${q.current ? ' current' : ''}${dim(q.region)}`}
                      style={{ left: `${u * 100}%`, top: `${v * 100}%` }}
                      aria-pressed={i === selected}
                      aria-label={`${regionOf(q.region).name} ${q.n}, ${q.period}: ${q.title}, ${q.org}`}
                      onClick={() => selectQuest(i, q.region)}
                    >
                      <span aria-hidden="true">{q.n}</span>
                    </button>
                  );
                })}
              </div>
            </ArcadeWindow>
            <div className="quest-dialog">
              <div className="quest-meta">
                <span className="chip oxide">
                  {regionOf(quest.region).kind}
                </span>
                <span className="chip">{quest.period}</span>
              </div>
              <Dialogue
                speaker={quest.org.toUpperCase()}
                text={`${quest.title}. ${quest.detail}`}
              />
            </div>
          </div>
          <ArcadeWindow title="Quest Log" tone="ink" className="log">
            <Filters
              filter={filter}
              setFilter={setFilter}
              className="desk-tabs"
            />
            <div className="log-scroll">
              {shown.map((r) => (
                <section key={r.id} className="log-group" aria-label={r.name}>
                  {filter === 'all' && (
                    <h4 className={`log-h ${r.id}`}>{r.name}</h4>
                  )}
                  <ol className="log-list">
                    {quests.map(
                      (q, i) =>
                        q.region === r.id && (
                          <li key={q.id}>
                            <button
                              type="button"
                              className="log-row"
                              aria-label={`${q.period}: ${q.title}, ${q.org}`}
                              aria-pressed={i === selected}
                              onClick={() => selectQuest(i, q.region)}
                            >
                              <span className={`log-n ${q.region}`}>{q.n}</span>
                              <span
                                className="log-txt"
                                title={`${q.title}, ${q.org}, ${q.period}`}
                              >
                                <b>{q.title}</b>
                                <small>
                                  {q.period}
                                  {q.current ? ' · NOW' : ''} · {q.org}
                                </small>
                              </span>
                            </button>
                          </li>
                        ),
                    )}
                  </ol>
                </section>
              ))}
            </div>
          </ArcadeWindow>
        </div>
      </div>
    </section>
  );
}
