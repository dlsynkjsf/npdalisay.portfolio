import { useEffect, useRef, useState } from 'react';
import { sectionTitles } from '@/lib/portfolio-data';
import { ArcadeWindow } from '@/src/shared/components/ArcadeWindow';
import { SectionBanner } from '@/src/shared/components/SectionBanner';
import { StableStack } from '@/src/shared/components/StableStack';
import { TypeText } from '@/src/shared/components/TypeText';
import { useReducedMotion } from '@/src/shared/viewModels/motion';
import {
  REGIONS,
  TALL_MAP,
  WIDE_MAP,
  logOrder,
  type Quest,
  type Region,
  type RegionFilter,
} from '../models/quest';
import { useWorldMapViewModel } from '../viewModels/useWorldMapViewModel';
import { drawMap } from './map-renderer';
import './quest-log.css';

/** Below this map width the regions stack as horizontal bands. Laptops from 981px (about 490px of map) keep the wide map. */
const TALL_BELOW = 440;
/** Route dashes advance one step this often while the map is on screen. */
const MARCH_MS = 180;
const regionOf = (id: Region) => REGIONS.find((r) => r.id === id)!;

/** One quest, laid out as labelled fields beside a brief (work) or honors (school). */
function QuestCard({ quest, active }: { quest: Quest; active: boolean }) {
  const region = regionOf(quest.region);
  return (
    <article className={`quest-card${quest.detail ? '' : ' honors'}`}>
      <header className="qc-head">
        <span className={`qc-kind ${quest.region}`}>{region.kind}</span>
        {quest.current && <span className="qc-now">NOW</span>}
        <h3 className="qc-title">
          <span className="sr-only">{region.titleLabel}: </span>
          {quest.title}
        </h3>
      </header>
      <dl className="stat-rows">
        <div>
          <dt>{region.orgLabel}</dt>
          <dd>{quest.org}</dd>
        </div>
        <div>
          <dt>Period</dt>
          <dd>{quest.period}</dd>
        </div>
      </dl>
      {quest.detail ? (
        <div className="notes-box">
          <span className="notes-h" aria-hidden="true">
            BRIEF
          </span>
          <p>
            <TypeText text={quest.detail} play={active} />
          </p>
        </div>
      ) : (
        <div className="notes-box">
          <span className="notes-h" aria-hidden="true">
            HONORS
          </span>
          <ul className="honors-list" aria-label="Honors">
            {quest.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}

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
  const { quests, selected, filter, setFilter, selectQuest, followHash } =
    useWorldMapViewModel(window.location.hash);

  useEffect(() => {
    const onHash = () => followHash(window.location.hash);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [followHash]);

  const reduced = useReducedMotion();
  const [tall, setTall] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const layout = tall ? TALL_MAP : WIDE_MAP;
  // The resize observer fires once on observe and again on every resize; the effect re-subscribes
  // when the filter changes. While the map is on screen (and motion is allowed) the route dashes
  // march a step every MARCH_MS toward each region's newest quest.
  useEffect(() => {
    const el = box.current!;
    let paint: ((phase: number) => void) | null = null;
    let phase = 0;
    let timer = 0;
    let onScreen = false;
    const sync = () => {
      const run = onScreen && !document.hidden && !reduced;
      if (run && !timer)
        timer = window.setInterval(() => {
          phase = (phase + 1) % 4;
          paint?.(phase);
        }, MARCH_MS);
      if (!run && timer) {
        window.clearInterval(timer);
        timer = 0;
      }
    };
    const resize = new ResizeObserver(() => {
      const isTall = el.clientWidth < TALL_BELOW;
      setTall(isTall);
      if (!canvas.current) return;
      paint = drawMap(
        canvas.current,
        isTall ? TALL_MAP : WIDE_MAP,
        isTall ? 3 : 4,
        filter,
      );
      paint(phase);
    });
    const visible = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    resize.observe(el);
    visible.observe(el);
    document.addEventListener('visibilitychange', sync);
    return () => {
      resize.disconnect();
      visible.disconnect();
      document.removeEventListener('visibilitychange', sync);
      window.clearInterval(timer);
    };
  }, [filter, reduced]);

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
            <ArcadeWindow title="Quest" className="quest-win">
              <StableStack
                items={quests}
                active={selected}
                render={(q, on) => <QuestCard quest={q} active={on} />}
              />
            </ArcadeWindow>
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
                  <ol className="log-list" reversed>
                    {logOrder(quests, r.id).map((i) => {
                      const q = quests[i];
                      return (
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
                              <span className="log-top">
                                <b>{q.short}</b>
                                {q.current && (
                                  <span className="log-now">NOW</span>
                                )}
                              </span>
                              <small>{q.period}</small>
                            </span>
                          </button>
                        </li>
                      );
                    })}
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
