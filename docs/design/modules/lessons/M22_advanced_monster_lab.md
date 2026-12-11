# M22: Advanced Monster Lab

**Lesson:** Animals of Planet Earth, Animal Body Parts (A0) and Lecture 3 "Body Clues"
**Status:** Design + art in progress (2026-11-21)
**Twin of:** M-original Monster Lab (A1). This is the harder version.

> This folder (`lessons/`) holds modules built for a specific classroom lesson. Their words are
> outside the 260-word list, so `vocab_tracker.py` does not read this folder.

## The hook

The bomb shows **one monster**. The Expert has a **catalog of named monsters**, each described in
words. The Defuser describes the monster ("It has feathers. It has three eyes. It has hooves."),
the Expert finds the one that fits, and spells the name. The Defuser **types the name** and
presses ENTER. So the team says the body words *and* spells a name letter by letter.

## Body words from the lesson

The lesson's eight body clues are fur, feathers, scales, wet skin, gills, lungs, fins and wings.

- **Lungs** can't be seen, so they're out.
- **Wet skin** becomes plain **skin**: "no fur, no feathers, no scales". Wet or dry can't be
  shown clearly in pixel art.
- That leaves **fur, feathers, scales, skin, gills, fins, wings**.

## Features (parts kit: `web/sprites/creature.js`)

| Group | Options |
|---|---|
| Body covering | fur · feathers · scales · skin |
| Lesson parts | gills (yes/no) · fins (as arms) · wings |
| Pattern | spots · stripes · none (solid) |
| Colors | body color · spot/stripe color · eye color |
| Size | tall / short · fat / thin |
| Heads | 1–3 · round / square / triangle |
| Eyes | 1–4 per head · round / square / triangle |
| Nose | nose / no nose (a beak has no nose) |
| Mouth | mouth / beak |
| Ears | none · pointy · round |
| Arms | 0–4 · hands · tentacles · fins |
| Wings | none · wings (feathered if the monster has feathers, bat wings if not). Wings with arms = angel / demon / birdman; wings with no arms = bird |
| Legs | 0–4 |
| Feet | paws · hooves · feet (like ours) · hand-feet (like a monkey) · tentacles (no feet) |
| Tail | none · long tail · fish tail |
| Horns | none · horns · antennae |

Extras to consider later: claws, teeth/fangs, shell, long neck, big/small eyes.

## Game rules (to finish after the art is approved)

- A LAB NUMBER (codebook sync, like Gift Shop) picks the Expert's catalog page.
- Each catalog entry lists 4–6 features. The monsters on a page are built so that 2–3 features
  are never enough to find the answer.
- Typing: a text box + ENTER on the bomb. A wrong name is a strike and a new monster.

## Future twins (noted 2026-11-21, not built yet)

Both use the same parts kit.

1. **Find it (like M21 Lineup).** The bomb shows ~6 monsters. The Expert's manual has one
   description for the lab number ("It has feathers, three eyes and hooves. It has no ears.").
   The Expert describes and the Defuser finds it. The generator makes sure 2–3 features are never
   enough. The direction is reversed from Name it: the Expert does the speaking.
2. **Build it (Mr. Potato Head).** The Expert reads a description and the Defuser builds the
   monster with buttons (covering, heads, eyes, feet…), then presses DONE. The Defuser has to
   understand every word, since there's nothing to look at.
