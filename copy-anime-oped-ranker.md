## Voice and Tone Framework

The product sounds like a person who runs the tournament, not a company that sells one. The voice holds to these principles:

**Plain before clever.** The person is comparing two videos, not reading. Say the thing in the words the task uses.
Do: "That video is already in this list."
Don't: "Duplicate entry detected."
The boundary: dry humour belongs in success lines and the footer, never in an error or a confirmation.

**Honest by default.** Every number is real. The duel estimate is an upper bound and says so with `≤`; the round tells the only progress known up front.
Do: "Round 2 of 7."
Don't: "63% complete."

**Name the outcome.** Actions carry the verb and the object; confirms name what is lost.
Do: "Delete “Mine”? This cannot be undone."
Don't: "Are you sure?"

**The person decides.** Chat ballots are advisory, and the copy never lets the chat sound like the decider.
Do: "You always retain final say to lock in each pick."
Don't: "The chat picks the winner."

Tone shifts by context; the voice does not:

| Context | Tone | Example |
|---|---|---|
| Setup | Practical, unhurried | "Ready: 100 videos in Starter list." |
| Duel in motion | Terse, spatial | "or press ←", "Round 3 of 7" |
| Results | Warm, closing | "Everything you ranked, best first." |
| Validation | Direct, no blame | "Enter a valid YouTube link." |
| Failure | Calm, specific, a way out | "Could not copy. Press Ctrl+C." |
| Destructive confirm | Serious, exact | "Delete “Mine”? This cannot be undone." |
| Chat | Instructional | "Chat votes with !1 for the left and !2 for the right." |
| Footer | Dry, in-world | "Built for the eternal rewatch: rank the bangers, settle the debates." |

## Terminology

| Term | What it means to the person | Not this |
|---|---|---|
| video | One item in a list: a link to one opening, ending, or other clip | track, entry, pool (as the item); contender only as the role a video takes in the arena |
| list | A named set of videos, starter or custom | pool, playlist |
| playlist | A YouTube playlist brought in through the import tool | list |
| duel | One comparison between two videos | match, matchup, showdown |
| tournament | The complete run of duels over one list | ranking (the run), bracket, game |
| ranking | The ordered result of the tournament | standings, results (the artifact is the ranking) |
| pick | The person's decision that records a winner | vote (reserve vote for chat) |
| chat vote | An advisory ballot from Twitch chat, one per username | pick |
| round | One merge level in the tournament | bracket round, stage |
| seed | A video's position in the starting order | the list itself |
| entry | One side of the current duel: Entry A, Entry B | a list item |
| roster | The Start-screen preview of the active list's first videos | a count (the roster holds videos) |
| share code | The compressed string that carries a list | link, file |
| OP / ED | Opening or ending theme; the audience's own term, never glossed | intro/outro |

Drift found in the interface, with the replacement this vocabulary asks for:

| Where | Current | Use |
|---|---|---|
| Result cards, sort option, roster count, playlist copy, metrics | "N tracks", "Track count", "0 entries", "pulls all tracks", "N Contenders" | "N videos", "Video count", "0 videos", "pulls all videos", value "N" under a "Contenders" label |
| Hero line, shuffle helper, how-it-works step | "bracket showdowns", "bracket pairings", "Standings & Crown" | "head-to-head picks", "starting order", "Ranking & Crown" |
| Lists hero sub | "custom and imported video playlists" | "video lists" |
| Playlist tool summary | "Turn a YouTube playlist into a CSV / List Bookmarklet tool" | "Import a YouTube playlist" |
| Duel CTA and keyboard hint | "Vote entry A", "Vote for a side" | "Pick entry A", "Pick a side" |
| Chat help | "Side A (Coral)", "streamer HUD" | "the left video (coral)", "the duel screen" |
| Engine chip | "Bracket Engine v2.4" | a fact: "Merge duels · full ranking" |

## Copy Deck

Source: **state** = depends on system state, **data** = carries user or video data and expands in translation.

### Start

| Element | Copy |
|---|---|
| Wordmark | Anime OP/ED Ranker |
| Kicker | OP / ED Tournament |
| Engine chip | Merge duels · full ranking |
| Lede | Rank your favorite openings and endings, one duel at a time. Settle debates through head-to-head picks or live Twitch chat votes. |
| Privacy | 100% client-side ranking · Your lists and picks never leave this browser. |
| Status, boot | Loading… |
| Status, ready (state/data) | Ready: {N} videos in {list}. |
| Status, empty (state) | No videos yet: load a CSV or add some in Lists. |
| Status, shuffled (state) | Randomized: the starting order reshuffles at every tournament start. |
| Status, import (state/data) | Imported {N} videos; skipped {M} rows (no usable link or duplicate). |
| Status, no usable rows | No valid "title,link" rows found in that file. |
| Status, file unreadable | Could not read that file. |
| Status, starter failed | Error: {message}. Serve the site over HTTP. |
| Status, empty list | Add at least one video to this list first. |
| Storage warning | Progress can’t be saved: storage is unavailable or full. Your ranking will still work during this session. |
| Other-tab warning | This list changed in another tab. Reload this tab to pick up the changes. Saving here would replace them. |
| Shuffle label | Shuffle Seed Order · Enabled / Disabled |
| Shuffle helper | Randomize the starting order each time a tournament begins. |
| Primary CTA (state) | Start tournament · Resume: Round {N} of {M} · Resume |
| Secondary | Lists · Reset |
| Metrics | Contenders {N} · Format Merge Duels · Est. Duels ≤ {N} / 0 |
| Roster heading | Current Seed Roster |
| Roster count (state/data) | {N} videos · No videos |
| Roster empty | No videos in this list yet. Load a CSV or add some in Lists. |
| Roster row (data) | Seed #{N} · {title} |
| Roster more (state) | +{N} more in Lists. |
| Roster meta (state) | {R} rounds |
| Roster footer | {list name} · load a CSV to replace this list |
| Randomize | Randomize Now |
| How it works | 01. Load a list · 02. Duel Arena · 03. Ranking & Crown |
| Step bodies | Upload a tournament CSV or paste a YouTube playlist with openings, endings, and soundtrack picks. / Synchronized videos play side-by-side. Pick with the left and right keys or tally Twitch chat votes. / Copy the final ranking, download a CSV, or share the whole list as one code. |
| Footer | Built for the eternal rewatch: rank the bangers, settle the debates. |
| Twitch card | Twitch chat voting · Twitch channel · Connect / Disconnect |
| Twitch help | Chat votes in real time: !1 for the left video (coral), !2 for the right (cyan). The tally shows on the duel screen; you always make the final pick. |
| Skip link | Skip to main content |
| Theme toggle label | Dark theme |

### Duel

| Element | Copy |
|---|---|
| Wordmark / mode | OP/ED Ranker · Tournament mode |
| Screen heading | Duel |
| Round (state) | Round {N} of {M} |
| Chat chip (state) | Chat off · #{channel} · Connecting… · Reconnecting… · Chat error |
| Chat status (state) | Not connected · Connecting… · Connected to #{channel} · Reconnecting in {S}s… [Still trying: check the channel name.] · {error} |
| Sentiment legend | Chat voting · !1 for A · !2 for B |
| Votes total (state) | {N} votes · 1 vote |
| Entry chips (state) | Entry A · Entry B |
| Lane hint | Chat vote · !1 / !2 |
| Pick CTA (data) | Pick entry A · Pick entry B · aria-label "Pick {title}" |
| Pick hint | !{1 or 2} · or press ← / → |
| Media state (state) | Playing · Paused · Loading |
| Controls (state) | Play / Pause · Mute / Unmute · Restart |
| Preview loading | Loading preview… |
| Preview failed | Preview unavailable: Open on YouTube / Open on animethemes.moe · Retry |
| Dock | Undo pick Z · Clear votes · Preview ranking · Pause & exit · Master volume |
| Hints | Tap a lane or press ← / → to pick. Z undoes. / Click a lane or press ← / → to pick. Hover a side to hear it. U mutes. Z undoes. |
| Round announcement (state/data) | Round {N} of {M}. {A} versus {B}. |

### Results

| Element | Copy |
|---|---|
| Heading | Your ranking |
| Sub | Everything you ranked, best first. |
| Board heading | Full ranking |
| Podium places | Champion · Runner-up · Third place |
| Actions (state) | Copy · Copied! · Copy failed · Download CSV · Play again |
| Completion announcement (state/data) | Ranking complete: {N} videos ordered. Champion: {title}. |

### Lists

| Element | Copy |
|---|---|
| Crumb | ← Back to Arena · / Collection Manager |
| Head actions | Import code · New list |
| Hero heading | Lists & videos |
| Hero sub | Manage, seed, and share your video lists for ranked tournament duels. |
| Stats (state/data) | {N} Custom Lists · {M} Tracks · Active: {name} |
| Playlist summary | Import a YouTube playlist · One-click bookmarklet extraction: pull the playlist’s videos and load them straight into the app. |
| Steps | 1 Add bookmarklet · Drag the red link to your browser’s bookmarks bar once, or copy its code. · ★ Drag to Bookmarks Bar · Copy Code · 2 Open playlist · Paste the link, or open the playlist page in your browser directly. · Scroll down until the playlist is fully loaded before clicking the bookmark; YouTube only loads videos while you scroll. · Playlist link · Go to YouTube · 3 Click & auto-return · Click the bookmark on the YouTube tab. It pulls all videos and sends you back here with the list loaded. · Automatic redirect & instant load · Directly export a clean CSV, or load the videos as an active tournament list. |
| Playlist status (state/data) | Enter a valid YouTube playlist link. · Your browser blocked the playlist tab. Allow pop-ups, then try again. · Playlist opened. Scroll down until the playlist is fully loaded, then click the saved bookmarklet; YouTube only loads videos while you scroll. · Bookmarklet copied. Add it as a browser bookmark, then click it on YouTube. · Could not copy the bookmarklet. Drag its link to your bookmarks bar instead. · No videos found in that playlist. · Found {N} videos. · No videos were found in the returned playlist. Run the bookmarklet on the page again. · The returned playlist data was invalid. Run the bookmarklet again. |
| Filters | Search lists · Sort lists · Recently edited · Name (A to Z) · Video count |
| Empty search | No lists match your search. |
| Card badges | Active in tournament · Starter · Not active |
| Card meta (state/data) | {N} videos · Edited {time} ago |
| Card actions (state) | Resume / Duel · Use · Edit · Share · Duplicate · Duplicate to edit · Delete |
| Delete confirm (data) | Delete “{name}”? This cannot be undone. |
| Editor chrome | Back to library · Duplicate / Duplicate to edit · {N} videos |
| Editor fields | List name · YouTube link · Title optional · placeholder "Fetched from YouTube" · Add video |
| Editor status (state/data) | Added “{title}”. · Title saved. · Name saved. · Order saved. · Video removed. · Could not add that video. · A title cannot be empty. · Enter a valid YouTube link. · That video is already in this list. · A list needs a name. |
| Share dialog | Share or import a list · Close |
| Share note (state/data) | Copy this code and send it to anyone. · Share “{name}” ({N} videos). |
| Share fields | Share code · Copy code · Paste a code to add that list to your library. · Import list |
| Share status (state) | Code copied. · Could not copy. Press Ctrl+C. · Paste a code first. · Reading the code… · That code is not a valid list. · Imported “{name}” with {N} videos[; {M} duplicates skipped]. |

### Keyboard sheet

| Key | Copy |
|---|---|
| Enter | Start or resume the duel |
| ← → | Vote for a side → Pick a side |
| U | Mute or unmute the left player |
| Z | Undo the last vote → Undo the last pick |
| Esc | Close modals |

## Microcopy Pattern Library

**Status line.** State first, then the object, then the next step. Every status line is a polite live region. "Ready: 100 videos in Starter list." "Imported 96 videos; skipped 4 rows (no usable link or duplicate)."
**Error line.** Say what failed and what to do; never blame. "Could not copy. Press Ctrl+C." "Enter a valid Twitch channel name."
**Confirm.** The body names the object and the loss; the browser supplies the buttons. "Start a new tournament? Your saved progress will be replaced." "Delete “Mine”? This cannot be undone."
**Empty state.** Say why it is empty and the next action. "No videos in this list yet. Load a CSV or add some in Lists." "No lists match your search."
**Hint.** One line, keys as keycaps. "Tap a lane or press ← / → to pick. Z undoes."
**Banner.** What happened, then what still works or what to do. "Progress can’t be saved: storage is unavailable or full. Your ranking will still work during this session."
**Chip.** Short state, sentence case: "Chat off", "Active in tournament", "Starter".

## Content Model

| Field | Rule | Contexts |
|---|---|---|
| List name | 80 characters, whitespace collapsed, trimmed; duplicate names get " (2)" | cards, editor, share note, import status, delete confirm |
| Video title | 200 characters, trimmed; falls back to the URL when blank; fetched from YouTube when omitted | roster, panels (clamped to three lines on short screens), pick aria-label, results board, podium, share code, CSV export |
| Video link | `http(s)` only; YouTube or animethemes.moe; duplicates dropped on every import | panels, results links, CSV |
| Counts | "1 video" / "N videos"; starter excluded from library counts and timestamps | status, stats, share note |
| Share code | 200,000 characters encoded, 256 KB decoded; no item cap; failures name the limit | share dialog, import status |

Copy lives beside the code it describes; a string that tests pin changes with its test. Terms and tone above govern new strings.

## Open Questions

- Should the person's action become "pick" everywhere while chat keeps "vote", including the duel button, the keyboard sheet and the design record?
- Should "Collection Manager" stay as the library's label?
- Should the engine chip carry a real fact ("Merge duels · full ranking") or disappear?
