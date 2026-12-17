# Arcade redesign — design (v2)

Date: 2026-12-01 · Owner: Nikolas Dalisay · Status: v2 draft for approval · Branch: `arcade-redesign` (Nikolas merges)

Visual reference: `docs/superpowers/prototypes/2026-12-01-arcade-spike.html`. This is the throwaway prototype Nikolas approved ("ITS SO GOOD"). It is not production code, but its look and behavior are the target. Where this spec says "as in the prototype", the prototype's numbers, sprite rows, path points, and colors are the source of truth.

v1 → v2 changes:
- The title screen is pixel art drawn in code.
- Real AI logos return as pixel art.
- A mini pixel Nikolas replaces the card logo.
- A scroll-driven runner strip and a hidden runner game are new.

## Intent

Nikolas wants his one-page portfolio to stop reading as a cream "field journal" and start feeling like a retro arcade game. The front page should feel like standing inside an arcade cabinet looking at its screen.

The visual reference is a pixel-art "portfolio adventure" title screen by another artist (Tegar Aditya, 2024). We adapt its genre, mood, and arcade-cabinet framing in Nikolas's own palette. We do not copy its title text, exact layout, or illustrations.

Below the title screen, a mini pixel version of Nikolas runs along a strip at the bottom of the screen as visitors scroll. He passes through a different area for each section. Clicking him starts a small runner game.

Content additions:
- a section about the AI tools he works with
- Paseo presented as the console that runs them

He also asked for the codebase to move to feature-first MVVM during the rewrite.

The site still has to work as a recruiter-facing portfolio. A visitor who never plays must be able to scroll and read everything.

## Goals

- **Title screen:** pixel art drawn in code, matching the prototype: cabinet interior, bevelled CRT screen, winding dotted path, sprites, joysticks, pixel AI logo tiles, pixel-rendered name, and a Press Start menu.
- **Sections:** every section is restyled as game UI with a game title and a plain-English subtitle.
- **Click interactions:**
  - pixel spark burst wherever you click
  - arcade buttons that press in
  - Press Start screen wipe
  - joysticks that squash and boing
- **Mini Niko:** the site's mark in the navigation and the runner character.
- **Favicon:** a mini pixel arcade cabinet.
- **Runner strip:** the runner strip with per-section zones, smooth dithered zone transitions, terrain height variation, props, and obstacles he auto-jumps.
- **Hidden runner game:** started by clicking/tapping mini Niko or a keyboard-reachable Play button, with a locally saved best score.
- **Sound:** arcade sound effects, muted by default, with a toggle.
- **AI Party section:** Claude, ChatGPT/Codex, GitHub Copilot, Gemini, plus Paseo as the "command center".
- **Code:** feature-first MVVM refactor of `src/`.
- **Docs:** `AGENTS.md` and the external content guide updated.

## Non-goals

- No changes to `api/contact.ts` or the contact form's security behavior.
- No new content beyond the AI Party section and the game-flavored labels. Existing copy in `lib/portfolio-data.ts` stays as written.
- No routing, CMS, database, analytics, or online leaderboard.
- No rewrite of the shadcn primitives in `components/ui/`.

## Anti-goals (failure even if it "works")

- Content gated behind the title screen or the game.
- Pixel fonts used for body copy, or any text that becomes hard to read.
- Sound that plays before the visitor turns it on in this session.
- The runner or game hijacking page keys:
  - Space and the arrow keys scroll the page normally except while a game is actually running.
  - Focus is never trapped.
- A copy of the reference artwork (its title text, exact layout, or illustrations).
- A recreation of the Chrome offline dinosaur game, meaning its T-Rex, cacti, pterodactyls, or look. The runner is an original character and world in the same genre.
- Invented claims about how Nikolas uses each AI tool, or any metrics.
- An autoplay carousel replacing the asymmetric project grid.
- Visible jank:
  - The art loops must not run while offscreen.
  - They must not allocate per frame.

## Constraints (carried from AGENTS.md and the codebase)

- React 19 + TypeScript, standard Vite, Tailwind v4 + authored CSS, Motion for React, shadcn/Base UI. Use npm and keep `package-lock.json`. No second component, state, game, or animation library: all pixel art is plain Canvas 2D.
- `MotionConfig reducedMotion="user"` stays at the root. Every motion effect has a reduced-motion fallback.
- Contact form keeps server-side Zod validation, origin checks, honeypot, Turnstile server verification, hashed-IP rate limiting, strict length limits, and plain-text email. No secrets behind `VITE_`.
- `vercel.json` security headers stay. No new external origins: Google Fonts is already allowed, and canvas and Web Audio need nothing.
- Visible focus states, semantic headings, useful alt text, keyboard-operable dialogs, tap targets ≥ 44px.
- `npm run build`, `npm run lint`, and `npm test` pass. Check desktop and mobile in a browser.

## Approaches considered

**Page concept:**
- A. Restyle only.
- **B. Arcade title screen plus a game-styled scrolling page (chosen).**
- C. Whole site as a game.

**Title-screen art:**
- **A. Pixel art drawn in code at low resolution and scaled up (chosen).** It gives authentic chunky pixels, can animate, and recomposes for phones.
- B. Hand-drawn SVG. It reads flat, and the dither texture is hard.
- C. A generated raster image. It's static, can't recompose for phones, and its pixel grid is uneven.

**Runner:**
- A. Decoration only.
- **B. Decoration plus a hidden game (chosen).**
- C. A full playable stage.

**AI logos:** Codex's research found the four brands' guidelines restrict recoloring, rotating, or using their marks without approval. Nikolas decided to use the real logos anyway, as many portfolios do (nominative use, low practical risk). If a company objects, the tile for that brand switches to a pixel lettermark (`Cl`/`GPT`/`Co`/`Ge`).

## Visual direction

### Palette

These are the UI tokens, with unchanged values:

| Token | Value | Role |
| --- | --- | --- |
| `--paper` / `--paper-raised` / `--paper-deep` | `#eee8d8` / `#f7f1e3` / `#dcd5c4` | screen, panels |
| `--oxide` | `#8b342f` | frame, primary accents |
| `--oxide-dark` | `#632521` | walls, title fill, shadows |
| `--oxide-soft` | `#d5a49a` | highlights |
| `--blue-grey` / `--blue-grey-dark` (new) | `#9dadb3` / `#6f8389` | ceiling, floor, secondary panels |
| `--ink` / `--ink-muted` | `#171817` / `#5f5d57` | outlines, text |

Art-only derived shades are used inside canvases, never as text colors on the page:
- oxide deep `#3f1715`
- blue-grey deep `#4f6268`
- character colors: skin `#deb096` / `#b98a72`, hair `#222221`, dark cloth `#2a2b29`, pants `#2f302e`, mouth `#a8705e`

Blue-grey is never used as text on cream.

### Type

- Body: **Onest**.
- Headings and menus use the tokens `--font-title` (default **Jersey 10**) and `--font-menu` (default **Pixelify Sans**). Pixel faces are never below 14px. Nikolas may still swap the pairing from the specimen; that's a two-line change.
- The hero name is rendered as pixel art from Jersey 10 into a canvas, as in the prototype. The visually hidden `<h1>` text is the full name, `Nikolas Josef P. Dalisay`.
- The old hero sentence ("I'm a full-stack developer and Computer Science student building secure, human-centered products from interface to infrastructure.") is kept word for word in `heroCopy` and shown as the opening line of About.

### Pixel scale

- Title-screen art: one art pixel is 3 CSS px below 1000px viewport width, 4 from 1000px, and 6 from 2000px.
- Runner strip: 2 CSS px below 1000px and 3 from 1000px.
- Canvases use `image-rendering: pixelated`.

## Title screen (as in the prototype)

- **Cabinet interior:**
  - The room is in one-point perspective from the canvas corners to the frame: blue-grey ceiling and floor with depth ribs, oxide-dark walls, ink seams.
  - The floor has oxide ledge bands near the cabinet.
  - The oxide frame ring is lit on top and shadowed on the bottom.
  - The bevel slopes are shaded per side: the top uses oxide-soft and an inner cream lip; the bottom is shadowed.
  - A rounded CRT screen has a cream base, an edge-darkening dither vignette, and faint CSS scanlines.
  - Geometry fractions are as in the prototype's `layout()`, with separate landscape and portrait sets.
- **Screen art:**
  - Two winding dotted paths: Catmull-Rom curves through the prototype's control points, with loops. Each has a solid edge and a checker interior, and a light pulse travels along it.
  - Flower sprites twinkle on 2 frames, and leaf sprites sway 1px.
  - The paths pass behind the title plate.
- **AI tiles:**
  - Four rounded pixel tiles fan out behind the top of the title plate. Each holds the real logo, rasterized at tile resolution and thresholded into pixels.
  - Colors: Claude oxide-soft on oxide-dark; OpenAI ink on blue-grey; Copilot paper-raised on oxide; Gemini paper-raised on blue-grey-dark.
  - They drop in one by one, then bob 1 art pixel. They are `aria-hidden`; the Party section is the accessible listing.
- **Name:**
  - `NIKOLAS` / `DALISAY` rendered from Jersey 10: two-tone fill (oxide top half, oxide-dark bottom), an oxide-soft top-edge highlight, a 1px ink outline, and an oxide-soft drop shadow.
  - It sits on a cream plate with notched pixel corners and an oxide-dark offset shadow.
- **Below the plate:**
  - a `Full-Stack` (boxed) `Developer` ribbon overlapping the plate
  - the credit line `© Nikolas Dalisay 2026` at the top of the screen
- **Menu:**
  - `▶ Press Start` (blue-grey, blinking cursor)
  - a row with `Resume` (download) and `Sound: Off/On`
  - notched pixel borders that press in
- **Joysticks:** two shaded spheres overlapping the bottom bezel (on the floor in portrait). Clicking one squashes it with a damped wobble and plays the `boing` cue. Decorative, `aria-hidden`.
- **HUD navigation:** sits across the ceiling.
  - mini Niko mark (home link)
  - links: About, Skills, AI, Experience, Projects. They are hidden when the frame is narrower than 760px.
  - the `Let's work ↘` CTA
- **Intro:** a CRT power-on effect (a bright line, then the two halves part) when the page loads. After it, the tiles drop in, the plate pops in, and the ribbon and menu step in.
- **Performance:**
  - The static layer (room, frame, bezel, screen base) is computed once per resize into a typed array.
  - The animated layer (path pulse, sprites, joysticks) is composited at about 16 fps.
  - The loop pauses while the title screen is offscreen.
  - Under reduced motion, a single frame is drawn and nothing loops.

## Mini Niko

- **Sprite:** 18×26 art pixels, drawn from Nikolas's photos: messy black hair with top tufts and a straight fringe, big square dark-brown glasses with lens glint, round face with ears, white collared shirt, black tie, dark pants, brown shoes.
- **Poses:** idle, blink (closed-eye lines), runA, runB, jump. The rows and palette are as in the prototype's `HEAD`/`ARMS`/`LEGS`/`NIKO_PAL`.
- **Uses:**
  - **HUD mark:** 2× scale. It blinks every 3.2s and hops on hover or focus.
  - **Runner character.**
  - Mini Niko is **not** the favicon. Nikolas asked for a mini pixel arcade cabinet there (see Architecture → Favicon).
- He replaces `public/assets/logo.webp` everywhere. Leave the file in place; the guide notes it is unused.

## Runner strip (decoration)

- **Placement:**
  - It appears once the title screen is out of view, slides up from the bottom, and is fixed to the viewport bottom. On mobile it sits directly above the controller dock.
  - The page reserves bottom padding equal to its height, so no content is permanently covered.
  - It is `aria-hidden` except for its Play button.
- **Motion:**
  - Scroll distance in either direction drives the world forward. He always runs right.
  - He idles 160ms after scrolling stops.
  - Reduced motion: a static idle scene, with no world movement or auto-jumps.
- **Zones by section:**

  | Section | Zone | Ground | Background (0.5× parallax) | Props | Obstacles |
  | --- | --- | --- | --- | --- | --- |
  | about | Hometown street | cobblestone | rooftops with lit windows | lampposts, bushes, signs | bugs, cones |
  | skills | Item shop | wooden planks | potion shelves | shelves, crate stacks, signs | crates, bugs |
  | party | Server room | metal grate | server racks with blinking LEDs | racks, cables | error blocks, bugs |
  | quests | Campus | grass and dirt | school building and trees | trees, benches, books | books, bugs |
  | projects | Level map | dotted path (like the hero path) | map hills and flags | flags, signposts | locked blocks, bugs |
  | contact | Save point | stone tiles | night-ish dither, stars | torches, save crystals | none (a calm ending) |

- **Zone transitions (Claude's call, refining the prototype):** Niko always ends up in the zone of the section being read.
  - When the section changes, including after a nav jump, the new zone's mark is placed just ahead of him at `world + nikoX + 2·BLEND`.
  - He then **auto-runs** at 0.12 art px/ms until he is past the blend band, even if scrolling stops.
  - The new zone dissolves in through a 72-world-px ordered-dither band covering sky, ground, and background, as in the prototype's `zoneMix`/`pickZone`. There are no hard cuts.
  - Under reduced motion the zone switches instantly.
- **Save point ending:** in the save zone, a single save crystal stands 60 world px after the zone mark. Niko auto-runs up to it and stops beside it (the world stops advancing while Contact is current), and the crystal sparkles.
- **Terrain:** height steps from −2 to +2 art px per 40-px chunk, with 8-px ramps. Niko's feet follow the ground under his center.
- **Obstacles and props:** seeded per chunk from a deterministic hash, so the same world position always looks the same. Obstacle spacing is irregular, with at least one chunk between obstacles.
- **Auto-jump:** a sine arc over 40 world px with peak `min(11, obstacleHeight + 4)`. **In decoration mode he never overlaps an obstacle**, and a test simulates this. The test is authoritative: the arc numbers may be tuned to satisfy it. This widens the prototype's 32 px / `h + 3` arc, which clipped 7-px obstacles by 1 px.
- **Party followers:** after the first time Niko enters the server room, four 8×8 pixel tiles of the AI logos follow behind him for the rest of the visit. They hop with a 1-frame lag each.
- **Size:** the strip is `NIKO_H + 24` art px tall, so his head never clips at the top of a jump.

## Hidden runner game

- **Start:** a click or tap on mini Niko in the strip, or the strip's `Play` button.
  - The button is visually hidden until it receives keyboard focus, then appears as a pixel chip. Its label is `Play the runner mini-game`.
  - Nothing global listens for Space, so the page's Space-to-scroll is untouched.
- **Play:**
  - The world auto-advances at speed v₀, ramping up over time to a cap.
  - Jump with Space, ArrowUp, or W, or by clicking or tapping inside the strip. Jumps use gravity physics with variable height: holding jumps higher, up to a cap.
  - Obstacles are spawned by game RNG from the current zone's obstacle set (the save zone uses bugs and error blocks), with minimum gaps that keep every pattern clearable.
  - Collision uses bounding boxes shrunk by 2 art px.
- **Score:**
  - Score is distance ÷ 10, shown as pixel digits in the strip with the best score.
  - The best score is stored in `localStorage` under `arcade-runner-best`.
  - A new best flashes once.
- **Keys and scrolling:** while running, Space, ArrowUp, and W are captured (`preventDefault`) and page scroll is not blocked otherwise.
- **Game over:**
  - The strip shows `Game over · Space to retry · Esc to exit`.
  - Esc, the strip's close button, or scrolling more than 200px exits back to decoration mode.
- **Pausing:** the game pauses when the tab is hidden or the strip leaves view.
- **Screen readers:** a polite live region announces `Runner game started. Press Space to jump.` and `Game over. Score N. Best M.`
- **Sound cues:** `jump`, `hit`, and `milestone` (every 100 points), only if sound is on.
- **Reduced motion:** the game is unavailable. The Play button is not rendered and clicking Niko does nothing.

## Page structure

The order is unchanged: **title screen → about → skills → AI party → quests (education + experience) → projects → contact**.

| Section | Game title | Plain subtitle | Content |
| --- | --- | --- | --- |
| Title screen | — | — | As above |
| About | Player 1 | About me | The one-line pitch first (moved from the old hero; Claude's call), then the portrait "player select" card, about paragraphs, motto, and stat sheet (email, based in, status) |
| Skills | Inventory | Skills & tools | Skill groups as item-slot grids with labels on hover/focus |
| AI Party | Party | The AI I work with | Four member cards with pixel logo tiles, plus the Paseo command-center banner |
| Quests | Quest Log | Education & experience | Training (education) and Missions (experience) timelines on a dotted trail; "Current quest" badges |
| Projects | Level Select | Projects | Asymmetric grid of stage cards; "Stage briefing" dialogs with Challenge / My role / Approach / Outcome |
| Contact | Save Point | Get in touch | Copy, links, and the form in a "Save slot 01" panel |
| Footer | — | — | `© 2026 Nikolas Dalisay` + `Back to top ↑` |

**Navigation:**
- Desktop: the HUD in the title screen hands off to a persistent HUD bar after scrolling. It has a sound toggle.
- Mobile: a controller-style bottom dock with 7 targets (Home, About, Skills, AI, Quests, Projects, Contact). The runner strip sits above it, and a 44px sound settings chip sits top-right after the hero.

**Player select card:**
- The portrait sits in a pixel frame with a bobbing `P1 ▼` marker.
- Clicking it or pressing Enter selects it: frame flash, hop, sparks, and the `select` cue.
- It is a real button. The portrait keeps its alt text.

### AI Party content (approved by Nikolas 2026-12-01)

| Member | Role tag | Line |
| --- | --- | --- |
| Claude (Claude Code) | Main coder | "My main coding partner, building and refactoring in the terminal." |
| ChatGPT (Codex) | Researcher | "Where I send research: digging through docs and comparing options." |
| GitHub Copilot | Backup | "The backup when I want a second agent on the job." |
| Gemini | Everyday sidekick | "Quick everyday questions and the small stuff." |
| Paseo | Command center | "The agent orchestrator I run my coding agents from: one console for Claude Code, Codex, and Copilot." |

Terminology note under the banner: "Claude Code, Codex, and Copilot CLI are agent harnesses. Paseo sits a level above them as an agent orchestrator."

Tiles use the pixel logos. Paseo gets an original pixel console glyph.

## Interaction and motion

1. **Click sparks:** on a fixed pixel canvas at the title-screen pixel scale, as in the prototype. 12 squares (2–3 art px) in ink, oxide, oxide-dark, blue-grey, and oxide-soft. A 160ms plus-shaped star flash shows at the pointer. Sparks are capped at 60 live particles, are skipped inside form fields and `[data-no-sparks]`, and are absent under reduced motion. The canvas never takes pointer events.
2. **Arcade buttons:** buttons sink into their offset shadow on `:active` / `[data-pressed]`. CSS only.
3. **Press Start wipe:** a 16×10 checker of ink and oxide cells covers the screen in random order (300ms). Then it jumps to `#about`, focuses its heading, and uncovers. It runs once even on double activation. Under reduced motion it jumps and focuses directly.
4. **Joysticks:** squash and boing on click.
5. **Reveals:** section content uses game-flavored reveal effects (pop, type, fade, slots, checkpoint, trail) with hidden states only under `prefers-reduced-motion: no-preference`.
6. **Title idle:** path pulse, sprite twinkle, tile bob, and Start cursor blink. All of these stop under reduced motion.

## Sound

- Synthesized with the Web Audio API (square and triangle oscillators, short envelopes). No files and no dependency.
- **Off at the start of every session.** The toggle lives in the title menu, the desktop HUD, and the mobile settings chip. The preference is kept in `sessionStorage`. The `AudioContext` is created on toggle-on.
- Cues: `start`, `blip`, `spark` (quiet), `select`, `boing`, `open`, `close`, `sent`, `error`, `jump`, `hit`, `milestone`. No hover sounds. Peak gain ≤ 0.12, or ≤ 0.04 for `spark`.

## Architecture: feature-first MVVM

Follows the Alpha React MVVM convention:
- **models:** pure TS with no React. Typed-array pixel work is fine.
- **viewModels:** `use<Feature>ViewModel` hooks own state and actions.
- **views:** render the outputs and do canvas and DOM I/O.

Presentation-only state stays in views.

```
src/
  main.tsx, App.tsx, index.css
  shared/
    models/       pixel (palette RGB, pack, Bayer dither, mix, rounded-rect test),
                  niko-sprite (rows, palette, poses, nikoRows), ai-marks (logo path data + tile colors),
                  sound-cues, sound-preference, sound-engine, sparks, sections
    viewModels/   sound (SoundProvider, useSound)
    hooks/        useActiveSections, useInView
    components/   PixelSprite (sprite rows → canvas at a scale), PixelLogoTile, SoundToggle,
                  ClickSparks, Reveal, SectionHeading
    styles/       arcade.css, reveal.css
  features/
    title-screen/ models: cabinet-geometry, cabinet-layer (static buffer), screen-paths, screen-sprites,
                          knob, pixel-title (mask → styled pixels), start-sequence, wipe
                  viewModels: useTitleScreenViewModel
                  views: TitleScreen, CabinetCanvas, TitleArt, ScreenWipe, title-screen.css
    runner/       models: world (hash, heightAt, zones, zoneMix, chunk props/obstacles, autoJump),
                          zone-art (ground/sky/far renderers), game (state machine, physics, collision, score),
                          best-score (storage adapter)
                  viewModels: useRunnerViewModel (mode, score, best, start/exit/jump)
                  views: RunnerStrip, runner.css
    navigation/   HUD, persistent HUD, controller dock, settings chip
    profile/ inventory/ party/ quest-log/ projects/ contact/   (as in v1)
```

- **Content:** all public content stays in `lib/portfolio-data.ts`, including `party`, `commandCenter`, `sectionTitles`, `heroCopy`, and each section's runner `zone` id.
- **Feature boundaries:** features import each other only through their `index.ts`. Shared code never imports features.
- **Styles:** each feature's CSS sits beside its views. `src/index.css` holds the Tailwind setup, tokens, fonts, and base styles.
- **Favicon (Nikolas's request, 2026-12-01):** a **mini pixel arcade cabinet**:
  - 16×16 art pixels, in the palette: oxide cabinet body with an oxide-dark side, a cream screen with a tiny dotted path or blinking cursor, blue-grey marquee and control-panel trim, two oxide-dark joystick dots, and an ink outline.
  - It must read at 16px.
  - `scripts/build-favicon.mjs` holds the sprite rows. With no dependencies (Node `zlib` PNG encoder), it writes `public/favicon.png` (64×64, nearest-neighbor ×4) and `public/favicon-32.png` (×2).
  - The generated PNGs are committed, and `index.html` links them, replacing the `logo.webp` icon link.

## Docs to update

- `D:\PersonalProjects\AGENTS.md` (outside the repo):
  - arcade direction, palette, fonts and tokens
  - section order and the game-title + plain-subtitle rule
  - sound, motion, and game-key rules
  - MVVM layout and import rules
  - the stylesheet path `src/index.css`
  - the prototype as the visual reference
  - Drop the stale "Projects 03/04 placeholders" rule and the `D:\Downloads\Landing Page.png` reference.
- `D:\PersonalProjects\PORTFOLIO_CONTENT_GUIDE.md`: the new edit map, AI Party content, zones, the mini Niko sprite, regenerating the arcade-cabinet favicon (`node scripts/build-favicon.mjs`), and a note that `logo.webp` is unused.

## Delegation

Claude is the lead. It owns the plan, integration, visual review, and final decisions.
- **Codex (via Paseo):** did the brand and font research.
- **Copilot (via Paseo):** does an independent review pass over the finished branch.
- **Claude subagents:** implement tasks and review each one.

## Verification

- Commands: `npm test`, `npm run build`, `npm run lint`, and `npm audit --omit=dev` if dependencies change.
- Playwright at desktop 1440×900, mobile 390×844, and 360×740:
  - title screen vs the prototype side by side
  - every section
  - the runner through every zone transition
  - the game: start, jump, game over, retry, exit, best-score persistence
  - keyboard-only pass
  - reduced-motion pass
  - sound-off-by-default check
  - Space scrolls the page when no game is running
- Manual MVVM boundary review.

## Left to the builder

- Exact pixel art for the new zones (campus, level map, save point) and their props and obstacles, in the prototype's style and palette
- the Paseo glyph
- game speed and gravity constants, within the "every pattern clearable" rule
- synth parameters
- reveal timings
- the transition from the HUD to the persistent HUD
