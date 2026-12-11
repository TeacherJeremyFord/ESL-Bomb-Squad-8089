# Off-List Words

Words the game uses (or a design needs) that are on **neither** the 260-word list
(`vocab_260.tsv`, words students already know) **nor** the 1200-word list (`reference/1200 Words.pdf`, local only,
words being taught).

**Rule:** swap an off-list word for one on a list when possible. If nothing on either list will
do, add it here so it gets flagged.

Where the lists fit:
- **Instructions and buttons** should use 260 words. Puzzle content can use 1200 words, more of
  them as the puzzle level rises.
- Word forms count as on the list when the base word is (closed → close, notes → note,
  wake up → wake, put on → put + on, more than → more + than).

Last checked: 2026-11-30, against every "Off-list words" note in the module docs and module code.

## Flagged: no alternative on either list

| Word | Used in | Why it stays |
|---|---|---|
| calendar | M20 Meeting Time (title, labels) | "plan" and "date" are on the 1200 list but don't name the thing. Possible: "MY WEEK". |
| plug | M09 Mood Plugs (the core object) | Nothing else names it. |
| elevator | M34 Help Desk (design text only) | Never shown on screen; the panel shows floor numbers. |

## Swap possible (not done yet, waiting on your OK)

These are in modules that are already built, so nothing has been changed.

| Word | Used in | Swap | Note |
|---|---|---|---|
| press | buttons and instructions in most modules | **push** (1200) | Neither press nor push is on the 260 list, and neither is touch or put, so the button verbs go past the 260 either way. Press was approved earlier (build spec). |
| tray | M02, M15, M16, M23 | **plate** (1200) in M02 (food). In M15/M16/M23 the "tray" is a card holder; it could just be dropped from the label. | |
| guest | M08 Mystery Guest | **visitor** is off-list too. "Party friend"? Or keep, and move it to the flagged table. | |
| coin | M10 Gift Shop | **money** or **dollar** (1200) | |
| through | M12 Animal Race Day | **past** or **across** (1200), depending on the sentence | |
| ice pack, hot water bag | M11 Monster Clinic | **ice** + **pack** and **hot** + **water** + **bag** are each on the 1200 list | Probably fine as-is: every part is on a list. |

## Swapped already

| Was | Now | Where |
|---|---|---|
| quickly / slowly | fast / slow | M32 Rush Hour |
| hall | hill | M34 Help Desk |
| diary | notebook page | M33 Torn Page |
| invitation | party card | M30 Party Line |
| thief | package man | M31 Doorbell Camera |
| night guard | night nurse | M30–M35 overview trap list |

## Good news from the 1200 list

Older docs flagged these as off-list (against the 260). The 1200 list has them, so they're fine
now: give, order, light, first, hurry, photo, family, aunt, uncle, cousin, feed, put, take,
open, close, tree, radio, race, team, gate, now, ticket, map, then, island, airport, clock, next,
ready, move, wrong, right, must, touch, count, meet, free, busy, ask, question, party, send,
true, note, wake, back, room, quiet, front, row, face, buy, pay, price, more.
**left, right, up, down** are on the 1200 list too, so M07 Midnight Snack's "no left/right/up/down"
limit no longer applies, at least at higher puzzle levels.
