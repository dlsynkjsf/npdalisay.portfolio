import type { ReactNode, Ref } from 'react';

/**
 * Renders every variant in one grid cell so the box keeps the size of its tallest variant and does not
 * jump when the selection changes. Only the active variant is visible and reachable; the rest are inert.
 */
export function StableStack<T>({
  ref,
  items,
  active,
  render,
  className = '',
}: {
  ref?: Ref<HTMLDivElement>;
  items: readonly T[];
  active: number;
  render: (item: T, isActive: boolean) => ReactNode;
  className?: string;
}) {
  return (
    <div ref={ref} className={`stable-stack ${className}`.trim()}>
      {items.map((item, i) => {
        const on = i === active;
        return (
          <div
            key={i}
            data-active={on || undefined}
            aria-hidden={on ? undefined : true}
            inert={on ? undefined : true}
          >
            {render(item, on)}
          </div>
        );
      })}
    </div>
  );
}
