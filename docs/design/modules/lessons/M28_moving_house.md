# M28: Moving House (find and tap the room)

**Lesson:** Rooms of the House (class quiz average **3.7%**)
**Status:** Design (2026-11-29)
**Puzzle levels:** 1–2

## The hook

The Defuser sees a **cutaway of a house with no labels**: attic, upstairs, downstairs and
basement, each room known only by its furniture. The house is **shuffled every round**. The
Expert's manual gives a route of rooms *in words*: "Touch the laundry room, then the room above
it, then the kitchen." The Defuser has to recognize each room from its picture, and the team
has to work out the "above / next to" steps together.

## Inspiration and difference from World Tour

World Tour: Blank Map already has "the Expert describes where, the Defuser taps". To avoid
repeating that loop, here **the Expert can't say where**: the house is shuffled, and only the
Defuser sees it. Information flows the other way. The Expert says **what** (a room word), the
Defuser has to know the word and find the picture, and the position words ("the room above it")
have to be worked out from what the **Defuser** describes.

## Who has what

- **Defuser:** the house cutaway (7–10 rooms, unlabeled, shuffled per round), a ROUTE NUMBER, and
  pins that drop on each correct tap.
- **Expert:** the route for the ROUTE NUMBER (codebook): 3–5 steps, all words.
  > 1. the laundry room 2. the room above it 3. the room next to the kitchen, upstairs…

  At puzzle 1 every step is a room name. At puzzle 2 at least two steps are relative ("above it",
  "next to the bathroom"), so the Expert has to ask *"What is above the laundry room?"*

## Enforced

- A wrong tap = a strike, and the route starts again from step 1 (the same as World Tour; the pins
  clear).
- The house layout is random per round, so routes can't be memorized as positions. Routes come
  from the codebook.
- A relative step must point to exactly one room in the generated house. The generator rerolls
  otherwise.

## Difficulty

| Puzzle | Rooms | Steps | Relative steps | Time |
|---|---|---|---|---|
| 1 (A1) | 6–7 | 3 | 0 | 45 s |
| 2 (A2) | 9–10 (with attic and basement) | 4–5 | 2+ | 90 s |

## Variety check

Opening move "What's the route number?"; core action: tap a sequence on a picture; Expert's job:
read the route, ask about positions; pressure: accuracy.
How it differs from M23 Cookie Thief (same house art): there you place people from logic; here you
find a route from words.

## Build notes

- Shares the room tiles and house cutaway renderer with M23 (one `web/sprites/house.js`).
- Vocab: the room words, upstairs, downstairs, above, under, next to, then.
