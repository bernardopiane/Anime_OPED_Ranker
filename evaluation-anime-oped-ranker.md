# Anime OP/ED Ranker — duel ranking app

## Anti-Pattern Verdict

Clean. No deceptive, coercive, or attention-exploiting pattern found.

## Priority Issues

### Critical (blocks core task completion or violates regulations)

None.

### Major (significant friction, potential user harm)

None.

### Minor (degraded experience, recoverable)

None.

### Cosmetic (polish, not blocking)

**On phones the reading order puts the privacy note before the setup that appears above it**

- **What happens:** At 320 and 375, the setup column (at 420 px) is shown above the privacy note (at 898 px), while the note still precedes the setup in the DOM. The note holds no controls, so tab order is unaffected; a screen reader reads the note, then the setup, in the reverse of the visual order.
- **Why it matters:** Non-visual users hear the page in a different sequence than sighted users see it, which weakens the shared understanding of the screen's priority.
- **Breaks:** meaningful sequence.
- **Change:** Move the privacy note after the setup in the source and place it back beside the hero copy at wide widths with the screen's grid.

## Positive Findings

- Picks are reversible, and progress survives reloads and pauses.
- Completing a ranking moves focus to the results heading and announces "Ranking complete: N videos ordered. Champion: {title}." Verified end to end on a two-video list.
- Every screen change moves focus to the new heading; the boot render never takes focus, and a skip link leads to the main content.
- CSV import accepts the ranking file the app exports, drops duplicate links, and reports how many rows were skipped; the same duplicate guard covers share codes and playlist imports.
- Deleting a list asks first, names the list, and states that it cannot be undone; resetting a ranking and playing again ask for the same confirmation.
- Copy on the results screen reports both success and failure on the button itself.
- Chat votes are labelled advisory and visually subordinate; only the user's pick records a winner.
- Data stays on the device. Share codes state exactly what they carry, and there are no accounts or analytics.
- The lists screen's empty search state says plainly that nothing matches instead of inventing encouragement.
- Failures are specific and recoverable: previews retry, invalid links and empty codes are named, and a second open tab raises a visible warning.
- Keyboard accelerators exist, with a shortcut sheet in the header, and round changes are announced through a live region.
- The two contender colours carry meaning (coral for A, cyan for B) instead of decorating the screen.
- Progress copy is honest: the round is shown, and no match total is invented.
- The phone start screen leads with the action: Start is fully visible at 320 × 568 and 375 × 667, with the setup before the privacy note and the streamer tools.
- Touch targets meet the 44 px floor, functional text meets a 12 px floor, and motion respects the reduced-motion preference.
