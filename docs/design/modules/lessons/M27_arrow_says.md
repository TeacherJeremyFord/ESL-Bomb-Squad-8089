# M27: Arrow Says

**Lesson:** Directions (class quiz average **38.3%**): up, down, left, right
**Status:** Design (2026-11-29)
**Puzzle levels:** 1–2

## The hook

Four arrow buttons around a light. An arrow **flashes**. The Defuser says it ("Up!"), the Expert
reads the manual and says which button to press ("Press left!"). Each stage adds one more flash
to the sequence, and the whole sequence has to be pressed back. The flash and the answer are
different words, so both players say direction words every time.

## Inspiration

KTANE's Simon Says: a growing light sequence where the button to press is translated by a manual
table that changes with bomb state. That's the genre mechanic. What's ours:
- **Arrows, not colors.** The words are the lesson.
- The table changes with the **bomb color** and the **strike count** (not the serial; serial use
  is already at its limit).
- At puzzle 2 the flash is a **word**, not an arrow (the screen says DOWN), and the buttons show
  arrows only. So the Defuser reads, and the Expert answers in words.

## Who has what

- **Defuser:** ⬆⬇⬅➡ buttons (arrow pictures; at puzzle 1 also the words), the flash, stage lights.
- **Expert:** a table per bomb color, with columns for 0 / 1 / 2 strikes, written in words only:
  > **Red bomb, no strikes:** UP → press LEFT · DOWN → press UP · LEFT → press DOWN · RIGHT → press RIGHT

## Enforced

- A wrong press = a strike. The sequence replays, and the strike count changes the table (the
  same as the original idea, and it keeps the Expert reading).
- 3 stages at puzzle 1 (sequences of 1, 2, 3) and 5 at puzzle 2.
- Can't be memorized: the sequence is random, and the bomb color and strikes change the table.

## Variety check

Opening move "What color is the bomb?"; core action: repeat a growing sequence; Expert's job:
translate; pressure: memory and rhythm.
How it differs from M26 House Maze: there you plan a route; here you react and remember.

## Build notes

- Bomb color is already a bomb feature (`bomb.color`); declare `uses: ["color"]`.
- 4 colors × 3 strike columns = 12 small mappings. Each mapping must change at least 2 of the 4
  arrows, so it's never "press what you see".
- Vocab: up, down, left, right, press, the color words, strike.
