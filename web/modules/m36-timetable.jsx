/* ===== M36 TIMETABLE (A2: school classes, times, names, days) =====
 * The Bomb Squad take on Space Crew's timetable. The Defuser has a class timetable: four people across the top
 * (MARY, JOE, PAT, BOB, in a new order every round), the hours from 8 AM down to 4 PM (the last row is 4 to 5 PM),
 * LUNCH at 12 PM. Six boxes are marked "?". Under the timetable are the thirteen school classes, each a stack:
 * a class can be dragged out as often as it is needed (or tap a class, then tap a box).
 * The Expert has three whole timetables (MONDAY, WEDNESDAY, FRIDAY). The Defuser says the day, the person and the
 * time; the Expert finds the class: "Joe goes to PE class at 9 o'clock."
 * Every round at least one class is needed twice (two or three people go to the same class at the same time), so
 * the stacks matter. The same class is at other times on the other days, so the day matters.
 * Fixed manual (no sync number). Wrong CHECK: strike, and a new day and new boxes.
 * The class words are the unit's thirteen, the same as Space Crew's (shared/modules/classes.ts there).
 * Off-list words: history, geography, civics, health, home economics, class, timetable, o'clock, the four names.
 */
(() => {
  const { useState, useRef, useEffect } = React;
  const TEST = {};
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  const CLASSES = ["PE", "music", "English", "Chinese", "math", "science", "history", "geography", "civics", "art", "computer", "health", "home economics"];
  const PEOPLE = ["MARY", "JOE", "PAT", "BOB"];
  const DAYS = ["MONDAY", "WEDNESDAY", "FRIDAY"];
  const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16];          // 12 is LUNCH for everyone
  const CLASS_HOURS = HOURS.filter((h) => h !== 12);
  const hourText = (h) => (h === 12 ? "12 PM" : h > 12 ? `${h - 12} PM` : `${h} AM`);
  const sayHour = (h) => `${h > 12 ? h - 12 : h} o'clock`;
  const cardText = (c) => `${c.toUpperCase()} CLASS`;
  /* --- the timetables: one line for each day, one string for each person (MARY, JOE, PAT, BOB): the classes at
         8, 9, 10, 11 AM and 1, 2, 3, 4 PM. Nobody has the same class twice in a day. --- */
  const TABLES = [
    ["music|home economics|English|history|art|Chinese|geography|PE", "civics|home economics|history|Chinese|art|computer|English|science", "history|civics|geography|home economics|music|health|math|English", "science|home economics|geography|civics|math|music|health|art"],
    ["music|math|art|Chinese|geography|computer|PE|history", "English|PE|home economics|art|computer|music|science|history", "geography|civics|PE|health|music|home economics|science|history", "history|art|Chinese|PE|science|computer|health|civics"],
    ["home economics|English|Chinese|civics|art|science|history|geography", "history|Chinese|home economics|computer|music|health|science|geography", "PE|music|civics|English|Chinese|health|history|geography", "geography|art|PE|music|home economics|math|civics|history"],
  ];
  // PLAN[day][person][hour] = class
  const PLAN = TABLES.map((day) => day.map((s) => Object.fromEntries(s.split("|").map((c, i) => [CLASS_HOURS[i], c]))));
  const key = (person, hour) => `${person}@${hour}`;
  // the hours of a day when two or more people go to the same class: [{ hour, cls, people: [person index] }]
  const shared = (day) => CLASS_HOURS.flatMap((h) => {
    const by = {}; PLAN[day].forEach((p, i) => (by[p[h]] = by[p[h]] || []).push(i));
    return Object.entries(by).filter(([, who]) => who.length > 1).map(([cls, people]) => ({ hour: h, cls, people }));
  });
  const BOXES = 6;
  // A round: a day, the people in a new order, and six boxes to fill. Two of them are one shared class (two people,
  // same time), the others are anywhere; every person has at least one box.
  const makeRound = () => {
    for (;;) {
      const day = Math.floor(Math.random() * DAYS.length), s = pick(shared(day)), two = shuffle(s.people).slice(0, 2);
      const boxes = new Set(two.map((p) => key(p, s.hour)));
      const all = shuffle(PEOPLE.flatMap((_, p) => CLASS_HOURS.map((h) => key(p, h))));
      for (const k of all) { if (boxes.size >= BOXES) break; boxes.add(k); }
      const list = [...boxes].map((k) => { const [p, h] = k.split("@").map(Number); return { person: p, hour: h, cls: PLAN[day][p][h] }; });
      if (new Set(list.map((b) => b.person)).size < 4) continue;
      return { day, order: shuffle([0, 1, 2, 3]), boxes: list, answer: Object.fromEntries(list.map((b) => [key(b.person, b.hour), b.cls])) };
    }
  };

  const chime = (ok) => { try { if (window.SFX && window.SFX.isMuted()) return; const a = new (window.AudioContext || window.webkitAudioContext)();
    (ok ? [660, 880, 1320] : [180]).forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; o.type = ok ? "sine" : "square";
      o.connect(g); g.connect(a.destination); g.gain.value = 0.06; o.start(a.currentTime + i * 0.1); o.stop(a.currentTime + i * 0.1 + 0.18); }); } catch (e) {} };

  /* --- Defuser: the timetable and the class stacks. Drag a class into a "?" box, or tap a class and then a box.
         A class in a box can be dragged to another box, or back to the stacks (or tap it, then tap the stacks). --- */
  const Timetable = ({ onSuccess, onStrike }) => {
    const [game, setGame] = useState(makeRound);
    const [placed, setPlaced] = useState({});            // box -> class
    const [held, setHeld] = useState(null);              // { cls, from: box or null }
    const [drag, setDrag] = useState(null);
    const [phase, setPhase] = useState("play");          // play | shake | won
    const start = useRef(null), timer = useRef(null);
    useEffect(() => () => clearTimeout(timer.current), []);
    Object.assign(TEST, { game, placed, held, phase });
    const busy = phase !== "play";
    const full = Object.keys(game.answer).every((k) => placed[k]);

    // put a class in a box (to: box), or take it out (to: null). `from` is the box it comes from, null = a stack.
    const move = (cls, from, to) => {
      const p = { ...placed };
      if (from) delete p[from];
      if (to) { if (from && placed[to]) p[from] = placed[to]; p[to] = cls; }
      setPlaced(p); setHeld(null);
    };
    const down = (e, cls, from) => { if (busy) return; start.current = { cls, from, x: e.clientX, y: e.clientY, moved: false }; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {} };
    const over = (e) => { const s = start.current; if (!s) return; if (!s.moved && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 6) return; s.moved = true; setDrag({ cls: s.cls, from: s.from, x: e.clientX, y: e.clientY }); };
    const up = (e) => {
      const s = start.current; start.current = null; setDrag(null);
      if (!s || busy) return;
      if (!s.moved) {                                    // a tap
        if (s.from && held && held.from !== s.from) { move(held.cls, held.from, s.from); return; }   // onto a full box
        setHeld(held && held.cls === s.cls && held.from === s.from ? null : { cls: s.cls, from: s.from });
        return;
      }
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const box = el && el.closest("[data-tt-box]");
      if (box) { if (box.dataset.ttBox !== s.from) move(s.cls, s.from, box.dataset.ttBox); }
      else if (s.from) move(s.cls, s.from, null);        // dragged off the timetable: back to the stacks
    };
    const check = () => {
      if (busy || !full) return;
      if (Object.entries(game.answer).every(([k, c]) => placed[k] === c)) { chime(true); setPhase("won"); onSuccess(); return; }
      chime(false); onStrike(); setPhase("shake");
      timer.current = setTimeout(() => { setGame(makeRound()); setPlaced({}); setHeld(null); setPhase("play"); }, 900);
    };
    // A tap that does not wait for the browser's click: on a touch screen a click right after a drag can be lost.
    // The click is still taken (keyboard, tests) unless the same tap was just handled.
    const tapped = useRef({ t: 0, el: null }), press = useRef(null);
    const tap = (fn) => ({
      onPointerDown: (e) => { press.current = { x: e.clientX, y: e.clientY, el: e.currentTarget }; },
      onPointerUp: (e) => { const p = press.current; press.current = null;
        if (!p || p.el !== e.currentTarget || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 10) return; tapped.current = { t: Date.now(), el: e.currentTarget }; fn(e); },
      onClick: (e) => { if (tapped.current.el !== e.currentTarget || Date.now() - tapped.current.t > 700) fn(e); },
    });
    const card = (cls, from) => {
      const on = held && held.cls === cls && held.from === from, ghost = drag && drag.cls === cls && drag.from === from && from;
      return (<div key={cls} className={`tt-card ${from ? "in" : "stack"} ${on ? "held" : ""} ${ghost ? "ghosted" : ""}`} data-tt-class={cls}
        onPointerDown={(e) => down(e, cls, from)} onPointerMove={over} onPointerUp={up} onPointerCancel={() => { start.current = null; setDrag(null); }}>{cardText(cls)}</div>);
    };

    return (<div className="module-content tt"><h3>🏫 TIMETABLE</h3>
      <div className="tt-daybar"><span className="tt-rings" /><b>{DAYS[game.day]}</b></div>
      <div className={`tt-grid tt-${phase}`}>
        <div className="tt-corner" />
        {game.order.map((p, c) => <div key={p} className="tt-name" style={{ gridColumn: c + 2 }}>{PEOPLE[p]}</div>)}
        {HOURS.map((h, r) => <div key={h} className="tt-time" style={{ gridRow: r + 2 }}>{hourText(h)}</div>)}
        <div className="tt-lunch" style={{ gridRow: HOURS.indexOf(12) + 2 }}>LUNCH</div>
        {CLASS_HOURS.flatMap((h) => game.order.map((p, c) => {
          const k = key(p, h), style = { gridColumn: c + 2, gridRow: HOURS.indexOf(h) + 2 };
          if (!(k in game.answer)) return <div key={k} className="tt-cell" style={style} />;
          return (<div key={k} className={`tt-cell tt-box ${placed[k] ? "full" : ""}`} style={style} data-tt-box={k}
            {...tap(() => !busy && held && !placed[k] && move(held.cls, held.from, k))}>
            {placed[k] ? card(placed[k], k) : <span className="tt-q">?</span>}</div>);
        }))}
        {phase === "shake" && <div className="tt-flash">✖ TRY AGAIN</div>}
        {phase === "won" && <div className="tt-flash tt-good">✔ RIGHT</div>}
      </div>
      <div className="tt-stacks" data-tt-stacks="1" {...tap((e) => e.target === e.currentTarget && !busy && held && held.from && move(held.cls, held.from, null))}>
        {CLASSES.map((c) => card(c, null))}
      </div>
      <button className={`submit-btn tt-check ${phase === "won" ? "correct" : ""}`} {...tap(check)} disabled={busy || !full}>{phase === "won" ? "✓ DEFUSED" : "CHECK"}</button>
      {drag && <div className="tt-card tt-drag" style={{ left: drag.x, top: drag.y }}>{cardText(drag.cls)}</div>}
    </div>);
  };

  /* --- Expert: the rules and the three timetables --- */
  const Table = ({ day }) => (
    <div className="tt-plan-wrap"><h4 className="tt-plan-title">{DAYS[day]}</h4>
      <table className="manual-table tt-plan"><thead><tr><th />{PEOPLE.map((p) => <th key={p}>{p}</th>)}</tr></thead>
        <tbody>{HOURS.map((h) => (<tr key={h}><th>{hourText(h)}</th>
          {h === 12 ? <td colSpan={4} className="tt-plan-lunch">LUNCH</td> : PEOPLE.map((_, p) => <td key={p}>{PLAN[day][p][h]}</td>)}</tr>))}</tbody>
      </table></div>);
  const Rules = () => (<>
    <p><strong>Ask:</strong> "What day is it?" Find that day's timetable.</p><MANUAL.Ask>「今天星期幾？」</MANUAL.Ask>
    <p>The Defuser has six boxes with a <strong>?</strong>. <strong>Ask:</strong> "Who is it? What time is it?" Find the person, then the time.</p><MANUAL.Ask>「是誰？幾點？」</MANUAL.Ask>
    <p><strong>Tell the Defuser:</strong> "[Name] goes to [class] class at [time]." <span className="tt-eg">Joe goes to PE class at 9 o'clock.</span></p>
    <p>Two or three people can go to the same class at the same time: "Joe and Pat go to math class at 2 o'clock." The Defuser can use a class again and again.</p>
    <p>The last box of the day is from 4 PM to 5 PM. Nobody has a class at 12 PM: it is lunch.</p>
    <p>Wrong: <strong>STRIKE!</strong> New day, new boxes.</p>
  </>);
  const Manual = () => {
    const print = React.useContext(MANUAL.Print);
    const [day, setDay] = useState(0);
    if (print) return (<div className="tt-manual"><Rules />{DAYS.map((_, d) => <div key={d} className="tt-print-page"><Table day={d} /></div>)}</div>);
    return (<div className="tt-manual"><Rules />
      <div className="tt-tabs">{DAYS.map((d, i) => <button key={d} className={day === i ? "on" : ""} onClick={() => setDay(i)}>{d}</button>)}</div>
      <div className="tt-scroll"><Table day={day} /></div>
    </div>);
  };

  const css = document.createElement("style");
  css.textContent = `
    .tt-daybar{background:#fff;border:3px solid #1b1424;border-radius:6px;overflow:hidden;margin-bottom:8px;}
    .tt-rings{display:block;height:10px;background:#d23a3a;border-bottom:2px solid #1b1424;}
    .tt-daybar b{display:block;text-align:center;color:#1b1424;font-family:'Orbitron',sans-serif;font-size:0.9rem;padding:5px 2px;letter-spacing:1px;}
    .tt-grid{position:relative;display:grid;grid-template-columns:42px repeat(4,minmax(0,1fr));grid-auto-rows:minmax(40px,auto);gap:3px;background:#0a1520;border:3px solid #333;border-radius:8px;padding:5px;}
    .tt-grid.tt-shake{animation:tt-shake 0.4s;}
    @keyframes tt-shake{0%,100%{transform:translateX(0);}20%,60%{transform:translateX(-8px);}40%,80%{transform:translateX(8px);}}
    .tt-corner{grid-row:1;grid-column:1;}
    .tt-name{grid-row:1;display:flex;align-items:center;justify-content:center;background:#f6f1e1;color:#1b1424;border-radius:5px;font-family:'Orbitron',sans-serif;font-weight:900;font-size:0.72rem;min-height:30px;}
    .tt-time{grid-column:1;display:flex;align-items:center;justify-content:flex-end;color:#ffcc00;font-family:'Orbitron',sans-serif;font-weight:900;font-size:0.6rem;white-space:nowrap;}
    .tt-lunch{grid-column:2 / 6;display:flex;align-items:center;justify-content:center;background:#1c2a3c;color:#7f93ad;border-radius:5px;font-family:'Orbitron',sans-serif;font-size:0.65rem;letter-spacing:4px;min-height:0;}
    .tt-cell{background:#111e2e;border-radius:5px;display:flex;min-width:0;}
    .tt-box{background:#22344d;border:2px dashed #ffcc00;cursor:pointer;box-sizing:border-box;}
    .tt-box.full{border-style:solid;border-color:#1b1424;padding:0;cursor:default;}
    .tt-q{flex:1;display:flex;align-items:center;justify-content:center;color:#ffcc00;font-family:'Orbitron',sans-serif;font-weight:900;font-size:1rem;}
    .tt-stacks{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px 6px;margin-top:10px;padding:8px 6px 10px;border:2px dashed #2a3a4a;border-radius:8px;}
    .tt-card{flex:1;min-width:0;min-height:40px;display:flex;align-items:center;justify-content:center;text-align:center;padding:2px 3px;background:#f6f1e1;color:#1b1424;
      border:2px solid #1b1424;border-radius:6px;font-family:'Orbitron',sans-serif;font-weight:900;font-size:0.58rem;line-height:1.15;
      touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab;box-sizing:border-box;overflow-wrap:anywhere;}
    .tt-card.stack{box-shadow:2px 2px 0 #cfc6ad,2px 2px 0 1px #1b1424,4px 4px 0 #cfc6ad,4px 4px 0 1px #1b1424;}   /* a pile of cards */
    .tt-card.in{border:none;border-radius:3px;font-size:0.52rem;min-height:36px;}
    .tt-card.held{background:#ffe14a;} .tt-card.stack.held{outline:3px solid #ffe14a;} .tt-card.ghosted{opacity:0.3;}
    .tt-drag{position:fixed;z-index:1000;transform:translate(-50%,-50%) rotate(-3deg);width:110px;pointer-events:none;box-shadow:0 8px 16px rgba(0,0,0,0.5);}
    .tt-flash{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(160,20,20,0.55);color:#fff;font-family:'Orbitron',sans-serif;font-size:1.3rem;font-weight:900;border-radius:6px;}
    .tt-flash.tt-good{background:rgba(20,140,60,0.5);}
    .tt-check{width:100%;margin-top:10px;min-height:48px;}
    .tt-eg{font-style:italic;opacity:0.85;}
    .tt-tabs{display:flex;gap:6px;margin:10px 0 6px;}
    .tt-tabs button{flex:1;padding:8px 2px;background:#1a1a2e;border:2px solid #444;color:#aaa;border-radius:6px;font-family:'Orbitron',sans-serif;font-size:0.7rem;cursor:pointer;}
    .tt-tabs button.on{background:#f1c40f;border-color:#f1c40f;color:#000;font-weight:900;}
    .tt-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch;}
    .tt-plan-title{margin:6px 0 4px;color:inherit;font-family:'Orbitron',sans-serif;}
    .tt-plan{width:100%;table-layout:fixed;} .tt-plan th:first-child{width:3.4em;white-space:nowrap;}
    .tt-plan td,.tt-plan th{font-size:0.78rem;padding:5px 3px;text-align:center;overflow-wrap:anywhere;}
    .tt-plan-lunch{letter-spacing:4px;opacity:0.6;}
    @media print{
      .tt-print-page{break-inside:avoid;page-break-inside:avoid;margin-top:4mm;}
      .tt-plan-title{color:#000;font-size:13pt;} .tt-plan td,.tt-plan th{font-size:9.5pt;}
    }
  `;
  document.head.appendChild(css);

  const _test = Object.assign(TEST, { CLASSES, PEOPLE, DAYS, HOURS, CLASS_HOURS, PLAN, BOXES, key, shared, makeRound, cardText, sayHour });
  // Appendix: the words this module uses (see web/appendix.js), checked by tools/check_vocab.py
  const VOCAB = ["PE", "music", "English", "Chinese", "math", "science", ["history", "歷史"], ["geography", "地理"], ["civics", "公民"], "art", "computer", ["health", "健康教育"], ["home economics", "家政"], ["class", "課"], ["timetable", "課表"], "lunch", "Monday", "Wednesday", "Friday", ["o'clock", "點鐘"], "who", "what", "time", "day"];
  // Manual intro: the bilingual box at the top of the manual section (helpers: MANUAL.intro in web/manual-kit.js)
  const INTRO = {
    see: ["A <b>timetable</b> for one <b>day</b>: four people's names across the top, the times from 8 AM to 4 PM down the side, six boxes with a <b>?</b>, and thirteen <b>class</b> cards.",
      "某一<b>天</b>的<b>課表</b>：上面有四個人的名字，旁邊是早上 8 點到下午 4 點的時間，有六個 <b>?</b> 格子，還有十三張<b>課程</b>卡。"],
    play: ["You have the timetables. Find the day, the person and the time, and say the class. The Defuser drags that class into the box and presses CHECK. A class card can be used again and again.",
      "你有課表。找出星期幾、那個人和時間，說出是什麼課。拆彈員把那堂課拖到格子裡，然後按 CHECK。每張課程卡可以用很多次。"],
    find: [MANUAL.intro.onModule],
  };
  (window.EXTRA_MODULES = window.EXTRA_MODULES || []).push(
    { id: "timetable", name: "🏫 Timetable", type: "timetable", difficulty: "A2", vocab: VOCAB, uses: [], intro: INTRO, puzzle: 2, Component: Timetable, Manual, _test },
  );
})();
