import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';

/**
 * Native listener on an element, for container-level keyboard handling (roving focus, dialog Tab wrap)
 * where the focusable children are the real controls. The latest handler always runs.
 */
export function useElementListener<K extends keyof HTMLElementEventMap>(
  ref: RefObject<HTMLElement | null>,
  type: K,
  handler: (event: HTMLElementEventMap[K]) => void,
) {
  const latest = useRef(handler);
  useLayoutEffect(() => {
    latest.current = handler;
  });
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const listener = (event: HTMLElementEventMap[K]) => latest.current(event);
    element.addEventListener(type, listener);
    return () => element.removeEventListener(type, listener);
  }, [ref, type]);
}
