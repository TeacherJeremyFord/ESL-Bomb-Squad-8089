/* ===== M23 COOKIE THIEF (Rooms of the House + Family) =====
 * Design: docs/design/modules/lessons/M23_cookie_thief.md
 * Someone took the cookies. The Defuser has the house (a cutaway: rooms, the dog, windows, the crumbs) and a
 * token for each person. The Expert has a CASE NUMBER page: one or two short lines from each person
 * ("I was under the bathroom."). Together they put everyone in the right room (CHECK), then press the thief
 * (the person in the room with the crumbs).
 * Four puzzle levels, four registrations:
 *   Cookie Thief: Quick   (puzzle 1) 4 rooms with names, 3 people, "I was in the kitchen." Just press the thief.
 *   Cookie Thief: Easy    (puzzle 2) 6 rooms with names, 4 people, upstairs/next to/under/the dog/a window.
 *   Cookie Thief          (puzzle 3) 8 rooms, NO names on the rooms, 5 people, lines about other people.
 *   Cookie Thief: Liar    (puzzle 4) 9 rooms, 6 people, and the cookie thief always lies.
 * Every case comes from the CASE NUMBER (codebook), so both devices build the same house and lines. The solver
 * keeps a case only if exactly one placement fits (puzzle 4: exactly one liar works, and it is the thief).
 */
(() => {
  const { useState, useMemo } = React;

  /* ENGINE START (plain JS: tested in node by tools/playtest or a scratch script) */
  const rngOf = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hashStr = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };

  const PEOPLE = ["Grandpa", "Grandma", "Dad", "Mom", "Uncle Ben", "Aunt Amy", "Cousin Max"];
  // How each person is drawn (PX.person traits).
  const LOOKS = {
    "Grandpa": { look: "old-man", height: "short", build: "fat", hair: "gray", job: "none", item: "none", outfit: 2 },
    "Grandma": { look: "old-woman", height: "short", build: "thin", hair: "white", job: "none", item: "none", outfit: 1 },
    "Dad": { look: "man", height: "tall", build: "thin", hair: "black", job: "none", item: "none", outfit: 3 },
    "Mom": { look: "woman", height: "tall", build: "thin", hair: "brown", job: "none", item: "none", outfit: 0 },
    "Uncle Ben": { look: "man", height: "short", build: "fat", hair: "brown", job: "none", item: "old-hat", outfit: 2 },
    "Aunt Amy": { look: "woman", height: "short", build: "fat", hair: "black", job: "none", item: "new-hat", outfit: 1 },
    "Cousin Max": { look: "boy", size: "big", build: "thin", hair: "black", job: "none", item: "big-ball", outfit: 0 },
  };

  // Floors from the top. Each floor has 3 columns; a room is { kind, row, col }.
  const FLOOR_NAME = { attic: "the attic", up: "upstairs", down: "downstairs", base: "the basement" };
  const LEVELS = {
    1: { floors: [["up", 2], ["down", 2]], people: 3, labels: true, kinds: ["room"], perPerson: 1 },
    2: { floors: [["up", 3], ["down", 3]], people: 4, labels: true, kinds: ["room", "not", "floor", "next", "under", "above", "dog", "window"], perPerson: 2, maxRoom: 1, alone: 2 },
    3: { floors: [["attic", 1], ["up", 3], ["down", 3], ["base", 1]], people: 5, labels: false,
      kinds: ["room", "not", "floor", "next", "under", "above", "dog", "window", "other"], perPerson: 2, maxRoom: 1, needOther: 1, alone: 1 },
    4: { floors: [["attic", 1], ["up", 3], ["down", 3], ["base", 2]], people: 6, labels: false, liar: true,
      kinds: ["room", "not", "floor", "next", "under", "above", "dog", "window", "other"], perPerson: 2, maxRoom: 2, needOther: 2, alone: 1 },
  };

  const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const the = (k) => (k === "bedroom" ? "a bedroom" : "the " + k);

  const makeHouse = (lv, r) => {
    const L = LEVELS[lv], rooms = [];
    L.floors.forEach(([floor, n], row) => {
      let kinds;
      if (floor === "attic") kinds = ["attic"];
      else if (floor === "base") kinds = n === 1 ? ["laundry room"] : shuffle(["laundry room", "basement"], r);
      else if (floor === "up") kinds = shuffle(n === 2 ? ["bedroom", "bathroom"] : ["bedroom", "bedroom", "bathroom"], r);
      else if (n === 2) kinds = shuffle(["kitchen", "living room"], r);
      else { // the garage is always at one end
        const mid = shuffle(["kitchen", "living room", "dining room"], r).slice(0, 2);
        kinds = r() < 0.5 ? ["garage", ...shuffle(mid, r)] : [...shuffle(mid, r), "garage"];
        if (lv < 3) kinds = shuffle(["kitchen", "living room", "dining room"], r);
      }
      const cols = n === 3 ? [0, 1, 2] : n === 2 ? (L.floors.some(([, m]) => m === 3) ? (r() < 0.5 ? [0, 1] : [1, 2]) : [0, 1]) : [1];
      kinds.forEach((kind, i) => rooms.push({ kind, floor, row, col: cols[i] }));
    });
    rooms.forEach((rm, i) => { rm.id = i; rm.window = rm.floor !== "base" && r() < 0.45; });
    // At least one window, and not every room.
    if (!rooms.some((x) => x.window)) rooms[0].window = true;
    const dog = Math.floor(r() * rooms.length);
    return { rooms, dog };
  };

  const at = (h, row, col) => h.rooms.find((x) => x.row === row && x.col === col);
  const nextTo = (h, a, b) => a.row === b.row && Math.abs(a.col - b.col) === 1;
  const above = (a, b) => a.col === b.col && a.row === b.row - 1; // a is right above b

  // Every statement person p could make. A statement is { who, text, test(A) } where A[person] = room id.
  // `unary` ones depend only on p's own room (the solver uses them to cut the search).
  const templates = (h, p, people, lv) => {
    const L = LEVELS[lv], out = [], R = (A, x) => h.rooms[A[x]];
    const add = (kind, text, test, unary = true) => L.kinds.includes(kind) && out.push({ who: p, kind, text, test, unary });
    const kinds = [...new Set(h.rooms.map((x) => x.kind))];
    kinds.forEach((k) => {
      add("room", `I was in ${the(k)}.`, (A) => R(A, p).kind === k);
      add("not", `I was not in ${the(k)}.`, (A) => R(A, p).kind !== k);
      add("next", `I was next to ${the(k)}.`, (A) => h.rooms.some((x) => x.kind === k && nextTo(h, x, R(A, p))));
      add("under", `I was under ${the(k)}.`, (A) => h.rooms.some((x) => x.kind === k && above(x, R(A, p))));
      add("above", `I was above ${the(k)}.`, (A) => h.rooms.some((x) => x.kind === k && above(R(A, p), x)));
    });
    ["up", "down"].forEach((f) => h.rooms.some((x) => x.floor === f) && add("floor", `I was ${FLOOR_NAME[f]}.`, (A) => R(A, p).floor === f));
    add("dog", "I was with the dog.", (A) => A[p] === h.dog);
    add("dog", "I was not with the dog.", (A) => A[p] !== h.dog);
    add("window", "My room had a window.", (A) => R(A, p).window);
    add("window", "My room had no window.", (A) => !R(A, p).window);
    people.filter((q) => q !== p).forEach((q) => {
      add("other", `${q} was above me.`, (A) => above(R(A, q), R(A, p)), false);
      add("other", `${q} was under me.`, (A) => above(R(A, p), R(A, q)), false);
      add("other", `${q} was next to me.`, (A) => nextTo(h, R(A, q), R(A, p)), false);
      add("other", `${q} was not next to me.`, (A) => !nextTo(h, R(A, q), R(A, p)), false);
      add("other", `${q} was on my floor.`, (A) => R(A, q).row === R(A, p).row, false);
    });
    add("other", "Nobody was next to me.", (A) => !people.some((q) => q !== p && nextTo(h, R(A, q), R(A, p))), false);
    return out;
  };

  // Count placements (one person per room) where every statement has its wanted truth value, up to `cap`.
  // `want(st)` is true/false; `fixed` pins people to rooms (the liar's room = the crumbs).
  const solve = (h, people, stmts, want = () => true, fixed = {}, cap = 2) => {
    const n = h.rooms.length, dom = {};
    people.forEach((p) => {
      dom[p] = [];
      for (let i = 0; i < n; i++) {
        if (fixed[p] != null && fixed[p] !== i) continue;
        const A = { [p]: i };
        if (stmts.every((s) => s.who !== p || !s.unary || s.test(A) === want(s))) dom[p].push(i);
      }
    });
    const order = people.slice().sort((a, b) => dom[a].length - dom[b].length), A = {}, used = new Set(), sols = [];
    const rest = stmts.filter((s) => !s.unary);
    const go = (k) => {
      if (sols.length >= cap) return;
      if (k === order.length) { if (rest.every((s) => s.test(A) === want(s))) sols.push({ ...A }); return; }
      const p = order[k];
      for (const i of dom[p]) { if (used.has(i)) continue; used.add(i); A[p] = i; go(k + 1); used.delete(i); }
      delete A[p];
    };
    go(0);
    return sols;
  };

  // Puzzle 4: which people could be the liar? (their lines all false, everyone else true, liar in the crumbs room)
  const liarCheck = (h, people, stmts, crumbs) => people.map((L) => ({ L, sols: solve(h, people, stmts, (s) => s.who !== L, { [L]: crumbs }) }));

  const makeCase = (lv, number) => {
    const L = LEVELS[lv];
    for (let attempt = 0; attempt < 2000; attempt++) {
      const r = rngOf(hashStr(`cookie|${lv}|${number}|${attempt}`));
      const h = makeHouse(lv, r);
      const people = shuffle(PEOPLE, r).slice(0, L.people);
      const truth = {}; shuffle(h.rooms.map((x) => x.id), r).slice(0, people.length).forEach((id, i) => { truth[people[i]] = id; });
      const thief = people[Math.floor(r() * people.length)], crumbs = truth[thief];
      const pool = {}; people.forEach((p) => { pool[p] = shuffle(templates(h, p, people, lv), r); });
      const isTrue = (s) => s.test(truth) === (L.liar && s.who === thief ? false : true);
      const stmts = [], count = (k) => stmts.filter((s) => s.kind === k).length;
      const okKind = (s) => !(s.kind === "room" && L.maxRoom != null && count("room") >= L.maxRoom);
      // useful = the statement narrows that person's own choices (or is about others)
      // "not" lines are true almost everywhere, so they say little: use them only when nothing better is left.
      const weak = (s) => / not |no window|Nobody/.test(s.text);
      const pickFor = (p, prefer) => {
        const c = pool[p].filter((s) => isTrue(s) && okKind(s) && !stmts.includes(s) && (!prefer || prefer(s)));
        return c.find((s) => !weak(s)) || c[0];
      };
      // One line each first. Puzzle 1: everyone names their room.
      people.forEach((p, i) => {
        const prefer = L.needOther && i < L.needOther ? (s) => s.kind === "other" : (s) => s.kind !== "other";
        const s = pickFor(p, prefer) || pickFor(p);
        if (s) stmts.push(s);
      });
      const unique = () => {
        if (!L.liar) return solve(h, people, stmts).length === 1;
        const res = liarCheck(h, people, stmts, crumbs).filter((x) => x.sols.length);
        return res.length === 1 && res[0].L === thief && res[0].sols.length === 1;
      };
      // Add second lines until there is exactly one answer.
      for (let guard = 0; guard < 20 && !unique(); guard++) {
        const sols = L.liar ? [] : solve(h, people, stmts, () => true, {}, 50);
        // the person who is in the most different rooms across the answers still possible
        const spread = (p) => new Set(sols.map((A) => A[p])).size;
        const can = people.filter((p) => stmts.filter((s) => s.who === p).length < L.perPerson);
        if (!can.length) break;
        const p = can.sort((a, b) => spread(b) - spread(a) || (r() - 0.5))[0];
        const s = pickFor(p, (x) => x.kind !== "room") || pickFor(p);
        if (!s) break;
        stmts.push(s);
      }
      if (!unique()) continue;
      if (lv >= 3 && !stmts.some((s) => s.kind === "other")) continue;
      // Difficulty: how many people do their own lines put in one room, with no help from anyone else's?
      // The rest has to be worked out by putting lines together.
      const wanted = (s) => !(L.liar && s.who === thief);
      const alone = people.filter((p) => h.rooms.filter((x) => stmts.every((s) => s.who !== p || !s.unary || s.test({ [p]: x.id }) === wanted(s))).length === 1).length;
      if (L.alone != null && alone > L.alone) continue;
      // The liar's lines must not give each other away (two lines about the same person).
      if (L.liar) { const th = stmts.filter((s) => s.who === thief && s.kind === "other").map((s) => s.text.split(" was")[0]); if (new Set(th).size < th.length) continue; }
      // The Expert must need the house: at least 2 lines that only the Defuser's picture can answer.
      if (lv >= 2 && stmts.filter((s) => s.kind !== "room").length < 2) continue;
      const lines = people.map((p) => ({ who: p, says: stmts.filter((s) => s.who === p).map((s) => s.text) }));
      return { lv, number, house: h, people, truth, thief, crumbs, lines, stmts, attempt };
    }
    return null;
  };
  /* ENGINE END */

  const cache = {};
  const caseFor = (lv, n) => (cache[lv + "|" + n] ||= makeCase(lv, n));

  const ID = { 1: "cookieThiefQuick", 2: "cookieThiefEasy", 3: "cookieThief", 4: "cookieThiefLiar" };
  const sprite = (p) => PX.person(LOOKS[p]);
  const FLOOR_LABEL = { up: "UPSTAIRS", down: "DOWNSTAIRS" };

  /* --- Defuser --- */
  const House = ({ c, placed, onRoom, selected }) => {
    const h = c.house, rows = Math.max(...h.rooms.map((x) => x.row)) + 1, cols = h.rooms.some((x) => x.col === 2) ? 3 : 2;
    const cells = [];
    for (let row = 0; row < rows; row++) {
      const floor = h.rooms.find((x) => x.row === row).floor;
      cells.push(<div key={"f" + row} className="ct-floor">{FLOOR_LABEL[floor] || ""}</div>);
      for (let col = 0; col < cols; col++) {
        const rm = h.rooms.find((x) => x.row === row && x.col === col);
        if (!rm) { cells.push(<div key={row + "-" + col} className={`ct-empty ${floor === "attic" ? "roof" : floor === "base" ? "ground" : ""}`} />); continue; }
        const who = Object.keys(placed).filter((p) => placed[p] === rm.id);
        cells.push(<button key={rm.id} className={`ct-room ${rm.floor === "attic" ? "attic" : ""} ${selected ? "target" : ""}`} onClick={() => onRoom(rm.id)}>
          <img className="pixel-art ct-bg" src={PX.homeRoom({ kind: rm.kind, window: rm.window, crumbs: rm.id === c.crumbs })} alt="" />
          {c.lv <= 2 && <span className="ct-name">{rm.kind.toUpperCase()}</span>}
          {c.lv > 1 && rm.id === h.dog && <img className="pixel-art ct-dog" src={PX.homeDog()} alt="dog" />}
          <span className="ct-here">{who.map((p) => <img key={p} className="pixel-art" src={sprite(p)} alt={p} />)}</span>
        </button>);
      }
    }
    return <div className="ct-house" style={{ gridTemplateColumns: `4.2em repeat(${cols}, 1fr)` }}><div className="ct-roofline" style={{ gridColumn: `2 / span ${cols}` }} />{cells}</div>;
  };

  const makeModule = (lv) => ({ onSuccess, onStrike }) => {
    const [code] = useState(() => MANUAL.pick(ID[lv]));
    const c = useMemo(() => caseFor(lv, code), [code]);
    const [placed, setPlaced] = useState({});
    const [sel, setSel] = useState(null);
    const [stage, setStage] = useState(lv === 1 ? "accuse" : "place");
    const [msg, setMsg] = useState(null);
    const flash = (t) => { setMsg(t); setTimeout(() => setMsg((m) => (m === t ? null : m)), 1800); };
    const onRoom = (id) => {
      if (stage !== "place") return;
      const here = Object.keys(placed).find((p) => placed[p] === id);
      if (sel) { // put the picked person here; whoever was here goes back to the tray
        setPlaced((P) => { const n = { ...P }; if (here) delete n[here]; n[sel] = id; return n; }); setSel(null);
      } else if (here) { setPlaced((P) => { const n = { ...P }; delete n[here]; return n; }); setSel(here); }
    };
    const check = () => {
      if (c.people.every((p) => placed[p] === c.truth[p])) { setStage("accuse"); flash("Yes! Everyone is in the right room."); }
      else { onStrike(); flash("No! Somebody is in the wrong room."); }
    };
    const accuse = (p) => {
      if (stage !== "accuse") return;
      if (p === c.thief) { setStage("done"); onSuccess(); } else { onStrike(); flash(`No! ${p} did not take the cookies.`); }
    };
    const tray = c.people.filter((p) => placed[p] == null);
    return (<div className="module-content ct"><h3>🍪 COOKIE THIEF</h3>
      <div className="ms-top"><div className="lr-plate">CASE NUMBER<b>{code}</b></div></div>
      {msg && <div className="lr-msg">{msg}</div>}
      <House c={c} placed={stage === "place" || lv === 1 ? placed : c.truth} onRoom={onRoom} selected={!!sel} />
      {stage === "place" && <>
        <div className="lr-label">{sel ? `WHERE WAS ${sel.toUpperCase()}? TOUCH A ROOM.` : "TOUCH A PERSON, THEN A ROOM"}</div>
        <div className="ct-tray">{[...tray, ...(sel && !tray.includes(sel) ? [sel] : [])].map((p) => (
          <button key={p} className={`ct-token ${sel === p ? "sel" : ""}`} onClick={() => setSel(sel === p ? null : p)}>
            <img className="pixel-art" src={sprite(p)} alt="" /><span>{p.toUpperCase()}</span></button>))}</div>
        <button className="submit-btn" onClick={check} disabled={tray.length > 0 || !!sel}>CHECK</button>
      </>}
      {stage !== "place" && <>
        <div className="ct-ask">WHO TOOK THE COOKIES?</div>
        <div className="ct-tray">{c.people.map((p) => (
          <button key={p} className={`ct-token ${stage === "done" && p === c.thief ? "sel" : ""}`} onClick={() => accuse(p)} disabled={stage === "done"}>
            <img className="pixel-art" src={sprite(p)} alt="" /><span>{p.toUpperCase()}</span></button>))}</div>
      </>}
    </div>);
  };

  /* --- Expert --- */
  const RULES = {
    1: [<>Somebody took the cookies! Ask: <strong>"Where are the crumbs?"</strong> Find who was in that room.</>, <>Press that person.</>],
    2: [<>Each person was in <strong>one</strong> room. Only <strong>one</strong> person was in each room. Some rooms are empty.</>,
      <><strong>Next to</strong> = on the same floor, side by side. <strong>Under</strong> / <strong>above</strong> = right under / right above.</>,
      <>Put everyone in the right room and press CHECK. Then press the person in the room with the <strong>crumbs</strong>. He or she took the cookies.</>],
  };
  RULES[3] = [...RULES[2].slice(0, 2), <>The <strong>attic</strong> is at the top. The <strong>basement</strong> is at the bottom. Upstairs and downstairs are the floors in the middle.</>, RULES[2][2]];
  RULES[4] = [...RULES[3].slice(0, 3), <><strong>The cookie thief always lies.</strong> Everything he or she says is false. Everyone else tells the truth.</>,
    <>The crumbs are in the thief's room. Put everyone in the right room and press CHECK. Then press the thief.</>];
  const ASK = <><p><strong>Ask:</strong> "What is the case number?"</p><MANUAL.Ask>「案件號碼是多少？」</MANUAL.Ask></>;
  const Case = ({ c }) => (<div className="fp-page ct-case"><h4>CASE {c.number}</h4>
    {c.lines.map((l) => <p key={l.who}><strong>{l.who}:</strong> {l.says.join(" ")}</p>)}</div>);
  const Rules = ({ lv }) => <div className="lr-rules">{RULES[lv].map((t, i) => <p key={i}>{i + 1}. {t}</p>)}</div>;

  const makeManual = (lv) => () => {
    const print = React.useContext(MANUAL.Print);
    const [entry, setEntry] = useState(""), [c, setC] = useState(null), [miss, setMiss] = useState("");
    if (print) return (<div>{ASK}<Rules lv={lv} />{MANUAL.codebook(ID[lv]).map((n) => <Case key={n} c={caseFor(lv, n)} />)}</div>);
    const show = () => { const n = parseInt(entry, 10); const ok = MANUAL.codebook(ID[lv]).includes(n); setC(ok ? caseFor(lv, n) : null); setMiss(ok || !entry ? "" : entry); };
    return (<div>{ASK}
      <div className="lr-start"><input inputMode="numeric" maxLength={4} value={entry} onChange={(e) => setEntry(e.target.value.replace(/\D/g, ""))} placeholder="0000" /><button onClick={show}>SHOW</button></div>
      {c && <Case c={c} />}
      {miss && <div className="ct-miss"><p>There is no case {miss}. Ask again: "What is the case number?"</p><MANUAL.Ask>「案件號碼是多少？」</MANUAL.Ask></div>}
      <Rules lv={lv} />
      {lv >= 3 && <p className="ct-tip">Tip: draw the house on paper, and write the names in the rooms.</p>}
    </div>);
  };

  const css = document.createElement("style");
  css.textContent = `
    .ct-house{display:grid;gap:3px;background:#5a3a1c;padding:6px 6px 8px;border-radius:4px;position:relative;margin-top:14px;}
    .ct-roofline{height:0;}
    .ct-house::before{content:"";position:absolute;left:18%;right:-2%;top:-14px;height:14px;background:#b83a3a;clip-path:polygon(4% 100%,50% 0,96% 100%);}
    .ct-floor{font-family:'Orbitron',sans-serif;font-size:0.5rem;color:#f4e3c0;writing-mode:horizontal-tb;align-self:center;text-align:right;padding-right:4px;letter-spacing:1px;}
    .ct-room{position:relative;padding:0;border:3px solid #3a2a1a;border-radius:2px;background:#000;cursor:pointer;aspect-ratio:64/40;overflow:hidden;}
    .ct-room.target{border-color:#ffcc00;}
    .ct-room .ct-bg{position:absolute;inset:0;width:100%;height:100%;}
    .ct-name{position:absolute;top:2px;left:2px;background:rgba(27,20,36,0.85);color:#fff;font-size:0.55rem;font-weight:bold;padding:1px 4px;border-radius:3px;}
    .ct-dog{position:absolute;right:4%;bottom:3%;width:30%;}
    .ct-here{position:absolute;left:30%;bottom:2%;display:flex;}
    .ct-here img{height:clamp(30px,8vw,56px);}
    .ct-empty{aspect-ratio:64/40;}
    .ct-empty.ground{background:repeating-linear-gradient(45deg,#4a3018 0 6px,#5a3a1c 6px 12px);border-radius:2px;}
    .ct-tray{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin:4px 0 8px;}
    .ct-token{display:flex;flex-direction:column;align-items:center;background:#1a1a2e;border:2px solid #444;border-radius:6px;padding:4px 6px;cursor:pointer;color:#fff;min-width:64px;}
    .ct-token img{height:56px;}
    .ct-token span{font-size:0.6rem;font-weight:bold;letter-spacing:1px;}
    .ct-token.sel{border-color:#ffcc00;background:#3a3410;}
    .ct-ask{font-family:'Orbitron',sans-serif;color:#fff;text-align:center;margin:8px 0 2px;letter-spacing:1px;}
    .ct-case p{font-size:1.1rem;}
    .ct-tip{font-style:italic;color:#aaa;}
    .ct-miss{background:#3a1414;border:1px solid #c04040;border-radius:4px;padding:6px 10px;margin:6px 0;}
    .ct-miss p{color:#ffb0b0;font-size:1.05rem;margin:0;}
  `;
  document.head.appendChild(css);

  // Appendix: the words this module uses (see web/appendix.js), checked by tools/check_vocab.py
  const VOCAB = ["kitchen", "bathroom", "bedroom", "living room", "window", "dog", "who", "in", "under", "next to", "not",
    ["dining room", "餐廳"], ["garage", "車庫"], ["laundry room", "洗衣間"], ["attic", "閣樓"], ["basement", "地下室"],
    ["upstairs", "樓上"], ["downstairs", "樓下"], ["above", "在…正上方"], ["floor", "樓層"], ["room", "房間"],
    ["with", "和…一起"], ["nobody", "沒有人"], ["cookies", "餅乾"], ["crumbs", "餅乾屑"], ["lies", "說謊"], ["thief", "小偷"],
    ["Grandpa", "爺爺／外公"], ["Grandma", "奶奶／外婆"], ["Dad", "爸爸"], ["Mom", "媽媽"], ["uncle", "叔叔／舅舅"], ["aunt", "阿姨／姑姑"], ["cousin", "堂／表兄弟姊妹"]];
  const VOCAB_QUICK = ["kitchen", "bathroom", "bedroom", "living room", "who", "in", ["room", "房間"], ["cookies", "餅乾"], ["crumbs", "餅乾屑"],
    ["Grandpa", "爺爺／外公"], ["Grandma", "奶奶／外婆"], ["Dad", "爸爸"], ["Mom", "媽媽"], ["uncle", "叔叔／舅舅"], ["aunt", "阿姨／姑姑"], ["cousin", "堂／表兄弟姊妹"]];
  // Manual intro: the bilingual box at the top of the manual section (helpers: MANUAL.intro in web/manual-kit.js)
  const INTRO = (lv) => ({
    see: lv === 1 ? ["A <b>house</b> with four rooms, cookie crumbs in one room, and three people.", "一間有四個房間的<b>房子</b>，其中一個房間有餅乾屑，還有三個人。"]
      : ["A <b>house</b> cut open: rooms, a dog, windows, cookie crumbs, and the family.", "一間切開的<b>房子</b>：房間、一隻狗、窗戶、餅乾屑，還有一家人。"],
    play: lv === 1 ? ["The Expert reads where each person was. The Defuser says where the crumbs are. Press the person who was in that room.",
      "專家讀出每個人在哪裡。拆彈員說餅乾屑在哪裡。按下在那個房間的人。"]
      : [`The Expert reads what each person says. The Defuser looks at the house. Together, put everyone in the right room, press CHECK, then press the cookie thief.${lv === 4 ? " The thief lies!" : ""}`,
        `專家讀出每個人說的話。拆彈員看房子。一起把每個人放進正確的房間，按 CHECK，再按偷餅乾的人。${lv === 4 ? "小偷會說謊！" : ""}`],
    find: [MANUAL.intro.number("CASE NUMBER", "案件號碼"), ...(lv >= 3 ? [MANUAL.intro.paper] : [])],
  });
  const _test = { LEVELS, makeCase, caseFor, solve, liarCheck };
  (window.EXTRA_MODULES = window.EXTRA_MODULES || []).push(
    { id: "cookieThiefQuick", name: "🍪 Cookie Thief: Quick", type: "cookieThiefQuick", difficulty: "A1", vocab: VOCAB_QUICK, uses: ["number"], intro: INTRO(1), puzzle: 1, Component: makeModule(1), Manual: makeManual(1), _test },
    { id: "cookieThiefEasy", name: "🍪 Cookie Thief: Easy", type: "cookieThiefEasy", difficulty: "A2", vocab: VOCAB, uses: ["number"], intro: INTRO(2), puzzle: 2, Component: makeModule(2), Manual: makeManual(2), _test },
    { id: "cookieThief", name: "🍪 Cookie Thief", type: "cookieThief", difficulty: "B1", vocab: VOCAB, uses: ["number"], intro: INTRO(3), puzzle: 3, Component: makeModule(3), Manual: makeManual(3), _test },
    { id: "cookieThiefLiar", name: "🍪 Cookie Thief: Liar", type: "cookieThiefLiar", difficulty: "B2", vocab: VOCAB, uses: ["number"], intro: INTRO(4), puzzle: 4, Component: makeModule(4), Manual: makeManual(4), _test },
  );
})();
