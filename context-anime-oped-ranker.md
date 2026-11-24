# Anime OP/ED Ranker

## Users

People who rank anime openings and endings for fun, alone or comparing results with friends. They arrive with a list they already care about — a YouTube playlist, a CSV, or the bundled starter — rank while watching short previews, and return across sessions to finish. A second user is a streamer who runs a ranking live and lets chat vote as advisory input.

Conditions that change the design:

- Attention is split between two videos at once, so each duel must read at a glance and previews must not demand interaction to play.
- Sessions are interrupted and resumed: progress, the active list, and the preview cache must survive reloads and closed tabs.
- Device: primarily desktop for focused ranking, phone for lighter sessions.
- Connections vary; previews depend on YouTube and animethemes.moe and can fail or rate-limit.
- Lists range from a few entries to a hundred, so a ranking spans multiple sittings and the app must not imply a known match total.

## Product

A static, client-side web app that orders a list of anime OP/ED videos into a complete ranking through pairwise duels. It runs with no backend and no accounts: lists, progress, volume, and cached previews live in the browser.

- Lists arrive from the bundled starter CSV, a user CSV, a YouTube playlist (bookmarklet extraction or an API key), or a share code.
- Previews play inline from YouTube (embedded player) and animethemes.moe (native video).
- An optional Twitch chat layer tallies advisory votes during a duel; only the user's pick records a winner.
- Results export as numbered text or CSV; lists share as compressed URL-safe codes.
- Two themes follow the system preference, with a persisted override.

## Constraints

- No backend, no build step: vanilla ES modules, zero dependencies, static hosting.
- Persistence is localStorage only. Capacity is bounded, can be unavailable in private browsing, and a second tab can overwrite the first; storage failure must not lose the session.
- Preview availability depends on third parties (YouTube player, animethemes.moe API); every preview path needs a visible fallback and retry.
- Twitch chat is anonymous and read-only over IRC-WebSocket; no OAuth and no posting.
- Offline except for previews, title lookups, playlist import, and chat.
- Accessibility baseline: keyboard operation, visible focus, 44 px targets, a 12 px floor for functional text, reduced-motion support, and live status regions.
- The visual system is recorded in DESIGN.md; screens reuse its tokens, type, and motion.

## Ethical stance

- Local by default: user data stays in the browser. No analytics, no accounts, no third-party calls beyond what video previews and chat require.
- Votes advise; the person at the keyboard decides. Chat totals are labelled advisory and never record a winner.
- No engagement mechanics: no streaks, notifications, or re-engagement prompts.
- Reversible and recoverable: picks can be undone, progress resumes after interruption, destructive list changes state their consequence first, and storage failure is announced.
- No invented numbers: only the round is shown, never an estimated match total.

## Success

- A person finishes with a complete ranking they trust and can export or share in one step.
- A streamer can run a live duel where the audience sees its votes counted without the tool taking the final decision away.
- No list, ranking, or preference is lost across reloads, interruptions, a second tab, or a full storage quota.
- A first-time phone visitor finds the start action without scrolling past the pitch.

## Open questions

- Is the phone a primary ranking device or a secondary one?
- Should the app remain account-free and backend-free long term?
- Which browsers must be supported beyond Chromium?
- Should chat votes persist across duels, or keep clearing each duel?
- Is the removed list-size cap permanent?
