# Anime OP/ED Ranker — duel ranking app

## Anti-Pattern Verdict

Clean. No deceptive, coercive, or attention-exploiting pattern found.

## Priority Issues

### Critical (blocks core task completion or violates regulations)

None.

### Major (significant friction, potential user harm)

**Starting a ranking sits more than a screen down on a phone**

- **What happens:** At 375 × 667, the Start tournament button's top edge is at 846 px, below the wordmark, the one-line pitch, and the privacy card. The page is 2,604 px tall before any interaction.
- **Why it matters:** A first-time phone user has to scroll past the pitch and the privacy note to discover the app's only action, and may conclude the page is informational.
- **Breaks:** aesthetic and minimalist design; the primary action is not visible when the task begins.
- **Change:** On narrow screens, place the setup card and its Start button before the privacy note, or compress the hero so the action lands inside the first screen.

**Finishing a ranking is silent**

- **What happens:** The final pick replaces the duel with the results screen by toggling visibility alone. Focus stays on the now-hidden vote button, and nothing announces that the ranking is complete.
- **Why it matters:** Keyboard and screen-reader users get no signal that the task succeeded; focus on a hidden control also strands them away from the result they worked toward.
- **Breaks:** visibility of system status; screen-reader access to a completed task.
- **Change:** When a screen replaces another, move focus to that screen's heading and announce a one-line outcome for the results ("Ranking complete: 24 videos ordered").

**CSV import accepts duplicate links that the editor rejects, so one video can duel itself**

- **What happens:** Adding a video in the editor refuses a link already in the list ("That video is already in this list."), but a CSV upload, a share code, and startup data pass through without that check. Two rows with the same YouTube link become two entries, and the bracket can show the same video on both sides.
- **Why it matters:** A self-match makes the comparison meaningless and silently corrupts the ranking's result.
- **Breaks:** consistency and standards; error prevention.
- **Change:** Deduplicate by link on every import path, and report how many duplicate rows were skipped.

### Minor (degraded experience, recoverable)

**A CSV with malformed rows imports partially without saying how many rows were dropped**

- **What happens:** Rows without a usable link are discarded while the import succeeds, and the status line reports only the resulting list size ("Ready: 96 videos in My list.").
- **Why it matters:** Someone who prepared a 100-row file cannot tell that four rows were malformed, so the ranking quietly excludes videos they expected.
- **Breaks:** visibility of system status; helping users recognize and recover from errors.
- **Change:** After import, state both the number imported and the number skipped, with one sample reason.

### Cosmetic (polish, not blocking)

**Keyboard users tab through the header before reaching the start action**

- **What happens:** The first tab stops are the theme toggle, mute, shortcuts, and chat controls; there is no skip link to the setup card.
- **Why it matters:** It costs a few keystrokes on every visit and gives keyboard users no fast route to the task.
- **Breaks:** flexibility and efficiency of use.
- **Change:** Add a skip link to the setup card that appears on focus.

## Positive Findings

- Picks are reversible: Undo and Z step back through decisions, and progress survives reloads and pauses.
- Chat votes are labelled advisory and visually subordinate; only the user's pick records a winner.
- Data stays on the device. Share codes state exactly what they carry, and there are no accounts or analytics.
- Failures are specific and recoverable: previews retry, invalid links and empty codes are named, a full storage quota and a second open tab both raise visible warnings.
- Keyboard accelerators exist, with a shortcut sheet in the header, and round changes are announced through a live region.
- The two contender colours carry meaning (coral for A, cyan for B) instead of decorating the screen.
- Progress copy is honest: the round is shown, and no match total is invented.
- Touch targets meet the 44 px floor, functional text meets a 12 px floor, and motion respects the reduced-motion preference.
