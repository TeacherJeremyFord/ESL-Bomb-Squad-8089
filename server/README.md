# The Bomb Squad server

`server/serve.mjs` serves the game (`web/`) and, on the same port:

- **Linked play** (`/room/ABCD`): passes messages between the bomb device and the Expert's device. This replaces the
  Cloudflare relay in `relay/` (kept for reference only).
- **Who is playing** (`/ws`): every device says who its player and partner are (class + seat, typed in once a day on
  the game's "Who is playing?" screen) and what it is doing: screen, mission, clock, mistakes, modules, and whether
  the student is on another tab, app or window.
- **Observer screen** (`/observe`): the live list, for the teacher key, a co-teacher key (watch only), or a flagged
  class + seat + name typed into the game's own boxes (`~/teaching/grades/observers/`, never in the code).
- **Records**: each bomb's record (both partners, each module's mistakes, solved or not, seconds; tab-aways) goes
  from the device to the teacher's machine. The public server writes nothing to disk and only passes it on. A device
  keeps its records until the teacher's machine says it has them, so nothing is lost while that machine is off.

```
npm install
npm test                                  # records go to a temp folder
node server/serve.mjs --port 8090         # BOMB_TEACHER_KEY, BOMB_COTEACHER_KEY, BOMB_GRADES, BOMB_RECORDS, BOMB_OBSERVER
```

| Where | How it runs | Records |
|---|---|---|
| This machine (tailnet :8090, `run_bomb_demo.sh`) | `BOMB_RECORDS=~/teaching/grades/.bomb-squad`, `BOMB_OBSERVER=~/.config/esl-bomb-squad/observer.json`, keys in `~/.config/esl-bomb-squad/teacher.env` | kept here, one file per day |
| Render (`render.yaml`) | `BOMB_GRADES=none`, the same keys set in Render's dashboard | passed on to this machine's observer |
| GitHub Pages | no server: put the Render address in `web/server.js` | stay on the device until a server is named |

This machine logs in to the Render server as the observer: set its address at `/observe` on this machine (or the
homepage's Controls: Off / School hours / Always). Class 000 is never saved. The Insights site
(`~/Projects/insights`, tailnet :8481) reads the kept records.
