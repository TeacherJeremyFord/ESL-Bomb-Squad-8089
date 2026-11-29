# M25: Family Tree: Who's Who

**Lesson:** Family (class quiz average **21.7%**)
**Status:** Design (2026-11-29)
**Puzzle levels:** 1–2

## The hook

The same family tree, but now the **★ ME** marker **jumps to a different person** at each of
three stages. The Expert's rule table says *who to press* ("press your aunt"), and the answer
depends on where ME is. The same picture is "my father" in one stage and "my uncle" in the next.
That point-of-view shift is what the class gets wrong.

## Who has what

- **Defuser:** a family tree of pictures (no names), with ★ ME on one box. Stage lights 1–2–3.
  Tap a box to press it.
- **Expert:** a fixed rule table that prints on one page and never changes. The Defuser has to
  describe ME:
  > Who is ME? Is ME a boy, a girl, a man, a woman, an old man, an old woman?
  > Does ME have a hat? glasses?

  | ME is… | no hat | hat |
  |---|---|---|
  | a boy | press his cousin | press his grandmother |
  | a girl | press her aunt | press her brother |
  | a man | press his father | press his daughter |
  | a woman | press her sister | press her son |
  | an old man | press his granddaughter | press his wife |
  | an old woman | press her son | press her grandson |

  (Each tree is generated so that the asked person exists and is the only one.)

## Why it can't be memorized

The paper never changes, but the tree, who is ME, and ME's looks are random each round, so the
answer is always new. No sync number is needed.

## Difficulty

| Puzzle | Tree | Words | Time |
|---|---|---|---|
| 1 (A1) | 3 generations, one side (6–7) | mother/father/sister/brother/grandma/grandpa/son/daughter | 60 s |
| 2 (A2–B1) | both sides (10–12), and ME can be anyone, even a grandparent | + aunt, uncle, cousin, wife, husband, grandson, granddaughter | 90 s |

A wrong press is a strike, and the stage stays (ME doesn't move).

## Variety check

Opening move "Who is ME?"; core action: one press per stage, a shifting point of view; Expert's
job: find the row from a description; pressure: accuracy plus a 3-stage sequence.
How it differs from M24: there the work is many placements from one point of view; here it's one
press each time from a changing point of view.

## Build notes

- Shares the tree renderer and generator with M24 (`web/sprites/family-tree.js` or a shared helper in
  one module file).
- The generator picks ME and the rule, then checks that exactly one box fits. If not, it
  rerolls the tree.
- At puzzle 1, ME is never a grandparent (no grandchild words).
