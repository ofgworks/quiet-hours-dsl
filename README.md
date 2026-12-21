# Quiet Hours
Open index.html with quiet.js in the same directory. No install, network or account needed. Run `node --test quiet.test.cjs` for automated tests.

Library staff can paste a daily timetable and identify simultaneous room use. Use one command per line, with optional # comments.

    BOOK A 09:00 10:00
    BOOK A 09:45 10:30
    CLOSE Studio 10:00 24:00

Grammar — (BOOK | CLOSE) ROOM START END. Room identifiers start with an ASCII letter, then up to 23 letters, numbers, underscores or hyphens. Commands are uppercase. Room names ignore case. Times are local HH:MM, with 24:00 accepted only as an end. Intervals include the start and exclude the end, so adjoining events are legal. Closures may overlap each other. Invalid lines are flagged and left out of the preview. The parser validates each line, groups intervals by room, sorts by start and checks overlapping pairs. No dynamic evaluation. The editor accepts up to 4,000 characters.

## Example scripts

Paste each script separately into the editor.

### Double booking

```text
# Room IDs are case-insensitive
BOOK A 09:00 10:00
BOOK a 09:45 10:30
BOOK B 09:45 10:30
```

Room A overlaps for 15 minutes on lines 2 and 3. Room B is independent.
Change the start on line 3 to `10:00` to make the bookings adjacent.

### Maintenance through midnight

```text
CLOSE Studio 18:00 24:00 # Maintenance
BOOK Studio 17:00 18:00
BOOK Studio 18:30 19:00
```

The booking on line 2 ends when maintenance begins. Lines 1 and 3 overlap for 30 minutes.
`24:00` is valid at the end of a line's interval.

### Fixing an invalid line

```text
BOOK A 9:00 10:00
BOOK A 09:30 10:30
```

Line 1 reports an invalid start time and is skipped. Line 2 appears in the timeline.
Change `9:00` to `09:00` to reveal a 30-minute overlap.

The app is a local preview for one day and has no persistence, recurring reservations or calendar sync.


## AI disclosure
OpenAI Codex helped with brainstorming and generated the initial DSL implementation, interface, tests, synthetic examples and documentation.


## Walkthrough

[Watch the screen recording](https://ofgworks.github.io/quiet-hours-dsl/demo.mp4)
