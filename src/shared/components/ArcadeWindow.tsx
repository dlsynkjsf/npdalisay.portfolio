import { useId, type ReactNode } from 'react';

type ArcadeWindowProps = {
  title: string;
  tone?: 'oxide' | 'ink';
  className?: string;
  aside?: ReactNode;
  children: ReactNode;
};

/** Game window: ink title bar with rivets, titled by an h3. */
export function ArcadeWindow({
  title,
  tone = 'oxide',
  className = '',
  aside,
  children,
}: ArcadeWindowProps) {
  const id = useId();
  return (
    <section className={`win ${className}`} aria-labelledby={id} data-boot-item>
      <header className={`win-bar ${tone}`}>
        <i className="screw" aria-hidden="true" />
        <h3 id={id}>{title}</h3>
        {aside}
        <i className="screw" aria-hidden="true" />
      </header>
      <div className="win-body">{children}</div>
    </section>
  );
}
