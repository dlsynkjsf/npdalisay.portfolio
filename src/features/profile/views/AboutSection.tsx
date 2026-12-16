import {
  aboutMenu,
  heroCopy,
  personal,
  sectionTitles,
} from '@/lib/portfolio-data';
import { PixelSprite } from '@/src/shared/components/PixelSprite';
import {
  HIGHLIGHT_ID,
  MENU_ICONS,
  MENU_ITEMS,
  STORY_PAGES,
  type MenuId,
} from '../models/about-menu';
import { useAboutMenuViewModel } from '../viewModels/useAboutMenuViewModel';
import './profile.css';

const INK = { O: [23, 24, 23] } as const;

function PanelBody({
  id,
  page,
  turnPage,
}: {
  id: MenuId;
  page: number;
  turnPage: (delta: number) => void;
}) {
  switch (id) {
    case 'profile':
      return (
        <>
          <p>
            {personal.role} · {personal.location}
          </p>
          <p>{aboutMenu.profile}</p>
        </>
      );
    case 'story':
      return (
        <>
          <p>{STORY_PAGES[page]}</p>
          <div className="desc-ctl">
            {/* aria-disabled rather than disabled: the focused pager keeps focus at the first and last page. */}
            <button
              type="button"
              className="btn"
              aria-disabled={page === 0}
              onClick={() => turnPage(-1)}
              aria-label="Previous page"
            >
              ◀
            </button>
            <span className="chip">
              {page + 1}/{STORY_PAGES.length}
            </span>
            <button
              type="button"
              className="btn"
              aria-disabled={page === STORY_PAGES.length - 1}
              onClick={() => turnPage(1)}
              aria-label="Next page"
            >
              ▶
            </button>
          </div>
        </>
      );
    case 'motto':
      return (
        <>
          <p className="motto">{heroCopy.motto}</p>
          <p>{aboutMenu.motto}</p>
        </>
      );
    case 'email':
      return (
        <>
          <p>{personal.email}</p>
          <a className="btn primary" href={`mailto:${personal.email}`}>
            Send email
          </a>
        </>
      );
    case 'resume':
      return (
        <>
          <p>{aboutMenu.resume}</p>
          <a className="btn primary" href={personal.resume} download>
            Download résumé
          </a>
        </>
      );
    case 'status':
      return (
        <>
          <p>{personal.availability}</p>
          <ul className="pills" aria-label="Open to">
            {aboutMenu.lookingFor.map((role) => (
              <li key={role} className="chip oxide">
                {role}
              </li>
            ))}
          </ul>
        </>
      );
  }
}

/** Select your player: a fighting-game character select with a menu slab for each part of the bio. */
export function AboutSection() {
  const {
    active,
    pinned,
    page,
    panel,
    preview,
    endPreview,
    keepPreview,
    togglePin,
    turnPage,
  } = useAboutMenuViewModel();
  const activeItem = MENU_ITEMS.find(({ id }) => id === active);

  return (
    <section
      id="about"
      data-zone="street"
      className="screen about-screen"
      aria-labelledby="about-title"
    >
      <div className="screen-inner">
        <div className={`about-wrap${active ? ' focus' : ''}`}>
          <div className="mm-stage">
            <span className="edge l" aria-hidden="true" />
            <span className="edge r" aria-hidden="true" />
            <div className="sunburst" aria-hidden="true" />
            <div className="side-panel l" aria-hidden="true">
              <span className="bigword w1">PLAYER</span>
              <span className="bigword w2">P1</span>
            </div>
            <div className="side-panel r" aria-hidden="true">
              <span className="bigword w3">READY</span>
              <span className="bigword w4">PLAYER</span>
            </div>
            <div className="figure">
              <img
                src={aboutMenu.portrait}
                alt={`Portrait of ${personal.name}`}
              />
            </div>
            <div className="title-slab">
              <h2 id="about-title" tabIndex={-1}>
                {sectionTitles.about.game.toUpperCase()}
                <span className="sr-only"> — {sectionTitles.about.plain}</span>
              </h2>
            </div>
            <div className="name-slab">
              <b>{personal.name.toUpperCase()}</b>
              <span>{personal.role.toUpperCase()}</span>
            </div>
          </div>
          <div className="labels">
            {MENU_ITEMS.map(({ id, label, icon, slot }) => (
              <button
                key={id}
                type="button"
                className={`slab ${slot}${id === HIGHLIGHT_ID ? ' hi' : ''}`}
                aria-pressed={pinned === id}
                aria-expanded={active === id}
                onMouseEnter={() => preview(id)}
                onMouseLeave={endPreview}
                onFocus={() => preview(id)}
                onBlur={endPreview}
                onClick={(event) => togglePin(id, event.currentTarget)}
              >
                <span className="ghost" aria-hidden="true">
                  {label}
                </span>
                <span className="slab-in">
                  <PixelSprite
                    rows={MENU_ICONS[icon]}
                    palette={INK}
                    scale={3}
                  />
                  <b>{label}</b>
                </span>
              </button>
            ))}
          </div>
          <div
            ref={panel}
            className={`desc${active ? ' open' : ''}`}
            onMouseEnter={keepPreview}
            onMouseLeave={endPreview}
            aria-live="polite"
          >
            {activeItem && (
              <div className="desc-in">
                <span className="desc-tag">
                  {activeItem.label.toUpperCase()}
                  {pinned === activeItem.id ? ' · PINNED' : ''}
                </span>
                <PanelBody id={activeItem.id} page={page} turnPage={turnPage} />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
