# Arcade Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the one-page portfolio as an arcade title screen plus game-styled sections, in the existing red/cream/charcoal palette. Add click sparks, press-in buttons, a Press Start wipe, opt-in synth sound, and a new AI Party section. Move `src/` to feature-first MVVM.

**Architecture:** Features live in `src/features/<feature>/{models,viewModels,views}` with an `index.ts` public entry. Cross-feature contracts, the sound system, and visual primitives live in `src/shared/`. The old stylesheet is parked as `src/legacy.css` while features are rebuilt one by one with new, prefixed class names, then deleted. All public copy stays in `lib/portfolio-data.ts`.

**Tech Stack:** React 19, TypeScript 5.9, Vite 8, Tailwind v4 + authored CSS, Motion for React 13, Base UI dialog (shadcn wrapper), Web Audio API, Vitest (new dev dependency, model tests only), `playwright-cli` (global) for browser checks.

**Spec:** `docs/superpowers/specs/2026-12-01-arcade-redesign-design.md`. Read it before any task.

## Global Constraints

- Branch `arcade-redesign`. Commit after every task. Every commit message ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- npm only, keep `package-lock.json`. The only new dependency is `vitest` (devDependency). No new component, state, or animation libraries.
- `MotionConfig reducedMotion="user"` stays at the root of `App.tsx`. Every hidden "pending" animation state lives under `@media (prefers-reduced-motion: no-preference)`.
- Palette tokens (unchanged values): `--paper #eee8d8`, `--paper-raised #f7f1e3`, `--paper-deep #dcd5c4`, `--ink #171817`, `--ink-muted #5f5d57`, `--oxide #8b342f`, `--oxide-dark #632521`, `--oxide-soft #d5a49a`, `--blue-grey #9dadb3`. New token: `--blue-grey-dark #6f8389`. Blue-grey and blue-grey-dark are never used as text color on cream.
- Fonts: `--font-body: 'Onest'`, `--font-title: 'Jersey 10'`, `--font-menu: 'Pixelify Sans'`. Pixel faces are never rendered below 14px. Google Fonts request: `family=Jersey+10&family=Onest:wght@400;500;600;700&family=Pixelify+Sans:wght@400..700&display=swap`.
- Section order and ids: `top` (title screen) → `about` → `skills` → `party` → `quests` (containing `education` and `experience`) → `projects` → `contact`.
- Section headings show the game title plus a plain subtitle. Exact pairs come from `sectionTitles` (Task 3).
- New CSS class names are prefixed per owner (`arcade-`, `pixel-`, `reveal-`, `section-head`, `title-`, `hud-`, `dock-`, `chip-`, `player-`, `inventory-`, `party-`, `quest-`, `stage-`, `save-`). Never reuse a class name from `src/legacy.css`.
- Imports: other features and `App.tsx` import a feature only via `@/src/features/<name>`. Inside a feature use relative imports. `src/shared/**` never imports from `src/features/**`. `models/` files are `.ts` only and never import `react`, `react-dom`, or `motion/react`. `views/` never call `fetch`, `sessionStorage`, or `localStorage`.
- Contact form security is untouched: same six payload fields, honeypot, Turnstile, length limits (name 2–80, email ≤254, subject 3–120, message 20–3000), and `api/contact.ts` unchanged.
- Sound is off for every new session (`sessionStorage`). Nothing plays unless the visitor turns it on in that session.
- Tap targets ≥ 44×44px. Focus rings stay visible: `outline: 3px solid var(--blue-grey); outline-offset: 4px` on cream, and `outline-color: var(--paper-raised)` on ink or oxide surfaces.
- Gate per task: `npm test`, `npm run build`, and `npm run lint` all pass.

## Review Focus

1. **Press Start activated twice** (double-click, Enter held, click during the wipe). The sequence must run once. Covered by `createStartController` tests in Task 5.
2. **Reload or new tab after turning sound on.** Sound survives a reload in the same tab and is off in a new session. A restored "on" never plays before a user gesture. Covered by sound-preference tests in Task 2 and the Playwright step in Task 12.
3. **Sparks interfering with real clicks** (typing in the form, opening a project dialog, selecting text). The overlay must never capture pointer events, and fields never spark. Covered by `shouldSpark` tests in Task 3 and the Playwright step in Task 12.
4. **Small phones (360×740).** The 7-item dock fits with no horizontal scroll, every target is ≥44px, and the title screen keeps name, Start, and Resume above the fold. Covered by Playwright steps in Tasks 6 and 12.
5. **Reduced motion.** There is no wipe, no sparks, no bobbing or blinking, and all revealed content is visible. Press Start still jumps to About and focuses its heading. Covered by the `runStartSequence` reduced-motion test in Task 5 and the Playwright step in Task 12.

## Dev server and browser checks (used by every task's visual step)

- Start: `npm run dev -- --port 5173 --strictPort` (run in background).
- Browser: `playwright-cli -s=arcade open http://localhost:5173/`, then `playwright-cli -s=arcade resize 1440 900` (desktop) or `resize 390 844` / `resize 360 740` (mobile).
- Screenshot: `playwright-cli -s=arcade screenshot --filename=D:/PersonalProjects/tmp/arcade-shots/<task>-<name>.png`, then read the PNG to inspect it.
- Evaluate: `playwright-cli -s=arcade eval "<js expression>"`. Reduced motion: `playwright-cli -s=arcade set-reduced-motion reduce`.

---

### Task 1: Test harness, architecture guard, and the new base layer

**Files:**
- Modify: `package.json` (add devDependency `vitest`, script `"test": "vitest run"`)
- Create: `src/architecture.test.ts`
- Move: `src/index.css` → `src/legacy.css` (with `git mv`), then strip its first block (`@import`s, `@custom-variant`, `@theme inline`, `:root`) and the global element rules (`*`, `html`, `::selection`, `body`, `a`, `button, a`, `:focus-visible`)
- Create: `src/index.css` (Tailwind setup, `@theme inline`, tokens, fonts, base element rules, `@import './shared/styles/arcade.css';`)
- Create: `src/shared/styles/arcade.css` (empty placeholder comment for now; filled in Task 3)
- Modify: `src/main.tsx` (import `./index.css`, then `./legacy.css`)
- Modify: `index.html` (font request from Global Constraints, replacing the Barlow/Caveat/DM Sans request)

**Interfaces:**
- Produces: `npm test`, the architecture rules every later task must pass, and CSS tokens `--font-title`, `--font-menu`, `--font-body`, `--blue-grey-dark`, `--pixel: 3px`, `--press-depth: 4px`, plus existing motion tokens (`--motion-press`, `--motion-snap`, `--motion-arrive`, `--motion-develop`, `--ease-snap`).

- [ ] **Step 1: Install Vitest.** Run `npm install --save-dev vitest`. Expected: `package.json` devDependencies includes `vitest` and the lockfile updates. Add `"test": "vitest run"` to scripts.

- [ ] **Step 2: Write the architecture test** `src/architecture.test.ts`. Recursively walk `src/features` and `src/shared` (skip if missing) for `.ts`/`.tsx` files, excluding `*.test.ts`, then assert:
  - `models files are .ts and never import React or Motion`: every file whose path contains `/models/` ends in `.ts` and has no import from `'react'`, `'react-dom'`, `'react/...'`, or `'motion/react'`.
  - `shared never imports features`: no file under `src/shared` contains `from '@/src/features` or a relative specifier that resolves into `src/features`.
  - `features import other features only through their index`: for a file in `src/features/<a>/`, every import matching `@/src/features/<b>...` has `<b> !== <a>` and the specifier is exactly `@/src/features/<b>`.
  - `views never touch fetch or storage`: files under `/views/` contain none of `fetch(`, `sessionStorage`, `localStorage`.
  - `App imports features only through their index`: in `src/App.tsx`, every `@/src/features/...` specifier has exactly three segments after `@/`.

- [ ] **Step 3: Run it.** Run `npm test`. Expected: PASS (no feature files exist yet). Then temporarily create `src/shared/models/bad.ts` containing `import { useState } from 'react';`, run `npm test`, expect FAIL on the models rule, and delete the file.

- [ ] **Step 4: Split the stylesheet.** Run `git mv src/index.css src/legacy.css`, then write the new `src/index.css`. Keep the three Tailwind/shadcn `@import`s and `@custom-variant` first, then `@import './shared/styles/arcade.css';`. Carry over `@theme inline` with `--font-sans: var(--font-body)` and `--font-heading: var(--font-title)`, the palette and motion tokens from Global Constraints, and the base element rules. Body uses `font-family: var(--font-body), system-ui, sans-serif` on an ink background with a 6px oxide-dark dot dither (`radial-gradient(var(--oxide-dark) 1px, transparent 1.5px) 0 0 / 6px 6px`). Add temporary aliases `--font-display: var(--font-title); --font-note: var(--font-menu);` so legacy rules keep resolving (removed in Task 11).

- [ ] **Step 5: Verify.** Run `npm test && npm run build && npm run lint`. Expected: all pass. Start the dev server and take a desktop screenshot `t1-home.png`. Expected: the current layout still renders, with body text now in Onest and no unstyled sections.

- [ ] **Step 6: Commit.** `git add -A && git commit -m "chore: add vitest, architecture guard, split base styles from legacy css"`

---

### Task 2: Shared sound system

**Files:**
- Create: `src/shared/models/sound-cues.ts`, `src/shared/models/sound-cues.test.ts`
- Create: `src/shared/models/sound-preference.ts`, `src/shared/models/sound-preference.test.ts`
- Create: `src/shared/models/sound-engine.ts`, `src/shared/models/sound-engine.test.ts`
- Create: `src/shared/viewModels/sound.tsx`
- Create: `src/shared/components/SoundToggle.tsx`
- Modify: `src/App.tsx` (wrap the tree in `<SoundProvider>` inside `MotionConfig`)

**Interfaces:**
- Produces:
  - `type SoundCue = 'start' | 'blip' | 'spark' | 'select' | 'open' | 'close' | 'sent' | 'error'`
  - `type Tone = { frequency: number; startMs: number; durationMs: number; wave: OscillatorType; gain: number }`
  - `SOUND_CUES: Record<SoundCue, readonly Tone[]>`, `MAX_CUE_GAIN = 0.12`, `MAX_SPARK_GAIN = 0.04`, `MAX_CUE_DURATION_MS = 900`, `cueDurationMs(cue: SoundCue): number` (max of `startMs + durationMs`)
  - `SOUND_PREFERENCE_KEY = 'arcade-sound'`, `readSoundPreference(storage?: Pick<Storage, 'getItem'>): boolean`, `writeSoundPreference(storage: Pick<Storage, 'setItem'> | undefined, enabled: boolean): void`
  - `type SoundEngine = { play(cue: SoundCue): void }`, `createSoundEngine(context: AudioContext): SoundEngine`
  - `SoundProvider({ children })`, `useSound(): { enabled: boolean; toggle(): void; play(cue: SoundCue): void }`
  - `SoundToggle({ variant }: { variant: 'menu' | 'hud' | 'chip' })`

- [ ] **Step 1: Write failing tests.**
  - `sound-cues.test.ts`:
    - `every cue has tones with 0 < gain <= MAX_CUE_GAIN`
    - `every cue finishes within MAX_CUE_DURATION_MS` (`cueDurationMs(c) <= 900`)
    - `spark is quiet` (all spark gains ≤ 0.04)
    - `start is an ascending arpeggio` (frequencies strictly increasing, ≥3 tones)
    - `error falls in pitch` (last frequency < first)
  - `sound-preference.test.ts`:
    - `defaults to off`: `readSoundPreference(undefined) === false`, and the same for `getItem → null`, `'off'`, and `'yes'`
    - `reads on`: `getItem → 'on'` gives `true`
    - `survives storage errors`: a throwing `getItem` gives `false`, and a throwing `setItem` doesn't throw
    - `round-trips`: with a `Map`-backed fake, `writeSoundPreference(s, true)` then read gives `true`, and `false` gives `false`. The written values are exactly `'on'` / `'off'` under key `'arcade-sound'`.
  - `sound-engine.test.ts`: a fake `AudioContext` (`currentTime: 10`, a `destination`, and `createOscillator`/`createGain` returning spies with `connect`, `start`, `stop`, a `frequency.setValueAtTime` spy, and `gain.setValueAtTime`/`linearRampToValueAtTime`/`exponentialRampToValueAtTime` spies).
    - `play schedules one oscillator per tone`: `play('start')` makes `SOUND_CUES.start.length` oscillators.
    - `start times are offset from currentTime`: the first oscillator's `start` is called with `10 + tone.startMs / 1000`.

- [ ] **Step 2: Run.** `npm test`. Expected: FAIL (modules not found).

- [ ] **Step 3: Implement the three models.** Cue values are the builder's choice within the tests: square/triangle waves, all start/jingle frequencies within 220–1760 Hz. The engine connects each oscillator through its own gain node to `destination`, with a 5ms linear attack to `tone.gain` and an exponential release to `0.0001` at the tone's end, then `stop` at the end plus 20ms.

- [ ] **Step 4: Run.** `npm test`. Expected: PASS.

- [ ] **Step 5: Implement `SoundProvider` / `useSound`** in `src/shared/viewModels/sound.tsx`:
  - `enabled` is initialized lazily from `readSoundPreference(window.sessionStorage)`.
  - The `AudioContext` lives in a ref, created on the first `toggle()` to on or the first `play()` while enabled. Both run inside user gestures, because `play` is only called from click/keyboard handlers. Resume it if it's `suspended`.
  - `toggle()` flips the state, persists it with `writeSoundPreference`, and when turning on plays `'blip'`.
  - `play()` is a no-op while disabled.
  - `useSound` throws `Error('useSound must be used inside SoundProvider')` outside the provider.

- [ ] **Step 6: Implement `SoundToggle`.** It's a `<button type="button" aria-pressed={enabled}>`.
  - `menu` and `hud` variants show the text `Sound: On` / `Sound: Off` in `--font-menu`.
  - The `chip` variant is a 44×44 icon button (lucide `Volume2`/`VolumeX`) with `aria-label="Sound"` and the pressed state.
  - Class `arcade-button` plus `arcade-sound-toggle` and a variant modifier.

- [ ] **Step 7: Wire and verify.** Wrap `App`'s children in `<SoundProvider>`. Run `npm test && npm run build && npm run lint`. Expected: all pass.

- [ ] **Step 8: Commit.** `git commit -m "feat: add opt-in arcade sound system"`

---

### Task 3: Shared arcade primitives (buttons, panels, reveals, headings, sparks, section titles)

**Files:**
- Modify: `src/shared/styles/arcade.css` (`.arcade-button`, `.pixel-panel`, `.pixel-dither`, `.pixel-trail`, `.section-head`)
- Create: `src/shared/styles/reveal.css`, imported from `arcade.css`
- Create: `src/shared/components/Reveal.tsx` (replaces `src/components/shared/Reveal.tsx` for new code; the old file stays until Task 11)
- Create: `src/shared/components/SectionHeading.tsx`
- Create: `src/shared/models/sparks.ts`, `src/shared/models/sparks.test.ts`
- Create: `src/shared/components/ClickSparks.tsx`
- Create: `src/shared/models/sections.ts`
- Modify: `lib/portfolio-data.ts` (add `sectionTitles` and `heroCopy`)
- Modify: `src/App.tsx` (mount `<ClickSparks />` once, inside `SoundProvider`)

**Interfaces:**
- Produces:
  - `type SectionId = 'top' | 'about' | 'skills' | 'party' | 'quests' | 'education' | 'experience' | 'projects' | 'contact'` (in `sections.ts`)
  - `sectionTitles` in `lib/portfolio-data.ts`, typed `Record<'about' | 'skills' | 'party' | 'quests' | 'education' | 'experience' | 'projects' | 'contact', { game: string; plain: string }>` with exactly these values: about `Player 1` / `About me`; skills `Inventory` / `Skills & tools`; party `Party` / `The AI I work with`; quests `Quest Log` / `Education & experience`; education `Training` / `Education`; experience `Missions` / `Experience`; projects `Level Select` / `Projects`; contact `Save Point` / `Get in touch`
  - `heroCopy` in `lib/portfolio-data.ts`: `{ ledeBefore: "I'm a ", ledeStrong: 'full-stack developer', ledeAfter: ' and Computer Science student building secure, human-centered products from interface to infrastructure.', ribbon: 'Full-Stack Developer', start: 'Press Start', resume: 'Resume', playerGreeting: 'hello po...', motto: 'Define, align, streamline, refine.' }`
  - `type RevealEffect = 'pop' | 'type' | 'fade' | 'slots' | 'checkpoint' | 'trail'`, `Reveal({ children, className?, delay?, elementRef?, effect?, as? }: { as?: 'div' | 'li' | 'article' | 'header' })`. Same mechanism as today: `data-reveal`, `data-entered` on `onViewportEnter`, delay capped at 0.36s, `viewport={{ once: true, margin: '0px 0px -60px 0px' }}`.
  - `SectionHeading({ id, game, plain, level? }: { id: string; game: string; plain: string; level?: 2 | 3 })` renders `<header className="section-head"><hN id={id} tabIndex={-1}><span className="section-head-game">{game}</span> <span className="section-head-plain">{plain}</span></hN></header>`, wrapped in `Reveal effect="type"`
  - `type Particle = { x: number; y: number; vx: number; vy: number; size: number; color: string; lifeMs: number; ageMs: number }`, `SPARK_COLORS = ['#8b342f', '#d5a49a', '#9dadb3', '#f7f1e3'] as const`, `PARTICLES_PER_BURST = 10`, `MAX_PARTICLES = 60`, `NO_SPARK_SELECTOR = 'input, textarea, select, [contenteditable], [data-no-sparks]'`
  - `createBurst(x: number, y: number, random?: () => number): Particle[]`, `stepParticles(particles: readonly Particle[], dtMs: number): Particle[]`, `addBurst(current: readonly Particle[], burst: readonly Particle[]): Particle[]`, `shouldSpark(target: { closest(selector: string): unknown } | null): boolean`
  - CSS: `.arcade-button` sinks on `:active` and `[data-pressed]` (translate by `--press-depth` and the shadow collapses to 0) over `--motion-press`, then springs back with `--ease-snap`. Hover lift happens only under `(hover: hover) and (pointer: fine)`.

- [ ] **Step 1: Write failing tests** in `sparks.test.ts`:
  - `createBurst makes PARTICLES_PER_BURST pixels at the pointer`: length 10, every `x === 100 && y === 50`, colors ⊂ `SPARK_COLORS`, sizes ∈ {3, 6}, `lifeMs` within 350–650.
  - `stepParticles ages, moves and drops dead particles`: a particle with `vx 1, vy 0, ageMs 0, lifeMs 100` stepped by 50ms has `x === start + 50` and `ageMs 50`. Stepped by 100ms, it's removed. Gravity increases `vy`.
  - `addBurst keeps only the newest MAX_PARTICLES`: 55 existing + 10 new gives 60, and the last 10 are the new burst.
  - `shouldSpark skips fields and opted-out regions`: `null` gives `false`. A target whose `closest` returns an object gives `false`. A target whose `closest` returns `null` gives `true`. The selector passed is `NO_SPARK_SELECTOR`.

- [ ] **Step 2: Run** `npm test`. Expected: FAIL.

- [ ] **Step 3: Implement `sparks.ts`.** Gravity is `0.0012` px/ms². Pass `random` through for deterministic tests.

- [ ] **Step 4: Run** `npm test`. Expected: PASS.

- [ ] **Step 5: Implement `ClickSparks`.**
  - Renders `null` when `useReducedMotion()` is true.
  - Otherwise a single `<canvas className="click-sparks">` with `position: fixed; inset: 0; pointer-events: none; z-index: 90` and `aria-hidden`, sized to the viewport times `devicePixelRatio`, with `imageSmoothingEnabled = false`.
  - Listens to `window` `pointerdown` (`{ capture: true, passive: true }`). It returns early when `!shouldSpark(event.target as Element)`. Otherwise it adds a burst, calls `play('spark')`, and starts a rAF loop that stops when no particles remain.
  - Draws squares in particle colors with alpha `1 - ageMs/lifeMs`, and removes listeners on unmount.

- [ ] **Step 6: Implement `Reveal`, `SectionHeading`, `reveal.css`, and the primitives CSS.**
  - Reveal effect looks:
    - `pop`: scale 0.92 → 1 with a 2-step `steps()` overshoot.
    - `type`: clip-path wipe left → right in `steps(8)`.
    - `fade`: opacity plus 6px rise.
    - `slots`: children `li` pop in sequence using `--i`.
    - `checkpoint`: a marker blinks twice, then the content fades in.
    - `trail`: the dotted trail's `background-size` grows downward.
  - `.pixel-panel`: hard 3px ink border, `--pixel`-stepped corners via `clip-path: polygon(...)`, and a `6px 6px 0 var(--oxide-dark)` shadow.
  - `.section-head-game`: `--font-title`, `clamp(2.5rem, 6vw, 4.5rem)`, cream fill with a 4px ink outline (`-webkit-text-stroke` + `paint-order: stroke fill`) and a `4px 4px 0 var(--oxide-dark)` shadow.
  - `.section-head-plain`: Onest 600, 0.85rem, uppercase, `letter-spacing: 0.08em`, `--ink-muted`, displayed as a block below the game title.

- [ ] **Step 7: Add `sectionTitles` and `heroCopy`** to `lib/portfolio-data.ts` with the exact values above.

- [ ] **Step 8: Verify.** Run `npm test && npm run build && npm run lint`. Then, in the dev server, click on the page, take screenshot `t3-sparks.png` mid-burst (`playwright-cli -s=arcade mousedown` / `mouseup` at a point, then screenshot), and confirm squares render. Check that `eval "getComputedStyle(document.querySelector('canvas.click-sparks')).pointerEvents"` returns `"none"`.

- [ ] **Step 9: Commit.** `git commit -m "feat: add arcade primitives, reveals, section headings and click sparks"`

---

### Task 4: Party tiles and the Party feature

**Files:**
- Create: `src/shared/components/PartyTile.tsx`, `src/shared/styles/party-tile.css` (imported by `PartyTile.tsx`)
- Modify: `lib/portfolio-data.ts` (add `PartyId`, `PartyMember`, `party`, `commandCenter`)
- Create: `src/features/party/models/party.test.ts`
- Create: `src/features/party/views/PartySection.tsx`, `src/features/party/views/party.css`
- Create: `src/features/party/index.ts` (exports `PartySection`)
- Modify: `src/App.tsx` (render `<PartySection />` directly after `<AboutSection />`)

**Interfaces:**
- Consumes: `SectionHeading`, `Reveal` (Task 3), `sectionTitles.party`.
- Produces:
  - In `lib/portfolio-data.ts`:
    - `type PartyId = 'claude' | 'openai' | 'copilot' | 'gemini' | 'paseo'`
    - `type PartyMember = { id: PartyId; name: string; tile: string; via?: string; role: string; line: string }`
    - `party: PartyMember[]`
    - `commandCenter: PartyMember`
  - `PartyTile({ member, size = 'md', className }: { member: Pick<PartyMember, 'id' | 'tile'>; size?: 'sm' | 'md' | 'lg'; className?: string })` renders `<span className="party-tile" data-party={id} data-size={size} aria-hidden="true">{tile}</span>`. The tile is a square in `--font-title` with a 3px ink border, a 3px ink offset shadow, and a 2px inner highlight. It is decorative because the name is always next to it.
  - Tile tones by `data-party`:
    - claude: cream text on oxide
    - openai: ink text on blue-grey
    - copilot: ink text on paper-raised
    - gemini: cream text on oxide-dark
    - paseo: oxide-soft text on ink
- **No brand logos or brand SVGs anywhere** (see the spec's "Tiles use pixel letters" section and the Logo verdicts below).
- Exact content (approved copy, do not edit):
  - `{ id: 'claude', name: 'Claude', tile: 'Cl', via: 'Claude Code', role: 'Main coder', line: 'My main coding partner, building and refactoring in the terminal.' }`
  - `{ id: 'openai', name: 'ChatGPT', tile: 'GPT', via: 'Codex', role: 'Researcher', line: 'Where I send research: digging through docs and comparing options.' }`
  - `{ id: 'copilot', name: 'GitHub Copilot', tile: 'Co', role: 'Backup', line: 'The backup when I want a second agent on the job.' }`
  - `{ id: 'gemini', name: 'Gemini', tile: 'Ge', role: 'Everyday sidekick', line: 'Quick everyday questions and the small stuff.' }`
  - `commandCenter = { id: 'paseo', name: 'Paseo', tile: 'Pa', role: 'Command center', line: 'The agent orchestrator I run my coding agents from: one console for Claude Code, Codex, and Copilot.' }`
  - Terminology note under the banner: `Claude Code, Codex, and Copilot CLI are agent harnesses. Paseo sits a level above them as an agent orchestrator.`

- [ ] **Step 1: Write failing tests** in `party.test.ts`:
  - `party lists the four approved members in order`: ids are `['claude', 'openai', 'copilot', 'gemini']`, and each `line` and `role` equals the exact strings above.
  - `paseo is the command center`: `commandCenter.id === 'paseo'` and `commandCenter.role === 'Command center'`.
  - `tiles are short pixel lettermarks`: tiles in order are `['Cl', 'GPT', 'Co', 'Ge']` plus `'Pa'` for the command center, each 1–3 characters.

- [ ] **Step 2: Run** `npm test`. Expected: FAIL.

- [ ] **Step 3: Add the content and implement `PartyTile`.** Sizes: `sm` 44px with 18px text, `md` 64px with 28px text, `lg` 88px with 40px text. Never render text below 14px.

- [ ] **Step 4: Run** `npm test`. Expected: PASS.

- [ ] **Step 5: Implement `PartySection`.**
  - `<section id="party" className="party-section" aria-labelledby="party-title">` with `SectionHeading id="party-title"`.
  - The four members form a `<ul>` of `pixel-panel` cards. Each card has a `PartyTile size="md"` tilted by `--tilt` (alternating −4°/3°/−2°/4°), then the name as `h3`, `via` as a small "via Claude Code" line, a role tag in `--font-menu` (`arcade` ribbon style), and the line in Onest.
  - Below them is a full-width "command center" banner (oxide-dark background, cream text) containing `PartyTile size="lg"` for Paseo, name, role, line, and the terminology note.
  - Mobile: a single column; desktop: 4 columns ≥1100px, 2 columns between 640–1099px.
  - Reveals: cards `pop` with 0.06s stagger, banner `fade`.

- [ ] **Step 6: Verify.** Run `npm test && npm run build && npm run lint`. Take screenshots `t4-party-desktop.png` (1440) and `t4-party-mobile.png` (390) of `#party`. Expected: four cards plus banner, letter tiles readable, and no text in blue-grey on cream. Run `grep -rn "<svg" src/shared/components/PartyTile.tsx src/features/party`. Expected: no matches.

- [ ] **Step 7: Commit.** `git commit -m "feat: add AI party section with pixel lettermark tiles and Paseo command center"`

---

### Task 5: Title screen feature

**Files:**
- Create: `src/features/title-screen/models/start-sequence.ts`, `start-sequence.test.ts`
- Create: `src/features/title-screen/models/wipe.ts`, `wipe.test.ts`
- Create: `src/features/title-screen/viewModels/useTitleScreenViewModel.ts`
- Create: `src/features/title-screen/views/TitleScreen.tsx`, `ScreenWipe.tsx`, `title-screen.css`
- Create: `src/features/title-screen/index.ts` (exports `TitleScreen`)
- Modify: `src/App.tsx` (replace `<HeroSection navigationRef={heroNavRef} />` with `<TitleScreen nav={<HeroNavigation elementRef={heroNavRef} />} />`, importing `HeroNavigation` from the old `SiteNavigation` until Task 6)

**Interfaces:**
- Consumes: `useSound` and `SoundToggle` (Task 2), `PartyTile`, `party`, and `commandCenter` (Task 4), `heroCopy` and `personal` (lib), `.arcade-button` (Task 3).
- Produces:
  - `type StartSteps = { playCue(): void; cover(): Promise<void>; jumpTo(): void; focusTarget(): void; reveal(): Promise<void> }`
  - `runStartSequence(steps: StartSteps, reducedMotion: boolean): Promise<void>`
  - `createStartController(): { start(steps: StartSteps, reducedMotion: boolean): Promise<void>; readonly running: boolean }` (returns the in-flight promise while running)
  - `wipeOrder(cells: number, random?: () => number): number[]`
  - `WIPE_COLS = 16`, `WIPE_ROWS = 10`, `WIPE_COVER_MS = 300`, `WIPE_REVEAL_MS = 300`
  - `useTitleScreenViewModel(): { start(): void; starting: boolean; wipeRef: RefObject<ScreenWipeHandle | null>; resumeHref: string }`
  - `type ScreenWipeHandle = { cover(): Promise<void>; reveal(): Promise<void> }`
  - `TitleScreen({ nav }: { nav: ReactNode })`

- [ ] **Step 1: Write failing tests.**
  - `start-sequence.test.ts`:
    - `full sequence runs in order`: the recorded calls equal `['playCue', 'cover', 'jumpTo', 'focusTarget', 'reveal']`.
    - `reduced motion skips the wipe`: `['playCue', 'jumpTo', 'focusTarget']`.
    - `controller ignores a second start while running`: two `start` calls before the first resolves record `cover` once and return the same promise. After it resolves, `running === false` and a new start runs again.
    - `controller recovers if a step throws`: when `cover` rejects, `running` returns to `false` and the promise rejects.
  - `wipe.test.ts`:
    - `wipeOrder is a permutation`: `wipeOrder(160)` sorted equals `0..159`.
    - `wipeOrder is deterministic with a seeded random`: two calls with the same seeded `random` are equal.

- [ ] **Step 2: Run** `npm test`. Expected: FAIL.

- [ ] **Step 3: Implement both models.** `wipeOrder` is a Fisher–Yates shuffle using `random ?? Math.random`.

- [ ] **Step 4: Run** `npm test`. Expected: PASS.

- [ ] **Step 5: Implement the view model.**
  - `start()` calls `controller.start(steps, prefersReducedMotion)`. Read reduced motion with `window.matchMedia('(prefers-reduced-motion: reduce)').matches` at call time.
  - `steps`:
    - `playCue → play('start')`
    - `cover → wipeRef.current?.cover() ?? Promise.resolve()`
    - `jumpTo → document.getElementById('about')?.scrollIntoView({ behavior: 'instant', block: 'start' })`
    - `focusTarget → document.getElementById('about-title')?.focus({ preventScroll: true })`
    - `reveal → wipeRef.current?.reveal()`
  - `starting` mirrors `controller.running` via state.
  - `resumeHref = personal.resume`.

- [ ] **Step 6: Implement `ScreenWipe`.**
  - A `forwardRef`/`useImperativeHandle` component rendering a fixed full-viewport grid of `WIPE_COLS × WIPE_ROWS` cells (`aria-hidden`, `pointer-events: none` except while covering).
  - `cover()` turns each cell on (alternating `--oxide` and `--ink`) at `delay = orderIndex / cells * WIPE_COVER_MS`, resolving after `WIPE_COVER_MS + 40`.
  - `reveal()` turns them off in the same order over `WIPE_REVEAL_MS`.
  - CSS transitions use `steps(1)`. Not rendered when idle.

- [ ] **Step 7: Implement `TitleScreen`.**
  - `<section id="top" className="title-screen" aria-labelledby="title-heading">` containing:
    - the `nav` slot at the top of the cabinet ("marquee" bar)
    - a cabinet frame: oxide body, oxide-dark outer, blue-grey and blue-grey-dark bevel panels made from trapezoid `clip-path`s top/left/right, ink 3px outlines
    - a cream screen with `.pixel-dither`, static scanlines (`repeating-linear-gradient`, ≤4% ink), and a decorative dotted `.pixel-trail` meander (inline SVG of `<rect>`s, `aria-hidden`)
    - four tilted AI tiles in a fanned stack, `PartyTile size="lg"` (`sm` at ≤720px) in party order, like the reference's Ai/Ps/Id/C tiles. They bob ±3px in a 2.4s `steps(4)` loop under no-preference only. `aria-hidden`; the Party section is the accessible listing.
    - `h1#title-heading`: name in two lines (`Nikolas Josef` / `P. Dalisay`) in `--font-title` with the outline and shadow treatment, `clamp(3.25rem, 11vw, 8rem)`
    - the `heroCopy.ribbon` ribbon
    - the lede paragraph with `<strong>` around `heroCopy.ledeStrong`
    - a `<nav aria-label="Title menu">` with a vertical list: `▶ Press Start` (button, `onClick={start}`, `disabled={starting}`, blinking `▶` under no-preference), `Resume` (`<a href={resumeHref} download>` with `arcade-button`), and `<SoundToggle variant="menu" />`. Each is ≥44px tall.
    - two decorative knob circles at the cabinet base (`aria-hidden`)
  - Mobile ≤720px: the side bevels hide, the screen fills the width, tiles shrink to 44px, and the menu becomes full-width buttons. Name, Start, and Resume must be above the fold at 360×740.
  - Mount `<ScreenWipe ref={wipeRef} />` inside `TitleScreen`.
  - Add an optional `id` prop to the old `src/components/shared/SectionHeading.tsx`, applied to its `h2` together with `tabIndex={-1}`. Pass `id="about-title"` from the old `AboutSection`. Task 7 replaces both and keeps the same id.

- [ ] **Step 8: Verify.**
  - Run `npm test && npm run build && npm run lint`.
  - Take screenshots `t5-title-desktop.png` (1440×900) and `t5-title-360.png` (360×740). Expected: name, Start, and Resume are visible without scrolling at 360×740.
  - Click Press Start, wait 1s, then `eval "document.activeElement?.id"`. Expected: `"about-title"`.
  - Run `set-reduced-motion reduce`, reload, and click Start. Expected: the same focus result and no `.title-wipe` cells in the DOM during the jump.

- [ ] **Step 9: Commit.** `git commit -m "feat: add arcade title screen with press-start wipe"`

---

### Task 6: Navigation feature (HUD, controller dock, settings chip)

**Files:**
- Move: `src/components/navigation/use-active-sections.ts` → `src/shared/hooks/useActiveSections.ts` (same export name `useActiveSections`; update importers)
- Create: `src/features/navigation/models/nav-items.ts`, `nav-items.test.ts`
- Create: `src/features/navigation/views/HudNav.tsx` (exports `HeroHud`, `PersistentHud`), `ControllerDock.tsx`, `SettingsChip.tsx`, `useHudVisibility.ts`, `navigation.css`
- Create: `src/features/navigation/index.ts` (exports `HeroHud`, `PersistentHud`, `ControllerDock`, `SettingsChip`, `useHudVisibility`, `trackedSectionIds`)
- Modify: `src/App.tsx` (use the new navigation. Delete the inline IntersectionObserver in favor of `useHudVisibility`. `trackedSections` becomes `trackedSectionIds`.)

**Interfaces:**
- Consumes: `SectionId` (Task 3), `SoundToggle` (Task 2).
- Produces:
  - `type NavItem = { id: SectionId; label: string }`
  - `hudLinks: readonly NavItem[]` = About/about, Skills/skills, AI/party, Experience/experience, Projects/projects
  - `dockItems: readonly NavItem[]` = Home/top, About/about, Skills/skills, AI/party, Quests/experience, Projects/projects, Contact/contact
  - `trackedSectionIds: readonly SectionId[]` = `['top', 'about', 'skills', 'party', 'quests', 'education', 'experience', 'projects', 'contact']`
  - `currentDockId(active: readonly string[]): SectionId` (maps `education`/`quests` to `experience`, otherwise the last active id that is a dock id, default `'top'`)
  - `useHudVisibility(): { heroNavRef: RefObject<HTMLElement | null>; showHud: boolean }`
  - `HeroHud({ elementRef })`, `PersistentHud({ visible, active })`, `ControllerDock({ active })`, `SettingsChip({ visible })`

- [ ] **Step 1: Write failing tests** in `nav-items.test.ts`:
  - `hud links follow the section order`: ids are `['about', 'skills', 'party', 'experience', 'projects']`.
  - `dock has seven targets including AI`: ids are `['top', 'about', 'skills', 'party', 'experience', 'projects', 'contact']`.
  - `currentDockId picks the innermost current section`: `[]` gives `'top'`, `['experience', 'projects']` gives `'projects'`, `['quests', 'education']` gives `'experience'`, `['skills']` gives `'skills'`.

- [ ] **Step 2: Run** `npm test`. Expected: FAIL.

- [ ] **Step 3: Implement `nav-items.ts`.**

- [ ] **Step 4: Run** `npm test`. Expected: PASS.

- [ ] **Step 5: Implement the views.**
  - `HeroHud` is the marquee bar inside the title screen: logo (`/assets/logo.webp?v=20260901`, `alt=""`, link `aria-label="Nikolas Dalisay, home"`), links in `--font-menu`, `SoundToggle variant="hud"`, and the `Let's work ↘` CTA to `#contact` (oxide `arcade-button`).
  - `PersistentHud` is the same content in a fixed top bar (`AnimatePresence`, same enter/exit timings as the old `PersistentNavigation`). It's hidden ≤980px and marks the active link with `aria-current="location"`.
  - `ControllerDock` is shown ≤980px: fixed bottom bar styled as a controller (ink body, oxide d-pad accent), seven icon links with `aria-label="Go to <label>"`, and a sliding current indicator using `--dock-index`. Each target is ≥44×44 and the dock fits within 360px with no horizontal overflow. Keep the existing touch-press handling (`data-pressed`, the `onContextMenu` guard).
  - `SettingsChip` is ≤980px only: fixed top-right 44×44 `SoundToggle variant="chip"`, rendered when `visible`.
  - Icons come from `react-icons/pi`, reusing the current dock icons. AI uses `PiRobotLight` and Quests uses `PiMapTrifoldLight`.

- [ ] **Step 6: Wire `App.tsx`.**
  - `const { heroNavRef, showHud } = useHudVisibility()` and `const active = useActiveSections(trackedSectionIds)`.
  - Render `<ControllerDock active={active} />`, `<SettingsChip visible={showHud} />`, `<PersistentHud visible={showHud} active={active} />`, and `TitleScreen nav={<HeroHud elementRef={heroNavRef} />}`.

- [ ] **Step 7: Verify.**
  - Run `npm test && npm run build && npm run lint`.
  - At 360×740, `eval "document.documentElement.scrollWidth <= innerWidth"` returns `true`.
  - `eval "[...document.querySelectorAll('.dock-item')].every(a => { const r = a.getBoundingClientRect(); return r.width >= 44 && r.height >= 44 })"` returns `true`.
  - After scrolling past the title screen, the settings chip is visible.
  - At 1440, after scrolling, the persistent HUD appears.
  - Screenshots: `t6-hud-desktop.png`, `t6-dock-360.png`.

- [ ] **Step 8: Commit.** `git commit -m "feat: add arcade HUD, controller dock and sound settings chip"`

---

### Task 7: Profile feature (Player 1)

**Files:**
- Create: `src/features/profile/models/emphasis.ts`, `emphasis.test.ts`
- Create: `src/features/profile/views/ProfileSection.tsx`, `PlayerCard.tsx`, `profile.css`
- Create: `src/features/profile/index.ts` (exports `ProfileSection`)
- Modify: `src/App.tsx` (replace `<AboutSection />` with `<ProfileSection />`, temporarily followed by the old `<SkillsEducation />` from `src/components/sections/SkillsEducation` until Tasks 8–9)

**Interfaces:**
- Consumes: `SectionHeading` (Task 3), `useSound` (Task 2), `aboutCopy`, `personal`, `heroCopy`, `sectionTitles.about`.
- Produces:
  - `ABOUT_EMPHASIS = ['seamless digital experiences', 'AI-assisted data engineering', 'client-facing business systems', 'Wuthering Waves', 'Stray Kids and RIIZE'] as const`
  - `type Segment = { text: string; strong: boolean }`
  - `splitEmphasis(paragraph: string, phrases: readonly string[]): Segment[]`

- [ ] **Step 1: Write failing tests** in `emphasis.test.ts`:
  - `marks a phrase`: `splitEmphasis('I build seamless digital experiences daily', ABOUT_EMPHASIS)` gives `[{ text: 'I build ', strong: false }, { text: 'seamless digital experiences', strong: true }, { text: ' daily', strong: false }]`.
  - `no phrases yields one plain segment`.
  - `escapes regex characters`: a phrase `'C++ (fast)'` inside text is matched literally.
  - `no empty segments`: a paragraph that starts with a phrase has no `{ text: '' }` entries.
  - `every real about paragraph keeps its text`: for each `aboutCopy` paragraph, the joined segment texts equal the paragraph.

- [ ] **Step 2: Run** `npm test`. Expected: FAIL.

- [ ] **Step 3: Implement `splitEmphasis`.**

- [ ] **Step 4: Run** `npm test`. Expected: PASS.

- [ ] **Step 5: Implement the views.**
  - `ProfileSection`: `<section id="about" aria-labelledby="about-title">` with `SectionHeading id="about-title"` (Player 1 / About me). Desktop is a 2-column layout (player card left, copy and stats right); mobile stacks with the card first.
  - Copy: paragraphs from `aboutCopy` rendered via `splitEmphasis` (`<strong>` with an oxide-soft highlight bar), then the motto as a `blockquote` in `--font-menu` with a pixel star.
  - Stats: a `<dl>` "stat sheet" `pixel-panel` with Email (mailto link), Based in, and Status from `personal`, each with its lucide icon. The value column wraps naturally; use CSS (container query ≤28rem stacks label above value) instead of the old ResizeObserver measure.
  - `PlayerCard`:
    - A `<figure className="player-card">` holding the portrait `<img src="/assets/portrait.jpg" alt="Nikolas Josef P. Dalisay seated in a restaurant, wearing glasses and a black shirt" width="2160" height="2880" loading="lazy">` in a pixel frame, and a `<figcaption>` with `heroCopy.playerGreeting`.
    - A `<button type="button" className="player-select arcade-button" aria-pressed={selected}>` labelled `P1 ▼ Select`, positioned above the frame. Its `::after` stretches over the whole card so clicking anywhere on the card activates it.
    - On activate: `play('select')`, set `selected = true`, and bump a `flashKey` state that retriggers a CSS hop (−8px, 2 steps) and frame flash (border cycles oxide → cream → oxide, 3 steps).
    - Hover/focus cycles the frame highlight. The `P1 ▼` marker bobs under no-preference. Reduced motion shows a static highlight only.

- [ ] **Step 6: Verify.**
  - Run `npm test && npm run build && npm run lint`.
  - Take screenshots `t7-profile-desktop.png` and `t7-profile-390.png`.
  - Keyboard: focus `.player-select` and press Enter, then `eval "document.querySelector('.player-select').getAttribute('aria-pressed')"`. Expected: `"true"`.

- [ ] **Step 7: Commit.** `git commit -m "feat: add Player 1 profile section with player-select card"`

---

### Task 8: Inventory feature (Skills)

**Files:**
- Move: `src/components/skills/skill-icons.tsx` → `src/features/inventory/views/skill-icons.tsx` (keep export `skillIcons`, `N8nIcon`, `BrunoIcon`)
- Create: `src/features/inventory/views/skill-icons.test.ts`
- Create: `src/features/inventory/views/InventorySection.tsx`, `inventory.css`
- Create: `src/features/inventory/index.ts` (exports `InventorySection`)
- Modify: `src/App.tsx` (replace the temporary `<SkillsEducation />` with `<InventorySection />`. Education is absent until Task 9.)

**Interfaces:**
- Consumes: `SectionHeading`, `Reveal` (Task 3), `skillGroups`, `sectionTitles.skills`.

- [ ] **Step 1: Write the failing test** `skill-icons.test.ts`: `every listed skill has an icon` asserts that every skill in `skillGroups.flatMap(g => g.skills)` is a key of `skillIcons`. It fails first because the file hasn't been moved yet.

- [ ] **Step 2: Run** `npm test`. Expected: FAIL (module not found).

- [ ] **Step 3: Do the move** with `git mv` and update importers.

- [ ] **Step 4: Run** `npm test`. Expected: PASS.

- [ ] **Step 5: Implement `InventorySection`.**
  - `<section id="skills" aria-labelledby="skills-title">` with `SectionHeading`. Each skill group is a `pixel-panel` "bag" with a `--font-menu` header (`01`…`04` slot number plus label) and a grid of 56×56 item slots (inset bevel: blue-grey-dark top/left, paper-raised bottom/right).
  - Each slot is a `<button type="button" aria-label={skill} data-label={skill}>` showing the icon. The pixel tooltip (`data-label`) shows on hover and focus-visible.
  - Slots `pop` in sequence via `Reveal effect="slots"` and `--i`.
  - Grid: 4 bags in 2 columns ≥900px, 1 column below.

- [ ] **Step 6: Verify.** Run `npm test && npm run build && npm run lint`. Take screenshots `t8-inventory-desktop.png` and `t8-inventory-390.png`. Tab through two slots and confirm the tooltip appears on focus (screenshot `t8-focus.png`).

- [ ] **Step 7: Commit.** `git commit -m "feat: add inventory skills section"`

---

### Task 9: Quest log feature (Education and Experience)

**Files:**
- Create: `src/features/quest-log/models/quest.ts`, `quest.test.ts`
- Create: `src/features/quest-log/views/QuestLog.tsx`, `quest-log.css`
- Create: `src/features/quest-log/index.ts` (exports `QuestLog`)
- Modify: `src/App.tsx` (render `<QuestLog />` after `<PartySection />`. Leave the old `<WorkSection />` in place until Task 10 replaces it. The duplicate experience listing is temporary.)

**Interfaces:**
- Consumes: `SectionHeading` (levels 2 and 3), `Reveal`, `education`, `experience`, `sectionTitles.quests/.education/.experience`.
- Produces: `isCurrentQuest(period: string): boolean`

- [ ] **Step 1: Write failing tests** in `quest.test.ts`:
  - `present periods are current`: `'Sept 2026 — Present'` and `'2023 — present'` give `true`.
  - `closed periods are not`: `'May — Aug 2026'` and `'2023'` give `false`.
  - `matches the data`: exactly the `experience` entries whose period includes `Present` are current (2 today).

- [ ] **Step 2: Run** `npm test`. Expected: FAIL.

- [ ] **Step 3: Implement** with `/\bpresent\b/i`.

- [ ] **Step 4: Run** `npm test`. Expected: PASS.

- [ ] **Step 5: Implement `QuestLog`.**
  - `<section id="quests" aria-labelledby="quests-title">` with an h2 heading (Quest Log / Education & experience).
  - Two panels, side by side ≥1000px and stacked below: `<div id="education">` with h3 `SectionHeading id="education-title"` (Training / Education), and `<div id="experience">` with h3 (Missions / Experience).
  - Each panel is an `<ol>` on a vertical dotted `.pixel-trail` (`Reveal effect="trail"`). Each entry has a square checkpoint marker (`effect="checkpoint"`), `time` in `--font-menu`, title `h4`, org `p`, and detail `small`.
  - Current entries get a `Current quest` badge (oxide, cream text, `--font-menu`) and a filled marker; finished entries get a hollow marker with a ✓ glyph (`aria-hidden`).

- [ ] **Step 6: Verify.** Run `npm test && npm run build && npm run lint`. Take screenshots `t9-quests-desktop.png` and `t9-quests-390.png`. `eval "document.querySelectorAll('.quest-badge').length"` returns `2`.

- [ ] **Step 7: Commit.** `git commit -m "feat: add quest log for education and experience"`

---

### Task 10: Projects feature (Level Select)

**Files:**
- Create: `src/features/projects/models/stage.ts`, `stage.test.ts`
- Create: `src/features/projects/views/LevelSelect.tsx`, `StageCard.tsx`, `StageBriefing.tsx`, `projects.css`
- Create: `src/features/projects/index.ts` (exports `LevelSelect`)
- Modify: `src/App.tsx` (replace `<WorkSection />` with `<LevelSelect />`)

**Interfaces:**
- Consumes: `Project`, `projects`, `sectionTitles.projects`, the `Dialog*` components from `@/components/ui/dialog`, `useSound`, `SectionHeading`, `Reveal`.
- Produces:
  - `stageLabel(number: string): string` (`'01'` → `'Stage 01'`)
  - `type StageAccess = { kind: 'public' | 'private' | 'nda'; label: 'Public' | 'Private' | 'NDA' }`
  - `projectAccess(project: Pick<Project, 'repositoryUrl' | 'status'>): StageAccess`

- [ ] **Step 1: Write failing tests** in `stage.test.ts`:
  - `stage labels`: `stageLabel('01') === 'Stage 01'`.
  - `public when a repository exists`: `{ repositoryUrl: 'x', status: 'Private' }` gives `{ kind: 'public', label: 'Public' }`.
  - `nda`: `{ status: 'NDA' }` gives `{ kind: 'nda', label: 'NDA' }`.
  - `private otherwise`: `{ status: 'Private' }` gives `{ kind: 'private', label: 'Private' }`.
  - `matches the data`: MaridOne is `nda` and the other four are `public`.

- [ ] **Step 2: Run** `npm test`. Expected: FAIL.

- [ ] **Step 3: Implement `stage.ts`.**

- [ ] **Step 4: Run** `npm test`. Expected: PASS.

- [ ] **Step 5: Implement the views.**
  - `LevelSelect`: `<section id="projects" aria-labelledby="projects-title">` with the asymmetric grid. The first project is featured and spans 2 columns and 2 rows ≥1000px; the rest fill a 3-column grid. 2 columns at 640–999px, 1 column below. No carousel.
  - `StageCard`: a `DialogTrigger` rendered as `<button type="button" className="stage-card arcade-button" aria-label={`View ${title} project details`}>`, containing:
    - media (image `loading="lazy"`, `alt={`${title} project preview`}`, `data-image-focus` kept for TermGuessr)
    - a `stageLabel` chip, the title `h3` in `--font-title`, the access chip (SiGithub icon for public, LockKeyhole otherwise), the subtitle, the summary, and stack tags in `--font-menu`
    - `▶ Play stage` as the open affordance
    - placeholder support: when `project.placeholder`, show an `IMAGE PLACEHOLDER` label exactly as today
  - `StageBriefing`: `DialogContent className="stage-briefing" showCloseButton`. It keeps the old `fitDialogTitle` behavior and the scroll-to-top on open. The description is the subtitle. Media, then a 2×2 grid with the plain labels `Challenge` / `My role` / `Approach` / `Outcome`, then a footer with the access note, repository/live links (`target="_blank" rel="noreferrer"`), and stack. Styled as a pixel panel on cream with an oxide title bar.
  - Sounds: `onOpenChange(open)` plays `'open'` or `'close'`.

- [ ] **Step 6: Verify.**
  - Run `npm test && npm run build && npm run lint`.
  - Take screenshots `t10-levels-desktop.png`, `t10-levels-390.png`, `t10-briefing.png` (dialog open).
  - Keyboard: Tab to the first card and press Enter. Expected: dialog open with focus inside it. Escape closes it and focus returns to the card (`eval "document.activeElement.classList.contains('stage-card')"` returns `true`).

- [ ] **Step 7: Commit.** `git commit -m "feat: add level select projects with stage briefing dialogs"`

---

### Task 11: Contact feature (MVVM), footer, and legacy removal

**Files:**
- Create: `src/features/contact/models/contact-api.ts`, `contact-api.test.ts`
- Create: `src/features/contact/models/contact-state.ts`, `contact-state.test.ts`
- Create: `src/features/contact/models/turnstile.ts`, `turnstile.test.ts`
- Create: `src/features/contact/viewModels/useContactFormViewModel.ts`
- Create: `src/features/contact/views/ContactSection.tsx`, `ContactForm.tsx`, `SiteFooter.tsx`, `contact.css`
- Create: `src/features/contact/index.ts` (exports `ContactSection`, `SiteFooter`)
- Modify: `src/App.tsx` (final composition below)
- Delete: `src/components/` (entire folder), `src/legacy.css` and its import in `src/main.tsx`
- Modify: `package.json` `lint` script only if a listed path no longer exists (the `components/ui/*` paths stay)

**Interfaces:**
- Produces:
  - `type ContactPayload = { name: string; email: string; subject: string; message: string; companyWebsite: string; turnstileToken: string }`
  - `buildContactPayload(form: FormData, turnstileToken: string): ContactPayload` (each field is `String(form.get(key) ?? '')`)
  - `sendContactMessage(payload: ContactPayload, fetchImpl?: typeof fetch): Promise<void>` (POST `/api/contact`, header `Content-Type: application/json`, body `JSON.stringify(payload)`; throws `Error('Message could not be sent')` when `!response.ok`)
  - `type ContactStatus = 'idle' | 'sending' | 'success' | 'error'`
  - `type ContactState = { status: ContactStatus; feedback: string }`
  - `type ContactEvent = { type: 'missing-token' } | { type: 'submit' } | { type: 'sent' } | { type: 'failed' }`
  - `contactReducer(state: ContactState, event: ContactEvent): ContactState`, `initialContactState = { status: 'idle', feedback: '' }`
  - `CONTACT_FEEDBACK = { missingToken: 'Please complete the anti-spam check, then try again.', sending: 'Sending your message…', sent: 'Message sent. I’ll get back to you soon!', failed: 'The message could not be sent right now. Please email me directly instead.' }` (exact characters, including `…` and `’`)
  - `TURNSTILE_TEST_SITE_KEY = '1x00000000000000000000AA'`, `TURNSTILE_SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'`, `resolveSiteKey(configured: string | undefined, isDev: boolean): string`, `loadTurnstile(doc?: Document): Promise<TurnstileApi>` (reuses `script[data-turnstile-script]` if present), the `TurnstileApi` type, and the `Window.turnstile` global declaration (moved verbatim from the old form)
  - `useContactFormViewModel(): { status: ContactStatus; feedback: string; siteKey: string; turnstileContainerRef: RefObject<HTMLDivElement | null>; submit: SubmitEventHandler<HTMLFormElement> }`

- [ ] **Step 1: Write failing tests.**
  - `contact-api.test.ts`:
    - `payload has exactly the six server fields`: build from a `FormData` with all fields set. `Object.keys` sorted equals `['companyWebsite', 'email', 'message', 'name', 'subject', 'turnstileToken']` and the values match.
    - `missing honeypot becomes an empty string`.
    - `posts JSON to /api/contact`: a fake fetch receives `'/api/contact'`, `method 'POST'`, the content-type header, and the body.
    - `throws when the server rejects`: a fake 429 response rejects with `'Message could not be sent'`.
    - `resolves on 200`.
  - `contact-state.test.ts`: `missing-token`, `submit`, `sent`, and `failed` give statuses `error` / `sending` / `success` / `error`, with feedback exactly the four `CONTACT_FEEDBACK` strings.
  - `turnstile.test.ts`:
    - `configured key wins`: `resolveSiteKey('abc', true) === 'abc'`.
    - `dev falls back to the test key`.
    - `production without a key is empty`: `resolveSiteKey(undefined, false) === ''` and `resolveSiteKey('', false) === ''`.

- [ ] **Step 2: Run** `npm test`. Expected: FAIL.

- [ ] **Step 3: Implement the three models.**

- [ ] **Step 4: Run** `npm test`. Expected: PASS.

- [ ] **Step 5: Implement the view model.** Port the old `ContactForm` logic exactly:
  - Render the widget with `theme: 'light'`, `action: 'contact'`, `callback`, `expired-callback`, and `error-callback` clearing the token.
  - On submit without a token, dispatch `missing-token` and play `'error'`.
  - Otherwise dispatch `submit`, then `sendContactMessage(buildContactPayload(...))`.
  - On success: `form.reset()`, reset the widget, clear the token, dispatch `sent`, play `'sent'`.
  - On failure: dispatch `failed`, play `'error'`, reset the widget, clear the token.

- [ ] **Step 6: Implement the views.**
  - `ContactSection`: `<section id="contact" aria-labelledby="contact-title">` (Save Point / Get in touch). The lede copy is unchanged ("Have a product to build, a system to improve, or a role where thoughtful engineering matters? Send me the context and I'll get back to you!"), followed by the email row, LinkedIn/GitHub/Resume links (same hrefs, `target="_blank" rel="noreferrer"` on external ones), and the form in a `pixel-panel` "save slot" with an oxide title bar reading `Save slot 01`.
  - `ContactForm`: the same fields, ids, names, `autoComplete`, and limits as the old form, plus the same honeypot markup (`label.honeypot aria-hidden`, input `tabIndex={-1} autoComplete="off"`). It keeps the Turnstile container and the config note text `Add the Turnstile site key in Vercel before enabling this form.`, plus `aria-live="polite"` feedback. The submit `arcade-button` shows `Send message` / `Sending` / `Sent` with the same icons and is disabled when `status === 'sending' || !siteKey`.
  - `SiteFooter`: `© 2026 {personal.shortName}` and `Back to top ↑` (`href="#top"`) on an ink strip with a dither top edge.

- [ ] **Step 7: Final composition** in `App.tsx`, inside `MotionConfig reducedMotion="user"` → `SoundProvider`, in this order:
  - `ClickSparks`, the reading-progress bar (restyle as a 6px oxide bar with an ink top border, class `hud-progress`), `ControllerDock`, `SettingsChip`, `PersistentHud`
  - `<main className="arcade-shell">` containing `TitleScreen`, `ProfileSection`, `InventorySection`, `PartySection`, `QuestLog`, `LevelSelect`, `ContactSection`
  - `SiteFooter`

- [ ] **Step 8: Remove legacy.** Run `git rm -r src/components src/legacy.css`, remove the import from `main.tsx`, delete the temporary `--font-display`/`--font-note` aliases from `src/index.css`, and confirm with `grep -rn "legacy.css\|src/components/" src` that no imports remain. `TopoLayer` and `topo-field.ts` go with the folder.

- [ ] **Step 9: Verify.**
  - Run `npm test && npm run build && npm run lint`.
  - In the dev server (with no Turnstile key in dev, the test key renders), fill the form with valid values and mock the endpoint with `playwright-cli -s=arcade run-code "await page.route('**/api/contact', r => r.fulfill({ status: 200, body: '{}' }))"`. Submit and expect feedback text `Message sent. I’ll get back to you soon!`.
  - Route it to a 500, submit again, and expect the failure text.
  - Screenshots: `t11-contact-desktop.png`, `t11-contact-390.png`, `t11-full-desktop.png` (`--full-page`).

- [ ] **Step 10: Commit.** `git commit -m "feat: add save-point contact feature on MVVM and remove legacy styles"`

---

### Task 12: Whole-site verification, docs, and reviews

**Files:**
- Modify: `D:\PersonalProjects\AGENTS.md` (outside the repo, not committed)
- Modify: `D:\PersonalProjects\PORTFOLIO_CONTENT_GUIDE.md` (outside the repo, not committed)
- Modify: `README.md` (only if it describes the old structure)

- [ ] **Step 1: Run the full browser pass** against `npm run build && npm run preview -- --port 4173 --strictPort`.
  - Desktop 1440×900 and mobile 390×844: full-page screenshots, checking every section in order with no overlap or overflow.
  - Width 360: `scrollWidth <= innerWidth`.
  - Keyboard-only: from page load, Tab reaches the HUD links, Press Start, Resume, Sound, the player card, inventory slots, project cards (Enter opens, Esc closes), and every form field. Focus rings are visible in each screenshot.
  - Reduced motion: no `.title-wipe` cells after Start, no `canvas.click-sparks` in the DOM, and all `[data-reveal]` content has computed `opacity` `1`.
  - Sound: in a new session, `sessionstorage-get arcade-sound` is empty and the menu shows `Sound: Off`. Toggle on, reload, and it shows `Sound: On`. Open a new browser session and it shows `Sound: Off` again.
  - Sparks: clicking a project card still opens its dialog, and typing in the message textarea never spawns particles.

- [ ] **Step 2: Rewrite `D:\PersonalProjects\AGENTS.md`.** Keep its stack, commands, content-ownership, security, and verification sections. Replace "Project intent" and "Design constraints" with the arcade direction:
  - the palette mapping table, the fonts and their tokens, and the section order with ids
  - the game-title-plus-plain-subtitle rule
  - the sound and motion rules
  - the feature-first MVVM layout, with the import rules from Global Constraints
  - the stylesheet path `src/index.css`, with feature CSS beside its views

  Drop the "Projects 03 and 04 placeholders" rule and the `D:\Downloads\Landing Page.png` reference. Use the writing-for-agents skill.

- [ ] **Step 3: Update the content guide's** quick-edit map:
  - copy lives in `lib/portfolio-data.ts` (`personal`, `aboutCopy`, `heroCopy`, `sectionTitles`, `skillGroups`, `party`, `commandCenter`, `education`, `experience`, `projects`)
  - fonts are in `index.html` plus the `--font-*` tokens in `src/index.css`
  - feature styles are at `src/features/<feature>/views/*.css`
  - replace references to `src/App.tsx` copy

- [ ] **Step 4: Run the Copilot review via Paseo.** Create a `copilot/auto` agent in the repo workspace with a read-only brief: review the `arcade-redesign` branch diff against `main` for MVVM boundary violations, accessibility regressions (focus, labels, tap targets, reduced motion), and any change to contact-form security behavior. Report findings only, with no edits. Claude triages the findings, fixes the confirmed ones, and commits.

- [ ] **Step 5: Final gate.** Run `npm test && npm run build && npm run lint && npm audit --omit=dev`. Expected: all pass with no high-severity production findings (Vitest is dev-only).

- [ ] **Step 6: Commit.** `git commit -m "docs: update readme for arcade redesign"` (only if `README.md` changed), then report to Nikolas with the screenshots, ready to merge.

---

## Logo verdicts

Codex researched each brand's guidelines on 2026-12-01 and Claude reviewed the results. **Result: no brand marks ship. Every tile uses a pixel lettermark** (`PartyTile`, Task 4).

| Brand | Finding | Verdict | Source |
| --- | --- | --- | --- |
| Claude (Anthropic) | Recoloring prohibited; materials using the spark need prior approval | name text | https://www.anthropic.com/press-kit |
| OpenAI (ChatGPT / Codex) | Only the supplied black/white Blossom, upright and static; no recolor | name text (for consistency) | https://openai.com/brand/ |
| GitHub Copilot | Recolor and rotation prohibited; prior written permission outside listed uses | name text | https://brand.github.com/brand-identity/copilot |
| Gemini (Google) | Recoloring the icon prohibited; third-party icon use needs approval | name text | https://partnermarketinghub.withgoogle.com/brands/google/branding-guidelines/how-to-show-googles-brand/ |

Fonts: Onest, Jersey 10, Pixelify Sans, Jersey 15, Handjet, and Silkscreen are all SIL OFL 1.1 on Google Fonts.
