import { useMemo, useRef, type CSSProperties, type ReactNode } from 'react';
import { heroCopy } from '@/lib/portfolio-data';
import { PixelLogoTile } from '@/src/shared/components/PixelLogoTile';
import { SoundToggle } from '@/src/shared/components/SoundToggle';
import { useElementSize } from '@/src/shared/hooks/useElementSize';
import type { AiMarkId } from '@/src/shared/models/ai-marks';
import { clamp } from '@/src/shared/models/pixel';
import { computeCabinetGeometry } from '../models/cabinet-geometry';
import { useTitleScreenViewModel } from '../viewModels/useTitleScreenViewModel';
import { CabinetCanvas } from './CabinetCanvas';
import { ScreenWipe } from './ScreenWipe';
import { TitleArt } from './TitleArt';
import './title-screen.css';

const marks: readonly AiMarkId[] = ['claude', 'openai', 'copilot', 'gemini'];

export function TitleScreen({ nav }: { nav: ReactNode }) {
  const sectionRef = useRef<HTMLElement>(null);
  const { width, height } = useElementSize(sectionRef);
  const geometry = useMemo(
    () => computeCabinetGeometry(width, height),
    [width, height],
  );
  const { P, S, F, rS, portrait, knobs } = geometry;
  const { start, starting, wipeRef, resumeHref, knobHits, hitKnob } =
    useTitleScreenViewModel();

  const screenWArt = S.x1 - S.x0;
  const screenHArt = S.y1 - S.y0;
  const screenW = screenWArt * P;
  const tileSize = Math.round(
    clamp(screenW * (portrait ? 0.15 : 0.075), 44, 96) / P,
  );
  const frameW = (F.x1 - F.x0) * P;

  return (
    <section
      id="top"
      ref={sectionRef}
      className="title-screen"
      aria-labelledby="title-heading"
      style={{ '--p': `${P}px`, '--b': `${P}px` } as CSSProperties}
    >
      <CabinetCanvas geometry={geometry} knobHits={knobHits} />
      <div
        className="title-hud"
        data-compact={frameW < 760 || undefined}
        style={{
          left: F.x0 * P,
          width: frameW,
          top: Math.max(8, (F.y0 * P - 52) / 2),
        }}
      >
        {nav}
      </div>
      <div
        className="title-screen-glass"
        style={
          {
            left: S.x0 * P,
            top: S.y0 * P,
            width: screenW,
            height: screenHArt * P,
            borderRadius: rS * P,
            '--tile': `${tileSize * P}px`,
            '--menu-size': `${Math.round(clamp(screenW * 0.022, 15, 20))}px`,
          } as CSSProperties
        }
      >
        <p className="title-credit">{heroCopy.credit}</p>
        <div className="title-stack">
          <div className="title-tiles" aria-hidden="true">
            {marks.map((mark) => (
              <div key={mark} className="title-tile">
                <PixelLogoTile mark={mark} size={tileSize} scale={P} />
              </div>
            ))}
          </div>
          <div className="title-plate pixel-panel">
            <h1 className="title-heading" id="title-heading">
              <span className="sr-only">{heroCopy.fullName}</span>
              <TitleArt
                screenWArt={screenWArt}
                screenHArt={screenHArt}
                portrait={portrait}
                scale={P}
              />
            </h1>
          </div>
          <p className="title-ribbon pixel-notch">
            <b>{heroCopy.ribbonBoxed}</b> {heroCopy.ribbonRest}
          </p>
        </div>
        <nav className="title-menu" aria-label="Title menu">
          <button
            className="arcade-button pixel-notch title-start"
            type="button"
            disabled={starting}
            onClick={start}
          >
            <span className="title-cursor" aria-hidden="true">
              ▶
            </span>
            {heroCopy.start}
          </button>
          <div className="title-menu-row">
            <a className="arcade-button pixel-notch" href={resumeHref} download>
              {heroCopy.resume}
            </a>
            <SoundToggle variant="menu" />
          </div>
        </nav>
        <div className="title-power" aria-hidden="true">
          <i />
          <i />
        </div>
      </div>
      {([0, 1] as const).map((i) => {
        const { x, y, r } = knobs[i];
        return (
          <div
            key={i}
            className="title-knob"
            aria-hidden="true"
            style={{
              left: (x - r) * P,
              top: (y - r) * P,
              width: r * 2 * P,
              height: r * 2 * P,
            }}
            onPointerDown={() => hitKnob(i)}
          />
        );
      })}
      <ScreenWipe ref={wipeRef} />
    </section>
  );
}
