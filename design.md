# Design system — Anime OP/ED Ranker

Locked by the 2026-10 Obsidian Arena pass, which supersedes the earlier "Versus"
paper system. This document is the source of truth for every screen. New screens must
reuse these tokens, shapes, motion, and voice rather than inventing new ones.

## Brief

- **What it is:** a head-to-head duel app that turns a list of anime openings and
  endings into a personal ranking.
- **Who it's for:** anime fans ranking OP/EDs, and the friends they share a ranking
  with.
- **Tone:** a dark esports broadcast — confident, loud at the right moments, never
  corporate or generic.
- **Audience action per screen:** Start → begin or resume a ranking. Duel → pick a
  winner. Results → read, copy, or download the finished ranking. Library → manage,
  edit, share, or activate a list.

## Theme — "Obsidian Arena" (custom, dual light/dark)

A dark-first esports system: an obsidian stage, one coral contender, one cyan
contender, white titles, slate meta. It runs offline with system fonts only, so
colour, shape, and motion carry the personality.

The core idea is **two sides of a duel, colour-coded for instant recognition**:

- **Team A / accent — neon coral** (`#ff4655`). The primary action colour, the left
  card, and the `←` keycap.
- **Team B — electric cyan** (`#00f2fe`). The right card and the `→` keycap.
- **Ground — obsidian** (`#0a0e16` base, `#0f131c` containers, `#181c24` cards).

The two solids are near-complementary and both take near-black ink, so the diptych
separates at a glance and every label stays readable. Gold survives only as the
Results reveal world.

Axes: **dark-first, light as a daylight variant** · **system-native type** ·
**chromatic-duotone (coral ↔ cyan)**.

### Palette tokens (`tokens.css`)

| token | dark (default) | light |
| --- | --- | --- |
| `--color-paper` | `#0a0e16` | `#f7f9fc` |
| `--color-paper-2` | `#0f131c` | `#fbfcfe` |
| `--color-paper-3` | `#181c24` | `#eef2f7` |
| `--color-rule` | `#232936` | `#dbe3ee` |
| `--color-rule-strong` | `#3a4252` | `#94a3b8` |
| `--color-neutral` | `#6a7486` | `#6a7486` |
| `--color-muted` | `#94a3b8` | `#475569` |
| `--color-ink-soft` | `#cbd5e1` | `#334155` |
| `--color-ink` | `#f7f9fc` | `#0a0e16` |
| `--color-accent` / team A | `#ff4655` | `#c81e2e` |
| `--color-team-a-fill` | `#ff4655` | `#ff4655` |
| `--color-team-b` | `#00f2fe` | `#00707c` |
| `--color-team-b-fill` | `#00f2fe` | `#00f2fe` |
| `--color-team-a-ink` / `-b-ink` | `#0a0e16` | `#0a0e16` |
| `--color-accent-ink` | `#0a0e16` | `#fffdfd` |
| `--color-media` | `#05070b` | `#05070b` |
| `--color-champion` | `#f6c96b` | `#d4a02a` |
| `--color-stage` | `#0b0f18` | `#fff8e7` |

Each team has three related tokens: a **text tone** (`--color-team-a` /
`-b`, deepened on light surfaces), a **solid fill** (`--color-team-a-fill` /
`-b-fill`, the neon used by vote buttons, chips, and the sentiment bar), and a **glow**
(`rgba(...)` at 22–28%) used by card hover and focus rings. Panels remap the whole
`--team*` family per side, so one rule styles both.

Semantic tokens (`--danger*`, `--crown-*`, `--shadow-*`) follow the same axis. The
**champion family** (`--color-champion`, `-strong`, `-soft`, `-ink`, `-text`, plus
`--color-stage`) is gold used only by Results. It is a fill
(`--color-champion` + `--color-champion-ink` text) and a text tone
(`--color-champion-text`, ≥ 4.5:1 on paper); never gold body text on gold fill.

Contrast targets: body ink ≥ 4.5:1 on paper, team text ≥ 4.5:1 on paper, and
team-ink (`#0a0e16`) ≥ 4.5:1 on every team fill (coral 5.8:1, cyan 13.9:1). The light
theme deepens team text to `#c81e2e` / `#00707c` while keeping neon fills for the
buttons, so the daylight variant never washes out a label.

## Type

System stacks only — no web fonts (offline constraint, documented exception).

- **Display:** `system-ui` (heavy weight, tight tracking).
- **Body:** `system-ui`.
- **Outlier:** `ui-monospace` — the round counter, ladder figures, keycaps, the `VS`
  mark, rank numerals, the `!1` / `!2` commands, and code (tabular figures). It is never
  the label, caption, or chip face.

Broadcast feel comes from **strong weight, mono numerals, and the duotone colour**, not
from capitals or tracking: every label, caption, chip, table head and nav link sets in
the body face, one step smaller, sentence case, untracked. Uppercase survives only in
the wordmark and in controls (which may track up to 0.04em because the display itself is
uppercase).

## Shape

- Cards, panels, and the arena header/dock: `--radius-xl` (16px).
- Media stages, buttons, inputs: `--radius-md` (12px).
- Keycaps, badges, rungs: `--radius-sm` (8px); status chips and the theme toggle stay
  pill-shaped.
- Every interactive control keeps a **44×44 CSS-px hit target**, including the
  compact panel controls and the editor's row actions. Repetitive list actions and
  editor controls carry contextual `aria-label`s for screen readers.
- Contender cards carry a **2px team top rail**, a soft team-tinted top wash, a
  1px `--color-rule` border, and a team glow on hover/focus. The Start setup card and
  the Twitch card are the exceptions: a 3px gradient rail from `--color-accent`
  through `--color-accent-strong` to `--color-team-b` (coral → cyan), no wash — they
  are control surfaces, not contestants.

## Macrostructures

- **Start — Fight Card:** a hero (a kicker plus a live active-list badge over the
  uppercase wordmark, one line of voice, and a client-side privacy card) above a
  **7 / 5 bento grid**. The wordmark sets on **one line** once the hero splits into a
  row at 75em, scaling with its own column so it never wraps or crowds the privacy
  card. The main column holds the setup card;
  the side column holds the Twitch card and a real **Current roster** preview. The
  setup card carries the gradient rail, a **status pill** (dot + text: ready / error),
  a config strip (shuffle + CSV picker), one **Start** / **Resume** primary with an
  `[Enter]` keycap, a secondary **Lists** / **Reset** row, and a 3-up metrics strip
  (real entries, "Head-to-head", real rounds). On phones the order flips to the
  action first: pitch, then the setup column with **Start** leading the card, then
  the privacy note, the streamer tools and the roster; the decorative badges drop
  and the pitch sets at body size so the primary action lands in the first screen. A three-step **how it works** strip and
  the statement footer close the screen. Nothing on the screen invents data: the
  roster is the first five real items, and the counts come from the active list.
- **Duel — Split Arena:** an **arena head** across the top, a **sentiment bar**, a
  diptych of two contender cards, and a cockpit dock. The head is a `--color-paper-2`
  surface with `--color-rule`, `--radius-xl`, and the card shadow:
  an **OP/ED Ranker** wordmark over a coral **Tournament mode** kicker,
  an accent **Duel**
  pill, the real **Round N of M** in mono tabular figures, a round ladder, the chat
  chip, and a **Lists** shortcut into the real library. The sentiment bar below it
  carries the chat legend and the split tally, and only appears while chat is active.
  Each contender card carries an `Entry A` / `Entry B` team chip, an optional
  **Chat vote !1 / !2** hint, a large `h2` title, a media stage with a real playback
  state badge, compact play / mute / restart controls, and a full-width solid
  **Vote entry A / B** button with its command and `←` / `→` hint. A split-ring `VS`
  medallion separates the cards — `V` in coral, `S` in cyan. The dock is the cockpit:
  **Undo pick `Z`**, **Clear votes** (chat only), **Preview ranking**,
  **Pause & exit**, **Master volume**, and the interaction hint. It never invents a
  match count — only the round is known up front.
- **Results — Awards Stage:** a heading over a spotlighted gold stage; the
  three-step podium stands on it (2nd left / 1st centre / 3rd right), then the
  index-first **Full ranking** board. This is the one screen that leaves the duel's
  coral/cyan duotone for a gold "reveal" world — see below.

### Results — the reveal world

The payoff diverges from the duel on purpose. It is its own contained world, now lit
on the obsidian ground:

- **Stage:** a `--color-stage` panel lit by two stacked `--color-champion` spotlights
  (a wide cone plus a tight core) with a bottom floor-glow, a masked dot field, a
  `--color-rule-strong` border, and a champion-tinted inset top edge.
- **Podium:** unchanged behaviour (top three, crowns, thumbnails). Each slot remaps
  `--medal` / `--medal-text` — `--crown-gold` (champion), `--crown-silver`,
  `--crown-bronze`. The 1st slot's crown and figure are larger, its figure carries a
  gold ring + glow, and its stand wears a `--color-champion` top rail. Stands are
  step blocks whose rank numeral uses `--color-champion-text` for the champion.
  Place labels: **Champion / Runner-up / Third place**.
- **Board:** an `h2` `Full ranking` rule, then rows with pill rank chips. Row 1 gets a
  `--color-champion` tint and a filled gold chip; ranks 2–3 take silver/bronze chip
  borders.
- **Actions:** centred; **Play again** is the gold `--color-champion` primary, Copy and
  Download CSV stay outlined chips.

## Lists — the library world

The library is the app's **Collection Manager** — a workroom next to the duel, not a
third arena. It uses the same obsidian ground, card surfaces, rules, and coral action
as the Start screen; no new colours, fonts, or motion are introduced.

- **Macro — Head row + hero:** a crumb row — a quiet **← Back to Arena** chip and a
  muted `/ Collection Manager` label on the left, **Import code** / **New list**
  (filled accent) on the right. Below it, a **Lists & video pools** hero panel on
  `--color-paper-2` (`--radius-lg`) with a coral→cyan gradient rail, one line of voice
  ("Build a YouTube ranking list, reuse it, or share it as one code."), and a live mono
  stats line — `N Custom Lists · M Tracks · Active: <name>` — with cyan numbers and the
  active name in coral. The starter list is excluded from both counts and never shows
  a timestamp.
- **Playlist tool:** the bookmarklet card lives here (it left the Start screen), at the
  top of the panel. Same `playlist-tool` disclosure as before — all ids and behaviour
  untouched — restyled as a collapsible tool card with an icon, a title/summary line,
  and a chevron.
- **Filter bar:** a real search field (**Search lists…**, name-only) beside a real
  sort select — **Recently edited** (default), **Name (A to Z)**, **Track count**. Search
  and sort compose, apply live over the whole library (including the starter card),
  and reset whenever the page is opened. An empty result shows `--color-paper-3`
  dashed empty state, no fake "no lists yet" cheerleading.
- **List card:** a `--color-paper-3` surface with a `--color-rule` border,
  `--radius-lg`, and a 2px inside rail — coral for the active list, neutral for the
  starter. Anatomy, top to bottom: a pill chip (**Active in tournament**
  coral on `--color-accent-soft` / **Starter** neutral / **Not active** outlined), the
  list name (`--text-md`, wraps anywhere), and the meta line — mono `N tracks`, plus
  `· Edited 3h ago` with a real store-backed `updatedAt` ("just now" / minutes /
  hours / days; no timestamp is shown before the list's first edit). The active card
  adds a soft coral glow and a 2px hover lift.
- **Card actions:** a primary row — active lists carry **Resume** / **Duel** (to the
  arena) plus **Edit**; inactive lists carry **Use** (filled accent) plus **Edit** —
  and a right-aligned row of square icon buttons with `aria-label`s: **Share**,
  **Duplicate** (or **Duplicate to edit** for the starter), and **Delete**
  (`--color-danger` on hover; the starter offers no Delete). Custom-only metadata is
  refused by design: no "Local Storage" / "YouTube Sync" labels, no cache size, no
  "Backup All", no "Ready to Import" chip, no per-list type icons.
- **Timestamps are real:** every content edit (rename, add, remove, move, retitle,
  URL change), import, duplicate, and new-list creation stamps `updatedAt` at load
  time in `Date.now()`; switching lists alone does not. Lists saved before the field
  existed keep working and simply show no "Edited …" text until their first edit.
- **Editor:** the same panel, swapped in place: toolbar with **Back to library**,
  **Duplicate**, and a mono video count, then the name field (capped at 32rem), the
  add-video form (URL + optional title, separated by rules above and below), and the
  numbered rows. Each row is a grid of a pill counter, two stacked fields, and a
  wrapped action group (up/down/remove); at ≤ 560px the actions drop under the fields
  and the panel padding tightens. The starter editor renders read-only: name and
  rows are disabled, the add form is hidden, and the status line explains **Duplicate
  to edit**.
- **Status line:** `role="status"` `aria-live="polite"` under the toolbar, sharing
  `--text-sm` / `--color-muted`; validation and structural warnings switch to
  `--color-danger`. Messages are terse and in-voice: "Title saved.", "Video removed.",
  "That video is already in this list.", "Link updated. The ranking was reset."
- **Share modal:** reuses the dialog shell at `min(42rem, 100%)`. Two `list-code-block`
  sections divided by a rule: export on top (mono, read-only textarea showing the
  `oped1:` code, note naming the list and count, **Copy code**), import below (mono
  textarea plus **Import**, note "Paste a code to add that list to your library.").
  The modal traps focus, closes on Escape/backdrop, and returns focus to the Share
  trigger. Imported lists are added without activating them.
- **Motion:** no bespoke animation. The library and editor arrive with the shared
  `.screen` reveal, the modal scales in with the existing `.modal-card` transition,
  and everything obeys `prefers-reduced-motion: reduce`.
- **Copy:** dry and practical — "The starter list is read-only. Duplicate it to make
  changes." · "A list needs a name." · "Enter a valid YouTube link." · "That code is
  not a valid list."

## Navigation & footer

- **Nav — N2 Floating chip:** a single out-of-flow theme chip (fixed top-right) that
  toggles light/dark. It is the one persistent control outside the flow.
- **Footer — Ft5 Statement:** one closing line on the Start screen.

## Theme toggle

- Default follows `prefers-color-scheme`.
- Explicit choice persists in `localStorage` (`oped-theme`).
- A no-FOUC inline script in `<head>` sets `data-theme="light|dark"` on `<html>`
  before first paint.
- The chip exposes `aria-pressed` and a live `aria-label`.

## Motion

- One reveal per screen (`.screen` entrance) plus a light stagger on the Start card
  and a rise-in stagger for the three podium slots.
- **Incoming side:** when a pick replaces one panel, the changed panel slides in from
  its outer edge (`panel-enter-a` / `panel-enter-b`, `backwards` fill so hover-lift
  still works afterwards). The unchanged side is never re-rendered, so its video
  keeps playing — picks feel instant.
- Hover: contender cards raise their border to the team colour and grow a team glow
  (no transform, `@media (hover: hover)`). The vote CTA brightens and gains the same
  glow.
- Instant focus ring: `:focus-visible` outline, no delay.
- Every animation is disabled under `prefers-reduced-motion: reduce`.

## Microinteractions

- Buttons dip 1px on `:active`; the primary CTA is filled coral and deepens on hover.
- The per-side **Vote entry** button is a full-width, solid team action pinned to
  the lane's foot — the explicit "this one" affordance, carrying the matching
  `!1` / `!2` command, an `or press ← / →` hint, and near-black ink.
- Contender cards glow in their team colour on hover; the VS medallion is a coral →
  cyan split ring.
- The arena sentiment fill and the round ladder transition width / colour with
  `--dur-short` / `--ease-out`; the stage badge re-dots on paused / loading.
- Results rows tint on hover; the champion's figure, stand rail, rank chip, and row
  all carry the gold `--color-champion` treatment.
- Theme chip swaps sun/moon icon per active theme.

## Twitch chat voting

An optional audience layer that never changes the duel's hierarchy: the Vote entry
button stays the loudest thing on screen.

- **Start — side column:** a compact **Twitch chat voting** card in the right-hand
  `.start-side` column, above the roster, on `--color-paper-2` with `--color-rule`,
  `--radius-lg`, the shared gradient rail, and the shared card shadow. The playlist
  tool sits in the main column; both are streamer extras, so neither competes with the
  Start primary.
  A pill input (`your_channel`) sits beside the **Connect** button, which
  becomes **Disconnect** while active. The status line is a polite live region with
  five states: **Not connected**, **Connecting…**, **Connected to #name**,
  **Reconnecting in Ns…** (with "still trying" after repeated failures), and a
  terminal error in `--color-danger`. While active the input is disabled.
- **HUD chat chip:** a pill-shaped `--color-paper-3` chip in the arena head that
  reads **Chat off** at rest, **#channel** with a coral live dot when connected,
  **Connecting… / Reconnecting…** in the muted tone otherwise, and **Chat error** in
  `--color-danger`. Its dot is a pseudo-element, so the text is the only content.
  Beside it, a **Chat voting `!1` for A / `!2` for B** legend appears only while chat
  is active.
- **Sentiment bar:** the arena bar's split meter carries the real tally while chat is
  active — `!1` + team-A percentage on the left, the shared track in the middle, `!2`
  + team-B percentage on the right, and the total ("N votes") in a mono chip at the
  end. The left fill is coral, the right is cyan, and each width animates with
  `--dur-short` / `--ease-out`; the track is a `role="meter"` with an aria-label that
  restates both percentages. The whole block is hidden while chat is off.
- **Lane chat hint:** each lane shows a small **Chat vote `!1` / `!2`** hint beside its
  entry chip. The arena sentiment bar is the only tally; a lane never repeats a count or
  a fill of its own, and the hint is hidden when chat is off.
- **VS total:** the split-ring medallion stays decorative and `aria-hidden`; the total
  ("N votes") lives in the arena sentiment block as mono `--text-xs` chips, never
  inside the `aria-hidden` medallion.
- **Clear votes:** an outlined cockpit chip in the match actions, shown only while chat
  is active, resetting the current poll without touching tournament progress.
- **Advisory rule:** votes are colour and information only. Vote entry A / Vote entry B
  remain the sole winner control, so the team-filled vote pill always outranks the
  sentiment bar. The sentiment bar and VS never use the champion gold.
- **Copy:** a two-line hint — "Chat votes with `!1` for the left and `!2` for the
  right." and "The tally shows on the duel screen. You always make the final pick."
  — in `--color-muted`, with `!1` / `!2` set in mono on a `--color-paper-3` chip. The
  arena and lane legends reuse the same commands.
- **Tokens only:** `--team*` via the panel remap, `--color-rule`, `--color-muted`,
  `--color-ink-soft`, `--color-paper-2/3`, `--color-danger`, `--font-mono`,
  `--radius-sm/pill`, and the existing radii. No new colours or fonts.
- **Motion:** only the fill bar transitions; it is disabled under
  `prefers-reduced-motion: reduce` along with the rest.

## Keyboard & assistive tech

- `←` / `→` pick A / B; `Z` undoes the last pick; `U` toggles mute on side A;
  `Esc` closes the preview dialog.
- `Enter` starts a fresh ranking from the Start screen when focus is not inside a
  form field, link, summary, or button; the keycap on the primary advertises it.
- Panels are `role="group"` with the entry title as their accessible name; the
  **Vote entry** button carries `aria-label="Pick {title}"`, so picking is reachable
  by Tab + Enter.
- The preview is a `role="dialog"` `aria-modal` with a Tab focus trap and focus
  restored to the trigger on close.
- The share modal follows the same dialog contract: Tab cycles its controls, Escape
  and the backdrop close it, and focus returns to the Share button.
- Library actions are real buttons in source order; the editor status, share status,
  and start-screen status are polite live regions, so saves and validation failures
  are announced without moving focus.
- A `role="status"` `aria-live="polite"` region announces each new round and matchup.
- The arena sentiment track carries an `aria-label` with both sides' percentages; the
  chat status line and HUD chip are polite live regions.
- A skip link to the main content is the first focusable element and appears when
  focused.
- Every screen change moves focus to the new screen's `h1`, made programmatically
  focusable, and the boot render never takes focus. Finishing a ranking also sets a
  polite status region to "Ranking complete: N videos ordered. Champion: {title}."
  The save-failure banner and the second-tab banner are both status regions.

## CTA voice

- **Primary** (Start / Resume): filled coral rect, `--color-accent-ink` text. The Start
  primary is a full-width control carrying a play tile and an `[Enter]` keycap; below
  30rem both the tile and the keycap drop so the label keeps its full text. On the
  Results screen, **Play again** is the filled gold `--color-champion` primary.
- **Pick A / Pick B → Vote entry A / Vote entry B:** solid coral (A) / cyan (B), full
  width, uppercase and tracked 0.04em (the display is uppercase), at the lane foot, with
  the matching `!1` / `!2` command and an `or press ← / →` hint. Ink is near-black on both.
- **Secondary** (Copy, Download, Undo pick, Preview ranking, Pause & exit, Clear
  votes, mute / restart): outlined chip. **Undo pick** carries a mono `Z` keycap in
  the cockpit.
- **De-emphasised** (Reset): `button.subtle` — muted text, `--color-rule` border, the
  quiet second chip in the Start secondary row after **Lists**.
- **Library:** **Use** is the filled accent primary for an inactive list; **Edit**,
  **Share**, and **Duplicate** stay outlined, and **Delete** is outlined danger.

## Copy

Honest, warm, dry-humoured. No invented metrics, no hype. Examples: "Rank your favorite
openings and endings, one duel at a time." · "Everything you ranked, best first." ·
"Ready — 12 videos in Starter list." · "No videos yet — load a CSV or add some in
Lists." · "Built for the eternal rewatch: rank the bangers, settle the debates." ·
"Chat votes with `!1` for the left and `!2` for the right." · "Tap a lane or press
← / → to pick. Z undoes." · "Master volume" (not "Volume").

## Constraints carried forward

- `test/styles.test.js` layout contracts are preserved (app width cap, 100dvh match
  screen, letterboxed media, phone stacking).
- No inline colours/fonts in `styles.css` — tokens only.
- Mobile-ready at 320 / 375 / 414 / 768; no horizontal overflow at any of them.
- The match screen shows only the **round** (known up front), never an estimated
  percentage or a match count — the comparison count is choice-dependent. There is no
  "Match 7 of 16", "DUEL 07", "ROUND OF 32", "BO1", "1080p 60FPS", "Sync A/B",
  "Bracket View", or "Exit Tournament" chrome: every label on the screen maps to real
  tournament state. There are no Bracket, Standings, or Match Log tabs.
- The duel's chrome is token-only — `--color-paper-2/3`, `--color-rule`,
  `--color-muted`, `--color-ink`, `--team*`, `--color-accent`, `--color-danger`,
  `--font-mono`, and the existing radii / shadows. No new colours or fonts.
