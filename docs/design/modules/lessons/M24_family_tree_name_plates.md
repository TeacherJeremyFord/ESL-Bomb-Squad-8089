# M24: Family Tree: Name Plates

**Lesson:** Family (class quiz average **21.7%**)
**Status:** Design (2026-11-29)
**Puzzle levels:** 1–3

## The hook

A family tree hangs on the bomb with **pictures but no names**. One picture is marked **ME**.
The Expert's page is ME talking: *"Lisa is my mother. Ann is my aunt. She has a hat."* The
Defuser drags each **name plate** onto the right picture. All the family words work from ME's
point of view, and only the Defuser can see the tree.

## Who has what

- **Defuser:** the tree (3 generations; lines join parents and children, and couples side by
  side), a pixel-art person in each box (`PX.person`), a ★ ME box, and a tray of name plates
  (MIA, TOM, LISA…). A **FAMILY NUMBER** on the bomb. A CHECK button.
- **Expert:** the case page for the FAMILY NUMBER (codebook, like Gift Shop): one line per name,
  told by ME. No tree, no pictures.
  > Lisa is my mother.
  > Ben is my uncle. He is tall.
  > Ann is my aunt. She has a red hat.
  > Tom is my cousin. He is Ann's son.

**Why both are needed:** the Expert has names and family words, but no tree. The Defuser has the
tree, but no names. The Defuser has to *understand* "aunt" (a sister of ME's mother or father)
to find the box. When two boxes are both ME's aunt, the look decides (hat, glasses, tall).

## Difficulty

| Puzzle | Tree | Plates | Lines | Time |
|---|---|---|---|---|
| 1 (A1) | ME + parents + grandparents + siblings (6) | 3 | mother, father, brother, sister, grandma, grandpa | 40 s |
| 2 (A2) | + one aunt/uncle couple + a cousin (9) | 5 | + aunt, uncle, cousin; one look clue | 90 s |
| 3 (B1) | both sides of the family (11–12) | 7 | + "Tom is Ann's son", "Kim is my mother's sister": relations not from ME | 2–3 min |

## Enforced

- CHECK passes only if every plate is right. A wrong CHECK is a strike, and the plates stay.
- Plates in the tray are shuffled, and extra boxes stay blank, so the boxes left over at the
  end don't give the answer away.
- Can't be memorized: the tree shape, who is ME, and the names all come from the FAMILY NUMBER
  (codebook; a new CYCLE makes new cases). The printed manual lists all 10 cases. Each case is
  5–7 short lines.

## Variety check

Opening move "What's the family number?"; core action: drag labels onto a diagram; Expert's
job: read the clues one at a time and answer "which one?"; pressure: accuracy.
How it differs from M06 Messy Desk (drag items to places): there the rules say *where*; here the
Defuser has to *work out* where from a family word.

## Build notes

- Tree generator: a fixed set of 4–5 tree shapes per level, filled from a seeded RNG. Looks come
  from M01's `PX.person` traits, chosen so that any two boxes with the same relation to ME
  differ in one trait the case can name.
- A solver checks that each case has exactly one placement.
- Vocab: the family words, he/she, has, son, daughter (puzzle 3), the look words from M01.

## Open question

Names: English (Mia, Tom) or Chinese-style given names? Defaults to short English names, which
are easy to read aloud and fit on a plate.
