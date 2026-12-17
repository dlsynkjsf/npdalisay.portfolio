import { useEffect, useLayoutEffect, useRef } from 'react';
import {
  aboutMenu,
  heroCopy,
  personal,
  sectionTitles,
} from '@/lib/portfolio-data';
import { PixelSprite } from '@/src/shared/components/PixelSprite';
import { TypeText } from '@/src/shared/components/TypeText';
import { sectionTarget } from '@/src/shared/views/section-target';
import {
  HIGHLIGHT_ID,
  MENU_ICONS,
  MENU_ITEMS,
  PIN_ICON,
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
          <dl className="stat-rows">
            <div>
              <dt>Role</dt>
              <dd>{personal.role}</dd>
            </div>
            <div>
              <dt>Base</dt>
              <dd>{personal.location}</dd>
            </div>
          </dl>
          <p>
            <TypeText text={aboutMenu.profile} />
          </p>
        </>
      );
    case 'story':
      return (
        <>
          <p>
            <TypeText text={STORY_PAGES[page]} />
          </p>
          <div className="actions">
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
          <p className="motto">
            <TypeText text={heroCopy.motto} />
          </p>
          <p>
            <TypeText text={aboutMenu.motto} delay={240} />
          </p>
        </>
      );
    case 'email':
      return (
        <>
          <dl className="stat-rows">
            <div>
              <dt>Address</dt>
              <dd>{personal.email}</dd>
            </div>
          </dl>
          <div className="actions">
            <a
              className="btn primary"
              href="#contact"
              onClick={(event) => {
                event.preventDefault();
                const contact = sectionTarget('contact', true);
                contact.jumpTo();
                contact.focusTarget('#contact-name');
              }}
            >
              Write a message
            </a>
          </div>
        </>
      );
    case 'resume':
      return (
        <>
          <p>
            <TypeText text={aboutMenu.resume} />
          </p>
          <div className="actions">
            <a className="btn primary" href={personal.resume} download>
              Download résumé
            </a>
          </div>
        </>
      );
    case 'status':
      return (
        <dl className="stat-rows">
          <div>
            <dt>Now</dt>
            <dd>{personal.availability}</dd>
          </div>
          <div>
            <dt>Open to</dt>
            <dd>
              <ul className="pills">
                {aboutMenu.lookingFor.map((role) => (
                  <li key={role} className="chip oxide">
                    {role}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
      );
  }
}

const PIN_OXIDE = { O: [139, 52, 47] } as const;

/** A fighting-game character screen with a menu slab for each part of the bio. */
export function AboutSection() {
  const {
    active,
    pinned,
    page,
    activeItem,
    preview,
    endPreview,
    keepPreview,
    togglePin,
    close,
    turnPage,
  } = useAboutMenuViewModel();
  const panel = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  const pinnedButton = useRef<HTMLButtonElement>(null);
  const restoringFocus = useRef(false);

  // A pinned panel sits below the menu on phones. Wait for its controls to mount.
  useLayoutEffect(() => {
    const el = panel.current;
    if (!pinned || !el || el.contains(document.activeElement)) return;
    el.scrollIntoView({ block: 'nearest' });
    el.querySelector<HTMLElement>(
      'a, button:not([aria-disabled="true"])',
    )?.focus({ preventScroll: true });
  }, [pinned]);

  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      const focus = document.activeElement;
      if (focus !== document.body && !section.current?.contains(focus)) return;
      if (pinned) {
        // Focus restoration must not immediately reopen the preview.
        restoringFocus.current = true;
        pinnedButton.current?.focus();
        restoringFocus.current = false;
      }
      close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, pinned, close]);

  function togglePanelPin(id: MenuId) {
    if (pinned === id && panel.current?.contains(document.activeElement))
      pinnedButton.current?.focus();
    togglePin(id);
  }

  return (
    <section
      ref={section}
      id="about"
      data-zone="street"
      className="screen about-screen"
      aria-labelledby="about-title"
    >
      <div className="screen-inner">
        <div className={`about-wrap${active ? ' focus' : ''}`}>
          <div className="mm-stage" data-boot-item>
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
            <div className="title-slab" data-boot-item>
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
                ref={pinned === id ? pinnedButton : undefined}
                type="button"
                data-id={id}
                className={`slab ${slot}${id === HIGHLIGHT_ID ? ' hi' : ''}`}
                aria-pressed={pinned === id}
                aria-expanded={active === id}
                onMouseEnter={() => preview(id)}
                onMouseLeave={endPreview}
                onFocus={() => {
                  if (!restoringFocus.current) preview(id);
                }}
                onBlur={endPreview}
                onClick={() => togglePin(id)}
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
                <div className="desc-head">
                  <span className="desc-tag">
                    {activeItem.label.toUpperCase()}
                  </span>
                  <button
                    type="button"
                    className="pin-toggle"
                    aria-pressed={pinned === activeItem.id}
                    aria-label={`Pin ${activeItem.label}`}
                    title={pinned === activeItem.id ? 'Unpin' : 'Pin'}
                    onClick={() => togglePanelPin(activeItem.id)}
                  >
                    <PixelSprite
                      rows={PIN_ICON}
                      palette={pinned === activeItem.id ? PIN_OXIDE : INK}
                      scale={2}
                    />
                  </button>
                </div>
                <PanelBody id={activeItem.id} page={page} turnPage={turnPage} />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
