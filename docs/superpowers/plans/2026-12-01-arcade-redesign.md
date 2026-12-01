# Arcade Redesign Implementation Plan (v2)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the one-page portfolio as a pixel-art arcade:
- a canvas-drawn cabinet title screen matching the approved prototype
- game-styled sections
- a scroll-driven mini-Niko runner strip with a hidden runner game
- opt-in synth sound
- a new AI Party section

All of it in the existing red/cream/charcoal palette, with `src/` moved to feature-first MVVM.

**Architecture:**
- Features live in `src/features/<feature>/{models,viewModels,views}`, each with an `index.ts` public entry.
- Pixel-art math is pure TypeScript over `Uint32Array` buffers in `models/` and is unit-tested. Views own the canvases, rAF loops, and DOM.
- The old stylesheet is parked as `src/legacy.css` while features are rebuilt with new prefixed class names, then deleted.
- All public copy stays in `lib/portfolio-data.ts`.

**Tech Stack:** React 19, TypeScript 5.9, Vite 8, Tailwind v4 + authored CSS, Motion for React 13, Base UI dialog (shadcn wrapper), Canvas 2D, Web Audio API, Vitest (new dev dependency), `playwright-cli` (global) for browser checks.

**Spec:** `docs/superpowers/specs/2026-12-01-arcade-redesign-design.md` (v2). **Visual reference:** `docs/superpowers/prototypes/2026-12-01-arcade-spike.html`.

Read both before any task. When a step says "port X from the prototype", copy that function's algorithm and constants, but as typed, pure, side-effect-free TypeScript with the signature given here. Drop module-level mutable state and DOM access.

## Global Constraints

- **Branch and commits:** branch `arcade-redesign`. Commit after every task. Every commit message ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Dependencies:** npm only, and keep `package-lock.json`. The only new dependency is `vitest` (devDependency). No new component, state, game, or animation libraries.
- **Reduced motion:**
  - `MotionConfig reducedMotion="user"` stays at the root of `App.tsx`.
  - CSS hidden "pending" states live only under `@media (prefers-reduced-motion: no-preference)`.
  - Canvas loops read reduced motion via `matchMedia('(prefers-reduced-motion: reduce)')`. When it's set, they draw one static frame and stop.
- **UI tokens** (unchanged values): `--paper #eee8d8`, `--paper-raised #f7f1e3`, `--paper-deep #dcd5c4`, `--ink #171817`, `--ink-muted #5f5d57`, `--oxide #8b342f`, `--oxide-dark #632521`, `--oxide-soft #d5a49a`, `--blue-grey #9dadb3`. New: `--blue-grey-dark #6f8389`.
- **Art-only shades** (canvas only, never page text):
  - oxide deep `#3f1715`, blue-grey deep `#4f6268`
  - skin `#deb096` / `#b98a72`, hair `#222221`, dark cloth `#2a2b29`, pants `#2f302e`, mouth `#a8705e`
- **Contrast:** blue-grey is never a text color on cream.
- **Fonts:** `--font-body: 'Onest'`, `--font-title: 'Jersey 10'`, `--font-menu: 'Pixelify Sans'`. Pixel faces are never below 14px. Font request: `family=Jersey+10&family=Onest:wght@400;500;600;700&family=Pixelify+Sans:wght@400..700&display=swap`.
- **Pixel scale:**
  - title art: `P = vw >= 2000 ? 6 : vw >= 1000 ? 4 : 3`
  - runner strip: `RP = vw >= 1000 ? 3 : 2`
  - Canvases are styled `image-rendering: pixelated` and sized to whole art pixels.
- **Section order and ids:** `top` → `about` → `skills` → `party` → `quests` (contains `education`, `experience`) → `projects` → `contact`.
- **Class prefixes** per owner: `arcade-`, `pixel-`, `reveal-`, `section-head`, `title-`, `hud-`, `dock-`, `chip-`, `runner-`, `player-`, `inventory-`, `party-`, `quest-`, `stage-`, `save-`. Never reuse a `src/legacy.css` class name.
- **Imports:**
  - Other features and `App.tsx` import a feature only via `@/src/features/<name>`. Inside a feature, use relative imports.
  - `src/shared/**` never imports `src/features/**`.
  - `models/` files are `.ts` and never import `react`, `react-dom`, or `motion/react`, and never touch `window`/`document`.
  - `views/` never call `fetch`, `sessionStorage`, or `localStorage`.
- **Contact form security is untouched:**
  - the same six payload fields
  - honeypot, Turnstile
  - limits: name 2–80, email ≤254, subject 3–120, message 20–3000
  - `api/contact.ts` unchanged
- **Sound** is off for every new session (`sessionStorage`) and plays only after the visitor turns it on in that session.
- **Keys:** nothing listens for Space/arrow keys globally. Game key capture exists only while the runner game is `playing` or `over`.
- **Accessibility:** tap targets ≥ 44×44px. Focus rings: `outline: 3px solid var(--blue-grey); outline-offset: 4px` on cream, and `outline-color: var(--paper-raised)` on ink/oxide.
- **Performance:** canvas loops pause when their element is out of view or the tab is hidden, and allocate no typed arrays per frame (reuse buffers).
- **Gate per task:** `npm test`, `npm run build`, and `npm run lint` all pass.

## Review Focus

1. **Press Start activated twice** (double-click, Enter held, click during the wipe). The sequence runs once. Covered by `createStartController` tests (Task 7).
2. **Space key on a normal page.** With no game running, Space and the arrow keys scroll the page and nothing jumps. Covered by the `keysCaptured` test and a Playwright check (Task 10).
3. **The runner out of sync or colliding.**
   - After any section change, including a nav jump, Niko ends up in that section's zone even if scrolling stops.
   - He never overlaps an obstacle in decoration mode.
   - His head never leaves the strip.

   Covered by the `catchUp` and `simulateDecoration` tests (Task 9).
4. **Small phones (360×740).**
   - The title screen keeps the name, Start, and Resume above the fold.
   - The dock and runner strip fit with no horizontal scroll.
   - Content isn't permanently covered by the strip.

   Covered by Playwright steps in Tasks 7, 8, 9, and 16.
5. **Reduced motion.**
   - no wipe, no sparks, no loops
   - the runner is static and the game is unavailable
   - all revealed content is visible
   - Press Start still focuses About

   Covered by the `runStartSequence` reduced test (Task 7), `gameAvailable` (Task 10), and the Playwright step in Task 16.

## Dev server and browser checks (used by every task's visual step)

- Start: `npm run dev -- --port 5173 --strictPort` (run in background).
- Browser: `playwright-cli -s=arcade open http://localhost:5173/`, then `resize 1440 900` / `resize 390 844` / `resize 360 740`.
- Screenshot: `playwright-cli -s=arcade screenshot --filename=D:/PersonalProjects/tmp/arcade-shots/<task>-<name>.png`, then read the PNG to inspect it.
- Scripted checks: `playwright-cli -s=arcade run-code "async page => { ... return value; }"` (the function form is required).
- Reduced motion: `playwright-cli -s=arcade set-reduced-motion reduce`.
- Prototype for side-by-side comparison: serve `docs/superpowers/prototypes/` with `python -m http.server 8766 --bind 127.0.0.1` from that folder.

---

### Task 1: Test harness, architecture guard, and the new base layer

**Files:**
- Modify: `package.json` (devDependency `vitest`, script `"test": "vitest run"`)
- Create: `src/architecture.test.ts`
- Move: `src/index.css` → `src/legacy.css` (`git mv`). Strip its first block (`@import`s, `@custom-variant`, `@theme inline`, `:root`) and the global element rules (`*`, `html`, `::selection`, `body`, `a`, `button, a`, `:focus-visible`).
- Create: `src/index.css` (Tailwind/shadcn imports, `@custom-variant`, `@import './shared/styles/arcade.css';`, `@theme inline`, tokens, base rules)
- Create: `src/shared/styles/arcade.css` (placeholder comment; filled in Task 4)
- Modify: `src/main.tsx` (import `./index.css`, then `./legacy.css`)
- Modify: `index.html` (font request from Global Constraints)

**Interfaces:**
- Produces:
  - `npm test`
  - the architecture rules
  - CSS tokens `--font-title`, `--font-menu`, `--font-body`, `--blue-grey-dark`, `--pixel: 3px`, `--press-depth: 4px`, plus the existing motion tokens
  - temporary aliases `--font-display: var(--font-title); --font-note: var(--font-menu);` (removed in Task 15)

- [ ] **Step 1:** Run `npm install --save-dev vitest` and add the `test` script.

- [ ] **Step 2: Write `src/architecture.test.ts`.** Walk `src/features` and `src/shared` (skip missing dirs) for `.ts`/`.tsx`, excluding `*.test.ts`, and assert:
  - `models files are .ts and stay pure`: paths containing `/models/` end in `.ts`, have no import from `'react'`, `'react-dom'`, `'react/…'`, or `'motion/react'`, and contain no `window.` or `document.`.
  - `shared never imports features`: no `from '@/src/features` and no relative import resolving into `src/features`.
  - `features import other features only through their index`: in `src/features/<a>/`, every `@/src/features/<b>…` specifier is exactly `@/src/features/<b>` with `<b> !== <a>`.
  - `views never touch fetch or storage`: no `fetch(`, `sessionStorage`, or `localStorage` under `/views/`.
  - `App imports features only through their index`: in `src/App.tsx`, every `@/src/features/…` specifier has exactly three segments after `@/`.

- [ ] **Step 3: Check that the guard works.** Run `npm test`. Expected: PASS. Then add a temporary `src/shared/models/bad.ts` with `import { useState } from 'react';`, run `npm test`, and expect FAIL. Delete the file.

- [ ] **Step 4: Split the stylesheet.** Body is `font-family: var(--font-body), system-ui, sans-serif` on `--ink` with the dither `radial-gradient(var(--oxide-dark) 1px, transparent 1.5px) 0 0 / 6px 6px`.

- [ ] **Step 5: Verify.** Run `npm test && npm run build && npm run lint`. Take a desktop screenshot `t1-home.png`. Expected: the current layout still renders, with body text in Onest.

- [ ] **Step 6: Commit.** `git commit -m "chore: add vitest, architecture guard, split base styles from legacy css"`

---

### Task 2: Shared pixel toolkit, mini Niko sprite, AI marks, arcade-cabinet favicon

**Files:**
- Create: `src/shared/models/pixel.ts`, `pixel.test.ts`
- Create: `src/shared/models/niko-sprite.ts`, `niko-sprite.test.ts`
- Create: `src/shared/models/ai-marks.ts`, `ai-marks.test.ts`
- Create: `src/shared/components/PixelSprite.tsx`, `src/shared/components/PixelLogoTile.tsx`
- Create: `scripts/build-favicon.mjs`, `scripts/png.mjs`, `scripts/png.test.ts`
- Create (generated, committed): `public/favicon.png` (64×64), `public/favicon-32.png`
- Modify: `index.html` (replace the `logo.webp` icon link with `<link rel="icon" type="image/png" sizes="64x64" href="/favicon.png">` and the 32px variant)

**Interfaces:**
- Produces, in `pixel.ts`:
  - `type RGB = readonly [number, number, number]`
  - `PAL: Record<'ink'|'paper'|'raised'|'pdeep'|'ox'|'oxd'|'oxs'|'oxdeep'|'bg'|'bgd'|'bgdeep', RGB>`, with the values from Global Constraints. `oxdeep` is `#3f1715` and `bgdeep` is `#4f6268`.
  - `pack(rgb: RGB): number` (little-endian ABGR with alpha 255)
  - `PK: Record<keyof typeof PAL, number>` (packed palette)
  - `BAYER4: readonly number[]`, the prototype's 16 values
  - `dith(x: number, y: number, level: number): boolean`
  - `mix(x: number, y: number, a: number, b: number, level: number): number`
  - `clamp(v: number, lo: number, hi: number): number`, `frac(v: number): number`
  - `type Rect = { x0: number; y0: number; x1: number; y1: number }` (x1/y1 exclusive), `grow(r: Rect, d: number): Rect`
  - `inRoundRect(x: number, y: number, r: Rect, radius: number): boolean` (the prototype's `inRR`)
  - `type SpritePalette = Record<string, RGB>`
  - `paintSprite(buf: Uint32Array, bufW: number, rows: readonly string[], ox: number, oy: number, pal: SpritePalette): void` (skips `.`, unknown chars, and out-of-bounds pixels on all four sides)
- Produces, in `niko-sprite.ts`:
  - `NIKO_W = 18`, `NIKO_H = 26`
  - `NIKO_PAL: SpritePalette`
  - `type NikoPose = 'idle' | 'runA' | 'runB' | 'jump'`
  - `nikoRows(pose: NikoPose, blink: boolean): readonly string[]`
  - The rows and palette are copied verbatim from the prototype's `HEAD`, `BLINK_ROW`, `ARMS`, `LEGS`, and `NIKO_PAL`.
- Produces, in `ai-marks.ts`:
  - `type AiMarkId = 'claude' | 'openai' | 'copilot' | 'gemini'`
  - `AI_MARK_PATHS: Record<AiMarkId, readonly string[]>`, copied verbatim from the prototype's inlined `MARKS` (`SiClaude`, `SiOpenai`, `SiGithubcopilot`, `SiGooglegemini`; viewBox 24)
  - `AI_TILE_COLORS: Record<AiMarkId, { bg: keyof typeof PAL; fg: keyof typeof PAL }>`: claude `oxd`/`oxs`, openai `bg`/`ink`, copilot `ox`/`raised`, gemini `bgd`/`raised`
- Produces, as components:
  - `PixelSprite({ rows, palette, scale, className, label? })`: a canvas sized `rowsWidth × rows.length`, CSS-scaled by `scale`, `aria-hidden` unless `label` is given
  - `PixelLogoTile({ mark, size, scale, className })`: a canvas tile `size×size` art px drawn as in the prototype's `buildTiles`. The logo is rasterized through `Path2D` at `size - 2*round(size*0.2)` and thresholded at alpha > 110. `aria-hidden`.
- Produces, in `scripts/png.mjs`: `encodePng(width, height, rgba: Uint8Array): Buffer`, using Node `zlib` only

- [ ] **Step 1: Write failing tests.**
  - `pixel.test.ts`:
    - `pack is ABGR`: `pack([1, 2, 3]) >>> 0 === 0xff030201`.
    - `dith extremes`: level 0 is never true and level 1 is always true over a 4×4 block.
    - `dith half`: level 0.5 is true for exactly 8 of 16 cells.
    - `inRoundRect cuts corners`: with rect `0,0,10,10` and radius 3, `(0,0)` gives false, `(5,0)` gives true, and `(9,9)` gives false.
    - `paintSprite clips safely`: painting at `ox=-2, oy=-2` and past the right and bottom edges doesn't throw and writes only in-bounds pixels.
  - `niko-sprite.test.ts`:
    - `every pose is 18×26`: each row of each pose has length 18, and there are 26 rows.
    - `palette covers every glyph`: every non-`.` char in every pose has a `NIKO_PAL` entry.
    - `blink changes only the eye row`: the blink and non-blink idle frames differ in exactly one row.
  - `ai-marks.test.ts`:
    - `four marks with path data`: each has ≥ 1 path, and each path starts with `M` or `m`.
    - `tile colors use palette keys`.
  - `scripts/png.test.ts`:
    - `encodes a valid PNG header`: a 2×2 RGBA buffer starts with the PNG signature, and the IHDR width and height read back as 2 and 2.

- [ ] **Step 2: Run** `npm test`. Expected: FAIL.

- [ ] **Step 3: Implement the models and `png.mjs`.** The PNG encoder writes signature, IHDR (8-bit RGBA), a single zlib-deflated IDAT with filter byte 0 per row, and IEND, with CRC32 computed in-script.

- [ ] **Step 4: Run** `npm test`. Expected: PASS.

- [ ] **Step 5: Implement `PixelSprite` and `PixelLogoTile`.** Draw once per prop change into a reused `ImageData`.

- [ ] **Step 6: Implement `scripts/build-favicon.mjs`.**
  - It holds an original **16×16 mini arcade cabinet** sprite in the palette: ink outline, oxide body with an oxide-dark right side, a blue-grey marquee band, a cream screen with a 2-px oxide-dark dotted squiggle, a blue-grey control panel with two oxide-dark joystick dots, and a transparent background.
  - It scales ×4 and ×2 with nearest-neighbor and writes `public/favicon.png` and `public/favicon-32.png`.
  - Run `node scripts/build-favicon.mjs`. Expected: both files exist. Read `public/favicon.png` and confirm the cabinet reads clearly. Keep tweaking rows until it reads at 16px (also check a 16px downscale).

- [ ] **Step 7: Verify.** Run `npm test && npm run build && npm run lint`. In the dev server, `eval "document.querySelector('link[rel=icon]').href"` ends with `/favicon.png`.

- [ ] **Step 8: Commit.** `git commit -m "feat: add pixel toolkit, mini Niko sprite, AI marks and arcade-cabinet favicon"`

---

### Task 3: Shared sound system

**Files:**
- Create: `src/shared/models/sound-cues.ts` (+ test), `sound-preference.ts` (+ test), `sound-engine.ts` (+ test)
- Create: `src/shared/viewModels/sound.tsx`, `src/shared/components/SoundToggle.tsx`
- Modify: `src/App.tsx` (wrap the tree in `<SoundProvider>` inside `MotionConfig`)

**Interfaces:**
- Produces:
  - `type SoundCue = 'start' | 'blip' | 'spark' | 'select' | 'boing' | 'open' | 'close' | 'sent' | 'error' | 'jump' | 'hit' | 'milestone'`
  - `type Tone = { frequency: number; startMs: number; durationMs: number; wave: OscillatorType; gain: number }`
  - `SOUND_CUES: Record<SoundCue, readonly Tone[]>`, `MAX_CUE_GAIN = 0.12`, `MAX_SPARK_GAIN = 0.04`, `MAX_CUE_DURATION_MS = 900`, `cueDurationMs(cue): number`
  - `SOUND_PREFERENCE_KEY = 'arcade-sound'`, `readSoundPreference(storage?: Pick<Storage,'getItem'>): boolean`, `writeSoundPreference(storage: Pick<Storage,'setItem'> | undefined, enabled: boolean): void`
  - `type SoundEngine = { play(cue: SoundCue): void }`, `createSoundEngine(context: AudioContext): SoundEngine`
  - `SoundProvider({ children })`, `useSound(): { enabled: boolean; toggle(): void; play(cue: SoundCue): void }`
  - `SoundToggle({ variant }: { variant: 'menu' | 'hud' | 'chip' })`

- [ ] **Step 1: Write failing tests.**
  - Cues:
    - `every cue has 0 < gain <= 0.12`
    - `every cue finishes within 900ms`
    - `spark is quiet` (≤ 0.04)
    - `start is an ascending arpeggio` (≥ 3 tones, frequencies strictly increasing)
    - `error and hit fall in pitch` (last < first)
    - `boing falls in pitch`
  - Preference:
    - `defaults to off` (undefined, null, `'off'`, and `'yes'` all give false)
    - `reads on`
    - `survives storage errors` (a throwing get gives false; a throwing set doesn't throw)
    - `round-trips 'on'/'off' under 'arcade-sound'`
  - Engine, with a fake `AudioContext` (`currentTime: 10`, spies):
    - `one oscillator per tone`
    - `start times offset from currentTime` (the first start is called with `10 + startMs/1000`)

- [ ] **Step 2: Run** `npm test`. Expected: FAIL.

- [ ] **Step 3: Implement the models.**
  - Square/triangle waves, frequencies 110–1760 Hz.
  - Engine envelope: 5ms linear attack, exponential release to 0.0001, stop at the end + 20ms. Port the cue shapes from the prototype's `CUES` where they exist.

- [ ] **Step 4: Run** `npm test`. Expected: PASS.

- [ ] **Step 5: Implement `SoundProvider` and `useSound`.**
  - Lazily init from `readSoundPreference(window.sessionStorage)`.
  - The `AudioContext` lives in a ref, created on toggle-on or on the first `play` while enabled, and resumed if suspended.
  - `toggle` persists the preference and plays `blip` when turning on.
  - `play` is a no-op when disabled.
  - `useSound` throws `Error('useSound must be used inside SoundProvider')` outside the provider.

- [ ] **Step 6: Implement `SoundToggle`.** A `<button type="button" aria-pressed>`.
  - `menu` and `hud` variants show `Sound: On` / `Sound: Off` in `--font-menu`.
  - The `chip` variant is a 44×44 lucide `Volume2`/`VolumeX` icon button with `aria-label="Sound"`.
  - Classes: `arcade-button arcade-sound-toggle arcade-sound-toggle--<variant>`.

- [ ] **Step 7: Verify.** Run `npm test && npm run build && npm run lint`.

- [ ] **Step 8: Commit.** `git commit -m "feat: add opt-in arcade sound system"`

---

### Task 4: Shared arcade primitives, reveals, headings, click sparks, content scaffolding

**Files:**
- Modify: `src/shared/styles/arcade.css` (`.arcade-button` press-in, `.pixel-panel`, `.pixel-notch` notched border via the prototype's 4-way box-shadow, `.pixel-dither`, `.pixel-trail`, `.section-head`), and add `src/shared/styles/reveal.css` (imported by `arcade.css`)
- Create: `src/shared/components/Reveal.tsx`, `SectionHeading.tsx`, `ClickSparks.tsx`
- Create: `src/shared/models/sparks.ts` (+ test), `src/shared/models/sections.ts`
- Create: `src/shared/hooks/useInView.ts`, `src/shared/hooks/useElementSize.ts`
- Modify: `lib/portfolio-data.ts` (add `sectionTitles`, `heroCopy`, `ZoneId`, `sectionZones`)
- Modify: `src/App.tsx` (mount `<ClickSparks />` once inside `SoundProvider`)

**Interfaces:**
- Produces:
  - `type SectionId = 'top' | 'about' | 'skills' | 'party' | 'quests' | 'education' | 'experience' | 'projects' | 'contact'`
  - in `lib/portfolio-data.ts`:
    - `type ZoneId = 'street' | 'shop' | 'server' | 'campus' | 'map' | 'save'`
    - `sectionZones: Record<'about' | 'skills' | 'party' | 'quests' | 'projects' | 'contact', ZoneId>`: about street, skills shop, party server, quests campus, projects map, contact save
  - `sectionTitles` with these exact values:

    | Key | Game title | Plain subtitle |
    | --- | --- | --- |
    | about | `Player 1` | `About me` |
    | skills | `Inventory` | `Skills & tools` |
    | party | `Party` | `The AI I work with` |
    | quests | `Quest Log` | `Education & experience` |
    | education | `Training` | `Education` |
    | experience | `Missions` | `Experience` |
    | projects | `Level Select` | `Projects` |
    | contact | `Save Point` | `Get in touch` |

  - `heroCopy`, with these exact values:
    - `fullName`: `'Nikolas Josef P. Dalisay'`
    - `ledeBefore`: `"I'm a "`
    - `ledeStrong`: `'full-stack developer'`
    - `ledeAfter`: `' and Computer Science student building secure, human-centered products from interface to infrastructure.'`
    - `ribbonBoxed`: `'Full-Stack'`
    - `ribbonRest`: `'Developer'`
    - `credit`: `'© Nikolas Dalisay 2026'`
    - `start`: `'Press Start'`
    - `resume`: `'Resume'`
    - `playerGreeting`: `'hello po...'`
    - `motto`: `'Define, align, streamline, refine.'`

    The lede renders in Profile (Task 11). `fullName` is the hidden title-screen `h1`.
  - `type RevealEffect = 'pop' | 'type' | 'fade' | 'slots' | 'checkpoint' | 'trail'`
  - `Reveal({ children, className?, delay?, elementRef?, effect?, as? })` keeps today's mechanism: `data-reveal`, `data-entered` on viewport enter, delay capped at 0.36s, `viewport={{ once: true, margin: '0px 0px -60px 0px' }}`
  - `SectionHeading({ id, game, plain, level = 2 })` renders `<header className="section-head"><hN id={id} tabIndex={-1}><span className="section-head-game">{game}</span> <span className="section-head-plain">{plain}</span></hN></header>` inside `Reveal effect="type"`
  - Sparks:
    - `type Particle = { x; y; vx; vy; size; color; lifeMs; ageMs }` (numbers, color string)
    - `type Flash = { x; y; ageMs }`
    - `SPARK_COLORS = ['#8b342f', '#171817', '#9dadb3', '#d5a49a', '#632521'] as const`
    - `PARTICLES_PER_BURST = 12`, `MAX_PARTICLES = 60`, `FLASH_MS = 160`
    - `NO_SPARK_SELECTOR = 'input, textarea, select, [contenteditable], [data-no-sparks]'`
    - `createBurst(x, y, random?): Particle[]`, `stepParticles(ps, dtMs): Particle[]`, `addBurst(current, burst): Particle[]`, `stepFlashes(fs, dtMs): Flash[]`, `shouldSpark(target: { closest(sel: string): unknown } | null): boolean`
  - `useInView(ref, options?): boolean`, `useElementSize(ref): { width: number; height: number }`

- [ ] **Step 1: Write failing tests** in `sparks.test.ts`:
  - `burst makes 12 pixels at the pointer`: colors ⊂ `SPARK_COLORS`, sizes ∈ {2, 3}, `lifeMs` within 480–780.
  - `stepParticles moves, ages, applies gravity 0.0009 px/ms², drops dead`.
  - `addBurst keeps the newest 60`.
  - `flashes expire after 160ms`.
  - `shouldSpark skips fields and opted-out regions` (null target gives false, and the selector passed is `NO_SPARK_SELECTOR`).

- [ ] **Step 2: Run** `npm test`. Expected: FAIL.

- [ ] **Step 3: Implement `sparks.ts`.** Port the prototype's burst velocities: angle `i/12·2π + rand·0.4`, speed `0.022 + rand·0.03`, `vy -= 0.03`.

- [ ] **Step 4: Run** `npm test`. Expected: PASS.

- [ ] **Step 5: Implement `ClickSparks`.**
  - Renders `null` under reduced motion.
  - Otherwise a `<canvas className="click-sparks" aria-hidden>`, fixed full-viewport, `pointer-events: none`, z-index 90, at the title pixel scale `P`.
  - Window `pointerdown` (capture, passive) adds a burst and flash unless `shouldSpark` is false, and plays `spark`.
  - The rAF loop runs only while particles or flashes are alive.
  - It draws the plus-shaped flash and squares exactly as in the prototype.

- [ ] **Step 6: Implement the remaining pieces.**
  - `Reveal`, `SectionHeading`, `reveal.css`, and the primitives CSS.
  - `.section-head-game`: `--font-title`, `clamp(2.5rem, 6vw, 4.5rem)`, cream fill with 4px ink `-webkit-text-stroke` + `paint-order: stroke fill`, and a `4px 4px 0 var(--oxide-dark)` shadow.
  - `.section-head-plain`: Onest 600, 0.85rem, uppercase, `letter-spacing: .08em`, `--ink-muted`, block.
  - The `useInView` and `useElementSize` hooks (IntersectionObserver / ResizeObserver, cleaned up on unmount).

- [ ] **Step 7: Add content** to `lib/portfolio-data.ts` with the exact values above.

- [ ] **Step 8: Verify.** Run `npm test && npm run build && npm run lint`. Use `run-code` to click at (400, 470), wait 140ms, and screenshot a 200×180 clip: the squares and flash are visible. `eval "getComputedStyle(document.querySelector('canvas.click-sparks')).pointerEvents"` returns `"none"`.

- [ ] **Step 9: Commit.** `git commit -m "feat: add arcade primitives, reveals, section headings and click sparks"`

---

### Task 5: Party feature

**Files:**
- Modify: `lib/portfolio-data.ts` (add `PartyId`, `PartyMember`, `party`, `commandCenter`)
- Create: `src/features/party/models/party.test.ts`
- Create: `src/features/party/views/PartySection.tsx`, `PaseoGlyph.tsx`, `party.css`
- Create: `src/features/party/index.ts` (exports `PartySection`)
- Modify: `src/App.tsx` (render `<PartySection />` after `<AboutSection />`)

**Interfaces:**
- Consumes: `PixelLogoTile`, `AiMarkId`, `AI_MARK_PATHS` (Task 2), `SectionHeading`, `Reveal` (Task 4).
- Produces:
  - `type PartyId = 'claude' | 'openai' | 'copilot' | 'gemini' | 'paseo'`
  - `type PartyMember = { id: PartyId; name: string; via?: string; role: string; line: string }`
  - `party: PartyMember[]`, `commandCenter: PartyMember`
- Exact content (approved, do not edit):
  - `{ id: 'claude', name: 'Claude', via: 'Claude Code', role: 'Main coder', line: 'My main coding partner, building and refactoring in the terminal.' }`
  - `{ id: 'openai', name: 'ChatGPT', via: 'Codex', role: 'Researcher', line: 'Where I send research: digging through docs and comparing options.' }`
  - `{ id: 'copilot', name: 'GitHub Copilot', role: 'Backup', line: 'The backup when I want a second agent on the job.' }`
  - `{ id: 'gemini', name: 'Gemini', role: 'Everyday sidekick', line: 'Quick everyday questions and the small stuff.' }`
  - `commandCenter = { id: 'paseo', name: 'Paseo', role: 'Command center', line: 'The agent orchestrator I run my coding agents from: one console for Claude Code, Codex, and Copilot.' }`
  - Terminology note: `Claude Code, Codex, and Copilot CLI are agent harnesses. Paseo sits a level above them as an agent orchestrator.`

- [ ] **Step 1: Write failing tests:**
  - `four approved members in order`: ids `['claude', 'openai', 'copilot', 'gemini']`, with exact lines and roles.
  - `paseo is the command center`.
  - `every member id except paseo is an AiMarkId`: each is a key of `AI_MARK_PATHS`.

- [ ] **Step 2: Run** `npm test`. Expected: FAIL.

- [ ] **Step 3: Add the content.**

- [ ] **Step 4: Run** `npm test`. Expected: PASS.

- [ ] **Step 5: Implement the views.**
  - `<section id="party" aria-labelledby="party-title">` with `SectionHeading`.
  - The four members are a `<ul>` of `pixel-panel` cards. Each card has a `PixelLogoTile size={22} scale={3}` tilted by `--tilt` (−4°, 3°, −2°, 4°), an `h3` name, a `via <tool>` line, a role ribbon in `--font-menu`, and the line in Onest.
  - Below the cards, a full-width oxide-dark command-center banner with `PaseoGlyph` (an original 16×16 pixel console glyph drawn with `PixelSprite`), name, role, line, and note.
  - Layout: 4 columns ≥1100px, 2 columns at 640–1099px, 1 column below.
  - Reveals: cards `pop` with 0.06s stagger, banner `fade`.

- [ ] **Step 6: Verify.** Run `npm test && npm run build && npm run lint`. Take screenshots `t5-party-desktop.png` and `t5-party-390.png`. Expected: logos read as pixel art in the tile colors, and there's no blue-grey text on cream.

- [ ] **Step 7: Commit.** `git commit -m "feat: add AI party section with pixel logo tiles and Paseo command center"`

---

### Task 6: Title screen — cabinet art (models plus canvas)

**Files:**
- Create: `src/features/title-screen/models/cabinet-geometry.ts` (+ test)
- Create: `src/features/title-screen/models/cabinet-layer.ts` (+ test)
- Create: `src/features/title-screen/models/screen-paths.ts` (+ test)
- Create: `src/features/title-screen/models/screen-sprites.ts`
- Create: `src/features/title-screen/models/knob.ts` (+ test)
- Create: `src/features/title-screen/models/title-frame.ts` (+ test)
- Create: `src/features/title-screen/views/CabinetCanvas.tsx`

**Interfaces:**
- Consumes: `pixel.ts` (Task 2).
- Produces:
  - `type Knob = { x: number; y: number; r: number }`
  - `type CabinetGeometry = { P: number; W: number; H: number; portrait: boolean; S: Rect; B: Rect; F: Rect; rS: number; rB: number; rF: number; bz: number; fr: number; knobs: [Knob, Knob] }`
  - `computeCabinetGeometry(viewportWidth: number, viewportHeight: number): CabinetGeometry`
    - Port the prototype's `layout()` math with its constants.
    - landscape `S`: x 0.15–0.85, y 0.155–0.835
    - portrait (`vw/vh < 0.9`) `S`: x 0.06–0.94, y 0.12–0.82
  - `type CabinetLayer = { region: Uint8Array; pixels: Uint32Array }`, `buildCabinetLayer(g: CabinetGeometry): CabinetLayer`
    - Port `buildStatic` + `roomColor`.
    - region values: 0 room, 1 frame, 2 bezel, 3 screen
  - `type PathMask = { idx: Int32Array; kind: Uint8Array; s: Float32Array }`
  - `SCREEN_PATHS: readonly (readonly [number, number])[][]` (the prototype's `PATHS`)
  - `buildPathMask(g: CabinetGeometry, region: Uint8Array): PathMask` (port `buildPath`)
  - `SCREEN_SPRITES` (the prototype's `SPRITES`, `FLOWER`, `LEAF`)
  - `knobSquash(dtMs: number, reduced: boolean): number` (`1 - 0.16·sin(dt·0.028)·e^(-dt/220)` for dt < 700, else 1)
  - `composeTitleFrame(out: Uint32Array, layer: CabinetLayer, path: PathMask, g: CabinetGeometry, t: number, reduced: boolean, knobHits: readonly [number, number]): void`
    - Port `draw` + `drawSprites` + `drawKnob`, with the pulse `frac(s/120 - t·0.00032) < 0.08`.
  - `CabinetCanvas({ geometry, knobHits })`: owns the canvas, rebuilds the layer and mask when `geometry` changes, and runs the ~16fps loop (skip frames < 60ms) only while in view, visible, and not reduced. It reuses one `ImageData`.

- [ ] **Step 1: Write failing tests.**
  - `cabinet-geometry.test.ts`:
    - `desktop 1440×900`: `P === 4`, `W === 360`, `H === 225`, `!portrait`, and `S ⊂ B ⊂ F` strictly.
    - `phone 390×844`: `P === 3`, `portrait`, and both knob centers lie below `F.y1`.
    - `wide 2560×1440`: `P === 6`.
    - `screen is at least 60% of canvas width in portrait and 65% in landscape`.
  - `cabinet-layer.test.ts` (1440×900):
    - `region map nests`: the screen center region is 3, `(0,0)` is 0, and a pixel just outside `S` on the top edge is 2.
    - `glass has a double ink outline`: the pixels 1 and 2 above `S.y0` at the screen's horizontal center equal `PK.ink`.
    - `screen pixels use paper tones`: every region-3 pixel ∈ {paper, pdeep, oxs}.
    - `deterministic`: two builds are equal.
  - `screen-paths.test.ts`:
    - `mask lies on the glass`: every `idx` has region 3, `idx.length > 500` at 1440×900, and `kind` values ∈ {1, 2}.
  - `knob.test.ts`:
    - `settles to 1`: dt 700 gives 1, and reduced always gives 1.
    - `squashes within ±16%`: sampled 0–700, values ∈ [0.84, 1.16], and some value is < 0.95.
  - `title-frame.test.ts`:
    - `reduced frames are static`: compose at t=0 and t=5000 with reduced, and the outputs are equal.
    - `pulse moves when animated`: t=0 vs t=1000 without reduced differ only at path pixels and sprite pixels.

- [ ] **Step 2: Run** `npm test`. Expected: FAIL.

- [ ] **Step 3: Implement the models** (ports as described).

- [ ] **Step 4: Run** `npm test`. Expected: PASS.

- [ ] **Step 5: Implement `CabinetCanvas`.** Canvas `width=W, height=H`, CSS size `W·P × H·P`, positioned top-left, `aria-hidden`.

- [ ] **Step 6: Mount for review.** Temporarily mount `CabinetCanvas` in a full-viewport wrapper at the top of `App` (above the old hero). Take screenshot `t6-cabinet-desktop.png` and compare with the prototype at 1440×900. Expected: the same room, frame, bezel, screen, paths, sprites, and knobs. Then remove the temporary mount (Task 7 mounts it properly).

- [ ] **Step 7: Verify.** Run `npm test && npm run build && npm run lint`.

- [ ] **Step 8: Commit.** `git commit -m "feat: add pixel-art cabinet renderer for the title screen"`

---

### Task 7: Title screen — overlay, pixel title, menu, intro, Press Start

**Files:**
- Create: `src/features/title-screen/models/pixel-title.ts` (+ test)
- Create: `src/features/title-screen/models/start-sequence.ts` (+ test), `wipe.ts` (+ test)
- Create: `src/features/title-screen/viewModels/useTitleScreenViewModel.ts`
- Create: `src/features/title-screen/views/TitleScreen.tsx`, `TitleArt.tsx`, `ScreenWipe.tsx`, `title-screen.css`
- Create: `src/features/title-screen/index.ts` (exports `TitleScreen`)
- Modify: `src/App.tsx` (replace `<HeroSection …/>` with `<TitleScreen nav={<HeroNavigation elementRef={heroNavRef} />} />`, using the old `HeroNavigation` until Task 8)
- Modify: the old `src/components/shared/SectionHeading.tsx` (optional `id` on its `h2` with `tabIndex={-1}`) and the old `AboutSection` (`id="about-title"`)

**Interfaces:**
- Consumes: `computeCabinetGeometry`, `CabinetCanvas`, `knobSquash` (Task 6), `PixelLogoTile`, `AI_TILE_COLORS` (Task 2), `useSound`, `SoundToggle` (Task 3), `heroCopy`, `personal`, `party`, `useElementSize`.
- Produces:
  - `styleTitleMask(mask: Uint8Array, w: number, h: number, lineTops: readonly number[], ascent: number): Uint32Array`. Port `buildTitle`'s styling passes: drop shadow `oxs` at +2/+2 (and the +1/+2 and +2/+1 variants), 8-neighbor `ink` outline, fill `ox` for the top half of each line and `oxd` for the bottom half, and `oxs` on top-edge pixels.
  - `titleFontSize(screenWArt: number, screenHArt: number, portrait: boolean, width10: number): number`, a multiple of 10 in [20, 60]: `10·clamp(min(round(screenWArt·(portrait ? 0.66 : 0.4) / width10), floor((screenHArt·0.4 − 8)/16)), 2, 6)`
    - Inputs are in **art pixels** (`S` width and height). `width10` is the canvas text width of the longer line at 10px.
    - The result is a font size in art pixels, as in the prototype's `buildTitle`.
  - `type StartSteps = { playCue(): void; cover(): Promise<void>; jumpTo(): void; focusTarget(): void; reveal(): Promise<void> }`, `runStartSequence(steps, reducedMotion): Promise<void>`
  - `createStartController(): { start(steps, reduced): Promise<void>; readonly running: boolean }`
  - `wipeOrder(cells: number, random?: () => number): number[]`, `WIPE_COLS = 16`, `WIPE_ROWS = 10`, `WIPE_COVER_MS = 300`, `WIPE_REVEAL_MS = 300`
  - `useTitleScreenViewModel(): { start(): void; starting: boolean; wipeRef: RefObject<ScreenWipeHandle | null>; resumeHref: string; knobHits: readonly [number, number]; hitKnob(i: 0 | 1): void }`
  - `TitleScreen({ nav }: { nav: ReactNode })`

- [ ] **Step 1: Write failing tests.**
  - `pixel-title.test.ts`, with a 12×12 mask containing a 4×4 block at (4,4), `lineTops [4]`, ascent 4:
    - `outline rings the glyph`: `(3,4)` and `(8,8)` are `PK.ink`.
    - `top edge highlights`: `(5,4)` is `PK.oxs`.
    - `two-tone fill`: `(5,5)` is `PK.ox` and `(5,7)` is `PK.oxd`.
    - `shadow sits below-right`: `(9,9)` is `PK.oxs`.
    - `titleFontSize`: `(252, 155, false, 33)` gives 30, `(114, 210, true, 33)` gives 20, `(1000, 1000, false, 33)` gives 60 (capped), and the result is always a multiple of 10.
  - `start-sequence.test.ts`:
    - `full sequence order`: `['playCue', 'cover', 'jumpTo', 'focusTarget', 'reveal']`.
    - `reduced motion skips the wipe`: `['playCue', 'jumpTo', 'focusTarget']`.
    - `controller ignores a second start while running`: the same promise is returned and `cover` is called once.
    - `controller recovers if a step throws`: `running` becomes false and the promise rejects.
  - `wipe.test.ts`:
    - `permutation of 0..159`.
    - `deterministic with a seeded random`.

- [ ] **Step 2: Run** `npm test`. Expected: FAIL.

- [ ] **Step 3: Implement the models.**

- [ ] **Step 4: Run** `npm test`. Expected: PASS.

- [ ] **Step 5: Implement the view model.**
  - `start` uses `matchMedia` reduced motion at call time.
  - Steps: `play('start')`, `wipeRef.current?.cover()`, `#about.scrollIntoView({ behavior: 'instant' })`, `#about-title.focus({ preventScroll: true })`, `reveal()`.
  - `hitKnob` records `performance.now()` and plays `boing`.

- [ ] **Step 6: Implement the views.** This is the prototype's overlay, rebuilt in React.
  - `TitleScreen`:
    - `<section id="top" className="title-screen" aria-labelledby="title-heading">`, `height: 100svh; min-height: 560px; overflow: hidden`.
    - Measure with `useElementSize` and call `computeCabinetGeometry`.
    - Render `CabinetCanvas`, the `nav` slot positioned across the ceiling (left = `F.x0·P`, width = `F` width), and the `.title-screen-glass` overlay positioned to `S·P` with border-radius `rS·P`.
    - Inside the overlay: the credit, a `.title-tiles` row of four `PixelLogoTile`s (`size = round(clamp(screenW·(portrait ? 0.15 : 0.075), 44, 96)/P)` art px, `scale = P`), the plate with `<h1 id="title-heading"><span className="sr-only">{heroCopy.fullName}</span><TitleArt …/></h1>`, the ribbon, the `<nav aria-label="Title menu">` menu, and the CRT power-on halves.
    - Two transparent knob hit areas over the knobs (`aria-hidden`, `onPointerDown → hitKnob(i)`).
    - CSS vars `--p`, `--b`, `--tile`, `--menu-size` (`round(clamp(screenW·0.022, 15, 20))`) as in `placeOverlay()`.
  - `TitleArt`:
    - Await `document.fonts.load('10px "Jersey 10"')`, then measure `NIKOLAS`/`DALISAY` at 10px to get `width10`, render the lines into an offscreen canvas at `titleFontSize`, threshold alpha > 120 into a mask, call `styleTitleMask`, and paint at CSS scale `P`.
    - If the font isn't ready within 3000ms, render `.title-fallback` (visible `NIKOLAS DALISAY` in `--font-title` with a CSS outline) instead.
  - Menu: `▶ Press Start` (`button`, `disabled={starting}`, blinking cursor under no-preference), a `Resume` link (`href={personal.resume} download`), and `SoundToggle variant="menu"`. All are `arcade-button pixel-notch` and ≥ 44px tall.
  - Intro and idle CSS: port the prototype's keyframes `power-up`, `power-down`, `power-line`, `tile-drop`, `bob`, `pop`, `fade-steps`, and `blink` with the same delays, all inside `prefers-reduced-motion: no-preference`. Reduced motion hides `.title-power`.
  - `ScreenWipe`: a forwardRef handle `{ cover(), reveal() }` over a fixed 16×10 grid. Cells alternate ink and oxide by checker parity and toggle in `wipeOrder` order across 300ms. Not rendered when idle.

- [ ] **Step 7: Verify.**
  - Run `npm test && npm run build && npm run lint`.
  - Screenshots: `t7-title-desktop.png` (1440×900) beside the prototype's screenshot, `t7-title-390.png`, and `t7-title-360.png`. At 360×740 the name, Start, and Resume are fully visible.
  - Click Press Start, wait 1s, then `eval "document.activeElement?.id"`. Expected: `"about-title"`.
  - With reduced motion: the same focus result, no `.title-wipe` cells, and the canvas still shows a full static frame.

- [ ] **Step 8: Commit.** `git commit -m "feat: add arcade title screen overlay, pixel title and press-start wipe"`

---

### Task 8: Navigation (HUD with mini Niko, persistent HUD, controller dock, settings chip)

**Files:**
- Move: `src/components/navigation/use-active-sections.ts` → `src/shared/hooks/useActiveSections.ts` (same export name; update importers)
- Create: `src/features/navigation/models/nav-items.ts` (+ test)
- Create: `src/features/navigation/views/HudNav.tsx` (exports `HeroHud`, `PersistentHud`), `MiniNikoMark.tsx`, `ControllerDock.tsx`, `SettingsChip.tsx`, `useHudVisibility.ts`, `navigation.css`
- Create: `src/features/navigation/index.ts` (exports `HeroHud`, `PersistentHud`, `ControllerDock`, `SettingsChip`, `useHudVisibility`, `trackedSectionIds`)
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `SectionId`, `nikoRows`, `NIKO_PAL`, `PixelSprite`, `SoundToggle`.
- Produces:
  - `type NavItem = { id: SectionId; label: string }`
  - `hudLinks` = About/about, Skills/skills, AI/party, Experience/experience, Projects/projects
  - `dockItems` = Home/top, About/about, Skills/skills, AI/party, Quests/experience, Projects/projects, Contact/contact
  - `trackedSectionIds = ['top', 'about', 'skills', 'party', 'quests', 'education', 'experience', 'projects', 'contact']`
  - `currentDockId(active: readonly string[]): SectionId` (`education`/`quests` → `experience`; otherwise the last active dock id; default `'top'`)
  - `useHudVisibility(): { heroNavRef; showHud: boolean }`
  - `MiniNikoMark()`: a `PixelSprite` of `nikoRows('idle', blink)` at scale 2 (36×52 CSS px). It blinks every 3200ms for 140ms (no blinking under reduced motion), hops on parent hover or focus-visible (`hop` keyframes as in the prototype), and sits inside `<a href="#top" aria-label="Nikolas Dalisay, home">`.

- [ ] **Step 1: Write failing tests:**
  - `hud link order`.
  - `dock has seven targets including AI`.
  - `currentDockId mapping`: `[]` gives `top`, `['experience', 'projects']` gives `projects`, `['quests', 'education']` gives `experience`.

- [ ] **Step 2: Run** `npm test`. Expected: FAIL.

- [ ] **Step 3: Implement** `nav-items.ts`.

- [ ] **Step 4: Run** `npm test`. Expected: PASS.

- [ ] **Step 5: Implement the views.**
  - `HeroHud`: `MiniNikoMark`, the links as `.chip.pixel-notch` in `--font-menu` (hidden when the HUD is narrower than 760px), and the `Let's work ↘` oxide CTA, as in the prototype. Hero chips do **not** carry a sound toggle; the menu has one.
  - `PersistentHud`: a fixed top bar (`AnimatePresence`, same timings as the old `PersistentNavigation`) with `MiniNikoMark`, links with `aria-current="location"`, `SoundToggle variant="hud"`, and the CTA. Hidden ≤980px.
  - `ControllerDock` (≤980px): a fixed bottom ink bar with an oxide accent, seven icon links (`react-icons/pi`, reusing the current icons; AI `PiRobotLight`, Quests `PiMapTrifoldLight`), `aria-label="Go to <label>"`, a sliding indicator via `--dock-index`, and today's touch-press handling. It sets `--dock-h` on `:root`.
  - `SettingsChip` (≤980px): a fixed top-right `SoundToggle variant="chip"` shown when `showHud` is true.

- [ ] **Step 6: Wire `App.tsx`:** `useHudVisibility`, `useActiveSections(trackedSectionIds)`, `ControllerDock`, `SettingsChip`, `PersistentHud`, and `TitleScreen nav={<HeroHud elementRef={heroNavRef} />}`.

- [ ] **Step 7: Verify.**
  - Run `npm test && npm run build && npm run lint`.
  - At 360×740: `scrollWidth <= innerWidth`, and every `.dock-item` is ≥ 44×44.
  - The settings chip appears after the title screen. The persistent HUD appears at 1440 after scrolling.
  - Screenshots: `t8-hud-desktop.png`, `t8-dock-360.png`, and a zoomed `t8-mini-niko.png`.

- [ ] **Step 8: Commit.** `git commit -m "feat: add HUD with mini Niko mark, controller dock and sound chip"`

---

### Task 9: Runner strip (decoration)

**Files:**
- Create: `src/features/runner/models/world.ts` (+ test)
- Create: `src/features/runner/models/zone-art.ts` (+ test)
- Create: `src/features/runner/models/runner-frame.ts`
- Create: `src/features/runner/viewModels/useRunnerViewModel.ts` (decoration part)
- Create: `src/features/runner/views/RunnerStrip.tsx`, `runner.css`
- Create: `src/features/runner/index.ts` (exports `RunnerStrip`)
- Modify: `src/App.tsx` (render `<RunnerStrip activeSections={active} />` after `main`), `src/index.css` (`.arcade-shell { padding-bottom: calc(var(--runner-h, 0px) + var(--dock-h, 0px)) }`)

**Interfaces:**
- Consumes: `ZoneId`, `sectionZones` (lib), `pixel.ts`, `nikoRows`/`NIKO_W`/`NIKO_H`/`NIKO_PAL`, `AI_MARK_PATHS`/`AI_TILE_COLORS` (followers), `useInView`.
- Produces, in `world.ts`:
  - `hash(n: number): number` (the prototype's integer hash → [0,1))
  - `CHUNK = 40`, `BLEND = 36`, `STRIP_H = NIKO_H + 24`, `AUTO_RUN_SPEED = 0.12` (art px/ms), `SAVE_CRYSTAL_OFFSET = 60`
  - `heightAt(wx: number): number` (−2..2, 8-px ramps)
  - `type ZoneMark = { at: number; zone: ZoneId }`
  - `zoneMix(marks: readonly ZoneMark[], wx: number): { from: ZoneId; to: ZoneId; lv: number }`, `pickZone(mix, x, y): ZoneId`, `zoneAt(marks, wx): ZoneId`
  - `markForSectionChange(world: number, nikoX: number, zone: ZoneId): ZoneMark` (`at = floor(world) + nikoX + 2·BLEND`)
  - `catchUpTarget(marks: readonly ZoneMark[], nikoX: number): number`: the world value at which Niko's center is past the latest mark's blend band (`latest.at + BLEND − nikoX + 1`). For a `save` mark, it is the crystal stop instead: `latest.at + SAVE_CRYSTAL_OFFSET − nikoX − NIKO_W − 2`.
  - `type ChunkObstacle = { x: number; kind: string; w: number; h: number }`
  - `chunkObstacle(marks, c: number): ChunkObstacle | null`, `chunkProp(marks, c: number): { x: number; kind: string } | null`, seeded as in the prototype:
    - save zone → no obstacles
    - no obstacle for `c·CHUNK ≤ 80`
    - at least one empty chunk between obstacles
  - `autoJump(obstacles: readonly ChunkObstacle[], nikoX: number): number`: a sine arc over 40 world px with peak `min(11, h + 4)`. The no-overlap test is authoritative; tune these numbers if it fails.
  - `simulateDecoration(marks, fromWx: number, toWx: number): { collisions: number; maxTop: number }` (a test helper exported from models)
- Produces, in `zone-art.ts`:
  - `type ZoneArt = { sky: [number, number, number]; ground: GroundKind; far: FarKind; props: readonly string[]; obstacles: readonly string[]; gameObstacles: readonly string[] }`
  - `ZONES: Record<ZoneId, ZoneArt>`
  - `OBSTACLE_SPRITES`, `PROP_SPRITES` (records of `{ rows, pal }`)
  - `groundColor(kind, wx, y, depth): number`
  - `drawFar(buf, W, baseY, kind, wx0, t): void`
  - street, shop, and server are ported from the prototype. Campus, map, and save are new, in the same style:
    - campus: grass/dirt ground, building + tree silhouettes, tree/bench/book props, book/bug obstacles
    - map: dotted-path ground like the hero path, hill + flag silhouettes, flag/signpost props, locked-block/bug obstacles
    - save: stone tiles, a darker dithered sky with star pixels, torch props, `obstacles: []`, `gameObstacles: ['bug', 'error']`
  - `SAVE_CRYSTAL` sprite (a 2-frame sparkle).
- Produces, in `runner-frame.ts`:
  - `composeRunnerFrame(out: Uint32Array, W: number, state: { world: number; marks: readonly ZoneMark[]; moving: boolean; t: number; reduced: boolean; followers: boolean }): { nikoBox: { x: number; y: number; w: number; h: number } }`
  - Height is `STRIP_H`. It ports `drawRunner` with the zone blend and draws the save crystal at its mark.
  - Followers: four 8×8 logo tiles trailing 6 px apart behind Niko, hopping 1 frame late each.
  - Returns Niko's box for the click target.
- Produces, in the view model:
  - `useRunnerViewModel({ activeSections })`: `{ visible: boolean; world: number; marks: readonly ZoneMark[]; moving: boolean; followers: boolean; advance(dtMs: number): void }`
  - Scroll delta → world (`|dy| / (RP·1.6)`), clamped to never pass the save crystal stop while Contact is current.
  - The zone comes from the innermost active section via `sectionZones` (`education`/`experience` → `quests`).
  - A change pushes `markForSectionChange(...)`, or under reduced motion `{ at: -1e9 }`-style instant replacement.
  - `advance(dt)` (called by the view's loop) moves `world` toward `catchUpTarget` at `AUTO_RUN_SPEED` while behind it, and counts as moving.
  - `followers` becomes true once `server` is first reached. Marks older than `world − 400` collapse into one.
- Produces `RunnerStrip({ activeSections })`:
  - A fixed bottom canvas (`bottom: var(--dock-h, 0px)`), height `STRIP_H·RP`. It sets `--runner-h` and slides in (`translate`, `steps(4)`) when the title screen leaves view.
  - `aria-hidden` wrapper. The loop runs only while shown, visible, and not reduced. Reduced motion shows a single static idle frame in the current zone.

- [ ] **Step 1: Write failing tests.**
  - `world.test.ts`:
    - `heightAt stays within −2..2 and steps by at most 1 between neighbors` (0..20000).
    - `zoneMix blends across the band`: with marks `[{at:-1e9,'street'},{at:1000,'shop'}]`, `lv` is 0 at 964, 0.5 at 1000, and 1 at 1036.
    - `pickZone dithers`: across an 8×8 block at lv 0.5, both zones appear.
    - `chunks are deterministic`.
    - `obstacles keep a gap of at least one empty chunk`.
    - `save zone has no decoration obstacles`.
    - `catch-up lands in the new zone`: with `nikoX = 50`, after `markForSectionChange(1000, 50, 'shop')`, `zoneAt(marks, catchUpTarget(marks, 50) + 50 + 9)` is `'shop'` and the blend at that point has `lv === 1`.
    - `save catch-up stops before the crystal`: Niko's right edge at the target is < the crystal x.
    - `decoration never collides, every zone`: for each `ZoneId`, `simulateDecoration` over 0..20000 gives `collisions === 0`.
    - `head never clips`: `maxTop >= 0` with `STRIP_H`.
  - `zone-art.test.ts`:
    - `every zone defines art`: ground, far, ≥ 2 props, and `gameObstacles` non-empty. `obstacles` is empty only for save. Every listed kind has a sprite.
    - `sprites are rectangular`.
    - `palette-only`: every sprite color is a `PAL` value or a listed art-only shade.

- [ ] **Step 2: Run** `npm test`. Expected: FAIL.

- [ ] **Step 3: Implement the models.**

- [ ] **Step 4: Run** `npm test`. Expected: PASS.

- [ ] **Step 5: Implement the view model and `RunnerStrip`.** Set `--runner-h` and the padding on `.arcade-shell`.

- [ ] **Step 6: Verify.**
  - Run `npm test && npm run build && npm run lint`.
  - Scroll the full page slowly at 1440 and 390, capturing the strip every ~400px. Expected: every zone appears in order, each transition dissolves (no hard cuts), and the head never clips. Followers appear after Party.
  - At the page bottom, Niko stands beside the save crystal.
  - Click the `Projects` HUD link from the top, then stop. Within about 1.5s, Niko has run into the level-map zone.
  - The last content above the strip is not covered at the page bottom.
  - Contact sheet: `t9-zones.png`.

- [ ] **Step 7: Commit.** `git commit -m "feat: add scroll-driven mini Niko runner strip with section zones"`

---

### Task 10: Hidden runner game

**Files:**
- Create: `src/features/runner/models/game.ts` (+ test), `best-score.ts` (+ test), `pixel-digits.ts`
- Modify: `src/features/runner/viewModels/useRunnerViewModel.ts`, `src/features/runner/views/RunnerStrip.tsx`, `runner.css`

**Interfaces:**
- Produces, in `game.ts`:
  - `type GameMode = 'decoration' | 'playing' | 'over'`
  - `type GameObstacle = { x: number; w: number; h: number; kind: string }`
  - `type GameState = { mode: 'playing' | 'over'; x: number; speed: number; y: number; vy: number; grounded: boolean; obstacles: GameObstacle[]; score: number; nextSpawn: number; seed: number }`
  - `GAME: { V0: number; VMAX: number; ACCEL: number; GRAVITY: number; JUMP_V: number; HOLD_GRAVITY: number; NIKO_X: number; HIT_INSET: 2 }` (values are the builder's choice within the tests)
  - `createGame(seed: number): GameState`
  - `stepGame(s: GameState, dtMs: number, input: { jumpPressed: boolean; jumpHeld: boolean }, zone: ZoneId): GameState` (pure; returns a new state; spawns from `ZONES[zone].gameObstacles`)
  - `minGap(speed: number): number` (world px needed to land and jump again)
  - `keysCaptured(mode: GameMode): boolean` (true only for `playing`/`over`)
  - `gameAvailable(reduced: boolean): boolean`
- Produces, in `best-score.ts`: `BEST_SCORE_KEY = 'arcade-runner-best'`, `readBest(storage?: Pick<Storage,'getItem'>): number`, `writeBest(storage: Pick<Storage,'setItem'> | undefined, score: number): void`
- Produces, in `pixel-digits.ts`: `DIGITS: Record<string, readonly string[]>` (3×5 rows for 0–9 and `H`, `I`), `drawNumber(buf, W, text, x, y, color): void`
- View model additions:
  - `{ mode: GameMode; score: number; best: number; announcement: string; start(): void; exit(): void; pressJump(): void; releaseJump(): void }`
  - The game state lives in a ref.
  - `score` React state updates only when the integer score changes.
  - The game's obstacle zone is the zone current when it started.

- [ ] **Step 1: Write failing tests.**
  - `game.test.ts`:
    - `jump from ground reaches a 10–18 art px apex and lands`.
    - `holding jumps higher than tapping`.
    - `no double jump`.
    - `collision ends the game`.
    - `inset forgives grazes ≤ 2 px`.
    - `speed ramps to VMAX and stops`.
    - `score is floor(x / 10)`.
    - `spawned gaps are never below minGap(speed)`.
    - `every pattern is clearable`: a bot that presses jump when the next obstacle is within `speed·180ms` survives 120 simulated seconds for 5 fixed seeds in every zone, including `save`.
    - `keysCaptured`: false for decoration and true for playing/over.
    - `game unavailable under reduced motion`.
  - `best-score.test.ts`:
    - `defaults to 0`.
    - `ignores junk`.
    - `survives storage errors`.
    - `round-trips`.

- [ ] **Step 2: Run** `npm test`. Expected: FAIL.

- [ ] **Step 3: Implement the models.**

- [ ] **Step 4: Run** `npm test`. Expected: PASS.

- [ ] **Step 5: Implement the view-model and view changes.**
  - **Starting:**
    - A `<button className="runner-play sr-only-focusable">Play the runner mini-game</button>`, the strip's first focusable element. It is visually hidden until focused, then shown as a pixel chip.
    - A transparent click target over `nikoBox`. Both call `start()`.
    - Neither is rendered when `!gameAvailable(reduced)`.
  - **Pointer:** while playing or over, the strip has `pointer-events: auto`. Pointer down on it calls `pressJump`, and pointer up calls `releaseJump`.
  - **Keys:** while `keysCaptured(mode)`, a window `keydown` handles:
    - Space, ArrowUp, and W (`preventDefault`): jump, or restart when over
    - Esc: exit

    `keyup` releases the jump. The listener is removed otherwise.
  - **Exiting and pausing:**
    - Exit on Esc, the visible `×` button (`aria-label="Exit game"`), or a scroll of more than 200px from the start position.
    - Pause on `visibilitychange` hidden or when the strip leaves view.
  - **Score display:**
    - `drawNumber` shows the score and `HI <best>` at the strip's top-right in ink on the sky.
    - A new best flashes once.
    - `writeBest` runs on game over.
  - **Game over:** an HTML overlay `Game over · Space to retry · Esc to exit` in `--font-menu` (`.runner-over`, cream chip, notched border).
  - **Live region:** `<p className="sr-only" aria-live="polite">{announcement}</p>`: `Runner game started. Press Space to jump.` and `Game over. Score N. Best M.`
  - **Sounds:** `jump`, `hit`, and `milestone` every 100 points.

- [ ] **Step 6: Verify.**
  - Run `npm test && npm run build && npm run lint`.
  - With no game running, focus the body and press Space twice. Expected: `scrollY` increased and mode is still decoration.
  - Click Niko, then press Space. Expected: he jumps.
  - Let him die. Expected: the game-over overlay, then Space restarts.
  - Press Esc. Expected: back to decoration.
  - Start a game at Contact. Expected: bugs and error blocks spawn.
  - Reload. Expected: the best score persists.
  - Reduced motion: no `.runner-play` in the DOM.
  - Screenshots: `t10-game.png`, `t10-over.png`.

- [ ] **Step 7: Commit.** `git commit -m "feat: add hidden runner mini-game with local best score"`

---

### Task 11: Profile feature (Player 1)

**Files:**
- Create: `src/features/profile/models/emphasis.ts` (+ test)
- Create: `src/features/profile/views/ProfileSection.tsx`, `PlayerCard.tsx`, `profile.css`
- Create: `src/features/profile/index.ts`
- Modify: `src/App.tsx` (replace `<AboutSection />` with `<ProfileSection />`, temporarily followed by the old `<SkillsEducation />`)

**Interfaces:**
- Produces:
  - `ABOUT_EMPHASIS = ['seamless digital experiences', 'AI-assisted data engineering', 'client-facing business systems', 'Wuthering Waves', 'Stray Kids and RIIZE'] as const`
  - `type Segment = { text: string; strong: boolean }`
  - `splitEmphasis(paragraph: string, phrases: readonly string[]): Segment[]`

- [ ] **Step 1: Write failing tests:**
  - `marks a phrase`: `'I build seamless digital experiences daily'` gives three segments with the middle one strong.
  - `no phrases yields one plain segment`.
  - `escapes regex characters` (`'C++ (fast)'`).
  - `no empty segments`.
  - `every real about paragraph round-trips`.

- [ ] **Step 2: Run** `npm test`. Expected: FAIL.

- [ ] **Step 3: Implement.**

- [ ] **Step 4: Run** `npm test`. Expected: PASS.

- [ ] **Step 5: Implement the views.**
  - `ProfileSection`:
    - `<section id="about" aria-labelledby="about-title">` with the heading (Player 1 / About me).
    - The **opening pitch**: a large Onest paragraph `{heroCopy.ledeBefore}<strong>{heroCopy.ledeStrong}</strong>{heroCopy.ledeAfter}`.
    - A 2-column layout on desktop (card left) that stacks on mobile, with the emphasized paragraphs, the motto `blockquote` in `--font-menu`, and a stat-sheet `<dl>` `pixel-panel` (Email mailto, Based in, Status; lucide icons; a container query stacks below 28rem).
  - `PlayerCard`:
    - `<figure className="player-card">` with the portrait (`/assets/portrait.jpg`, alt `Nikolas Josef P. Dalisay seated in a restaurant, wearing glasses and a black shirt`, 2160×2880, lazy) in a pixel frame, plus a `<figcaption>` with `heroCopy.playerGreeting`.
    - `<button className="player-select arcade-button" aria-pressed={selected}>P1 ▼ Select</button>` whose `::after` stretches over the card.
    - On activate: `play('select')`, set selected, and bump `flashKey` for the hop and frame flash.
    - The marker bobs under no-preference.

- [ ] **Step 6: Verify.** Run `npm test && npm run build && npm run lint`. Take screenshots `t11-profile-desktop.png` and `t11-profile-390.png`. Keyboard Enter on `.player-select` sets `aria-pressed="true"`.

- [ ] **Step 7: Commit.** `git commit -m "feat: add Player 1 profile section with player-select card"`

---

### Task 12: Inventory feature (Skills)

**Files:**
- Move: `src/components/skills/skill-icons.tsx` → `src/features/inventory/views/skill-icons.tsx` (keep its exports)
- Create: `src/features/inventory/views/skill-icons.test.ts`, `InventorySection.tsx`, `inventory.css`, `src/features/inventory/index.ts`
- Modify: `src/App.tsx` (replace the temporary `<SkillsEducation />` with `<InventorySection />`; education is absent until Task 13)

- [ ] **Step 1: Write the failing test:** `every listed skill has an icon` (`skillGroups.flatMap(g => g.skills)` ⊂ keys of `skillIcons`).

- [ ] **Step 2: Run** `npm test`. Expected: FAIL (module missing).

- [ ] **Step 3: Move the file** with `git mv` and update importers.

- [ ] **Step 4: Run** `npm test`. Expected: PASS.

- [ ] **Step 5: Implement `InventorySection`.**
  - `<section id="skills" aria-labelledby="skills-title">`.
  - Each group is a `pixel-panel` "bag" with a `--font-menu` header (slot number `01`–`04` + label).
  - Items are a grid of 56×56 inset slots (blue-grey-dark top/left, paper-raised bottom/right). Each slot is `<button type="button" aria-label={skill} data-label={skill}>` with its icon and a pixel tooltip on hover and focus-visible.
  - Reveal `slots` with `--i`.
  - 2 columns ≥900px, 1 below.

- [ ] **Step 6: Verify.** Run `npm test && npm run build && npm run lint`. Take screenshots `t12-inventory-desktop.png`, `t12-inventory-390.png`, and `t12-focus.png`.

- [ ] **Step 7: Commit.** `git commit -m "feat: add inventory skills section"`

---

### Task 13: Quest log feature (Education and Experience)

**Files:**
- Create: `src/features/quest-log/models/quest.ts` (+ test), `views/QuestLog.tsx`, `quest-log.css`, `index.ts`
- Modify: `src/App.tsx` (render `<QuestLog />` after `<PartySection />`; leave the old `<WorkSection />` until Task 14)

**Interfaces:**
- Produces: `isCurrentQuest(period: string): boolean` (`/\bpresent\b/i`)

- [ ] **Step 1: Write failing tests:**
  - `present periods are current`.
  - `closed periods are not`.
  - `matches the data`: exactly 2 experience entries are current.

- [ ] **Step 2: Run** `npm test`. Expected: FAIL.

- [ ] **Step 3: Implement.**

- [ ] **Step 4: Run** `npm test`. Expected: PASS.

- [ ] **Step 5: Implement `QuestLog`.**
  - `<section id="quests" aria-labelledby="quests-title">` with an h2 (Quest Log / Education & experience).
  - Two panels, `#education` (h3 Training / Education) and `#experience` (h3 Missions / Experience), side by side ≥1000px.
  - Each panel is an `<ol>` on a dotted `.pixel-trail` (`trail` reveal) with square checkpoint markers, `time` in `--font-menu`, and h4/p/small.
  - Current entries get a `Current quest` badge and a filled marker. Finished entries get a hollow marker with ✓ (`aria-hidden`).

- [ ] **Step 6: Verify.** Run `npm test && npm run build && npm run lint`. Take screenshots `t13-quests-desktop.png` and `t13-quests-390.png`. `.quest-badge` count is 2.

- [ ] **Step 7: Commit.** `git commit -m "feat: add quest log for education and experience"`

---

### Task 14: Projects feature (Level Select)

**Files:**
- Create: `src/features/projects/models/stage.ts` (+ test), `views/LevelSelect.tsx`, `StageCard.tsx`, `StageBriefing.tsx`, `projects.css`, `index.ts`
- Modify: `src/App.tsx` (replace `<WorkSection />` with `<LevelSelect />`)

**Interfaces:**
- Produces:
  - `stageLabel(number: string): string` (`'01'` → `'Stage 01'`)
  - `type StageAccess = { kind: 'public' | 'private' | 'nda'; label: 'Public' | 'Private' | 'NDA' }`
  - `projectAccess(p: Pick<Project, 'repositoryUrl' | 'status'>): StageAccess`

- [ ] **Step 1: Write failing tests:**
  - `stage labels`.
  - `public when a repository exists`.
  - `nda`.
  - `private otherwise`.
  - `matches the data`: MaridOne is nda and the other four are public.

- [ ] **Step 2: Run** `npm test`. Expected: FAIL.

- [ ] **Step 3: Implement.**

- [ ] **Step 4: Run** `npm test`. Expected: PASS.

- [ ] **Step 5: Implement the views.**
  - `LevelSelect`: `<section id="projects" aria-labelledby="projects-title">`, an asymmetric grid (the first project spans 2×2 ≥1000px; 3 columns; 2 at 640–999px; 1 below; no carousel).
  - `StageCard`: a `DialogTrigger` rendered as `<button className="stage-card arcade-button" aria-label={`View ${title} project details`}>` containing:
    - media (lazy, alt `${title} project preview`, keeps `data-image-focus`)
    - the `Stage NN` chip, title `h3` in `--font-title`, access chip, subtitle, summary, and stack tags
    - `▶ Play stage`
    - the `IMAGE PLACEHOLDER` label when `placeholder` is set
  - `StageBriefing`: `DialogContent className="stage-briefing" showCloseButton`. Keep the old `fitDialogTitle` and scroll-to-top-on-open. Layout: subtitle description, media, a 2×2 grid labelled `Challenge` / `My role` / `Approach` / `Outcome`, and a footer with the access note, links (`target="_blank" rel="noreferrer"`), and stack. A pixel panel with an oxide title bar.
  - `onOpenChange` plays `open`/`close`.

- [ ] **Step 6: Verify.**
  - Run `npm test && npm run build && npm run lint`.
  - Screenshots: `t14-levels-desktop.png`, `t14-levels-390.png`, `t14-briefing.png`.
  - Keyboard: Enter opens the dialog with focus inside. Esc closes it and focus returns to `.stage-card`.

- [ ] **Step 7: Commit.** `git commit -m "feat: add level select projects with stage briefing dialogs"`

---

### Task 15: Contact feature (MVVM), footer, legacy removal

**Files:**
- Create: `src/features/contact/models/contact-api.ts` (+ test), `contact-state.ts` (+ test), `turnstile.ts` (+ test)
- Create: `src/features/contact/viewModels/useContactFormViewModel.ts`
- Create: `src/features/contact/views/ContactSection.tsx`, `ContactForm.tsx`, `SiteFooter.tsx`, `contact.css`, `src/features/contact/index.ts`
- Modify: `src/App.tsx` (final composition)
- Delete: `src/components/` (entire folder, including `TopoLayer`/`topo-field`), `src/legacy.css` and its import, and the temporary `--font-display`/`--font-note` aliases

**Interfaces:**
- Produces:
  - `type ContactPayload = { name; email; subject; message; companyWebsite; turnstileToken }` (strings)
  - `buildContactPayload(form: FormData, token: string): ContactPayload` (`String(form.get(k) ?? '')`)
  - `sendContactMessage(payload, fetchImpl = fetch): Promise<void>` (POST `/api/contact` JSON; throws `Error('Message could not be sent')` when `!ok`)
  - `type ContactStatus = 'idle' | 'sending' | 'success' | 'error'`
  - `type ContactState = { status; feedback }`
  - `type ContactEvent = { type: 'missing-token' | 'submit' | 'sent' | 'failed' }`
  - `contactReducer`, `initialContactState`
  - `CONTACT_FEEDBACK`, with exact characters:
    - missingToken: `'Please complete the anti-spam check, then try again.'`
    - sending: `'Sending your message…'`
    - sent: `'Message sent. I’ll get back to you soon!'`
    - failed: `'The message could not be sent right now. Please email me directly instead.'`
  - `TURNSTILE_TEST_SITE_KEY = '1x00000000000000000000AA'`, `TURNSTILE_SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'`, `resolveSiteKey(configured, isDev): string`, `loadTurnstile(doc: Document, win: { turnstile?: TurnstileApi }): Promise<TurnstileApi>`
    - The view model passes in `document` and `window`, so the model never references the globals.
    - The `Window.turnstile` declaration moves here verbatim.
  - `useContactFormViewModel(): { status; feedback; siteKey; turnstileContainerRef; submit }`

- [ ] **Step 1: Write failing tests:**
  - `payload has exactly the six server fields`.
  - `missing honeypot becomes ''`.
  - `posts JSON to /api/contact`.
  - `throws on 429`.
  - `resolves on 200`.
  - The four reducer events give exact statuses and feedback.
  - `resolveSiteKey`: the configured key wins, dev falls back to the test key, and production without a key gives `''`.

- [ ] **Step 2: Run** `npm test`. Expected: FAIL.

- [ ] **Step 3: Implement the models.**

- [ ] **Step 4: Run** `npm test`. Expected: PASS.

- [ ] **Step 5: Implement the view model.**
  - Port the old `ContactForm` logic exactly: widget options `theme: 'light'`, `action: 'contact'`, and callbacks clearing the token.
  - Missing token: dispatch `missing-token` and play `error`.
  - Success: `form.reset()`, reset the widget, clear the token, dispatch `sent`, and play `sent`.
  - Failure: dispatch `failed`, play `error`, and reset the widget and token.

- [ ] **Step 6: Implement the views.**
  - `ContactSection` (Save Point / Get in touch):
    - unchanged lede copy, the email row, and LinkedIn/GitHub/Resume links
    - the form in a `pixel-panel` with the oxide title bar `Save slot 01`
  - `ContactForm`:
    - the same ids, names, `autoComplete`, limits, honeypot markup, Turnstile container, and the config note `Add the Turnstile site key in Vercel before enabling this form.`
    - `aria-live` feedback
    - a submit `arcade-button` (`Send message` / `Sending` / `Sent`), disabled while sending or without a site key
  - `SiteFooter`: `© 2026 {personal.shortName}` and `Back to top ↑` on an ink strip with a dither top edge.

- [ ] **Step 7: Final composition** inside `MotionConfig` → `SoundProvider`:
  - `ClickSparks`, the reading-progress bar (`hud-progress`: a 6px oxide bar with an ink top border), `ControllerDock`, `SettingsChip`, `PersistentHud`
  - `<main className="arcade-shell">` containing `TitleScreen`, `ProfileSection`, `InventorySection`, `PartySection`, `QuestLog`, `LevelSelect`, `ContactSection`
  - `SiteFooter`, `RunnerStrip`

- [ ] **Step 8: Remove legacy.** `git rm -r src/components src/legacy.css`. Confirm that `grep -rn "legacy.css\|src/components/" src` has no matches.

- [ ] **Step 9: Verify.**
  - Run `npm test && npm run build && npm run lint`.
  - Mock the endpoint with `run-code "async page => { await page.route('**/api/contact', r => r.fulfill({ status: 200, body: '{}' })); return 'ok'; }"`, submit valid values, and expect the sent text. Repeat with a 500 and expect the failure text.
  - Screenshots: `t15-contact-desktop.png`, `t15-contact-390.png`, `t15-full-desktop.png` (`--full-page`).

- [ ] **Step 10: Commit.** `git commit -m "feat: add save-point contact feature on MVVM and remove legacy styles"`

---

### Task 16: Whole-site verification, docs, reviews

**Files:**
- Modify (outside the repo, not committed): `D:\PersonalProjects\AGENTS.md`, `D:\PersonalProjects\PORTFOLIO_CONTENT_GUIDE.md`
- Modify: `README.md` (only if it describes the old structure)

- [ ] **Step 1: Run the full browser pass** on `npm run build && npm run preview -- --port 4173 --strictPort`.
  - Desktop 1440×900 and mobile 390×844 full-page screenshots, plus the title screen beside the prototype.
  - At 360px, `scrollWidth <= innerWidth`.
  - Keyboard-only: HUD → Press Start → Resume → Sound → player card → inventory slots → AI cards → project cards (Enter/Esc) → form fields → runner Play button → game (Space jumps, Esc exits). Focus rings are visible.
  - Space with no game running scrolls the page.
  - Reduced motion:
    - no wipe cells
    - no `canvas.click-sparks`
    - the runner is static, with no `.runner-play`
    - all `[data-reveal]` have computed opacity 1
    - the title canvas still shows a full frame
  - Sound: a new session shows `Sound: Off`. Toggle it on and reload, and it shows `On`. A new session shows `Off` again.
  - Sparks never block clicks: a project card still opens and typing in the textarea never sparks.

- [ ] **Step 2: Rewrite `D:\PersonalProjects\AGENTS.md`** (use the writing-for-agents skill). Keep the stack, commands, content-ownership, security, and verification sections. Replace the intent and design constraints with the spec's direction:
  - palette and art shades, fonts and tokens
  - pixel scales, and the prototype as the visual reference
  - section order and zones, the game title + plain subtitle rule
  - sound, motion, and game-key rules
  - MVVM layout and import rules, and `src/index.css` plus feature CSS

  Drop the stale placeholder and `Landing Page.png` lines.

- [ ] **Step 3: Update the content guide.**
  - the copy map in `lib/portfolio-data.ts` (`personal`, `aboutCopy`, `heroCopy`, `sectionTitles`, `sectionZones`, `skillGroups`, `party`, `commandCenter`, `education`, `experience`, `projects`)
  - fonts in `index.html` + `--font-*`
  - feature CSS paths
  - the mini Niko sprite in `src/shared/models/niko-sprite.ts`
  - the favicon via `node scripts/build-favicon.mjs`
  - `logo.webp` is unused

- [ ] **Step 4: Copilot review via Paseo.** Create a `copilot/auto` agent in the repo workspace with a read-only brief: review the `arcade-redesign` diff against `main` for MVVM boundary violations, accessibility regressions (focus, labels, tap targets, reduced motion, key capture), canvas performance (per-frame allocation, offscreen loops), and any change to contact-form security. Report only, no edits. Claude triages, fixes confirmed findings, and commits.

- [ ] **Step 5: Final gate.** Run `npm test && npm run build && npm run lint && npm audit --omit=dev`. Expected: all pass, with no high-severity production findings.

- [ ] **Step 6: Commit** README changes if any, then report to Nikolas with screenshots: ready to merge.
