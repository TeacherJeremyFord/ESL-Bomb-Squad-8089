# M35: Lost & Found (WHAT / WHERE)

**Lesson:** Wh-words: what vs where
**Status:** Design (2026-11-30)
**Puzzle levels:** 1–3
**Set overview:** [M30–M35](M30-M35_wh_words_overview.md)

## The hook

The bomb shows a messy room where something was found. The **Expert is the interviewer**: they
read the lost-and-found form's questions aloud, and the Defuser answers from the picture.
Each answer becomes one code character, and the code opens the bomb. The **WHAT** questions
take their code from a THINGS table, and the **WHERE** questions from a PLACES table. A
"where" answered with a thing ("the box" instead of "in the box") finds no code.

## Who has what

- **Defuser:** a pixel-art room with things inside, on, and under other things (a ball in a box,
  the box on the bed, a cat under the table). A FORM NUMBER on the bomb. A 4-character keypad.
- **Expert:** the form for that number (4 questions), and two code tables.
  > 1. What is in the box?
  > 2. Where is the cat?
  > 3. What is on the bed?
  > 4. Where is the bag?

  > THINGS: ball = K · box = R · cat = M · bag = T · bed = P · table = S …
  > PLACES: in the box = 4 · on the bed = 7 · under the table = 2 · on the table = 9 …

**How a question goes:** the Expert asks "Where is the cat?" The Defuser looks: "Under the
table." The Expert looks under PLACES: under the table = 2. Writes 2. Four answers → code
`K29R`, which the Expert reads to the Defuser.

## Difficulty

| Puzzle | Room | Questions | Traps | Time |
|---|---|---|---|---|
| 1 (A1) | 5 things, one level deep | 3 | none | 60 s |
| 2 (A2) | 7 things, two levels (ball in box on bed) | 4 | every thing in the answers is also a place in another answer ("the box" / "in the box") | 2 min |
| 3 (B1) | 8 things, some the same kind in two places (two bags) | 4 | "What is in the bag on the bed?": the Defuser has to describe which one | 2–3 min |

## Enforced

- Only the right code opens the bomb. A wrong code is a strike, and the same form stays (the
  Expert re-checks the answers).
- The PLACES table only holds places and the THINGS table only things, so using the wrong
  table gives a wrong character.
- Can't be memorized: the FORM NUMBER seeds both the room and the questions; codes change per
  CYCLE.

## Variety check

Opening move: "What's the form number?" Core action: the **Expert asks** and the Defuser answers
from a picture (the reverse of most modules). Expert's job: interviewer plus code lookup, with
the code written on paper. Pressure: accuracy.
Differs from M06 Messy Desk (put things in place): nothing moves; the room is the answer key.
Differs from M08 Mystery Guest: there the Defuser builds the questions.

## Build notes

- Room generator stacks things in/on/under up to 2 levels; each question has one answer.
- Reuse `web/sprites/home.js` room art (PX.homeRoom) where it fits.
