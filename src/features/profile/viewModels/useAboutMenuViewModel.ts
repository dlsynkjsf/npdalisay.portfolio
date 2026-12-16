import { useCallback, useEffect, useRef, useState } from 'react';
import { STORY_PAGES, type MenuId } from '../models/about-menu';

/**
 * Select-your-player menu state. Hover and focus preview an entry; a click pins it.
 * A pinned entry wins over previews, so tabbing past other slabs never swaps it out.
 */
export function useAboutMenuViewModel() {
  const [hover, setHover] = useState<MenuId | null>(null);
  const [pinned, setPinned] = useState<MenuId | null>(null);
  const [page, setPage] = useState(0);
  const leave = useRef(0);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  // Set by Esc so handing focus back to the trigger doesn't reopen its preview.
  const quiet = useRef(false);
  const active = pinned ?? hover;
  const open = useRef(false);
  useEffect(() => {
    open.current = active !== null;
  }, [active]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !open.current) return;
      const focus = document.activeElement;
      const inAbout =
        !!focus &&
        (focus === document.body ||
          !!document.getElementById('about')?.contains(focus));
      if (!inAbout) return;
      setPinned(null);
      setHover(null);
      const opener = trigger.current;
      trigger.current = null;
      if (opener && focus !== opener) {
        quiet.current = true;
        opener.focus();
        quiet.current = false;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const preview = useCallback((id: MenuId) => {
    window.clearTimeout(leave.current);
    if (quiet.current) {
      quiet.current = false;
      return;
    }
    setHover(id);
  }, []);

  const endPreview = useCallback(() => {
    leave.current = window.setTimeout(() => setHover(null), 180);
  }, []);

  const keepPreview = useCallback(() => {
    window.clearTimeout(leave.current);
    setHover((current) => current ?? pinned);
  }, [pinned]);

  const togglePin = useCallback((id: MenuId, button: HTMLButtonElement) => {
    trigger.current = button;
    setPinned((current) => {
      const next = current === id ? null : id;
      // Pinning reveals the panel (it sits below the slabs on phones), then focuses its first
      // action: Story paging, Send email, Download résumé.
      if (next)
        requestAnimationFrame(() => {
          const el = panel.current;
          if (!el) return;
          el.scrollIntoView({ block: 'nearest' });
          el.querySelector<HTMLElement>(
            'a, button:not([aria-disabled="true"])',
          )?.focus({ preventScroll: true });
        });
      return next;
    });
  }, []);

  const turnPage = useCallback(
    (delta: number) =>
      setPage((value) =>
        Math.min(STORY_PAGES.length - 1, Math.max(0, value + delta)),
      ),
    [],
  );

  return {
    active,
    pinned,
    page,
    panel,
    preview,
    endPreview,
    keepPreview,
    togglePin,
    turnPage,
  };
}
