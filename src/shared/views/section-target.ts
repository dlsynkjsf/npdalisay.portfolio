import type { SectionId } from '../models/sections';

/** Navigation and Press Start share the same landing position. Only links update history. */
export function sectionTarget(id: SectionId, updateHistory: boolean) {
  const section = document.getElementById(id);
  return {
    jumpTo() {
      if (updateHistory && location.hash !== `#${id}`)
        history.pushState(null, '', `#${id}`);
      section?.scrollIntoView({ behavior: 'instant' });
    },
    focusTarget(selector = 'h1, h2') {
      section
        ?.querySelector<HTMLElement>(selector)
        ?.focus({ preventScroll: true });
    },
  };
}
