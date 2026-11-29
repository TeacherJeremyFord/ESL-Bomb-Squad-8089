# M26: House Maze

**Lesson:** Directions / Places (class quiz average **38.3%**): up, down, left, right
**Status:** Design (2026-11-29)
**Puzzle levels:** 1–2

## The hook

The Defuser sees a grid of dots with a **light** (you), a **goal**, and two **picture markers**
(a bed, a fridge…), plus four arrow buttons. The walls are invisible. The Expert has a book of
mazes **named by their marker words**: "BED and FRIDGE". The Defuser says what the pictures are,
the Expert finds the maze, and talks the light to the goal: *"Up. Up. Left. Down."* Hitting a
wall is a strike.

## Inspiration

KTANE's maze module: invisible walls, markers that pick the maze, one player steering. That's
the genre mechanic. What's ours:
- **The markers are vocabulary.** House objects and room pictures, which the Expert's book
  names in **words only** (English lock). The Defuser has to say "bed" for the Expert to find the
  maze.
- **The maze is a floor plan.** Each maze is drawn as a house (room outlines), and the goal is a
  room. At puzzle 2 the Expert doesn't get a dot: the bomb says *GO TO THE KITCHEN*, and only the
  Expert's map has room names.
- The grid is 5×5 at puzzle 1 and 6×6 at puzzle 2.

## Who has what

- **Defuser:** dots, the light, two marker pictures (at puzzle 2 the goal is a room name, not a
  dot), and ⬆⬇⬅➡ buttons labeled UP / DOWN / LEFT / RIGHT.
- **Expert:** 8 mazes per level. Each is captioned by its two marker words ("BED + FRIDGE") and
  shows the walls. At puzzle 2 it also has room names over areas of the grid.

## Enforced

- A move into a wall = a strike, and the light stays.
- The goal is reached = solved.
- Can't be memorized: the maze (one of 8), the start and the goal are random each round. The
  Expert's printed book never changes.

## Difficulty

| Puzzle | Grid | Goal | Time |
|---|---|---|---|
| 1 (A1) | 5×5 | a dot the Defuser describes ("two right of the bed") | 45 s |
| 2 (A2) | 6×6 | a room name ("GO TO THE BATHROOM"); the Expert finds it on the plan | 90 s |

## Variety check

Opening move "What pictures do you see?"; core action: step-by-step steering; Expert's job: guide;
pressure: accuracy (walls).
How it differs from M07 Midnight Snack (also house navigation): M07 moves room to room by
colored doors without a map on the Defuser's side. Here the Defuser has a grid and steers with
direction words.
How it differs from M27 Arrow Says (also arrows): here you plan a path; there you react to
flashes.

## Build notes

- Draw 8 mazes per level by hand, or generate with a fixed seed and freeze them (a perfect maze
  plus a few loops). Marker pairs must be unique across the book.
- Marker words come from the room-object list (bed, sofa, fridge, bathtub, table, car, TV,
  washing machine), which doubles as Rooms practice.
- Vocab: up, down, left, right, go, stop, wall, the marker words, the room words (puzzle 2).
