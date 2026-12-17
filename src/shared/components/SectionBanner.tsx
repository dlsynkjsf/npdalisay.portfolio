/** Section title slab: the game title is visible, the plain-English title is read after it. */
export function SectionBanner({
  id,
  game,
  plain,
}: {
  id: string;
  game: string;
  plain: string;
}) {
  return (
    <header className="banner">
      <div className="title-slab flow" data-boot-item>
        <h2 id={id} className="banner-title" tabIndex={-1}>
          {game.toUpperCase()}
          <span className="sr-only"> — {plain}</span>
        </h2>
      </div>
    </header>
  );
}
