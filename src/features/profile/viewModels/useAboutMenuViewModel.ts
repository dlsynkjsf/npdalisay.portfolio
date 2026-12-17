import { useCallback, useEffect, useRef, useState } from 'react';
import { MENU_ITEMS, STORY_PAGES, type MenuId } from '../models/about-menu';

/** A pinned entry stays open while the visitor hovers or tabs past other entries. */
export function useAboutMenuViewModel() {
  const [hover, setHover] = useState<MenuId | null>(null);
  const [pinned, setPinned] = useState<MenuId | null>(null);
  const [page, setPage] = useState(0);
  const leave = useRef(0);
  const active = pinned ?? hover;
  const activeItem = MENU_ITEMS.find((item) => item.id === active);

  const cancelLeave = useCallback(() => window.clearTimeout(leave.current), []);
  useEffect(() => cancelLeave, [cancelLeave]);

  function preview(id: MenuId) {
    cancelLeave();
    setHover(id);
  }

  function endPreview() {
    cancelLeave();
    leave.current = window.setTimeout(() => setHover(null), 180);
  }

  function keepPreview() {
    cancelLeave();
    setHover((current) => current ?? pinned);
  }

  const close = useCallback(() => {
    cancelLeave();
    setPinned(null);
    setHover(null);
  }, [cancelLeave]);

  function togglePin(id: MenuId) {
    setPinned((current) => (current === id ? null : id));
  }

  function turnPage(delta: number) {
    setPage((value) =>
      Math.min(STORY_PAGES.length - 1, Math.max(0, value + delta)),
    );
  }

  return {
    active,
    activeItem,
    pinned,
    page,
    preview,
    endPreview,
    keepPreview,
    togglePin,
    close,
    turnPage,
  };
}
