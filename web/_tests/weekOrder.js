(async () => { try {
  const T = EXTRA_MODULES.find(m => m.id === "weekOrder")._test, sleep = (ms) => new Promise(r => setTimeout(r, ms)), errs = [];
  const W = T.WORDS;
  for (let i = 0; i < 5000; i++) { const d = T.round().tray; if (d.length !== 6 || new Set(d).size !== 6 || d.includes("MONDAY") || d.every((w, j) => w === W[j + 1])) errs.push("deal"); }
  HLOG(`5000 deals: ${errs.length} errors`);
  await sleep(300);
  const D = document.getElementById("d");
  const cardEl = (w) => [...D.querySelectorAll(".do-card")].find(c => c.textContent.replace("🔒 ", "") === w);
  const ptr = (el, type, x, y) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerId: 1 }));
  const tap = async (w) => { const el = cardEl(w), r = el.getBoundingClientRect(), x = r.x + 5, y = r.y + 5; ptr(el, "pointerdown", x, y); ptr(el, "pointerup", x, y); await sleep(20); };
  const tapSlot = async (i) => { D.querySelectorAll(".do-slot")[i].click(); await sleep(20); };
  const slot = (i) => D.querySelectorAll(".do-slot")[i];
  const drag = async (w, target) => { const el = cardEl(w), r = el.getBoundingClientRect(), t = target.getBoundingClientRect();
    ptr(el, "pointerdown", r.x + 5, r.y + 5); await sleep(10); ptr(el, "pointermove", r.x + 30, r.y + 30); await sleep(20);
    ptr(cardEl(w), "pointermove", t.x + t.width / 2, t.y + t.height / 2); await sleep(20); ptr(cardEl(w), "pointerup", t.x + t.width / 2, t.y + t.height / 2); await sleep(30); };
  const check = async () => { D.querySelector(".do-check").click(); await sleep(50); };

  HLOG(`title "${D.querySelector("h3").textContent}", slots ${D.querySelectorAll(".do-slot").length}, slot1 ${T.slots[0]} locked ${!!slot(0).querySelector(".do-locked")}, tray ${T.tray.length}, CHECK disabled ${D.querySelector(".do-check").disabled}`);
  // the locked MONDAY can't be dragged out or covered
  await drag("MONDAY", D.querySelector(".do-tray")); HLOG(`drag MONDAY to tray: slot1 ${T.slots[0]}`);
  await drag("FRIDAY", slot(0)); HLOG(`drag FRIDAY onto MONDAY: slot1 ${T.slots[0]}, FRIDAY in tray ${T.tray.includes("FRIDAY")}`);
  await tap("FRIDAY"); await tap("MONDAY"); HLOG(`tap-swap with MONDAY: slot1 ${T.slots[0]}`); if (T.held) await tap(T.held);
  // wrong: reverse order
  for (let i = 1; i < 7; i++) { await tap(W[7 - i]); await tapSlot(i); }
  HLOG(`placed: ${T.slots.join(",")}`); await check(); await sleep(1100);
  HLOG(`wrong CHECK: strikes ${STRIKES}, slot1 still ${T.slots[0]}, others empty ${T.slots.slice(1).every(s => !s)}, tray ${T.tray.length}`);
  for (let i = 1; i < 7; i++) { await drag(W[i], slot(i)); }
  HLOG(`final: ${T.slots.join(",")}`); await check(); await sleep(100);
  HLOG(`end: won=${WON}, strikes ${STRIKES}`);
  const m = document.getElementById("m").textContent;
  HLOG(`manual: solo ${/SOLO PUZZLE/.test(m)}, no answer ${!/monday|tuesday|sunday/i.test(m)}`);
  HLOG("DONE");
} catch (e) { HLOG("TEST ERROR " + e.message + " " + (e.stack || "").split("\n")[1]); } })();
