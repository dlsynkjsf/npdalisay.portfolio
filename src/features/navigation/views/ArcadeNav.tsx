import { useEffect, useId, useRef, useState } from 'react';
import { MusicToggle } from '@/src/shared/components/MusicToggle';
import { PixelSprite } from '@/src/shared/components/PixelSprite';
import { useElementListener } from '@/src/shared/hooks/useElementListener';
import { NIKO_PAL, nikoRows } from '@/src/shared/models/niko-sprite';
import { currentSectionId, isCurrentLink, navLinks } from '../models/nav-items';
import { GameButton } from './GameButton';

const homeRows = nikoRows('idle', false);

function HomeLink() {
  return (
    <a
      className="sbar-home"
      href="#top"
      aria-label="Nikolas Josef Dalisay, home"
    >
      <PixelSprite rows={homeRows} palette={NIKO_PAL} scale={2} />
    </a>
  );
}

type ArcadeNavProps = { active: readonly string[]; onStartGame: () => void };

/** One bar: desktop links with a ▶ cursor, or a burger menu on narrow screens. */
export function ArcadeNav({ active, onStartGame }: ArcadeNavProps) {
  const current = (id: (typeof navLinks)[number]['id'] | 'contact') =>
    isCurrentLink(id, active) ? ('location' as const) : undefined;
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const burger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const mbar = useRef<HTMLElement>(null);

  const close = () => {
    setOpen(false);
    burger.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      burger.current?.focus();
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Element;
      if (panel.current?.contains(target) || burger.current?.contains(target))
        return;
      setOpen(false);
      // A click on blank space would otherwise drop focus to <body>; hand it back to the menu button.
      if (!target.closest('a, button, input, textarea, select, [tabindex]'))
        requestAnimationFrame(() => burger.current?.focus());
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointer);
    panel.current?.querySelector<HTMLElement>('a')?.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  // Closing on focus leaving the menu (Tab out, or focus moving elsewhere).
  useElementListener(mbar, 'focusout', (event) => {
    if (!open) return;
    const next = event.relatedTarget as Node | null;
    if (
      next &&
      !panel.current?.contains(next) &&
      !burger.current?.contains(next)
    )
      setOpen(false);
  });

  // Tabbing forward off the last item continues into the section you're on, not back to the title screen.
  useElementListener(mbar, 'keydown', (event) => {
    const menu = panel.current;
    if (!menu?.contains(event.target as Node)) return;
    const links = [...menu.querySelectorAll<HTMLElement>('a')];
    if (
      event.key !== 'Tab' ||
      event.shiftKey ||
      document.activeElement !== links.at(-1)
    )
      return;
    event.preventDefault();
    setOpen(false);
    document
      .querySelector<HTMLElement>(`#${currentSectionId(active)} h2`)
      ?.focus();
  });

  return (
    <>
      <nav className="sbar" aria-label="Primary navigation">
        <HomeLink />
        <ul className="sbar-links">
          {navLinks.map(({ id, label }) => (
            <li key={id}>
              <a href={`#${id}`} aria-current={current(id)}>
                <span className="cur" aria-hidden="true">
                  ▶
                </span>
                {label}
              </a>
            </li>
          ))}
        </ul>
        <div className="sbar-right">
          <div className="icon-pair">
            <MusicToggle />
            <GameButton onClick={onStartGame} />
          </div>
          <a className="sbar-cta" href="#contact">
            Let&apos;s work
          </a>
        </div>
      </nav>
      <nav ref={mbar} className="mbar" aria-label="Primary navigation">
        <HomeLink />
        <div className="mbar-right">
          <MusicToggle />
          <GameButton onClick={onStartGame} />
          <button
            ref={burger}
            type="button"
            className="burger"
            aria-label="Menu"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((value) => !value)}
          >
            <span aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          </button>
        </div>
        {open && (
          <div className="pk-menu" id={menuId} ref={panel}>
            {navLinks.map(({ id, label }) => (
              <a
                key={id}
                href={`#${id}`}
                aria-current={current(id)}
                onClick={close}
              >
                <span className="cur" aria-hidden="true">
                  ▶
                </span>
                {label}
              </a>
            ))}
            <a
              className="pk-cta"
              href="#contact"
              aria-current={current('contact')}
              onClick={close}
            >
              <span className="cur" aria-hidden="true">
                ▶
              </span>
              Let&apos;s work
            </a>
          </div>
        )}
      </nav>
    </>
  );
}
