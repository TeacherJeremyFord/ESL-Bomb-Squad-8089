# M29: Everyone in Place (people, pets and things in rooms)

**Lesson:** Rooms of the House (**3.7%**), Family (**21.7%**), Animals (**66.4%**)
**Status:** Design (2026-11-29). User idea: match pets to family members; move obvious objects into the right
rooms; and "a module could do all of them".
**Puzzle levels:** 1–4

## The hook

> "Father is in the kitchen with the cat and the ball."
> "Mother is in the dining room with the dog and the box."

The Defuser has a house with **no words anywhere**: unlabeled rooms, plus family members, pets and things
standing in a jumble at the front door. The Expert has the sentences. The Defuser moves everyone and
everything into place. Every sentence is a chain of words the Defuser has to recognize as pictures:
*father* → the man with the tie, *kitchen* → the room with the fridge, *cat* → the cat, *ball* → the ball.

## Who has what

- **Defuser:** the house cutaway (the same room art as M23: `PX.homeRoom`; no labels, shuffled per
  round), and a **front door** tray with people (`PX.person`, no name tags), pets (cat, dog, bird, fish,
  rabbit, turtle) and stand-out things (ball, box, kite, doll, book, cake: big, obvious objects, never
  background furniture). Tap a piece, then tap a room. A HOUSE NUMBER. CHECK.
- **Expert:** the HOUSE NUMBER page (codebook): one sentence per person. Pets and things are always
  *with* someone, so each sentence carries a whole group.

## Puzzle levels

| Puzzle | What's on the board | The Expert's lines | Time |
|---|---|---|---|
| **1: Whose Pet?** (A1) | no house: 4 people and 4 pets; tap a person, then their pet | "The cat is Grandma's." "Father has a dog." | 30 s |
| **2** (A1–A2) | 4 rooms, 3 people, 3 pets | "Father is in the kitchen with the cat." | 60 s |
| **3** (A2) | 6 rooms, 4 people, 3 pets, 4 things | "Mother is in the dining room with the dog and the box." Rooms and things the Defuser has to recognize, not just people | 90 s |
| **4** (B1) | 8 rooms (attic, basement), 5 people (+ uncle, aunt, cousin), pets, things | Half the facts come from **each side** (below) | 2–3 min |

**Puzzle 4, two-way information ("random info"):** the Expert's page says where the people are, but not
which pets or things go with them. The **bomb** shows a **photo board** (pictures only) of each pet with
its owner: the dog sitting with the girl, the bird on the old man's hand. So:
- the Expert reads "Cousin Max is in the attic with his pet and the kite",
- and the Defuser has to find whose pet is whose on the photo board and say it: "The cousin's pet is…
  the rabbit."

Neither screen is enough. Pets-to-family matching (the user's idea) becomes the link between them.

## Enforced

- CHECK passes only if every piece is in its room. A wrong CHECK is a strike, and pieces stay where they
  are.
- Puzzle 1: a wrong pair is a strike; the right pair locks in.
- Can't be memorized: the house layout and the starting jumble are random per round. The groups come from
  the HOUSE NUMBER (codebook; a new CYCLE makes new pages). At puzzle 4 the pet owners on the photo
  board are random per round, so the Expert's page can't say them.

## How it differs from M23 Cookie Thief and M06 Messy Desk

- **M23** places people from *logic* (under, next to, a liar). Here every sentence says where things go
  outright, and the work is **recognizing words as pictures**: unlabeled rooms, unlabeled family
  members, many objects. It's the easier, more vocabulary-heavy sibling. Good before M23 in a mission.
- **M06 Messy Desk** checks things against *rules* ("pens go in the cup"). Here the target is a *list
  of sentences*, and at puzzle 4 the facts are split across both screens.

| Opening move | Core action | Expert's job | Pressure | Serial |
|---|---|---|---|---|
| "What's the house number?" / "Who is with the dog?" | sort many pieces into rooms | read sentences; ask what pictures show | accuracy and volume | — |

## Build notes

- Reuse `PX.homeRoom` and `PX.homeDog` (`web/sprites/home.js`), `PX.person`, and `PX.animal` /
  `PX.toy` for the small pieces. **New art:** a full-body cat, bird, fish (in a bowl) and rabbit at the
  dog's size. The 16×16 heads read badly at room size (the dog head looked like a girl's face).
- Family looks must be obvious with no labels: grandpa (gray hair, cane), grandma (white hair, bun),
  father (tall man), mother (tall woman), brother (boy), sister (girl), baby. Uncle/aunt/cousin only at
  puzzle 4, where the photo board and the sentences tell them apart.
- Vocab: the room words, family words, pets, things, with, is, has, his/her, 's.

## Open questions

1. Which pets and things does your class lesson use? The defaults above come from the 260 list (cat, dog,
   bird, fish, rabbit, turtle; ball, kite, doll, book, box, cake).
2. Puzzle 1 ("Whose Pet?") could also be its own short module for an A0 warm-up mission.
