# Obsidian Arena — app-wide redesign

2026-10-31 · proposed

## Intent

Move the whole app — Start, Lists, Arena (duel), Results, dialogs, and the
streamer / playlist / library tools — from the paper-and-duotone Versus system to
the dark esports tournament system in the redesign directive. The ranking engine,
storage, sharing, chat client, and player adapters stay frozen; this is a token,
type, and container change around them.

The reason: one tournament-broadcast identity from the first screen to the podium,
with the duel as its loudest expression. A viewer should never feel the app change
worlds between Start and Arena.

## Goals

- Every screen sits on the obsidian canvas: `#0a0e16` page, `#0f131c` containers,
  `#181c24` cards, `rgba(255,255,255,.10)` rules.
- One duotone everywhere: side A neon coral `#ff4655`, side B electric cyan
  `#00f2fe`; white `#f8fafc` titles, slate `#94a3b8` meta.
- The duel becomes the directive's blueprint: header bar, sentiment strip, two
  contender cards, bottom dock.
- Every existing behaviour survives: picks, undo, mute, restart, scrub, pause and
  exit, volume, chat voting, preview, share, library editing.

## Non-goals

- No Bracket, Standings, or Match Log screens, tabs, or routes.
- No invented data: no "Match X of Y", resolution / fps chips, "Sync A/B", or
  "Exit Tournament" separate from the real Pause & exit.
- No per-side gain slider: the engine has one master volume plus per-side mute, so
  the dock keeps Master volume; the directive's "audio balance" is not simulated.
- No new fonts, icon sets, dependencies, back end, or storage changes.

## Approaches considered

- **A — remap the tokens, restyle only hardcoded rules (chosen).** Rewrite the
  values in `tokens.css` under the existing names, then touch the handful of rules
  that hardcode colours or the old surfaces. Small diff, one system, every screen
  moves together.
- **B — a parallel esports token layer.** New names, every rule opts in. Cleaner
  semantics, but two systems to maintain and a much larger diff for the same
  pixels.
- **C — scope the palette to the duel only.** Rejected by the request: app-wide.

## Palette

Dark (default):

| Token | Value |
| --- | --- |
| `--color-paper` | `#0a0e16` |
| `--color-paper-2` | `#0f131c` |
| `--color-paper-3` | `#181c24` |
| `--color-rule` / strong | `#232936` / `#3a4252` |
| `--color-muted` / ink-soft / ink | `#94a3b8` / `#cbd5e1` / `#f8fafc` |
| `--color-accent` / team A | `#ff4655` (strong `#ff6b77`, soft `rgba(255,70,85,.15)`) |
| `--color-team-b` | `#00f2fe` (strong `#66f7ff`, soft `rgba(0,242,254,.15)`) |
| team ink | `#0a0e16` on both solids |
| `--color-media` | `#05070b` |

Gold stays for the results podium, retuned to sit on obsidian.

Light theme is kept (the mock shows a sun control, and the toggle is a shipped
feature) and becomes the daylight arena: `#f8fafc` page, `#ffffff` cards,
`#0a0e16` text, the same coral/cyan fills, with team *text* darkened to
`#c81e2e` / `#00707c` so small labels still clear 4.5:1 on white. **My call.**

## Duel structure

```
header.arena-head      brand · Tournament mode · Round N of M · ladder · Lists · chat chip
div.arena-bar          !1 %  [split bar]  % !2   · total votes            (chat only)
main#panels            panel A (coral)   · VS ·   panel B (cyan)
footer.match-footer    Undo Z · Clear votes · Preview · Pause & exit · Master volume · hint
```

Per card: entry chip + optional chat badge, title `h2`, player stage, scrub,
transport row (play, muted/unmuted, restart), then the full-width vote CTA in the
team colour with near-black ink and its `or press ← / →` hint. The VS medallion
stays between the cards.

Omitted from the mock, per the honesty rule: Bracket / Standings / Match Log tabs,
"Bracket view", "Exit tournament", "Sync A/B", "Match X of Y", "1080p 60FPS",
"Round of 32 · BO1", and the "DUEL 07" plate. Round is real (`Round N of M`),
the tally is real, the chat chip is real, and Lists opens the real library screen.

## Engine contract (untouched)

`renderPanel`, `renderMatch`, `attachAdapter`, native and YouTube adapters,
`toggleMute`, restart, scrub, `pickWinner`, `undo`, keyboard `←` / `→` / `Z` / `U` /
`Esc`, chat poll, sentiment update, `updateVoteVisibility`, library and share
functions, and every element id they query. Only containers, class styling, and the
header/dock markup change; the player stage keeps the flexible, letterboxed frame
required by the 100dvh arena instead of a fixed 16:9 box that would overflow short
laptops.

## Constraints and checks

- `#match-screen` keeps its 100dvh floor; no horizontal overflow at 320–1440.
- Coral and cyan solids always use near-black ink; white titles only on dark
  surfaces; slate meta ≥ 4.5:1 on its own surface in both themes.
- Chat-dependent chrome stays hidden until the chat is active.
- Tests: keep the engine and layout contracts, update the duel structure
  assertions deliberately, add palette and no-invented-chrome assertions.
- `design.md` is rewritten for the new system, not patched around it.

## Verification

`node --check` and `node --test`; browser pass on Start → Arena → pick / undo /
mute / restart / pause → Preview → Results → Lists → share; keyboard shortcuts;
chat chrome with a forced active state; light and dark; widths 320 / 375 / 768 /
1440; contrast measured on the new chips and buttons.
