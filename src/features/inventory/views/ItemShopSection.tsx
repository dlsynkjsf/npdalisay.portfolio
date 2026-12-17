import { useRef, type KeyboardEvent } from 'react';
import { sectionTitles } from '@/lib/portfolio-data';
import { ArcadeWindow } from '@/src/shared/components/ArcadeWindow';
import { PixelSprite } from '@/src/shared/components/PixelSprite';
import { SectionBanner } from '@/src/shared/components/SectionBanner';
import { NIKO_PAL, nikoRows } from '@/src/shared/models/niko-sprite';
import { useItemShopViewModel } from '../viewModels/useItemShopViewModel';
import { skillIcons } from './skill-icons';
import './inventory.css';

const SLOTS = 8;
const shopkeeperRows = nikoRows('idle', false);

/** Item shop: skills as items in bags, with the selected item described on the right. */
export function ItemShopSection() {
  const { bags, bag, setBag, group, slot, setSlot, item } =
    useItemShopViewModel();
  const grid = useRef<HTMLDivElement>(null);
  const ItemIcon = skillIcons[item];

  // Tab pattern: arrows, Home and End move focus and select; only the selected tab is a Tab stop.
  const onTabsKey = (event: KeyboardEvent) => {
    const n = bags.length;
    const keys: Record<string, number> = {
      ArrowRight: (bag + 1) % n,
      ArrowLeft: (bag - 1 + n) % n,
      Home: 0,
      End: n - 1,
    };
    const to = keys[event.key];
    if (to === undefined) return;
    event.preventDefault();
    setBag(to);
    requestAnimationFrame(() =>
      document.getElementById(`bag-tab-${to}`)?.focus(),
    );
  };

  // Grid keys follow the rendered column count.
  const onSlotKey = (event: KeyboardEvent, index: number) => {
    const columns = Math.max(
      1,
      getComputedStyle(grid.current!).gridTemplateColumns.split(' ').length,
    );
    const step = (
      {
        ArrowRight: 1,
        ArrowLeft: -1,
        ArrowDown: columns,
        ArrowUp: -columns,
      } as Record<string, number>
    )[event.key];
    if (!step) return;
    event.preventDefault();
    const next = Math.min(group.skills.length - 1, Math.max(0, index + step));
    setSlot(next);
    (grid.current!.children[next] as HTMLElement).focus();
  };

  return (
    <section
      id="skills"
      data-zone="shop"
      className="screen"
      aria-labelledby="skills-title"
    >
      <div className="screen-inner">
        <SectionBanner id="skills-title" {...sectionTitles.skills} />
        <div className="shop-grid">
          <ArcadeWindow title="Bag" className="bag">
            <div role="tablist" aria-label="Skill bags" className="tabs">
              {bags.map((g, k) => (
                <button
                  key={g.label}
                  id={`bag-tab-${k}`}
                  role="tab"
                  type="button"
                  aria-selected={k === bag}
                  aria-controls="bag-panel"
                  tabIndex={k === bag ? 0 : -1}
                  className="tab"
                  onKeyDown={onTabsKey}
                  onClick={() => setBag(k)}
                >
                  {g.label}
                </button>
              ))}
            </div>
            <div
              ref={grid}
              id="bag-panel"
              className="slots"
              role="tabpanel"
              aria-labelledby={`bag-tab-${bag}`}
            >
              {Array.from({ length: SLOTS }, (_, i) => group.skills[i]).map(
                (skill, i) => {
                  if (!skill)
                    return (
                      <span
                        key={`empty-${i}`}
                        className="slot empty"
                        aria-hidden="true"
                      />
                    );
                  const Icon = skillIcons[skill];
                  return (
                    <button
                      key={skill}
                      type="button"
                      className="slot"
                      aria-pressed={i === slot}
                      tabIndex={i === slot ? 0 : -1}
                      onClick={() => setSlot(i)}
                      onFocus={() => setSlot(i)}
                      onKeyDown={(event) => onSlotKey(event, i)}
                    >
                      <span className="cursor" aria-hidden="true">
                        ▶
                      </span>
                      {Icon && (
                        <Icon className="slot-icon" aria-hidden="true" />
                      )}
                      <span className="slot-name">{skill}</span>
                    </button>
                  );
                },
              )}
            </div>
          </ArcadeWindow>
          <div className="shop-side">
            <div className="shopkeeper" aria-hidden="true" data-boot-item>
              <span className="bubble">Take a look!</span>
              <PixelSprite rows={shopkeeperRows} palette={NIKO_PAL} scale={4} />
              <div className="counter" />
            </div>
            <ArcadeWindow title="Item Info" tone="ink" className="info">
              <div className="info-icon">
                {ItemIcon && (
                  <ItemIcon className="info-glyph" aria-hidden="true" />
                )}
              </div>
              <h4 className="info-name">{item}</h4>
              <dl className="fields compact">
                <div>
                  <dt>Bag</dt>
                  <dd>{group.label}</dd>
                </div>
                <div>
                  <dt>Slot</dt>
                  <dd>
                    {slot + 1} of {group.skills.length}
                  </dd>
                </div>
              </dl>
            </ArcadeWindow>
          </div>
        </div>
      </div>
    </section>
  );
}
