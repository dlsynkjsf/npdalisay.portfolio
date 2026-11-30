# Arcade redesign — design

Date: 2026-12-01 · Owner: Nikolas Dalisay · Status: approved 2026-12-01 · Branch: `arcade-redesign` (Nikolas merges)

## Intent

Nikolas wants his one-page portfolio to stop reading as a cream "field journal" and start feeling like a retro arcade title screen: a cabinet frame, chunky pixel type, dithered dot textures, app-icon tiles, and a "Press Start" menu. The visual reference is a pixel-art "portfolio adventure" title screen by another artist (Tegar Aditya, 2024). We take its genre and mood, not its composition, title text, or artwork.

Two content additions ride along: a section about the AI tools he works with, and Paseo presented as the console that runs them. He also asked for the codebase to move to feature-first MVVM while it is being rewritten.

The site still has to work as a recruiter-facing portfolio. A visitor who never "plays" must be able to scroll and read everything.

## Goals

- Hero becomes an arcade title screen inside a cabinet frame.
- Every section is restyled as a piece of game UI, each with a game title and a plain-English subtitle.
- Three click interactions: a pixel spark burst wherever you click, arcade buttons that physically press in, and a screen wipe when "Press Start" is pressed.
- Arcade sound effects, muted by default, with a toggle.
- New AI Party section: Claude, ChatGPT/Codex, GitHub Copilot, Gemini, plus Paseo as the "command center".
- Feature-first MVVM refactor of `src/`.
- `AGENTS.md` and the external content guide updated to describe the new direction.

## Non-goals

- No changes to `api/contact.ts` or the contact form's security behavior.
- No new content beyond the AI Party section. Existing copy in `lib/portfolio-data.ts` stays as written.
- No routing, CMS, database, or analytics.
- No rewrite of the shadcn primitives in `components/ui/`.

## Anti-goals (failure even if it "works")

- Content gated behind the title screen, or any part of the portfolio reachable only through game interaction.
- Pixel fonts used for body copy, or any text that becomes hard to read.
- Sound that plays before the visitor turns it on.
- A copy of the reference artwork: its title text ("Portfolio Adventure"), its exact layout, or its illustrations.
- Invented claims about how Nikolas uses each AI tool, or any metrics.
- An autoplay carousel replacing the asymmetric project grid.

## Constraints (carried from AGENTS.md and the codebase)

- React 19 + TypeScript, standard Vite, Tailwind v4 + authored CSS in `src/index.css`, Motion for React, shadcn/Base UI. npm, keep `package-lock.json`. No second component, state, or animation library.
- `MotionConfig reducedMotion="user"` stays at the root. Every motion effect has a reduced-motion fallback.
- Contact form keeps server-side Zod validation, origin checks, honeypot, Turnstile server verification, hashed-IP rate limiting, strict length limits, plain-text email. No secrets behind `VITE_`.
- `vercel.json` security headers stay. The current CSP already allows Google Fonts. Web Audio needs no CSP change. Any new external origin needs a deliberate CSP update.
- Visible focus states, semantic headings, useful alt text, keyboard-operable dialogs, tap targets ≥ 44px.
- `npm run build` and `npm run lint` pass. Check desktop and mobile in a browser.

## Approaches considered

- **A. Restyle only:** new palette, fonts, and textures on the existing layout. Lowest risk, but it doesn't feel like a game.
- **B. Arcade title-screen hero plus game-styled scrolling page (chosen):** the hero becomes the title screen and each section becomes game UI. Everything stays readable by scrolling.
- **C. The whole site is a game:** a gated title screen and menu-driven screens. It's the most immersive, but recruiters can't skim it, it's bad for SEO and accessibility, and it's the most work.

Nikolas picked **B**.

## Visual direction

### Palette: arcade structure, current colors

Nikolas asked to keep his existing colors rather than adopt the reference's mustard and teal. The reference's roles map onto the existing tokens:

| Reference role | Token | Value |
| --- | --- | --- |
| Mustard screen | `--paper` / `--paper-raised` | `#eee8d8` / `#f7f1e3` |
| Burnt-orange frame | `--oxide` | `#8b342f` |
| Wine/maroon outer cabinet | `--oxide-dark` | `#632521` |
| Light-orange highlights | `--oxide-soft` | `#d5a49a` |
| Teal panels | `--blue-grey` (+ one darker derived shade for bevels) | `#9dadb3` |
| Outlines and ink | `--ink` | `#171817` |
| Page surround | `--ink` with a dither texture | |

Blue-grey is never used as text on cream because it fails contrast. Oxide on cream (≈6:1) is fine for text.

### Type

- Body: **Onest** (Google Fonts, OFL), Nikolas's choice.
- Titles and headings use the `--font-title` token. Menus, buttons, ribbons, and HUD labels use `--font-menu`. Pixel faces are never used below 14px. Both are Google Fonts pixel faces chosen from the specimen at `D:\PersonalProjects\tmp\arcade-fonts\specimen.html`. **Default until Nikolas picks:** Jersey 10 (title) + Pixelify Sans (menu). Swapping the pairing changes only the font request in `index.html` and the two tokens.
- Drop DM Sans, Barlow Condensed, and Caveat from the font request.

### Texture and surfaces

- Dithered dot patterns (checkerboard and ordered dither) are built with CSS gradients or tiny SVG data URIs. The CSP already allows `data:` images.
- A meandering dotted "pixel trail" decorates the hero screen and links the Quest Log entries.
- Panels have hard pixel corners (stepped `clip-path` or layered borders) and the existing hard offset shadows.
- Faint static scanlines on the hero screen only. No flicker.
- The topographic canvas (`TopoLayer`, `topo-field.ts`) is retired.

## Page structure

The order stays the same, with the new AI Party inserted after skills: **hero → about → skills → AI party → education → experience → projects → contact**.

```
┌─ CABINET FRAME (oxide / oxide-dark / blue-grey bevels) ──────┐
│  ┌─ SCREEN (cream, dither, scanlines, pixel trail) ───────┐  │
│  │   [Cl][GPT][Co][Ge]   ← tilted letter tiles   │  │
│  │   NIKOLAS DALISAY            ← big pixel display type  │  │
│  │   ⟨ FULL-STACK DEVELOPER ⟩   ← pixel ribbon            │  │
│  │   ▶ PRESS START                                        │  │
│  │     RESUME                                             │  │
│  │     SOUND: OFF                                         │  │
│  └────────────────────────────────────────────────────────┘  │
│        (●)                                  (●)  ← knobs      │
└──────────────────────────────────────────────────────────────┘
```

| Section | Game title | Plain subtitle | Content |
| --- | --- | --- | --- |
| Hero | Title screen | — | Name, role, hero sentence (kept), menu: Press Start, Resume download, Sound toggle |
| About | Player 1 | About me | Portrait as a "player select" card, about paragraphs, motto "Define, align, streamline, refine.", stats: email, based in, status |
| Skills | Inventory | Skills & tools | Four skill groups as grids of item slots, label on hover/focus (as today) |
| AI Party | Party | The AI I work with | Four member cards + Paseo command-center banner (below) |
| Education | Quest log: Training | Education | Timeline on the pixel trail, checkpoint markers |
| Experience | Quest log: Missions | Experience | Same treatment. "Present" items get a "Current quest" badge |
| Projects | Level select | Projects | Asymmetric grid kept. Cards read as stages ("Stage 01"). Dialog is a "Stage briefing" with the plain labels Challenge / My role / Approach / Outcome |
| Contact | Save point | Get in touch | Copy, email, links, and form in a pixel panel |
| Footer | — | — | "© 2026 Nikolas Dalisay" + "Back to top ↑" |

Navigation:
- **Desktop** keeps the hero-nav → persistent-nav handoff, restyled as a game HUD bar with a sound toggle and links About · Skills · AI · Experience · Projects · "Let's work" CTA.
- **Mobile** keeps the bottom dock, restyled as a controller bar, with an AI item added (7 targets, each ≥ 44px). The sound toggle is not in the dock. On mobile it lives in the hero menu, plus a 44px "settings" chip fixed in the top-right corner once the hero scrolls away, like a game's pause button. This way sound can always be turned off without crowding the dock (Claude's call).

### AI Party content (drafted from Nikolas's own words; approved by Nikolas 2026-12-01)

| Member | Role tag (his words) | Draft line |
| --- | --- | --- |
| Claude (Claude Code) | Main coder | "My main coding partner, building and refactoring in the terminal." |
| ChatGPT (Codex) | Researcher | "Where I send research: digging through docs and comparing options." |
| GitHub Copilot | Backup | "The backup when I want a second agent on the job." |
| Gemini | Everyday sidekick | "Quick everyday questions and the small stuff." |
| Paseo | Command center | "The agent orchestrator I run my coding agents from: one console for Claude Code, Codex, and Copilot." |

Terminology (this is how the copy explains it): Claude Code, Codex, and Copilot CLI are **agent harnesses**. Paseo, like T3 Code, sits a level above them as an **agent orchestrator**.

**Tiles use pixel letters, not brand logos (decided 2026-12-01 after Codex's research).** The brand rules work out like this:
- Anthropic, GitHub, and Google require prior approval to use their marks.
- GitHub forbids rotating its mark.
- OpenAI allows only its supplied black/white Blossom, upright and static.
- Recoloring any of them to the palette is prohibited.

The approved fallback ("name in pixel type") therefore applies. For one consistent look it applies to every tile: each tile shows a short pixel lettermark in `--font-title`, in the spirit of the reference's "Ai / Ps / Id / C" tiles. The lettermarks are Claude `Cl`, ChatGPT `GPT`, GitHub Copilot `Co`, Gemini `Ge`, Paseo `Pa`. Full product names always appear in text next to them in the Party section. No brand SVGs ship.

## Interaction and motion

1. **Click sparks.** A single fixed, `pointer-events: none` overlay. Each `pointerdown` spawns a small burst of square pixels (palette colors) at the pointer. Bursts are capped, skipped inside text inputs and textareas, and disabled under reduced motion.
2. **Arcade buttons.** All primary controls (menu items, `.button`, nav CTA, project cards, dock items) sink into their offset shadow on `:active` / `data-pressed` with a short spring back. CSS only.
3. **Press Start wipe.** Pressing Start plays a pixel-dissolve or iris wipe across the viewport (~600ms), then moves to `#about` and focuses its heading. With reduced motion, it jumps straight to `#about` and focuses the heading. It works from the keyboard and never blocks scrolling.
4. **Reveals.** The existing `Reveal` vocabulary is renamed to game verbs (e.g. stamp → "pop-in", rail → "trail draw") with the same timing discipline and reduced-motion handling.
5. **Hero idle.** The icon tiles bob slightly and the Start cursor blinks. Both stop under reduced motion.
6. **Player select card (replaces the lanyard swing; Nikolas allowed the swap).** The portrait sits in a pixel frame with a bobbing "P1 ▼" marker above it. Hovering or focusing cycles the frame highlight. A click, tap, or Enter "selects" the player: a frame flash, a short hop, a spark burst, and a select blip if sound is on. It is a focusable button with an accessible label. Under reduced motion it just shows a static highlight. The old `useBadgeSwing` hook is removed.

## Sound

- Synthesized with the Web Audio API (square/triangle oscillators, short envelopes). No audio files and no dependency.
- **Off by default, every visit.** Toggled from the hero menu ("Sound: Off/On"), the desktop HUD, and the mobile settings chip. The preference is kept in `sessionStorage`, so it survives a reload but a new visit always starts muted. Nothing plays unless the visitor turned sound on during this session (Claude's call, to honor the "no sound before opt-in" anti-goal). The `AudioContext` is created on toggle-on, which is a user gesture.
- Cues: Start jingle, button blip, spark tick (quiet), dialog open/close, form-sent jingle, form-error buzz. No hover sounds.
- Volume stays low and consistent. Sound is independent of reduced motion.

## Architecture: feature-first MVVM

Follows the Alpha React MVVM convention: models (pure TS, no React), viewModels (`use<Feature>ViewModel` hooks own state and actions), and views (render outputs and call actions). Presentation-only state (hover, dialog open, animation) stays in views.

```
src/
  main.tsx, App.tsx, index.css
  features/
    title-screen/   views/ (TitleScreen, Cabinet, IconTiles)  viewModels/useTitleScreenViewModel (start → wipe → navigate)
    profile/        views/ (ProfileSection, PlayerCard)  models/ (about-copy emphasis parsing)
    inventory/      views/ (InventorySection)  models/skill-icons
    party/          views/ (PartySection)  models/ (party types + icons)
    quest-log/      views/ (QuestLog for education + experience)
    projects/       views/ (LevelSelect, StageCard, StageBriefing)  models/ (project presentation helpers)
    contact/        models/ (contact-api: request/response contract + fetch; turnstile: script loader adapter)
                    viewModels/useContactFormViewModel  views/ (ContactSection, ContactForm)
    navigation/     views/ (HudNav, ControllerDock)
  shared/
    viewModels/     sound (SoundProvider + useSound: preference, persistence, cue playback)
    models/         sound-synth (pure Web Audio cue definitions)
    hooks/          useActiveSections, useBadgeSwing
    components/     Reveal, SectionHeading, ArcadeButton, PixelPanel, ClickSparks, ScreenWipe
```

Each feature exposes an `index.ts`. `App.tsx` imports features only through those entry points. Shared code never imports features.

**Content source (builder's note, Claude's call):** all public content, including the new `party` list, stays in `lib/portfolio-data.ts`. Nikolas edits content in one place, and the external content guide points there. Feature models import from it and add types and helpers. They don't duplicate it.

`components/ui/` stays where shadcn puts it. Update the `lint` script's file list if paths change.

**Where styles live (Claude's call):** `src/index.css` keeps the Tailwind setup, tokens, base styles, fonts, and shared textures. Shared primitives get CSS files in `src/shared/styles/`. Each feature owns a CSS file next to its views (e.g. `features/party/views/party.css`), imported by that feature's top-level view. Use Tailwind utilities for simple layout where they read cleanly. Keep authored CSS for pixel art, clip-paths, and dither textures, which utilities express poorly. The existing 2,700-line stylesheet is retired as each feature is rebuilt. Splitting the CSS this way also lets parallel agents work without colliding in one file.

## Docs to update

- `AGENTS.md`: replace the "field journal" intent and design constraints with the arcade direction, the palette mapping, the new section order, the sound and motion rules, and the MVVM architecture. Fix the stylesheet path (`src/index.css`, not `app/globals.css`). Remove the stale "Projects 03 and 04 are placeholders" rule, since both now have real content.
- `D:\PersonalProjects\PORTFOLIO_CONTENT_GUIDE.md`: update the edit map to the new file locations and add the AI Party content.

## Delegation (Claude's call, within Nikolas's go-ahead)

Claude is the lead. It owns the plan, integration, and final decisions. Codex and Copilot contribute scoped tasks and reviews whose results Claude checks before they land.

- **Claude subagents:** parallel implementation of independent feature views once the shared tokens, primitives, and sound provider land.
- **Codex (via Paseo), the researcher:** researched the brand-usage rules for the Claude, OpenAI, GitHub Copilot, and Gemini marks and confirmed the font licenses (done 2026-12-01; this led to lettermark tiles).
- **Copilot (via Paseo), the backup:** an independent review pass over the finished branch (MVVM boundaries, accessibility, reduced motion).

## Verification

`npm run build`, `npm run lint`, `npm audit --omit=dev` (if dependencies change), Playwright screenshots at desktop (1440) and mobile (390) for every section, a keyboard-only pass (Start, menu, dialogs, form), a reduced-motion pass, and a sound-off-by-default check. Do a manual MVVM boundary review: no React in models, no fetch in views, no feature deep imports, no shared→feature imports.

## Left to the builder

Exact pixel art for the cabinet, tiles, knobs, and glyphs; spacing and breakpoints; particle counts and colors; wipe style (dissolve vs iris); synth parameters; renamed reveal effects; and how the cabinet recomposes on mobile, as long as the title screen, the name, and the Start and Resume actions stay above the fold.
