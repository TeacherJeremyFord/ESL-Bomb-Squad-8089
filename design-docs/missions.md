# Missions: working list

Developer list of the campaign missions and the modules in each. The source of truth is `MISSIONS` in
`web/index.html`. When you change a mission there, change this file in the same commit.

Last updated 2026-11-30 · 29 missions · 50 modules.

## Rules (from the comments in `web/index.html`)

- **Order:** at each English level the puzzles get harder first, then the English goes up. Students never
  meet new words and a new kind of thinking in the same step.
- **Levels on a card:** the highest English level and the highest puzzle level among its modules.
- **Finale:** the **last** module in the list (bold below). It stays locked until the others are defused.
  This needs 3 or more modules.
- **Ids:** saved stars are stored by `id`. A mission keeps its id when it moves. A new mission takes the next
  unused id (next free: **m30**). The card number (#) is only the position in the list.
- **Tutorial:** Missions 1–3 are the tutorial (`tutorial:true`). `tutorial.html#practice` walks through them.

## Missions

### English A1

| # | id | Name | Puzzle | Time | Modules (finale last, in bold) |
|---|---|---|---|---|---|
| 1 | m1 | Just Wires 📘 | 🧩2 | 5:00 | Color Wires (A1/🧩2) |
| 2 | m2 | Just Clocks 📘 | 🧩1 | 5:00 | Time Lock: One Clock (A1/🧩1) |
| 3 | m3 | Just Monsters 📘 | 🧩2 | 5:00 | Monster Lab (A1/🧩2) |
| 4 | m17 | Just Maps | 🧩1 | 5:00 | World Tour (A1/🧩1) |
| 5 | m4 | First Bomb | 🧩2 | 5:00 | Color Wires (A1/🧩2) · Monster Lab (A1/🧩2) |
| 6 | m18 | Good Morning | 🧩1 | 5:00 | Day Order (A1/🧩1) · Greeting Door (A1/🧩1) · **Time Lock: One Clock (A1/🧩1)** |
| 7 | m25 | Cookie Jar | 🧩1 | 5:00 | Week Order (A1/🧩1) · Greeting Door (A1/🧩1) · **Cookie Thief: Quick (A1/🧩1)** |
| 8 | m5 | Who Is It? | 🧩2 | 5:00 | User Name (A1/🧩2) · Color Wires (A1/🧩2) · **Guess Who (A1/🧩1)** |
| 9 | m19 | Who's There? | 🧩2 | 5:00 | Greeting Door: Three Doors (A1/🧩2) · Guess Who (A1/🧩1) · **Lineup (A1/🧩2)** |
| 10 | m6 | Snack Time | 🧩2 | 5:00 | Symbol Keypad (A1/🧩2) · Monster Lab (A1/🧩2) · **Vending Machine (A1/🧩2)** |
| 11 | m16 | Tick Tock | 🧩3 | 7:00 | User Name (A1/🧩2) · Vending Machine (A1/🧩2) · **Time Lock: Two Clocks (A1/🧩3)** |
| 12 | m20 | Time Bomb | 🧩4 | 8:00 | Greeting Door: Five Doors (A1/🧩3) · Time Lock: Two Clocks (A1/🧩3) · **Time Lock (A1/🧩4)** |

### English A2

| # | id | Name | Puzzle | Time | Modules (finale last, in bold) |
|---|---|---|---|---|---|
| 13 | m21 | Spy Trip | 🧩2 | 7:00 | Lineup (A1/🧩2) · Word Buttons (A2/🧩2) · **World Tour: Blank Map (A2/🧩2)** |
| 14 | m26 | Who Ate It? | 🧩2 | 7:00 | Week Order (A1/🧩1) · Number Keypad (A2/🧩2) · **Cookie Thief: Easy (A2/🧩2)** |
| 15 | m7 | Number Day | 🧩3 | 7:00 | Number Keypad (A2/🧩2) · Teen Code (A2/🧩1) · Sliders (A2/🧩3) · **Big Button (A2/🧩2)** |
| 16 | m8 | Family Day | 🧩3 | 7:00 | Word Buttons (A2/🧩2) · Guess Who (A1/🧩1) · **Family Photo (A2/🧩3)** |
| 17 | m22 | Busy Week | 🧩3 | 8:00 | Day Order (A1/🧩1) · Busy Week (A2/🧩3) · **Meet Up (A2/🧩3)** |
| 18 | m23 | Free Time | 🧩3 | 8:00 | Busy Week: When? (A2/🧩3) · Teen Code (A2/🧩1) · **Meeting Time (A2/🧩3)** |
| 19 | m9 | Lunch Time | 🧩4 | 7:00 | Vending Machine (A1/🧩2) · Gift Shop (A2/🧩3) · **Lunch Rush (A2/🧩4)** |
| 20 | m10 | School Day | 🧩4 | 7:00 | Memory (A2/🧩4) · Messy Desk (A2/🧩3) · **School Bell (A2/🧩3)** |

### English B1

| # | id | Name | Puzzle | Time | Modules (finale last, in bold) |
|---|---|---|---|---|---|
| 21 | m24 | Twins | 🧩2 | 7:00 | Symbol Panel (B1/🧩1) · Teen Code: Twins (B1/🧩1) · **Mood Plugs (B1/🧩2)** |
| 22 | m27 | Cookie Case | 🧩3 | 8:00 | Switchboard (B1/🧩2) · Combo Lock (B1/🧩3) · **Cookie Thief (B1/🧩3)** |
| 23 | m11 | Rainy Day | 🧩4 | 7:00 | Crack the Code (A2/🧩4) · Switchboard (B1/🧩2) · **Weather Wardrobe (A2/🧩3)** |
| 24 | m12 | City Trip | 🧩4 | 7:00 | Combo Lock (B1/🧩3) · World Clock (B1/🧩3) · **Ticket Machine (B1/🧩4)** |
| 25 | m28 | Shopping Day | 🧩4 | 10:00 | Mood Plugs (B1/🧩2) · Weather Wardrobe (A2/🧩3) · **Gift Shop: Price List (B1/🧩4)** |
| 26 | m13 | Night House | 🧩4 | 10:00 | Symbol Panel (B1/🧩1) · Mood Plugs (B1/🧩2) · **Midnight Snack (B1/🧩4)** |
| 27 | m14 | Monster Hospital | 🧩4 | 10:00 | Monster Lab (A1/🧩2) · Mystery Guest (B1/🧩4) · **Monster Clinic (B1/🧩3)** |
| 28 | m15 | The Big One | 🧩4 | 10:00 | School Bell (A2/🧩3) · Gift Shop (A2/🧩3) · Ticket Machine (B1/🧩4) · **Animal Race Day (B1/🧩3)** |

### English B2

| # | id | Name | Puzzle | Time | Modules (finale last, in bold) |
|---|---|---|---|---|---|
| 29 | m29 | Liar, Liar | 🧩4 | 10:00 | Mystery Guest (B1/🧩4) · Gift Shop: Price List (B1/🧩4) · **Cookie Thief: Liar (B2/🧩4)** |

📘 = tutorial mission. (English/🧩puzzle) after each module is that module's own levels.

## Modules: which missions use them

Sorted by English level, then puzzle level, then name (the Free Play order). **—** means no mission uses it yet.

| Module | id | English | Puzzle | Missions (#) | File |
|---|---|---|---|---|---|
| Cookie Thief: Quick | `cookieThiefQuick` | A1 | 🧩1 | 7★ | `m23-cookie-thief.jsx` |
| Day Order | `dayOrder` | A1 | 🧩1 | 6, 17 | `m15-day-order.jsx` |
| Greeting Door | `greetingDoor` | A1 | 🧩1 | 6, 7 | `m18-greeting-door.jsx` |
| Guess Who | `guessWho` | A1 | 🧩1 | 8★, 9, 16 | built in (`index.html`) |
| Time Lock: One Clock | `timeLockOne` | A1 | 🧩1 | 2, 6★ | `m14-time-lock.jsx` |
| Week Order | `weekOrder` | A1 | 🧩1 | 7, 14 | `m22-week-order.jsx` |
| World Tour | `worldTour` | A1 | 🧩1 | 4 | `m17-world-tour.jsx` |
| Color Wires | `colorWires` | A1 | 🧩2 | 1, 5, 8 | built in (`index.html`) |
| Greeting Door: Three Doors | `greetingDoor3` | A1 | 🧩2 | 9 | `m18-greeting-door.jsx` |
| Lineup | `lineup` | A1 | 🧩2 | 9★, 13 | `m21-lineup.jsx` |
| Monster Lab | `monsterLab` | A1 | 🧩2 | 3, 5, 10, 27 | built in (`index.html`) |
| Symbol Keypad | `symbolKeypad` | A1 | 🧩2 | 10 | built in (`index.html`) |
| User Name | `userName` | A1 | 🧩2 | 8, 11 | built in (`index.html`) |
| Vending Machine | `vendingMachine` | A1 | 🧩2 | 10★, 11, 19 | built in (`index.html`) |
| Greeting Door: Five Doors | `greetingDoor5` | A1 | 🧩3 | 12 | `m18-greeting-door.jsx` |
| Time Lock: Two Clocks | `timeLockTwo` | A1 | 🧩3 | 11★, 12 | `m14-time-lock.jsx` |
| Time Lock | `timeLock` | A1 | 🧩4 | 12★ | `m14-time-lock.jsx` |
| Teen Code | `teenCode` | A2 | 🧩1 | 15, 18 | `m13-teen-code.jsx` |
| Big Button | `bigButton` | A2 | 🧩2 | 15★ | built in (`index.html`) |
| Cookie Thief: Easy | `cookieThiefEasy` | A2 | 🧩2 | 14★ | `m23-cookie-thief.jsx` |
| Number Keypad | `numberKeypad` | A2 | 🧩2 | 14, 15 | built in (`index.html`) |
| Word Buttons | `wordButtons` | A2 | 🧩2 | 13, 16 | built in (`index.html`) |
| World Tour: Blank Map | `worldTourBlank` | A2 | 🧩2 | 13★ | `m17-world-tour.jsx` |
| Busy Week | `busyWeek` | A2 | 🧩3 | 17 | `m16-busy-week.jsx` |
| Busy Week: When? | `busyWeekWhen` | A2 | 🧩3 | 18 | `m16-busy-week.jsx` |
| Family Photo | `familyPhoto` | A2 | 🧩3 | 16★ | `m01-family-photo.jsx` |
| Gift Shop | `giftShop` | A2 | 🧩3 | 19, 28 | `m10-gift-shop.jsx` |
| Meet Up | `meetUp` | A2 | 🧩3 | 17★ | `m19-meet-up.jsx` |
| Meeting Time | `meetingTime` | A2 | 🧩3 | 18★ | `m20-meeting-time.jsx` |
| Messy Desk | `messyDesk` | A2 | 🧩3 | 20 | `m06-messy-desk.jsx` |
| School Bell | `schoolBell` | A2 | 🧩3 | 20★, 28 | `m04-school-bell.jsx` |
| Sliders | `sliders` | A2 | 🧩3 | 15 | built in (`index.html`) |
| Weather Wardrobe | `weatherWardrobe` | A2 | 🧩3 | 23★, 25 | `m03-weather-wardrobe.jsx` |
| Crack the Code | `crackTheCode` | A2 | 🧩4 | 23 | built in (`index.html`) |
| Lunch Rush | `lunchRush` | A2 | 🧩4 | 19★ | `m02-lunch-rush.jsx` |
| Memory | `memory` | A2 | 🧩4 | 20 | built in (`index.html`) |
| Symbol Panel | `symbolPanel` | B1 | 🧩1 | 21, 26 | built in (`index.html`) |
| Teen Code: Twins | `teenCodeTwins` | B1 | 🧩1 | 21 | `m13-teen-code.jsx` |
| Mood Plugs | `moodPlugs` | B1 | 🧩2 | 21★, 25, 26 | `m09-mood-plugs.jsx` |
| Switchboard | `colorSwitchboard` | B1 | 🧩2 | 22, 23 | built in (`index.html`) |
| Animal Race Day | `animalRace` | B1 | 🧩3 | 28★ | `m12-animal-race-day.jsx` |
| Combo Lock | `combinationLock` | B1 | 🧩3 | 22, 24 | built in (`index.html`) |
| Cookie Thief | `cookieThief` | B1 | 🧩3 | 22★ | `m23-cookie-thief.jsx` |
| Monster Clinic | `monsterClinic` | B1 | 🧩3 | 27★ | `m11-monster-clinic.jsx` |
| World Clock | `worldClock` | B1 | 🧩3 | 24 | built in (`index.html`) |
| Gift Shop: Price List | `giftShopList` | B1 | 🧩4 | 25★, 29 | `m10-gift-shop.jsx` |
| Midnight Snack | `midnightSnack` | B1 | 🧩4 | 26★ | `m07-midnight-snack.jsx` |
| Mystery Guest | `mysteryGuest` | B1 | 🧩4 | 27, 29 | `m08-mystery-guest.jsx` |
| Ticket Machine | `ticketMachine` | B1 | 🧩4 | 24★, 28 | `m05-ticket-machine.jsx` |
| Cookie Thief: Liar | `cookieThiefLiar` | B2 | 🧩4 | 29★ | `m23-cookie-thief.jsx` |

★ = the finale of that mission.

## Notes and ideas

- Missions 7, 14, 22, 25, 29 (ids m25–m29) were added on 2026-11-30 for Week Order, Gift Shop: Price List and the four Cookie Thief versions.
- Liar, Liar (#29) is the only B2 mission so far, so it comes after The Big One.
