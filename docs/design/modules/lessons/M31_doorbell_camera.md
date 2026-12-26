# M31: Doorbell Camera (WHO / WHEN)

**Lesson:** Wh-words: who vs when
**Status:** Design (2026-11-30)
**Puzzle levels:** 1–3
**Set overview:** [M30–M35](M30-M35_wh_words_overview.md)

## The hook

Someone took a package from the front door. The bomb has the **doorbell camera**: drag the
time slider and you see who was at the door at that time. The police note in the manual says
*either* who it was *or* when they came. The lock asks for the **other one**.

## Who has what

- **Defuser:** the camera (a pixel-art front door, `PX.person` visitors) and a time slider
  (8 AM–8 PM in hour steps at P1; days at P2). Each visitor wears a name tag. Below it, the lock,
  with one light on: **WHO?** (pick a name tile) or **WHEN?** (pick a time tile).
- **Expert:** the POLICE NOTE for the CASE NUMBER: 1–3 short lines.
  > The package man came at 4:00.  *(the lock wants WHO)*
  > The package man is Ben.  *(the lock wants WHEN)*

**Why both are needed:** the Expert has one fact, the Defuser has the camera that links names to
times. The Defuser has to say which light is on ("WHO is lit!"). The Expert has to see that
the note gives a WHEN and the lock wants a WHO, and tell the Defuser what to look for.

## Difficulty

| Puzzle | Camera | Note | Traps | Time |
|---|---|---|---|---|
| 1 (A1) | one day, 6 visitors, clock times | one fact (who or when) | none | 60 s |
| 2 (A2) | one year, one visit a month (time tiles "in May") | one fact | visitors named **May, June, April**, so "May" is both a name tile and a time tile | 90 s |
| 3 (B1) | one day, 8 visitors | 2–3 lines that chain: "The package man came after the mailman." "The mailman is Tom." | info in pieces: the Expert needs paper | 2–3 min |

P2 in detail: the slider runs January–December, one visit a month. A girl named May visits in
June. "WHO came in May?" and "WHEN did May come?" have different answers, and both kinds of
tile say "May".

## Enforced

- The lock only accepts the tile type of the lit light, and a wrong tile is a strike (new case).
- The light (WHO/WHEN) is random per round, and so is which kind of fact the note gives, so
  the conversion goes both ways.
- Can't be memorized: CASE NUMBER codebook; the camera timeline is seeded from it.

## Variety check

Opening move: "Which light is on: WHO or WHEN?" Core action: scrub a timeline (new). Expert's
job: decide what kind of fact they hold, and what to ask for. Pressure: search.
Differs from M23 Cookie Thief and M21 Lineup: no deduction from looks; the whole puzzle is
turning a WHEN into a WHO and back.

## Build notes

- Reuse `PX.person` traits; name tags are plain text above heads.
- P3 chain notes: "after/before [name]", one link only, solver checks a unique answer.
