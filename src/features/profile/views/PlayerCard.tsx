import { useState } from 'react';
import { heroCopy } from '@/lib/portfolio-data';
import { useSound } from '@/src/shared/viewModels/sound';

export function PlayerCard() {
  const { play } = useSound();
  const [selected, setSelected] = useState(false);
  const [flashKey, setFlashKey] = useState(0);

  function selectPlayer() {
    play('select');
    setSelected(true);
    setFlashKey((key) => key + 1);
  }

  return (
    <figure className="player-card">
      <div className="player-plate pixel-panel pixel-dither">
        <div
          className="player-frame pixel-notch"
          key={flashKey}
          data-flash={flashKey > 0 || undefined}
        >
          <img
            src="/assets/portrait.jpg"
            alt="Nikolas Josef P. Dalisay seated in a restaurant, wearing glasses and a black shirt"
            width={2160}
            height={2880}
            loading="lazy"
          />
        </div>
      </div>
      <button
        type="button"
        className="player-select arcade-button"
        data-selected={selected || undefined}
        data-no-sparks
        onClick={selectPlayer}
      >
        <span className="player-marker">P1 ▼</span> Select
      </button>
      <figcaption className="player-greeting">
        {heroCopy.playerGreeting}
      </figcaption>
    </figure>
  );
}
