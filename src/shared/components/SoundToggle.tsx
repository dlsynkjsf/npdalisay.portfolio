import { Volume2, VolumeX } from 'lucide-react';
import { useSound } from '../viewModels/sound';

export function SoundToggle({ variant }: { variant: 'menu' | 'hud' | 'chip' }) {
  const { enabled, toggle } = useSound();
  const isChip = variant === 'chip';
  const Icon = enabled ? Volume2 : VolumeX;

  return (
    <button
      type="button"
      className={`arcade-button arcade-sound-toggle arcade-sound-toggle--${variant}${variant === 'menu' ? ' pixel-notch' : ''}`}
      aria-pressed={enabled}
      aria-label={isChip ? 'Sound' : undefined}
      onClick={toggle}
      style={
        isChip
          ? {
              display: 'inline-grid',
              placeItems: 'center',
              width: 44,
              height: 44,
            }
          : {
              minWidth: 44,
              minHeight: 44,
              fontFamily: 'var(--font-menu)',
              fontSize: 'var(--arcade-sound-size, 14px)',
            }
      }
    >
      {isChip ? (
        <Icon size={20} aria-hidden="true" />
      ) : enabled ? (
        'Sound: On'
      ) : (
        'Sound: Off'
      )}
    </button>
  );
}
