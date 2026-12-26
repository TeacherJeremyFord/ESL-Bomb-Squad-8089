# Vocabulary Discovery: Design Notes

*Draft v0.1, 2026-11-29. Ideas only: nothing here is built yet.*

## 1. The Problem

Students get stuck on words they should already know. All of the 260 school words are words the
school expects them to know by 6th grade, and the modules use 252 of them, but in class some students still
don't know basic words. Some don't even know their colors.

The class is mixed, so we need two things at once:

- **Students who know the words should go fast.** No extra steps, no help they don't need,
  nothing that feels like a lesson.
- **Students who don't know the words should be able to learn them in the game,** without being
  pulled out, singled out, or handed a word list.

## 2. The Goal: Discovery, Not Teaching

Students should feel that they *worked out* a word, not that they were *taught* it. They play the
game, and the words come with it.

**The design rule:** put the word on one side and the meaning on the other. Nobody is told what the word means.
They find out because the bomb accepts or rejects their guess. This is the Information Gap Principle
(`esl_bomb_squad_design.md`) turned toward vocabulary.

Today the bomb puts a word on a label, and Appendix B gives the Chinese before anyone plays. That
part feels like teaching.

## 3. Principle: Help Comes After a Mistake, Never Before

To let strong students go fast and weak students learn, **help is only given after a mistake**:

- A student who knows the word never makes the mistake, so never sees the help. They go fast.
- A student who doesn't know it makes a mistake, and *then* sees what the word means: a picture,
  a color, a funny animation. Help shows up exactly when that student needs it.
- No one picks "easy mode", so nobody has to admit they need help in front of their friends.

The ideas below use this rule wherever they can.

## 4. Ideas

### 4.1 Guess by Elimination ("The Odd One Out")

- The Defuser sees 4 pictures with no labels. The Expert's rule uses 3 known words and 1 new word
  ("Cut the wire under the **ruler**").
- The students know the cat, the apple and the bus, so the strange word must be the last picture. They work
  it out themselves.
- **Build:** one shared engine (like `window.ORDER_MODULE`), reused for any group of words, so
  any part of the 260 list can get a module.
- **For mixed classes:** the "known" words are the safe ones. Over time, a word that was new
  becomes a "known" word, so it can help find the next new word.

### 4.2 Funny Strikes ("Robot Morning")

- The Expert reads "The robot wants to **wear** a hat and **eat** a cake." The Defuser drags each
  thing to the robot's head or its mouth.
- If they get it wrong, the robot tries to eat the hat. The strike shows what the word means, and
  the kids remember it because it's funny.
- Covers two of the unused words: *eat*, *wear*.
- **For mixed classes:** fast students never see the joke; slow students learn from it.

### 4.3 Less Help Each Level ("Lost & Found")

- Use the puzzle levels to take away help step by step:
  - Level 1: picture and word in the manual.
  - Level 2: word only.
  - Level 3: only a description in known words ("It is long. You draw lines with it.").
- By level 3 they work out the meaning from English, not from Chinese.
- Covers the unused school words: *ruler, pencil, notebook*.

### 4.4 Grammar Words in Ask Lines

- *when* and *may* don't need new modules. They can go into Ask lines in modules we already have:
  - Meet Up / Meeting Time: Ask: "**When** are you free?"
  - Greeting Door: Ask: "**May** I come in?"
- The students use the word because they need it to solve the puzzle.

### 4.5 Words You Find, Not a Word List

- Change Appendix B from a list given at the start into a sticker book that fills up as you play. When a module is
  solved, the bomb shows "🔍 NEW WORD FOUND: ruler 尺".
- The Chinese is a **reward** for working out the word, not a hint before they try.
- Saved on the Defuser's device (works in paper mode too, since the bomb is always a device).
- Fast students fill the book quickly, which is its own reward.

### 4.6 Words Get Help After a Strike (adaptive, per word)

- The Defuser's device remembers which **words** caused strikes (not just which modules).
- The next time that word comes up, the bomb shows a little help: a color swatch next to "RED", a
  small picture next to "ruler". After a few rounds with no strike on that word, the help goes away.
- Students who know the word never get help, so they go fast. Students who don't get help on
  exactly the words they are missing.
- Saved per device; partners swap devices, so it is "this device's" memory, not one student's.
  Good enough for a classroom, and it never names anyone.

### 4.7 Ask for Help, and Pay in Time

- A small 👁 PEEK button on a module shows the pictures for its words for 3 seconds, and costs a few
  seconds of bomb time.
- It is a choice, not a level: fast students skip it to save time; struggling students use it and still
  finish. It costs time, not a strike, so using it is never a failure.
- Stars on the results screen: a no-PEEK clear earns a ⚡ badge, so strong students want to go
  without it.

### 4.8 Basic Words First: a Colors Warm-Up Line

For students who don't know colors (and other A0 basics), a short **warm-up mission**:

- Very short modules where the color *is* the answer: "Press RED" with 4 colored buttons. One
  word, one choice, and help after a strike.
- Fast students finish in under 30 seconds and go on to the real missions. Struggling students can play
  it again, and every try teaches something.
- Framed as part of the story ("Training Day", "Security Check"), not as a test.
- Can also act as a quick check: a strike on "RED" in the warm-up turns on the help in 4.6 for
  "RED" in later missions on that device.

### 4.9 Teacher View: Which Words Are Hard

- The device already knows which words caused strikes and PEEKs (4.6, 4.7). Show that on the results
  screen / report: "Words that caused strikes: purple, ruler, Thursday."
- The teacher learns which words the class really doesn't know, which is the real problem behind
  this doc.

## 5. Constraints to Keep in Mind

- **The two devices don't talk.** Help that changes during play (4.6, 4.7) has to live on the bomb.
  The Expert's manual (and the printed paper manual) can't change during play.
- **Paper manuals.** Any picture help in the manual has to work on paper, and printing may be black
  and white, so a color swatch needs a pattern or a word in the box as well.
- **Don't give the answer away.** A color swatch next to a color word only teaches the word if the
  student still has to *say* or *find* the word. Help should explain the word, not solve the puzzle.
- **Reading is already hard.** Help should be pictures, colors and animation, not more text.

## 6. Open Questions

- Should help after a strike be on by default, or a teacher setting?
- Should the sticker book (4.5) be one book per device, or reset each class?
- Warm-up (4.8): one colors mission, or one warm-up per word group (colors, numbers, days)?
- Does PEEK (4.7) fit the timer modes, including No Timer?

## 7. Suggested Order

1. **4.6 help after a strike** + **4.8 colors warm-up**: these hit the real problem (basic words)
   right away, and help fast and slow students together.
2. **4.5 sticker book** + **4.9 teacher view**: built on the same per-word tracking.
3. **4.1 elimination engine**, then **4.2 Robot Morning** as its first themed module.
4. **4.3**, **4.4**, **4.7** as time allows.
