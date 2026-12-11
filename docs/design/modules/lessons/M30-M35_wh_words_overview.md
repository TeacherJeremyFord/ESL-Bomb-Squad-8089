# M30–M35: Wh-Word Pairs (overview)

**Lesson:** Wh-words (vocab ids 221–227: who, what, how, where, when)
**Status:** Design (2026-11-30)

Six modules, each built around **one pair** of question words. Each pair gets its own
mechanic, so no two modules play the same way.

| # | Module | Pair | Core action | Pressure |
|---|---|---|---|---|
| M30 | Party Line | WHAT / WHEN | Defuser taps the answer *inside* a sentence | accuracy (exact span) |
| M31 | Doorbell Camera | WHO / WHEN | scrub a camera timeline, turn one kind of fact into the other | search |
| M32 | Rush Hour | HOW / WHEN | pull the HOW or WHEN lever for each phrase the Expert calls out | reaction (moving train) |
| M33 | Torn Page | WHERE / WHEN | each player has half a notebook page; chain through "what" | planning, notes on paper |
| M34 | Help Desk | WHO / WHERE | answer a visitor with a name button *or* a floor button | queue (patience bar) |
| M35 | Lost & Found | WHAT / WHERE | Expert asks the form's questions, codes the answers | accuracy, code on paper |

WHO / WHAT is left out on purpose for now: the two are too close for students at this level.

## The shared rule: the wrong word type must be a live option

Knowing the *topic* of a question is not enough. In every module, the wrong answer for the
question word sits right next to the right one and looks almost the same. Most often it uses
the same preposition, so a student who only half-reads the question picks it.

**Trap bank** (generators draw from these; extend per module):

| Pair | Trap pairs (first = A word, second = B word) |
|---|---|
| WHAT / WHEN | lunch / **at** lunch · breakfast / **after** breakfast · a birthday cake / **on my** birthday · a summer hat / **in** summer · a night light / **at** night |
| WHO / WHEN | **May** (a girl) / in **May** · **June** / in **June** · **April** / in **April** · the night nurse / at night · the Monday teacher / on Monday |
| HOW / WHEN | by bus / by **5:00** · on foot / on **Monday** · in a taxi / in **May** · by train / by **noon** · slow / soon · fast / early |
| WHERE / WHEN | at home / at **noon** · in the kitchen / in the **morning** · on the bus / on **Sunday** · at school / at **3:00** · by the door / by **6:00** |
| WHO / WHERE | Mr. **Park** / the **park** · Ms. **Hill** / the **hill** · the nurse / the nurse's office · the girl in the kitchen / in the kitchen |
| WHAT / WHERE | a box / **in** the box · the bed / **under** the bed · a bag / **in** the bag · the table / **on** the table |

## Rules every module in the set follows

- **Enforced, never honor-system.** The input itself is typed by the question word (a time
  tile can't go in a WHERE slot because the slot only accepts what the bomb checks), and a
  wrong answer is a strike.
- **Can't be memorized.** Content comes from a seeded generator (sync number or `MANUAL.CYCLE`),
  and the same fact is asked about from both sides in one round, so "find the sentence, press
  the thing" never works twice.
- **English lock.** The Expert's page is English text only. The Defuser's buttons are English
  words at A1–A2. Pictures appear only on the Defuser's side (camera, scene, people).
- **Reading load stays low.** Expert pages are short lines (5–8 per case). Extra difficulty
  comes from info arriving in pieces (M31 P3, M33, M35), not longer text.

## Vocabulary

- **Instructions and buttons** (WHO?, WHEN?, CHECK, ANSWER, how-to-play text): 260-list words
  only. Students already know these, so the game never blocks on them.
- **Puzzle content**: puzzle 1 mostly uses 260-list words (practice). Puzzles 2–3 bring in more
  1200-list words (`reference/1200 Words.pdf`, kept local and not in git), which is what's being taught.

Everything the set needs is on one of the two lists, including after,
before, soon, early, fast, slow, May/June/April, hill, office, door, floor, room, party, card,
camera, package, mailman, notebook and page.

Words left out because neither list has them, and what replaces them: quickly/slowly → **fast/slow**,
hall → **hill**, diary → **notebook page**, invitation → **party card**, thief → **package man**,
night guard → **night nurse**. "Elevator" appears only in these docs, never on screen (the panel
shows floor numbers only).
