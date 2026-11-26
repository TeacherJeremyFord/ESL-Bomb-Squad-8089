/* ===== MANUAL KIT: version, codebook cycle, print mode =====
 * Loaded right after React, before the modules.
 *
 * VERSION  - bump by hand when you release a new build to students (YY.MM.DD, like the old file names).
 * CYCLE    - the codebook cycle. Every module that uses a sync number (ORDER NUMBER, HOUSE NUMBER…) only
 *            ever shows one of the CODEBOOK_SIZE numbers of the current cycle, and the printed manual
 *            lists all of them. Change CYCLE (any word) to get a new set of rounds, then reprint.
 *            The two devices never talk to each other: the bomb picks a number, the Expert finds it in
 *            the paper manual (or types it into the on-screen manual).
 * The MANUAL CODE (8 characters, e.g. 7F3A-91C2) is not stored anywhere: the game works it out from the
 * full text of the printed manual. Any change to a rule, a table or the codebook gives a new code, so a
 * printout only goes with a game that shows the same code.
 */
(() => {
  const VERSION = "26.11.16";
  const CYCLE = "A";
  const CODEBOOK_SIZE = 10;

  // cyrb53: small, fast, good-enough string hash (no crypto.subtle: the game is served over plain http).
  const hash = (str, seed = 0) => {
    let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
    for (let i = 0; i < str.length; i++) { const ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return 4294967296 * (2097151 & h2) + (h1 >>> 0);
  };
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  // The cycle's numbers for one module: CODEBOOK_SIZE different 4-digit numbers, odd and even taking turns
  // (Teen Code reads the parity), sorted so the printed list is easy to search.
  const books = {};
  const codebook = (moduleId) => {
    if (books[moduleId]) return books[moduleId];
    const r = rng(hash(CYCLE + "|" + moduleId) % 2147483647), out = new Set();
    while (out.size < CODEBOOK_SIZE) { const n = 1000 + 2 * Math.floor(r() * 4500) + (out.size % 2); out.add(n); }
    return (books[moduleId] = [...out].sort((a, b) => a - b));
  };
  // A random number from the codebook; `ok` narrows it (Teen Code: odd = Twins).
  const pick = (moduleId, ok = () => true) => { const c = codebook(moduleId).filter(ok); return c[Math.floor(Math.random() * c.length)]; };

  const code = (text) => { const h = hash(text).toString(16).toUpperCase().padStart(14, "0").slice(-8); return h.slice(0, 4) + "-" + h.slice(4); };

  /* Module intros: each module brings `intro: { see, play, find }` in its registration (built-ins: in MODULES_LIST).
   * The manual shows it as a bilingual box at the top of the module's section; the rules under it stay English.
   *   see  - what the Defuser has on the bomb: what this module looks like
   *   play - how it is played / solved, in general (no answers)
   *   find - what the module needs that is NOT on the module, and where to find it (a list)
   * Each text is [English, 中文], HTML allowed. Keep the English simple: the Expert is a student too.
   * These are the shared `find` lines (MANUAL.intro.serial(...), MANUAL.intro.onModule, …). */
  const intro = {
    serial: (en, zh) => [
      `Uses the <b>Serial Number</b>: ${en}. It is at the top of the bomb, under the team name (like AB123-C4D56).`,
      `要用<b>序號</b>（Serial Number）的${zh}。序號在炸彈最上面、隊名下面（像 AB123-C4D56）。`],
    batteries: (en, zh) => [
      `Uses the <b>batteries</b>${en}. They are at the top of the bomb, next to the sticker. Count them.`,
      `要用<b>電池</b>${zh}。電池在炸彈最上面、貼紙旁邊。數一數有幾顆。`],
    sticker: ["Uses the bomb's <b>sticker</b> (an animal or a food). It is at the top of the bomb, next to the batteries.",
      "要用炸彈的<b>貼紙</b>（一種動物或食物）。貼紙在炸彈最上面、電池旁邊。"],
    color: ["Uses the <b>bomb's color</b>: the color of the thick frame around the whole bomb.",
      "要用<b>炸彈的顏色</b>：就是整個炸彈外面那一圈粗框的顏色。"],
    number: (name, zh) => [
      `The <b>${name}</b> is in a box on the module. Type it in this section (on paper: find it in the list).`,
      `<b>${name}</b>（${zh}）在模組上的框框裡。把它輸入到這個段落（紙本手冊：在清單裡找）。`],
    onModule: ["Everything you need is on the module.", "需要的東西都在模組上。"],
    paper: ["Have <b>paper and a pen</b> ready.", "準備好<b>紙和筆</b>。"],
    solo: ["<b>🎯 SOLO PUZZLE:</b> the Defuser can do it alone. There is no answer in this manual, but you can help.",
      "<b>🎯 單人題：</b>拆彈員可以自己完成。手冊裡沒有答案，但你可以幫忙。"],
  };

  window.MANUAL = {
    VERSION, CYCLE, CODEBOOK_SIZE, codebook, pick, hash, code, intro,
    Print: React.createContext(false), // true while rendering the printable manual
    // Traditional Chinese for an Ask line (the questions the Expert asks), shown under it. Only the questions
    // and their answer choices are translated; the rest of the manual stays English. Usage: <MANUAL.Ask>「…」</MANUAL.Ask>
    Ask: ({ children }) => React.createElement("p", { className: "mk-ask-zh", lang: "zh-Hant" }, "問：", children),
  };
  const askCss = document.createElement("style");
  askCss.textContent = ".mk-ask-zh{color:#6b5320;font-family:'Noto Sans TC','PingFang TC','Microsoft JhengHei',sans-serif;font-size:0.92em;margin:-0.1rem 0 0.45rem;}";
  document.head.appendChild(askCss);
})();
