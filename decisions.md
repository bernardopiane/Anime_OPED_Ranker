# Decisions

## 2026-11-24 · Desktop is treated as the primary ranking device, with phones secondary

- Decided by: DeepSeek V4.1 Flash (default), while the designer has not answered
- Why: focus ranking compares two videos at once, the Duel screen is a two-lane desktop arena, and the phone sessions in the copy read as shorter.
- Rejected: phone-first as the default; it would raise the start-screen composition and the evaluation's fold finding to the first priority.
- Rests on: evaluation-anime-oped-ranker.md (the Start action sits at 846 px on a 375 × 667 viewport); DESIGN.md (Duel — Split Arena).

## 2026-11-24 · Desktop confirmed as the primary ranking device

- Decided by: the designer
- Why: primary use is desktop.
- Rejected: ordering the phone start composition ahead of the accessibility and import fixes.
- Rests on: the designer's answer in conversation.

## 2026-11-24 · CSV import accepts the exported rank column; export keeps it

- Decided by: DeepSeek V4.1 Flash (default), while the designer has not answered
- Why: the downloaded file stays useful as a ranked list, and import becomes tolerant of both shapes without a format switch.
- Rejected: dropping the rank column on export, which would make backups less useful and change a shipped file format.
- Rests on: evaluation-anime-oped-ranker.md (the export round-trip finding); README (CSV import format).
