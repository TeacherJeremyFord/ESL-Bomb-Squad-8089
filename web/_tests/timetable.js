(async () => { try {
  const ID = "timetable", T = EXTRA_MODULES.find(m => m.id === ID)._test, sleep = (ms) => new Promise(r => setTimeout(r, ms)), errs = [];
  // the timetables: three days, four people, eight class hours, only the thirteen classes, no class twice in a person's day
  if (T.PLAN.length !== T.DAYS.length) errs.push("days");
  T.PLAN.forEach((day, d) => { if (day.length !== 4) errs.push("people " + d);
    day.forEach((p, i) => { const cs = T.CLASS_HOURS.map(h => p[h]);
      if (cs.some(c => !T.CLASSES.includes(c))) errs.push(`unknown class ${T.DAYS[d]} ${T.PEOPLE[i]}`);
      if (new Set(cs).size !== 8) errs.push(`class twice ${T.DAYS[d]} ${T.PEOPLE[i]}`); if (p[12]) errs.push("class at lunch"); });
    if (!T.shared(d).length) errs.push("no shared class " + T.DAYS[d]); });
  // the day matters: a person's class at a time is not the same on every day
  let same = 0; T.PEOPLE.forEach((_, p) => T.CLASS_HOURS.forEach(h => { if (new Set(T.PLAN.map(d => d[p][h])).size === 1) same++; }));
  const days = new Set(), twice = [];
  for (let i = 0; i < 3000; i++) { const r = T.makeRound(), ks = Object.keys(r.answer); days.add(r.day);
    if (ks.length !== T.BOXES || r.boxes.length !== T.BOXES) errs.push("boxes");
    if (r.boxes.some(b => b.hour === 12 || T.PLAN[r.day][b.person][b.hour] !== b.cls)) errs.push("box is not the timetable's class");
    if (new Set(r.boxes.map(b => b.person)).size !== 4) errs.push("a person has no box");
    if ([...r.order].sort().join("") !== "0123") errs.push("order");
    const n = {}; r.boxes.forEach(b => n[b.cls + "@" + b.hour] = (n[b.cls + "@" + b.hour] || 0) + 1); if (!Object.values(n).some(v => v > 1)) errs.push("no class needed twice"); }
  HLOG(`timetables + 3000 rounds: ${errs.length} errors ${[...new Set(errs)].slice(0, 8)}; days dealt ${days.size}; same class on all three days: ${same} of 32 places`);
  await sleep(300);
  const D = document.getElementById("d"), M = document.getElementById("m");
  const stack = (c) => D.querySelector(`.tt-stacks [data-tt-class="${c}"]`), box = (k) => D.querySelector(`[data-tt-box="${k}"]`);
  const ptr = (el, type, x, y) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerId: 1 }));
  const tap = async (el) => { ptr(el, "pointerdown", 0, 0); ptr(el, "pointerup", 0, 0); await sleep(20); };
  const put = async (c, k) => { await tap(stack(c)); box(k).click(); await sleep(20); };
  const dragTo = async (el, to) => { const r = el.getBoundingClientRect(), t = to.getBoundingClientRect();
    ptr(el, "pointerdown", r.x + 5, r.y + 5); ptr(el, "pointermove", r.x + 30, r.y + 30); await sleep(20);
    ptr(el, "pointermove", t.x + t.width / 2, t.y + t.height / 2); await sleep(20); ptr(el, "pointerup", t.x + t.width / 2, t.y + t.height / 2); await sleep(30); };
  HLOG(`title "${D.querySelector("h3").textContent}", day ${D.querySelector(".tt-daybar").textContent}, names ${[...D.querySelectorAll(".tt-name")].map(n => n.textContent).join(" ")}, times ${[...D.querySelectorAll(".tt-time")].map(n => n.textContent).join(" ")}`);
  HLOG(`? boxes ${D.querySelectorAll(".tt-box").length}, stacks ${D.querySelectorAll(".tt-stacks .tt-card").length}, CHECK off while empty: ${D.querySelector(".tt-check").disabled}`);
  // wrong: every box gets a class that is not its own
  let g = T.game;
  for (const [k, c] of Object.entries(g.answer)) await put(T.CLASSES.find(x => x !== c), k);
  D.querySelector(".tt-check").click(); await sleep(1100);
  HLOG(`wrong CHECK: strikes ${STRIKES}, new round ${T.game !== g}, boxes empty ${Object.keys(T.placed).length === 0}, won ${WON}`);
  // right: one real drag from a stack, the same class dragged again for its second box, a move between boxes, a drag off, taps for the rest
  g = T.game; const ks = Object.keys(g.answer);
  const twiceCls = Object.values(g.answer).find((c, i, a) => a.indexOf(c) !== i), two = ks.filter(k => g.answer[k] === twiceCls);
  await dragTo(stack(twiceCls), box(two[0])); await dragTo(stack(twiceCls), box(two[1]));
  HLOG(`one stack dragged twice: ${T.placed[two[0]] === twiceCls && T.placed[two[1]] === twiceCls}, stack still there: ${!!stack(twiceCls)}`);
  const other = ks.find(k => !two.includes(k));
  await dragTo(box(two[0]).querySelector(".tt-card"), box(other));
  HLOG(`box to box: ${T.placed[other] === twiceCls && !T.placed[two[0]]}`);
  await dragTo(box(other).querySelector(".tt-card"), D.querySelector(".tt-stacks"));
  HLOG(`dragged off: box empty ${!T.placed[other]}`);
  for (const k of ks) if (T.placed[k] !== g.answer[k]) await put(g.answer[k], k);
  HLOG(`${T.DAYS[g.day]}: ${g.boxes.map(b => `${T.PEOPLE[b.person]} ${b.hour} ${b.cls}`).join(", ")}`);
  D.querySelector(".tt-check").click(); await sleep(100);
  HLOG(`end: won=${WON}, strikes ${STRIKES}`);
  // the manual has the answer: the day's tab, the person's column, the time's row
  const b = g.boxes[0]; M.querySelectorAll(".tt-tabs button")[g.day].click(); await sleep(50);
  const row = [...M.querySelectorAll(".tt-plan tbody tr")][T.HOURS.indexOf(b.hour)];
  HLOG(`manual: tabs ${M.querySelectorAll(".tt-tabs button").length}, ${T.PEOPLE[b.person]} at ${b.hour} on ${T.DAYS[g.day]} reads "${row.querySelectorAll("td")[b.person].textContent}" (answer ${b.cls})`);
  HLOG("DONE");
} catch (e) { HLOG("TEST ERROR " + e.message + " " + (e.stack || "").split("\n")[1]); } })();
