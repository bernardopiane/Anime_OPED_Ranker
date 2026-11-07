# Homepage Screenshot Fidelity — Short Design

Date: 2026-11-03
Status: Shipped (1c44e7b, 7118e87, 6ecd42d — 2026-11-06/07)

## Intent

Make the start screen (homepage) match the provided mockup at
`docs/superpowers/specs/` reference (Discord image, "Anime OP/ED RANKER"
tournament layout) while keeping every working behavior intact.

## Goals

- Same typography, color accents (coral / cyan / purple), card chrome, and
  component styling as the mockup for the whole start screen: topbar,
  hero, control card, Twitch card, roster card, steps strip, footer.
- All labels/copy per mockup: "Shuffle Seed Order" + ENABLED pill,
  "Single Elim" / "Est. Duels · N Matches" stats, "Current Seed Roster"
  with numbered rank squares + "Seed #N" pills, steps
  "01. Load Playlist / 02. Duel Arena / 03. Standings & Crown",
  "● Bracket Engine v2.4" hero chip, "Twitch Live" topbar chip,
  "NOT CONNECTED" status pill on the Twitch card.

## Non-goals

- No structural rework of other screens (duel, lists, modal).
- No new dependencies; tokens.css / styles.css / index.html / app.js only.
- No aesthetic redesign beyond the mockup — it is the specification.

## Anti-goals

- No fake data: the mockup's "4 Contenders / 3 Matches", the seeded
  anime names, and the "1 Side A 58% / 42% Side B" tally bar are
  illustrative. Live counts and roster content stay dynamic.

## Explicit exclusion (user decision)

- The Side A / Side B tally bar is NOT added to the Twitch card, at rest
  or when connected. The Twitch card head gets the status pill instead.

## Decisions already made

- Dynamic values stay dynamic: entries count, est. duels count ("N
  Matches" derived from current tournament math), roster entries and
  seeds 1–4 shown from whichever list is active (not hardcoded anime).
- Second hero chip replaces the current active-list badge: the active
  list name stays visible but moves into the roster-card footer line
  area if it would otherwise be lost ("Starter list" info is preserved).
- The shuffle ENABLED pill state derives from the existing `#shuffle`
  checkbox (enabled/disabled), not static.
- "Est. Duels" label: current "Rounds" stat is relabeled; the app already
  computes the number shown there.
- Keyboard Enter keycap stays on the Start button (mockup shows
  "[ENTER]"; current keycap style restyled to match).

## What's left to the builder

- Exact spacing/size values not visible in the mockup: use existing
  spacing tokens; eyeball fidelity against the image.
- Small icon swaps in step kickers (clipboard / crossed-swords / trophy)
  as inline SVG matching the mockup's stroke style.
- Tests: update copy-dependent tests (start-screen, topbar, styles) and
  add assertions pinning the new labels and the roster seed-pill chrome.

## Size

Small change: one screen, CSS + copy + minor markup + small app.js
render tweaks. Short design doc (this file).
