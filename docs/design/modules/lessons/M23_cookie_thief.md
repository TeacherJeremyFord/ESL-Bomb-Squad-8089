# M23: Cookie Thief (who was in which room?)

**Lesson:** Rooms of the House (class quiz average **3.7%**) and Family (**21.7%**)
**Status:** Design (2026-11-29). Build after review.
**Puzzle levels:** 1–4 (one file, four registrations, like Time Lock)

> Words here go beyond the 260 list (dining room, garage, attic, aunt, cousin…), so this doc
> lives in `lessons/`, where `vocab_tracker.py` does not count it.

## The hook

Someone took the cookies from the cookie jar. **The Defuser has the house**: a cutaway of every
room, the crumbs, the dog, the windows. **The Expert has what the family said**: one short
statement from each person. Nobody can solve it alone. Together they work out **who was in
which room**, put everyone in place, and name the thief.

At puzzle 1 it's a 30-second warm-up. At puzzle 4 it's a real logic puzzle with a liar, and the
Expert will want a pencil.

## Inspiration (researched before designing)

| Game | What it does | What we take | What we leave |
|---|---|---|---|
| **Clue / Cluedo** | Who + where + with what, eliminated by private cards | The "who + where" answer; rooms of a house as the board | Turn-taking, dice, private hands (it's competitive) |
| **Clue Jr.: The Case of the Missing Cake** | Kids' version: who ate the cake, and when | A crime small kids care about (no murder) | Its board, characters and art |
| **Murdle** (logic-grid mysteries) | Short witness statements, a grid to fill, and **"the murderer always lies"** at higher levels | Statement types (*I was upstairs*, *I was not with X*), the liar rule at puzzle 4, the grid on scrap paper | Its characters and weapons |
| **KTANE** | One side sees the bomb, one has the manual | The information split; the bomb checks the answer | — |

The players work together, not against each other. The game holds the truth and checks the answer.

**How it differs from other modules (variety rules):**
- **M08 Mystery Guest** also finds one person, but there the Defuser *asks the bomb questions*. Here nobody asks the bomb anything: the two players put together two half-pictures.
- **M07 Midnight Snack** uses a house too, but it's a blind maze through one room at a time. Here the whole house is on screen at once and nobody moves.

| Opening move | Core action | Expert's job | Pressure | Serial |
|---|---|---|---|---|
| "What's the case number?" then "Who's in the house?" | place every person in a room, then accuse | read statements; ask about the house; keep a grid | logic (puzzle 3–4), accuracy | — |

## Who has what

**Defuser (the bomb):**
- A **house cutaway**: 2–3 floors, 2–3 rooms per floor (attic and basement at higher levels).
  Each room shows its furniture: bed, bathtub, fridge and stove, sofa and TV, table and chairs,
  car, washing machine, boxes. At puzzle 1–2 each room also has its **name**. At puzzle 3–4 it
  doesn't, so the Defuser has to recognize "a washing machine… laundry room".
- **Things only the Defuser can see:** the dog (in one room), windows, the stairs, and the
  **crumbs** (which show which room the cookies were eaten in).
- A tray of **person tokens**: a pixel-art person with the family word under it (GRANDPA, AUNT,
  COUSIN…). Drag a token into a room. A room can hold one token or more. Some rooms stay empty.
- **CHECK** button. When everyone is in the right room, the bomb asks **WHO TOOK THE COOKIES?**
  and the Defuser presses a token.

**Expert (manual, via a CASE NUMBER from the codebook):**
- One line per person, in their own voice. No pictures, no floor plan:
  > **Grandpa:** I was upstairs.
  > **Mom:** I was in the room under the bathroom.
  > **Cousin:** I was with the dog.
- The manual's fixed rules (printed once, the same for every case):
  > 1. Find the case. Ask the Defuser for the CASE NUMBER.
  > 2. Each person was in **one** room. **Only one person was in each room.**
  > 3. *Next to* = on the same floor, side by side. *Under* / *above* = right under / right above.
  > 4. Put everyone in the right room. Then press the person who took the cookies.
  > 5. (Puzzle 4 only) **The cookie thief always lies.** Everyone else tells the truth.

**Why it needs both people:** the statements talk about things only the Defuser can see (*under
the bathroom*, *with the dog*, *next to the window*). The Defuser can't do anything without the
statements. Neither screen is enough on its own.

## Statement types

They get harder as the puzzle level goes up. Every statement is short: 3–8 words, and only one
clause at puzzle 1–2.

| Type | Example | Level | Who needs whom |
|---|---|---|---|
| Room name | I was in the garage. | 1+ | Defuser finds the garage picture (3+: no label) |
| Floor | I was upstairs. / I was downstairs. / I was in the basement. | 2+ | Defuser knows the floors |
| Not | I was not in a bedroom. | 2+ | — |
| Next to / under / above a room | I was next to the kitchen. / I was under the bathroom. | 2+ | Defuser knows the layout |
| Visible thing | I was with the dog. / My room has a window. / I was next to the stairs. | 2+ | only the Defuser can see it |
| About another person | I was with nobody. / Grandma was above me. / I was not next to Dad. | 3+ | needs the grid |
| Liar | (the thief's line is false) | 4 | try each person as the liar |

## Difficulty

| Puzzle | People | Rooms | Labels | Statements | Time | What it feels like |
|---|---|---|---|---|---|---|
| **1** (A1) | 3 | 4 | yes | room names only | ~30 s | "Crumbs in the garage." "Uncle was in the garage." Press UNCLE. No placing. |
| **2** (A2) | 4 | 6 | yes | floor, next to, the dog, window | 60–90 s | place 4 tokens; each statement leaves 1–2 choices |
| **3** (B1) | 5–6 | 7–8 | **no** | + other people, *not* | 2–3 min | a real grid; at least 2 statements only make sense together |
| **4** (B2) | 5–6 | 8–9 | no | + **the thief lies** | 3–4 min | "If Grandma is lying, then… no, two people in the kitchen. So it's Uncle." |

The **crumbs** are always visible, so the last step (who took the cookies?) is short once
everyone is placed. The fun is the placing.
At puzzle 4 the liar's own statement is false, so the crumbs room is how the team checks
whether they picked the right liar.

## Example (puzzle 3)

**Defuser's house** (no labels):
```
 upstairs:    [ big bed ]   [ bathtub ]   [ small bed, window, CRUMBS ]
 downstairs:  [ sofa, TV, DOG ]  [ fridge, stove ]  [ table, chairs ]
```
**Expert's case:**
> **Grandpa:** I was in the room with the window.
> **Grandma:** I was in a bedroom.
> **Dad:** I was next to the kitchen. I was not with the dog.
> **Mom:** I was in the room under the bathroom.
> **Uncle:** I was next to Grandma.
> **Cousin:** I was with the dog.

> **E:** Cousin was with the dog. Where is the dog?
> **D:** Downstairs. The room with the sofa and the TV.
> **E:** Living room. OK. Mom: under the bathroom. Where is the bathroom?
> **D:** Upstairs, in the middle. Under it is… the kitchen.
> **E:** Mom, kitchen. Dad was next to the kitchen, not with the dog… dining room.
> **D:** Dining room. OK.
> **E:** Grandpa was in the room with the window. Is there a window?
> **D:** Yes! The small bedroom. And there are crumbs!
> **E:** Grandpa! Grandma is in a bedroom, the other bedroom. Uncle is next to Grandma… the bathroom.
> **D:** CHECK… WHO TOOK THE COOKIES? Grandpa!

## Rules the game enforces (no honor system)

- **CHECK** only passes if every token is in its true room. A wrong CHECK is a **strike**. The
  tokens stay where they are (no hint about which are wrong), so guessing costs strikes.
- The accusation after CHECK: wrong = a strike, and the question stays.
- The **CASE NUMBER** comes from `MANUAL.pick("cookieThief")`; the same seed builds the house and
  the statements on both devices. The printed manual lists all 10 cases of the current CYCLE.

## Build notes

- **Generator, then solver.** Build a house (rooms in a grid, furniture per room type, dog,
  windows, stairs), place the people (one per room), pick the thief = the person in the crumbs room.
  Then add statements one at a time from the type pool for that level until a brute-force solver
  (all placements: 9P6 = 60,480, fine) finds **exactly one** answer.
  - Puzzle 3: reject cases a greedy one-statement-at-a-time pass can solve; at least one step
    must combine two statements.
  - Puzzle 4: for each person as the liar (their statement negated, everyone else true), solve.
    Keep the case only if **exactly one** liar choice gives exactly one placement, and that liar is
    the person in the crumbs room.
  - Every case must have at least 2 statements that need Defuser-only information (dog, window,
    position), or the Expert could solve it alone.
- Cases are seeded from `MANUAL.hash(CYCLE + id + number)`, so they're fixed per codebook number. Generate
  at load time; if any seed takes longer than ~50 ms, precompute the 10 cases into a table.
- **Art:** reuse `PX.person` (M01) for the tokens. Rooms are new pixel-art tiles drawn in code
  (see the pixel art direction): a background per room type plus the dog, crumbs, window and
  stairs overlays.
- **Vocab** for the appendix: room words, family words, upstairs, downstairs, next to, under,
  above, with, not, window, dog, cookie, crumbs, stairs.

## Skins (later)

The engine is "people, rooms, statements, one culprit", so the story can change:
- **Who broke the vase?** (the same, a different object)
- **Mystery dinner** (B2, older students): "Who poisoned the soup?" The teacher picks it.
  Off by default; the cookies version is the class default.

## Open questions

1. **Room words:** I've assumed bedroom, bathroom, kitchen, living room, dining room, garage,
   laundry room, attic, basement. Does the class quiz use others (yard, hallway, study, balcony)?
2. **People:** family words (Grandpa, Aunt, Cousin…), to reinforce Family too? Or names?
   The design assumes family words.
3. Should a person's **token show their family word** at puzzle 3–4, or only a picture plus a
   look in the statement ("Aunt has a red hat")? Words-on-tokens is the default. The other
   option adds reading.
