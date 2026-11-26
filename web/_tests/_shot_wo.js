// Week Order screenshot: MONDAY locked, two cards placed, one held.
setTimeout(async () => { const D = document.getElementById("d"), w8 = () => new Promise(r => setTimeout(r, 30));
  const tap = async (w) => { const el = [...D.querySelectorAll(".do-card")].find(c => c.textContent === w); for (const t of ["pointerdown", "pointerup"]) el.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 1 })); await w8(); };
  await tap("TUESDAY"); D.querySelectorAll(".do-slot")[1].click(); await w8();
  await tap("WEDNESDAY"); D.querySelectorAll(".do-slot")[2].click(); await w8(); await tap("SATURDAY"); }, 300);
