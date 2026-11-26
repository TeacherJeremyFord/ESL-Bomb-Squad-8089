/* ===== APPENDIX: shared parts for the Expert manual's appendix (English + Traditional Chinese) =====
 * The appendix is built from the modules the manual shows (ALL, one mission, or THIS BOMB), like the module
 * sections. Each module brings its own appendix data in its registration:
 *   vocab: the words the module really uses (on the bomb or in its manual section). A word on the school's
 *          260-word list is a plain string ("red"); its Chinese comes from vocab-260.js. Any other word, or a
 *          list word used with another meaning, is a pair: ["wire", "電線"], ["orange", "橘色"].
 *   uses:  the bomb parts it needs that are not on the module: "serial", "batteries", "sticker", "color",
 *          "number" (a number box the Expert types in: ORDER NUMBER, SHOP NUMBER, CLUE…).
 * tools/check_vocab.py checks that every module has a word list and that every word is really used.
 * Solving stays English: this explains the bomb and the words, never the answers.
 */
(function () {
  // A module's vocab list -> [[English, Chinese], ...]. Unknown plain words show "?" (the check script catches them).
  const words = (list) => (list || []).map((w) => {
    if (Array.isArray(w)) return w;
    const hit = (window.VOCAB_260 || {})[String(w).toLowerCase()];
    return [w, hit ? hit[1] : "?"];
  });

  /* Bomb parts. `when(c)` decides if the part is shown; c = { uses: Set, solo, lock, all }.
     Each line is [English, Chinese]; HTML is allowed. */
  const PARTS = [
    { key: "timer", icon: "⏱", title: ["Timer", "計時器"], when: () => true, lines: [
      ["The big green numbers: the time left. At 0:00 the bomb explodes.", "大大的綠色數字：剩下的時間。到 0:00 炸彈就會爆炸。"],
      ["After a strike, the timer runs faster (⏩ ×1.25, then ×1.5).", "失誤之後，計時器會跑得更快（⏩ ×1.25，然後 ×1.5）。"]] },
    { key: "strikes", icon: "❌", title: ["Strikes", "失誤"], when: () => true, lines: [
      ["⭕⭕⭕ at the top of the bomb. A mistake turns one into ❌. Three ❌ = BOOM!", "炸彈上方的 ⭕⭕⭕。做錯一次，就有一個變成 ❌。三個 ❌ = 爆炸！"]] },
    { key: "serial", icon: "🔤", title: ["Serial Number", "序號"], when: (c) => c.all || c.uses.has("serial"), lines: [
      ["At the top of the bomb, under the team name: <b>Serial Number: AB123-C4D56</b>. It has letters and numbers.", "在炸彈最上面、隊名下面：<b>Serial Number: AB123-C4D56</b>。裡面有英文字母和數字。"],
      ["A <b>letter</b> is A, B, C… Z. A <b>number</b> (a digit) is 0, 1, 2… 9.", "<b>letter</b> 是英文字母 A、B、C…Z。<b>number</b>（digit）是數字 0、1、2…9。"],
      ["In AB123-C4D56: the <b>first letter</b> is A, the <b>last letter</b> is D, the <b>first number</b> is 1, the <b>last number</b> is 6.", "在 AB123-C4D56 裡：<b>first letter</b>（第一個字母）是 A，<b>last letter</b>（最後一個字母）是 D，<b>first number</b>（第一個數字）是 1，<b>last number</b>（最後一個數字）是 6。"],
      ["<b>Odd</b> numbers: 1, 3, 5, 7, 9. <b>Even</b> numbers: 0, 2, 4, 6, 8.", "<b>odd</b>（奇數）：1、3、5、7、9。<b>even</b>（偶數）：0、2、4、6、8。"]] },
    { key: "batteries", icon: "🔋", title: ["Batteries", "電池"], when: (c) => c.all || c.uses.has("batteries"), lines: [
      ["At the top of the bomb, next to the sticker. There are one, two, three or four.", "在炸彈最上面、貼紙旁邊。有一、二、三或四顆。"],
      ["Some say <b>AA</b> and some say <b>AAA</b>. They are all batteries: count all of them.", "有的寫 <b>AA</b>，有的寫 <b>AAA</b>。它們都是電池：全部都要算。"]] },
    { key: "sticker", icon: "🏷", title: ["Sticker", "貼紙"], when: (c) => c.all || c.uses.has("sticker"), lines: [
      ["The picture in a white square at the top of the bomb, next to the batteries.", "炸彈最上面、電池旁邊，白色方框裡的圖。"],
      ["It is an <b>animal</b> (cat, dog, bird, rabbit, monkey, tiger) or a <b>food</b> (apple, banana, cake, egg, pizza, bread).", "它是一種<b>動物</b>（貓、狗、鳥、兔子、猴子、老虎）或一種<b>食物</b>（蘋果、香蕉、蛋糕、蛋、披薩、麵包）。"]] },
    { key: "color", icon: "🎨", title: ["The bomb's color", "炸彈的顏色"], when: (c) => c.all || c.uses.has("color"), lines: [
      ["The color of the thick frame around the whole bomb: red, blue, green, yellow or purple.", "整個炸彈外面那一圈粗框的顏色：紅、藍、綠、黃或紫。"],
      ["It is not the color of a module. Look at the outside edge.", "不是模組的顏色。看最外面的邊。"]] },
    { key: "number", icon: "🔢", title: ["Number boxes", "號碼框"], when: (c) => c.all || c.uses.has("number"), lines: [
      ["Some modules show a 4-digit number in a box: ORDER NUMBER, SHOP NUMBER, HOUSE NUMBER, CLUE…", "有些模組的框框裡會有四位數號碼：ORDER NUMBER、SHOP NUMBER、HOUSE NUMBER、CLUE…"],
      ["The Defuser reads it. You type it into the module's section (on paper: find it in the list). If it changes, ask again.", "拆彈員唸出來。你把它輸入到那個模組的段落（紙本手冊：在清單裡找）。號碼換了就再問一次。"]] },
    { key: "code", icon: "📖", title: ["MANUAL CODE", "手冊代碼"], when: () => true, lines: [
      ["Small letters under the Serial Number. The manual shows a MANUAL CODE too. They must be the same.", "序號下面的小字。手冊上也有 MANUAL CODE。兩個一定要一樣。"]] },
    { key: "lock", icon: "🔒", title: ["Last module", "最後一個模組"], when: (c) => c.all || c.lock, lines: [
      ["A module with 🔒 LAST MODULE opens when all the other modules are defused.", "顯示 🔒 LAST MODULE 的模組，要等其他模組都拆完才會打開。"]] },
    { key: "solo", icon: "🎯", title: ["Solo puzzle", "單人題"], when: (c) => c.all || c.solo, lines: [
      ["The Defuser can do it alone. Its section has no answer. You can still help.", "拆彈員可以自己完成。那個段落沒有答案。你還是可以幫忙。"]] },
  ];

  window.APPENDIX = { words, PARTS };
})();
