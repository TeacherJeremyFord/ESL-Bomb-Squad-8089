/* ===== M22 WEEK ORDER (A1: the days of the week, in order) =====
 * SOLO PUZZLE, like M15 Day Order (same engine: needs m15-day-order.jsx loaded first).
 * MONDAY is already in slot 1, locked. Six cards, shuffled: TUESDAY … SUNDAY. Put them in slots 2–7 and
 * press CHECK. Right: defused. Wrong: STRIKE, and the six cards go back, shuffled again (MONDAY stays).
 * Monday first every time, so "Does the week start on Sunday?" never comes up.
 * The manual says it is a solo puzzle and does not give the answer.
 */
(() => {
  const Manual = () => (<div className="do-manual">
    <p className="do-solo">🎯 SOLO PUZZLE</p>
    <p>The Defuser can do this one alone. <strong>No answer in the manual!</strong> You can still help: ask "What day is next?"</p>
    <MANUAL.Ask>「下一天是星期幾？」</MANUAL.Ask>
    <p>There are seven days of the week. <strong>The first day is already there.</strong> Put the other six in order. Then press CHECK.</p>
    <p>Wrong: <strong>STRIKE!</strong> The cards go back. Try again.</p>
  </div>);
  // Appendix: the words this module uses (see web/appendix.js), checked by tools/check_vocab.py
  const VOCAB = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday", "week", ["first", "第一"]];
  // Manual intro: the bilingual box at the top of the manual section (helpers: MANUAL.intro in web/manual-kit.js)
  const INTRO = {
    see: ["Seven slots. <b>MONDAY</b> is already in slot 1. <b>Six day cards</b> and a CHECK button.", "七個位置。<b>MONDAY</b> 已經在第 1 格。<b>六張星期卡</b>和 CHECK 按鈕。"],
    play: ["The Defuser puts the days of the week in order and presses CHECK.", "拆彈員把星期排好順序，然後按 CHECK。"],
    find: [MANUAL.intro.solo],
  };
  (window.EXTRA_MODULES = window.EXTRA_MODULES || []).push(window.ORDER_MODULE({ id: "weekOrder", name: "🗓️ Week Order", title: "🗓️ WEEK ORDER",
    words: ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"], given: 1, difficulty: "A1", vocab: VOCAB, uses: [], intro: INTRO, puzzle: 1, Manual }));
})();
