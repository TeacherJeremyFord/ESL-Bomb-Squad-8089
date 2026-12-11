# M34: Help Desk (WHO / WHERE)

**Lesson:** Wh-words: who vs where (and Jobs, class quiz average 49.1%)
**Status:** Design (2026-11-30)
**Puzzle levels:** 1–3
**Set overview:** [M30–M35](M30-M35_wh_words_overview.md)

## The hook

The Defuser works the help desk of a five-floor building. Visitors line up and ask questions.
A **WHO** question is answered with a **name button**; a **WHERE** question is answered with a
**floor button** (the elevator takes them there). Pressing the wrong *kind* of button is the
mistake the module is about. Some names are the same as places: **Mr. Park** works on the 2nd
floor, and **the park** is on the roof.

## Who has what

- **Defuser:** the desk. One visitor at a time with a speech bubble ("Where is Mr. Park?",
  "Who is in Room 302?"), a patience bar, a row of name buttons (MR. PARK, MS. HILL, DR. LEE…),
  and an elevator panel (1–5, ROOF). The building's name is on the sign.
- **Expert:** the DIRECTORY for that building:
  > Mr. Park — the nurse — 2nd floor
  > Ms. Hill — the teacher — 3rd floor
  > the park — the roof
  > the hill — behind the building (1st floor door)

**Why both are needed:** the Defuser has the questions and the buttons, the Expert has the
directory. The Defuser reads the question aloud. The Expert finds the line and reads it, and
the Defuser has to pick the name *or* the floor out of it, depending on the question word.

## Difficulty

| Puzzle | Visitors | Questions | Traps | Time |
|---|---|---|---|---|
| 1 (A1) | 3 | "Where is [name]?" / "Who is on the [n] floor?" | none | 60 s |
| 2 (A2) | 4 | + jobs: "Where is the nurse?" "Who is the teacher?" | name/place twins: Mr. Park / the park, Ms. Hill / the hill | 90 s |
| 3 (B1) | 5 | "Where does the man who helps sick people work?" "Who works under the teacher?" | the Expert works out the job word or the floor below | 2 min |

## Enforced

- The bomb only checks the button type the question wants. A name for a WHERE question is a
  strike, and the visitor leaves (next visitor).
- A visitor whose patience runs out is a strike.
- Can't be memorized: the building name is a codebook key; a new CYCLE gives new directories.

## Variety check

Opening move: the Defuser reads the first visitor's question aloud. Core action: answer with one
of two kinds of button. Expert's job: find a line in the directory. Pressure: a queue (one at a
time, patience bar). Differs from M02 Lunch Rush (parallel orders): here one visitor at a time.

## Build notes

- Twin names (Park, Hill, Bank…) are always shown together in the same round at P2+.
- Visitors are full-body `PX.person` sprites; job uniforms are a nice-to-have, not required.
