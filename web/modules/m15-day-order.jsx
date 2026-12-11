/* ===== M15 DAY ORDER (A1: parts of the day, in order) =====
 * Six word cards, shuffled: MORNING, NOON, AFTERNOON, EVENING, NIGHT, MIDNIGHT. Put them in the six slots,
 * top to bottom, and press CHECK. The day is a loop: any card can be first (MIDNIGHT, MORNING…) as long as the
 * rest follow in order, like cutting a deck of cards. Right: defused. Wrong: STRIKE, and every card goes back, shuffled again.
 * Drag a card to a slot (a full slot swaps), drag it back to the tray to take it out, or tap a card and
 * then tap a slot. Words only, no pictures: the word is the clue.
 * SOLO PUZZLE: the Defuser can do this alone. The manual says so and does not give the answer.
 *
 * The engine is shared: `window.ORDER_MODULE(cfg)` builds a module like this one from another word list
 * (M22 Week Order uses it). cfg = { id, name, title, words, difficulty, puzzle, Manual, given, loop, vocab, uses, intro }.
 * `loop`: the words go round (Day Order), so every turn of the list is right, whichever word comes first.
 * `given` (default 0): how many words at the top come already placed and LOCKED (Week Order: MONDAY).
 */
(() => {
  const { useState, useRef, useEffect } = React;
  const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  const chime = (ok) => { try { if (window.SFX && window.SFX.isMuted()) return; const a = new (window.AudioContext || window.webkitAudioContext)();
    (ok ? [660, 880, 1320] : [180]).forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; o.type = ok ? "sine" : "square";
      o.connect(g); g.connect(a.destination); g.gain.value = 0.06; o.start(a.currentTime + i * 0.1); o.stop(a.currentTime + i * 0.1 + 0.18); }); } catch (e) {} };

  const make = (cfg) => {
  const TEST = {};
  const WORDS = cfg.words;
  const lock = cfg.given || 0;
  // a round: the answer (top to bottom) and the cards in the tray; the first `lock` words are already placed
  const round = () => {
    const answer = WORDS, loose = WORDS.slice(lock);
    let d; do d = shuffle(loose); while (isRight(WORDS.slice(0, lock).concat(d), answer)); // never deal the cards already in order
    return { answer, tray: d };
  };
  const isRight = (slots, answer) => {
    if (!cfg.loop) return slots.every((w, i) => w === answer[i]);
    const k = answer.indexOf(slots[0]); // start the list where the player started, then go round
    return k >= 0 && slots.every((w, i) => w === answer[(k + i) % answer.length]);
  };

  const Component = ({ onSuccess, onStrike }) => {
    const [rd, setRd] = useState(round);
    const answer = rd.answer, tray = rd.tray;               // tray: cards not placed, in tray order
    const setTray = (t) => setRd((r) => ({ ...r, tray: t }));
    const empty = () => answer.map((w, i) => (i < lock ? w : null)); // the locked card stays in slot 1
    const [slots, setSlots] = useState(empty);
    const [held, setHeld] = useState(null);                 // tapped card (tap mode)
    const [drag, setDrag] = useState(null);                 // { word, x, y } while dragging
    const [phase, setPhase] = useState("play");             // play | shake | won
    const start = useRef(null), timer = useRef(null);
    useEffect(() => () => clearTimeout(timer.current), []);
    Object.assign(TEST, { tray, slots, held, phase, answer });
    const busy = phase !== "play";

    // Put `word` into slot `i` (or back in the tray when i is null). A full slot gives its card to where `word` came from.
    const move = (word, i) => {
      if (i != null && i < lock) return;                      // the locked card never moves
      const from = slots.indexOf(word);
      const s = [...slots]; let t = tray.filter((w) => w !== word);
      if (i == null) { if (from < 0) return; s[from] = null; t = [...t, word]; }
      else {
        const old = s[i];
        if (from >= 0) s[from] = old; else if (old) t = tray.map((w) => (w === word ? old : w)); // swap into the tray spot
        s[i] = word;
      }
      setSlots(s); setTray(t); setHeld(null);
    };

    const down = (e, word) => {
      if (busy || slots.indexOf(word) < lock && slots.includes(word)) return;
      start.current = { word, x: e.clientX, y: e.clientY, moved: false };
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
    };
    const over = (e) => {
      const s = start.current; if (!s) return;
      if (!s.moved && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 6) return;
      s.moved = true; setDrag({ word: s.word, x: e.clientX, y: e.clientY });
    };
    const up = (e) => {
      const s = start.current; start.current = null; setDrag(null);
      if (!s || busy) return;
      if (!s.moved) { // a tap
        if (held && held !== s.word && slots.indexOf(s.word) >= lock) { move(held, slots.indexOf(s.word)); return; } // tap a placed card: swap
        setHeld(held === s.word ? null : s.word); return;
      }
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const slot = el && el.closest("[data-do-slot]"), back = el && el.closest("[data-do-tray]");
      if (slot) move(s.word, +slot.dataset.doSlot); else if (back) move(s.word, null);
    };
    const tapSlot = (i) => { if (!busy && held) move(held, i); };
    const tapTray = () => { if (!busy && held && slots.includes(held)) move(held, null); };

    const check = () => {
      if (busy || slots.includes(null)) return;
      if (isRight(slots, answer)) { chime(true); setPhase("won"); onSuccess(); return; }
      chime(false); onStrike(); setPhase("shake");
      timer.current = setTimeout(() => { const r = round(); setRd(r); setSlots(r.answer.map((w, i) => (i < lock ? w : null))); setHeld(null); setPhase("play"); }, 900);
    };

    const card = (word) => (slots.indexOf(word) >= 0 && slots.indexOf(word) < lock
      ? <div key={word} className="do-card do-locked">🔒 {word}</div> :
      <div key={word} className={`do-card ${held === word ? "held" : ""} ${drag && drag.word === word ? "ghosted" : ""}`}
        onPointerDown={(e) => down(e, word)} onPointerMove={over} onPointerUp={up} onPointerCancel={() => { start.current = null; setDrag(null); }}>
        {word}</div>);

    return (<div className="module-content do"><h3>{cfg.title}</h3>
      <p className="do-hint">FIRST ⬇ LAST</p>
      <div className={`do-board do-${phase} do-${answer.length}`}>
        <div className="do-slots">
          {slots.map((w, i) => (
            <div key={i} className={`do-slot ${w ? "full" : ""}`} data-do-slot={i} onClick={() => !w && tapSlot(i)}>
              <span className="do-num">{i + 1}</span>{w ? card(w) : <span className="do-empty" />}
            </div>))}
        </div>
        <div className="do-tray" data-do-tray="1" onClick={(e) => e.target === e.currentTarget && tapTray()}>
          {tray.map(card)}
        </div>
        {phase === "shake" && <div className="do-flash">✖ TRY AGAIN</div>}
        {phase === "won" && <div className="do-flash do-good">✔ RIGHT</div>}
      </div>
      <button className={`submit-btn do-check ${phase === "won" ? "correct" : ""}`} onClick={check} disabled={busy || slots.includes(null)}>
        {phase === "won" ? "✓ DEFUSED" : "CHECK"}</button>
      {drag && <div className="do-card do-drag" style={{ left: drag.x, top: drag.y }}>{drag.word}</div>}
    </div>);
  };

  const _test = Object.assign(TEST, { WORDS, round, isRight, lock });
  return { id: cfg.id, name: cfg.name, type: cfg.id, difficulty: cfg.difficulty, puzzle: cfg.puzzle, solo: true, vocab: cfg.vocab, uses: cfg.uses || [], intro: cfg.intro, Component, Manual: cfg.Manual, _test };
  };
  window.ORDER_MODULE = make;

  const Manual = () => (<div className="do-manual">
    <p className="do-solo">🎯 SOLO PUZZLE</p>
    <p>The Defuser can do this one alone. <strong>No answer in the manual!</strong> You can still help: ask "What's next?"</p>
    <MANUAL.Ask>「下一個是什麼？」</MANUAL.Ask>
    <p>There are six cards: parts of the day. Put them in order, first to last. Then press CHECK.</p>
    <p>Any card can be first. The day goes round and round: the next card is always the next part of the day.</p>
    <p>Wrong: <strong>STRIKE!</strong> The cards go back. Try again.</p>
  </div>);

  const css = document.createElement("style");
  css.textContent = `
    .do-hint{text-align:center;font-family:'Orbitron',sans-serif;font-size:0.7rem;color:#888;margin:0 0 6px;}
    .do-board{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:8px;background:#0a1520;border:3px solid #333;border-radius:8px;padding:8px;}
    .do-board.do-shake{animation:do-shake 0.4s;}
    @keyframes do-shake{0%,100%{transform:translateX(0);}20%,60%{transform:translateX(-8px);}40%,80%{transform:translateX(8px);}}
    .do-slots,.do-tray{display:flex;flex-direction:column;gap:6px;}
    .do-tray{border:2px dashed #2a3a4a;border-radius:6px;padding:4px;min-height:100%;box-sizing:border-box;}
    .do-slot{display:flex;align-items:center;gap:4px;min-height:44px;}
    .do-num{width:20px;font-family:'Orbitron',sans-serif;font-size:0.8rem;color:#ffcc00;text-align:right;flex:none;}
    .do-empty{flex:1;height:40px;border:2px dashed #445;border-radius:6px;}
    .do-slot:not(.full){cursor:pointer;}
    .do-card{flex:1;min-height:40px;display:flex;align-items:center;justify-content:center;background:#f6f1e1;color:#1b1424;border:2px solid #1b1424;
      border-radius:6px;box-shadow:0 3px 0 #8a7a5a;font-family:'Orbitron',sans-serif;font-weight:900;font-size:0.72rem;letter-spacing:0.5px;
      touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab;}
    .do-tray .do-card{flex:none;height:40px;margin-top:2px;}
    .do-card.held{background:#ffe14a;box-shadow:0 0 10px #ffe14a;}
    .do-card.ghosted{opacity:0.3;}
    .do-drag{position:fixed;z-index:1000;transform:translate(-50%,-50%) rotate(-3deg);width:130px;pointer-events:none;cursor:grabbing;box-shadow:0 8px 16px rgba(0,0,0,0.5);}
    .do-flash{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(160,20,20,0.55);color:#fff;
      font-family:'Orbitron',sans-serif;font-size:1.3rem;font-weight:900;border-radius:6px;}
    .do-flash.do-good{background:rgba(20,140,60,0.5);}
    .do-check{width:100%;margin-top:8px;min-height:48px;}
    .do-card.do-locked{background:#c9c2ae;box-shadow:none;cursor:default;color:#3a3244;}
    .do-board.do-7 .do-slot{min-height:40px;}.do-board.do-7 .do-empty,.do-board.do-7 .do-card{min-height:36px;}.do-board.do-7 .do-tray .do-card{height:36px;}.do-board.do-7 .do-card{font-size:0.62rem;letter-spacing:0;padding:0 2px;}
    .do-solo{font-family:'Orbitron',sans-serif;font-weight:900;color:#ffcc00;margin-bottom:4px;}
  `;
  document.head.appendChild(css);

  // Appendix: the words this module uses (see web/appendix.js), checked by tools/check_vocab.py
  const VOCAB = [["morning", "早上"], ["noon", "中午"], ["afternoon", "下午"], ["evening", "傍晚"], "night", ["midnight", "午夜"], ["first", "第一"], ["last", "最後"]];
  // Manual intro: the bilingual box at the top of the manual section (helpers: MANUAL.intro in web/manual-kit.js)
  const INTRO = {
    see: ["<b>Six word cards</b>: parts of the day. Six slots, 1 to 6, and a CHECK button.", "<b>六張字卡</b>：一天的時段。六個位置（1 到 6）和 CHECK 按鈕。"],
    play: ["The Defuser puts the cards in order, first to last, and presses CHECK. Any card can be first: the day goes round and round.", "拆彈員把卡片照順序排好，然後按 CHECK。哪一張放第一個都可以：一天是一圈一圈繞的。"],
    find: [MANUAL.intro.solo],
  };
  (window.EXTRA_MODULES = window.EXTRA_MODULES || []).push(make({ id: "dayOrder", name: "🌅 Day Order", title: "🌅 DAY ORDER",
    words: ["MORNING", "NOON", "AFTERNOON", "EVENING", "NIGHT", "MIDNIGHT"], loop: true, difficulty: "A1", vocab: VOCAB, uses: [], intro: INTRO, puzzle: 1, Manual }));
})();
