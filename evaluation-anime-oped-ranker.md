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

**Screen changes leave focus on hidden controls and announce no outcome**

- **What happens:** Duel, Results, and Lists replace each other by toggling visibility alone. Only the list editor moves focus, to its name field. After the final pick, focus stays on the vote button inside the hidden duel screen, and the results heading is neither focused nor announced.
- **Why it matters:** Keyboard and screen-reader users lose their place at every transition, and never hear that the ranking is complete.
- **Breaks:** visibility of system status; screen-reader access to a completed task.
- **Change:** On every screen change, move focus to that screen's heading and announce a one-line outcome for the results ("Ranking complete: 24 videos ordered").

**CSV import accepts duplicate links that the editor rejects, so one video can duel itself**

- **What happens:** Adding a video in the editor refuses a link already in the list ("That video is already in this list."), but a CSV upload, a share code, and startup data pass through without that check. Two rows with the same YouTube link become two entries, and the bracket can show the same video on both sides.
- **Why it matters:** A self-match makes the comparison meaningless and silently corrupts the ranking's result.
- **Breaks:** consistency and standards; error prevention.
- **Change:** Deduplicate by link on every import path, and report how many duplicate rows were skipped.

**A ranking exported as CSV cannot be imported back**

- **What happens:** Download writes rows as `rank,title,url`. Upload splits each line at the last comma, so the header becomes an entry whose link is the word `url`, and each title keeps its rank prefix and quotes (`1,"Noragami OP"`). Validation then rejects the whole file with "No valid \"title,link\" rows found."
- **Why it matters:** Someone using Download as a backup cannot restore it, and the error blames the rows rather than the format.
- **Breaks:** consistency and standards; error prevention.
- **Change:** Make the two formats agree — drop the rank column on export or accept it on import — and name the expected format in the error.

### Minor (degraded experience, recoverable)

**A CSV with malformed rows imports partially without saying how many rows were dropped**

- **What happens:** Rows without a usable link are discarded while the import succeeds, and the status line reports only the resulting list size ("Ready: 96 videos in My list.").
- **Why it matters:** Someone who prepared a 100-row file cannot tell that four rows were malformed, so the ranking quietly excludes videos they expected.
- **Breaks:** visibility of system status; helping users recognize and recover from errors.
- **Change:** After import, state both the number imported and the number skipped, with one sample reason.

**A storage failure is shown but not announced**

- **What happens:** The save-failure banner is plain text with no status role, while the neighbouring second-tab banner carries one.
- **Why it matters:** A screen-reader user whose saves start failing is never told, though the visible text says progress will not persist.
- **Breaks:** visibility of system status.
- **Change:** Give the save-failure banner the same status-region treatment as the second-tab banner.

### Cosmetic (polish, not blocking)

**Keyboard users tab through the header before reaching the start action**

- **What happens:** The first tab stops are the theme toggle, mute, shortcuts, and chat controls; there is no skip link to the setup card.
- **Why it matters:** It costs a few keystrokes on every visit and gives keyboard users no fast route to the task.
- **Breaks:** flexibility and efficiency of use.
- **Change:** Add a skip link to the setup card that appears on focus.

## Positive Findings

- Picks are reversible: Undo and Z step back through decisions, and progress survives reloads and pauses.
- Deleting a list asks first, names the list, and states that it cannot be undone; resetting a ranking and playing again ask for the same confirmation.
- Copy on the results screen reports both success and failure on the button itself.
- Chat votes are labelled advisory and visually subordinate; only the user's pick records a winner.
- Data stays on the device. Share codes state exactly what they carry, and there are no accounts or analytics.
- The library's empty search state says plainly that nothing matches instead of inventing encouragement.
- Failures are specific and recoverable: previews retry, invalid links and empty codes are named, and a second open tab raises a visible warning.
- Keyboard accelerators exist, with a shortcut sheet in the header, and round changes are announced through a live region.
- The two contender colours carry meaning (coral for A, cyan for B) instead of decorating the screen.
- Progress copy is honest: the round is shown, and no match total is invented.
- Touch targets meet the 44 px floor, functional text meets a 12 px floor, and motion respects the reduced-motion preference.
