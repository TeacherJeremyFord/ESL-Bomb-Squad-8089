/* ===== WALK-THROUGH TUTORIAL (single player) =====
 * Menu button: 🧭 WALK-THROUGH · 新手教學. Traditional Chinese by default, English with the switch at the top
 * (the same saved choice as tutorial.html, "eslbomb-tutorial-lang").
 *
 * Part 1, Defuser: a real bomb top bar and the real Color Wires, Monster Lab and World Tour modules. Popups say what
 *   the Expert would say. The timer stops while a popup is open and runs while the player does the task.
 * Part 2, Expert: the real manual screen. Check the MANUAL CODE, tap the mission number, open Appendix A and B.
 *   Then a Color Wires module next to its manual section, done alone. Finishing it ends the tutorial.
 *
 * NOTHING IS RANDOM: every run has the same serial numbers, wires, monster and plane (the modules take a `preset`).
 * The popups are written for exactly these. If a rule in index.html changes, check that the answers below still fit.
 * The real modules come from index.html through window.GAME; World Tour comes from window.EXTRA_MODULES.
 */
(() => {
  const { useState, useEffect, useRef } = React;
  const G = window.GAME;
  const TOUR = (window.EXTRA_MODULES || []).find((m) => m.id === "worldTour");

  /* --- the fixed tutorial bombs --- */
  const SERIAL = "KX482-B7R34";
  const BOMB = { color: "blue", batteries: 3, batteryTypes: ["AA", "AAA", "AA"], sticker: { name: "cat", kind: "animal" } };
  const WIRES = ["red", "blue", "blue"];         // 3 wires, rule 3: cut the last blue wire = the 3rd
  const MONSTER = { color: "green", eyes: 2, arms: "furry" }; // rules 1-3 don't fit, rule 4: green skin = BLIP
  const PLANE = "green";
  const ROUTE = TOUR._test.LISTS.names[PLANE].map((id) => TOUR._test.BY_ID[id]);
  const SOLO_SERIAL = "TM305-H2P47";             // last number 7 (odd)
  const SOLO_WIRES = ["red", "blue", "red", "yellow"]; // 4 wires, rule 1: two red AND odd -> cut the last red = the 3rd
  const PART1_TIME = 300, SOLO_TIME = 180;
  const say = (n) => ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"][n];
  const spell = (sn) => sn.split("").map((c) => c === "-" ? "dash" : /\d/.test(c) ? say(+c) : c).join("-").replace(/-dash-/g, ", dash, ");
  const mapWord = (p) => p.label.join(" ");     // what the map shows: "INDIAN", "NORTH PACIFIC"

  /* --- language --- */
  const LANG_KEY = "eslbomb-tutorial-lang";
  const startLang = () => { const q = new URLSearchParams(location.search).get("lang"); if (q === "en" || q === "zh") return q;
    try { const l = localStorage.getItem(LANG_KEY); if (l === "en" || l === "zh") return l; } catch (e) {} return "zh"; };

  /* One line of English talk (always English: that is what the players say), with Chinese under it in Chinese mode. */
  const Say = ({ who, en, zh, lang }) => (<div className={`tut-say ${who === "E" ? "e" : "d"}`}>
    <b>{who === "E" ? "📖 EXPERT" : "💣 DEFUSER"}</b><div><span lang="en">{en}</span>{lang === "zh" && zh && <small lang="zh-Hant">{zh}</small>}</div></div>);

  /* --- the steps ---
   * stage: bomb (part 1) | manual (part 2) | solo (the last Color Wires) | end
   * focus: a data-tut / data-sec name to light up. active: the one module that can be used.
   * wait: the event that ends the task (the popup closes, the timer runs, the task bar shows `task`).
   */
  const steps = (code, team) => {
    const top = `${team[0]} ${team[1]} · `;
    const D = (en, zh) => ({ who: "D", en, zh }), E = (en, zh) => ({ who: "E", en, zh });
    return [
      { stage: "bomb", part: 1,
        zh: <><p>歡迎！這是<b>一步一步的教學</b>。你會先當<b>拆彈員</b>（有炸彈的人），再當<b>專家</b>（有手冊的人）。</p>
          <p>真正玩的時候是<b>兩個人一組</b>，要<b>用英文溝通</b>。今天你一個人練習：專家會說的話，這裡都會告訴你。</p></>,
        en: <><p>Welcome! This tutorial goes <b>step by step</b>. First you are the <b>Defuser</b> (you have the bomb). Then you are the <b>Expert</b> (you have the manual).</p>
          <p>In the real game you play <b>with a partner</b> and you <b>talk in English</b>. Today you practice alone: we tell you what the Expert would say.</p></> },
      { stage: "bomb", part: 1, focus: "bomb",
        zh: <><p>這是<b>炸彈</b>。拆彈員看得到炸彈，但不知道怎麼拆。專家有手冊，知道怎麼拆，但<b>看不到炸彈</b>。</p>
          <p>所以：<b>你說你看到什麼，專家告訴你要做什麼。</b>不可以給專家看你的螢幕喔！</p></>,
        en: <><p>This is the <b>bomb</b>. The Defuser can see it but doesn't know how to defuse it. The Expert has the manual and knows how, but <b>can't see the bomb</b>.</p>
          <p>So: <b>you say what you see, and the Expert says what to do.</b> Don't show your screen to the Expert!</p></> },
      { stage: "bomb", part: 1, focus: "timer",
        zh: <><p><b>計時器</b>：剩下的時間。到 <b>0:00</b> 炸彈就會爆炸！</p><p>在這個教學裡，你看說明的時候計時器會<b>停下來</b>；你在做任務的時候它才會跑。</p></>,
        en: <><p>The <b>timer</b>: the time left. At <b>0:00</b> the bomb explodes!</p><p>In this tutorial the timer <b>stops</b> while you read. It runs while you do a task.</p></> },
      { stage: "bomb", part: 1, focus: "serial",
        zh: <><p>這裡有你的<b>隊伍和任務</b>、<b>序號</b>（Serial Number）和 <b>MANUAL CODE</b>（手冊代碼）。</p><p>專家常常會問序號。一個字母、一個數字慢慢唸：</p></>,
        en: <><p>Here are your <b>team and mission</b>, the <b>Serial Number</b>, and the <b>MANUAL CODE</b>.</p><p>The Expert often asks for the serial number. Say it slowly, one letter or number at a time:</p></>,
        say: [E("What is the serial number?", "序號是什麼？"), D(spell(SERIAL) + ".", "（一個一個唸）")] },
      { stage: "bomb", part: 1, focus: "serial", ask: String(SERIAL.match(/\d(?=\D*$)/)[0]),
        zh: <><p>有些規則要用序號裡的<b>最後一個數字</b>。</p><p>看序號，從最後面往前找：<b>字母不算</b>，要找<b>數字</b>（0–9）。最後一個數字是多少？打在下面：</p></>,
        en: <><p>Some rules use the <b>last number</b> in the serial number.</p><p>Look at the serial number and start from the end: <b>letters don't count</b>, only <b>numbers</b> (0–9). What is the last number? Type it below:</p></> },
      { stage: "bomb", part: 1, focus: "plate",
        zh: <p><b>電池</b>和<b>貼紙</b>（一種動物或食物）。有些規則會用到它們。這個炸彈有三顆電池，貼紙是一隻貓。</p>,
        en: <p><b>Batteries</b> and a <b>sticker</b> (an animal or a food). Some rules use them. This bomb has three batteries, and the sticker is a cat.</p>,
        say: [D("The bomb has three batteries. The sticker is a cat.", "炸彈有三顆電池。貼紙是一隻貓。")] },
      { stage: "bomb", part: 1, focus: "strikes",
        zh: <><p><b>失誤（STRIKE）</b>：⭕ 表示還沒錯。做錯一次 = ❌，計時器會<b>變快</b>。<b>三次失誤 = 爆炸！</b></p><p>旁邊是聲音開關。</p></>,
        en: <><p><b>Strikes</b>: ⭕ = no mistakes yet. A wrong move = ❌, and the clock gets <b>faster</b>. <b>Three strikes = BOOM!</b></p><p>Next to them: sound on/off.</p></> },
      { stage: "bomb", part: 1, focus: "bomb",
        zh: <p>炸彈外框的<b>顏色</b>也很重要（紅、藍、綠、黃或紫）。這個炸彈是<b>藍色</b>的。</p>,
        en: <p>The <b>color</b> of the bomb's frame matters too (red, blue, green, yellow or purple). This bomb is <b>blue</b>.</p>,
        say: [D("The bomb is blue.", "炸彈是藍色的。")] },
      { stage: "bomb", part: 1, focus: "modules",
        zh: <><p>每一個框框是一個<b>模組</b>（module），也就是一道謎題。<b>全部拆完就贏了！</b></p><p>我們從第一個開始：<b>COLOR WIRES</b>。其他的會先暗著，輪到它們才能用。（真正玩的時候，順序你們自己決定。）</p></>,
        en: <><p>Each box is a <b>module</b>: one puzzle. <b>Defuse them all and you win!</b></p><p>Let's start with the first one: <b>COLOR WIRES</b>. The others stay dark until it's their turn. (In the real game, you choose the order.)</p></> },

      /* Color Wires */
      { stage: "bomb", part: 1, focus: "wires", active: "wires",
        zh: <p>先告訴專家<b>模組的名字</b>（框框最上面的字）。專家會在手冊裡找到它，然後問你問題：</p>,
        en: <p>First tell the Expert the <b>module's name</b> (the words at the top of the box). The Expert finds it in the manual, then asks you questions:</p>,
        say: [D("I see a module called Color Wires.", "我看到一個叫 Color Wires 的模組。"), E("How many wires do you see? What color is each wire, from top to bottom?", "你看到幾條線？從上到下，每條線是什麼顏色？"), D("Three. Red, blue, blue.", "三條。紅、藍、藍。")] },
      { stage: "bomb", part: 1, focus: "wires", active: "wires", wait: "wires",
        zh: <><p>專家照順序看<b>3 條線</b>的規則，第一條符合的就停：</p>
          <ol className="tut-rules"><li>沒有紅線？→ 有紅線，<b>不符合</b>。</li><li>最後一條是白線？→ 不是，<b>不符合</b>。</li><li>藍線超過一條？→ <b>有兩條！</b>剪最後一條藍線。</li></ol></>,
        en: <><p>The Expert reads the rules for <b>3 wires</b>, in order, and stops at the first one that fits:</p>
          <ol className="tut-rules"><li>No red wires? → There is a red one. <b>No.</b></li><li>Is the last wire white? → No. <b>No.</b></li><li>More than one blue wire? → <b>Yes, two!</b> Cut the last blue wire.</li></ol></>,
        say: [E("Cut the last blue wire. It's the third wire.", "剪最後一條藍線，就是第三條。")],
        task: { zh: "點第 3 條線（最下面那條藍線）把它剪斷。", en: "Tap the 3rd wire (the blue one at the bottom) to cut it." },
        strike: { zh: "那不是對的線。失誤 ❌！計時器變快了。對的是第 3 條：最下面的藍線。", en: "That's not the right wire. Strike ❌! The clock is faster now. The right one is the 3rd wire: the blue one at the bottom." } },
      { stage: "bomb", part: 1, focus: "wires",
        zh: <p>✅ <b>MODULE DEFUSED！</b>第一個模組拆好了。告訴專家：</p>,
        en: <p>✅ <b>MODULE DEFUSED!</b> The first module is done. Tell the Expert:</p>,
        say: [D("Done! It's defused. Next module!", "好了！拆掉了。下一個！")] },

      /* Monster Lab */
      { stage: "bomb", part: 1, focus: "monster", active: "monster",
        zh: <><p>下一個是 <b>MONSTER LAB</b>：一隻怪獸和四個名字。</p><p>答案要用到的東西都在怪獸身上：<b>眼睛</b>、<b>手臂</b>和<b>皮膚的顏色</b>。專家會問你：</p></>,
        en: <><p>Next: <b>MONSTER LAB</b>, a monster and four names.</p><p>Everything the Expert needs is on the monster: the <b>eyes</b>, the <b>arms</b> and the <b>skin color</b>. The Expert asks you:</p></>,
        say: [D("The next module is Monster Lab.", "下一個模組是 Monster Lab。"), E("How many eyes does the monster have? What kind of arms? What color is its skin?", "怪獸有幾隻眼睛？牠的手臂是哪一種？牠的皮膚是什麼顏色？"), D("Two eyes. Furry arms. Green skin.", "兩隻眼睛。毛毛的手臂。綠色的皮膚。")] },
      { stage: "bomb", part: 1, focus: "monster", active: "monster", wait: "monster",
        zh: <><p>專家照順序看規則，第一條符合的就停：</p>
          <ol className="tut-rules"><li>機器手臂和紫色皮膚？→ <b>不符合</b>。</li><li>一隻眼睛？→ 有兩隻，<b>不符合</b>。</li><li>觸手和橘色皮膚？→ <b>不符合</b>。</li><li>綠色皮膚？→ <b>符合！</b>綠色 = BLIP。</li></ol></>,
        en: <><p>The Expert reads the rules in order and stops at the first one that fits:</p>
          <ol className="tut-rules"><li>Robot arms and purple skin? → <b>No.</b></li><li>1 eye? → It has two. <b>No.</b></li><li>Tentacles and orange skin? → <b>No.</b></li><li>Green skin? → <b>Yes!</b> Green = BLIP.</li></ol></>,
        say: [E("Green skin is BLIP. Press BLIP.", "綠色皮膚是 BLIP。按 BLIP。")],
        task: { zh: "按 BLIP。", en: "Press BLIP." },
        strike: { zh: "不是那個名字。失誤 ❌！規則 1–3 不符合，規則 4：綠色皮膚 = BLIP。", en: "Not that name. Strike ❌! Rules 1–3 don't fit. Rule 4: green skin = BLIP." } },
      { stage: "bomb", part: 1, focus: "monster",
        zh: <p>✅ 拆好了！還剩一個模組。</p>, en: <p>✅ Defused! One module left.</p> },

      /* World Tour */
      { stage: "bomb", part: 1, focus: "tour", active: "tour",
        zh: <><p>最後一個：<b>WORLD TOUR</b>。一張世界地圖和一架飛機。專家問<b>飛機的顏色</b>，然後從手冊的表裡唸出<b>四個地方</b>。</p></>,
        en: <><p>The last one: <b>WORLD TOUR</b>. A world map and a plane. The Expert asks the <b>plane's color</b>, then reads <b>four places</b> from a list in the manual.</p></>,
        say: [D("The last module is World Tour.", "最後一個模組是 World Tour。"), E("What color is the plane?", "飛機是什麼顏色？"), D("It's green.", "綠色的。")] },
      { stage: "bomb", part: 1, focus: "tour", active: "tour", wait: "tour",
        zh: <><p>照順序在地圖上<b>點這四個地方</b>：1、2、3、4。點對了會插上圖釘，飛機會飛過去。</p>
          <p>海洋是<b>藍色斜體字</b>，地圖上沒有寫 Ocean（例如 Indian Ocean 只寫 INDIAN）。太平洋在地圖的左右兩邊都有，點哪一邊都可以。可以用 + − 放大縮小。點錯 = 失誤，要從 1 重新開始。</p></>,
        en: <><p>Touch the <b>four places on the map</b>, in order: 1, 2, 3, 4. A right place gets a pin, and the plane flies there.</p>
          <p>Oceans are <b>blue words in italics</b>, and the map doesn't say "Ocean" (Indian Ocean is just INDIAN). The Pacific is on both sides of the map: either side is OK. Use + − to zoom. A wrong place = a strike, and you start again from 1.</p></>,
        say: [E(ROUTE.map((p, i) => `Number ${say(i + 1)}: ${p.name}.`).join(" "), "（照順序唸出四個地方）")],
        task: "tour",
        strike: { zh: "地方不對。失誤 ❌！路線要從 1 重新開始。", en: "Wrong place. Strike ❌! The route starts again from number 1." } },
      { stage: "bomb", part: 1, focus: "bomb", result: true,
        zh: <><p>💣 <b>BOMB DEFUSED！你贏了！</b></p><p>每個任務最多可以拿<b>三顆星</b>：★ 拆除炸彈 ★ 失誤 0 或 1 次 ★ 剩下至少四分之一的時間。</p></>,
        en: <><p>💣 <b>BOMB DEFUSED! You win!</b></p><p>A mission can give you up to <b>three stars</b>: ★ defuse the bomb ★ 0 or 1 strikes ★ a quarter of the time is still left.</p></> },
      { stage: "bomb", part: 1,
        zh: <p>玩完一個任務以後，可以按 <b>🔄 SWAP ROLES</b> 交換角色：拆彈員變成專家。現在我們來學<b>專家</b>要做什麼！</p>,
        en: <p>After a mission you can tap <b>🔄 SWAP ROLES</b>: the Defuser becomes the Expert. Now let's learn what the <b>Expert</b> does!</p> },

      /* Part 2: the Expert */
      { stage: "manual", part: 2,
        zh: <><p>現在你是<b>專家</b>。你有手冊，<b>看不到炸彈</b>。</p><p>上課時，專家在另一台裝置的主畫面按 <b>📖 EXPERT MANUAL</b>（或用印出來的手冊）。這就是手冊的畫面。</p></>,
        en: <><p>Now you are the <b>Expert</b>. You have the manual and <b>can't see the bomb</b>.</p><p>In class, the Expert taps <b>📖 EXPERT MANUAL</b> on the menu of another device (or uses a paper manual). This is the manual screen.</p></> },
      { stage: "manual", part: 2, focus: "stamp",
        zh: <><p><b>先確認 MANUAL CODE。</b>拆彈員唸出炸彈上的代碼，要和這裡的<b>一樣</b>。不一樣的話，手冊是別的版本，不能用。</p></>,
        en: <><p><b>Check the MANUAL CODE first.</b> The Defuser reads the code on the bomb. It must be the <b>same</b> as the code here. If it's different, the manual is for another version. Don't use it.</p></>,
        say: [E("What is the manual code?", "手冊代碼是什麼？"), D(`It's ${spell(code)}.`, "（一個一個唸）"), E("OK, it's the same.", "好，一樣。")] },
      { stage: "manual", part: 2, focus: "filter", wait: "mission",
        zh: <><p>拆彈員的炸彈最上面寫著<b>任務號碼</b>：「{top}<b>MISSION 1</b>」。問他是第幾個任務，然後在<b>手冊最上面</b>按同一個號碼。手冊就只會顯示這個任務的模組。</p></>,
        en: <><p>The top of the Defuser's bomb shows the <b>mission number</b>: "{top}<b>MISSION 1</b>". Ask for it, then tap the same number at the <b>top of the manual</b>. The manual then shows only that mission's modules.</p></>,
        say: [E("What mission is it?", "是第幾個任務？"), D("Mission one.", "任務一。")],
        task: { zh: "在手冊最上面的 SHOW: 那一排按「1」。", en: "Tap \"1\" in the SHOW: row at the top of the manual." } },
      { stage: "manual", part: 2, focus: "htp",
        zh: <p>現在手冊只顯示<b>任務 1：JUST WIRES</b>。最上面的 <b>🎮 How to Play · 遊戲玩法</b> 是專家的玩法說明（中英對照）。第一次當專家時讀一讀。</p>,
        en: <p>Now the manual shows only <b>Mission 1: JUST WIRES</b>. At the top, <b>🎮 How to Play</b> explains the game for the Expert (English and Chinese). Read it the first time you are the Expert.</p> },
      { stage: "manual", part: 2, focus: "sec:wires",
        zh: <><p>任務 1 只有一個模組：<b>Color Wires</b>，它的段落已經打開了。</p><p>藍色框框（中英對照）說明拆彈員看到什麼、怎麼玩、還要看哪裡。<b>Ask:</b> 是你要問拆彈員的問題，下面有中文。<b>規則只有英文。</b></p></>,
        en: <><p>Mission 1 has one module: <b>Color Wires</b>. Its section is already open.</p><p>The blue box (English and Chinese) says what the Defuser sees, how it works, and where else to look. <b>Ask:</b> lines are the questions to ask the Defuser. <b>The rules are in English only.</b></p></> },
      { stage: "manual", part: 2, focus: "sec:appx-parts", wait: "appx-parts",
        zh: <p>手冊最下面是<b>附錄（APPENDIX）</b>。點 <b>📎 Appendix A</b> 打開它。</p>,
        en: <p>At the bottom of the manual is the <b>APPENDIX</b>. Tap <b>📎 Appendix A</b> to open it.</p>,
        task: { zh: "點「📎 Appendix A」打開它。", en: "Tap \"📎 Appendix A\" to open it." } },
      { stage: "manual", part: 2, focus: "sec:appx-parts",
        zh: <p><b>附錄 A：炸彈的各部分</b>。這個任務要用到的炸彈部分（例如序號）在哪裡、要怎麼問，中英對照。</p>,
        en: <p><b>Appendix A: the parts of the bomb</b> that this mission needs (the serial number, for example): where they are and how to ask about them, in English and Chinese.</p> },
      { stage: "manual", part: 2, focus: "sec:appx-words", wait: "appx-words",
        zh: <p>現在打開 <b>📎 Appendix B</b>。</p>, en: <p>Now open <b>📎 Appendix B</b>.</p>,
        task: { zh: "點「📎 Appendix B」打開它。", en: "Tap \"📎 Appendix B\" to open it." } },
      { stage: "manual", part: 2, focus: "sec:appx-words",
        zh: <p><b>附錄 B：單字</b>。這些模組用到的英文單字和中文意思。看不懂一個字的時候來這裡查。但是<b>答案不在附錄裡</b>：解題還是要用英文。</p>,
        en: <p><b>Appendix B: words</b>. The English words these modules use, with the Chinese. Look here when you don't know a word. But <b>the answers are not in the appendix</b>: you still solve in English.</p> },

      /* the last Color Wires, alone */
      { stage: "solo", part: 2,
        zh: <><p><b>最後一關！</b>一邊是手冊，一邊是模組。這次<b>自己來</b>，沒有提示：看線、讀規則、剪對的線。有計時器喔！</p>
          <p>提醒：先數有幾條線，找到那個部分的規則，從規則 1 開始照順序看，第一條符合的就停。有些規則要用到<b>序號</b>。</p></>,
        en: <><p><b>The last part!</b> The manual is on one side and the module is on the other. This time <b>do it alone</b>, with no help: look at the wires, read the rules, and cut the right wire. There is a timer!</p>
          <p>Remember: count the wires, find the rules for that number, start at rule 1 and stop at the first rule that fits. Some rules use the <b>serial number</b>.</p></>,
        focus: "solo-bomb", scroll: "wires", wait: "solo",
        task: { zh: "自己拆掉 Color Wires。", en: "Defuse Color Wires by yourself." },
        strike: { zh: "失誤 ❌！再看一次規則：有幾條線？從規則 1 開始，第一條符合的就停。序號的最後一個數字是單數還是雙數？", en: "Strike ❌! Read the rules again: how many wires? Start at rule 1 and stop at the first rule that fits. Is the last number in the serial number odd or even?" } },
      { stage: "end", part: 2,
        zh: <><p>🎉 <b>教學完成！</b>你學會了拆彈員和專家要做的事。</p><p>現在找一個同學一起玩吧！從<b>任務 1、2、3</b>（教學任務）開始。</p></>,
        en: <><p>🎉 <b>Tutorial complete!</b> Now you know what the Defuser and the Expert do.</p><p>Now play with a partner! Start with <b>Missions 1, 2 and 3</b> (the tutorial missions).</p></> },
    ];
  };

  const W = {
    next: { zh: "下一步 ▶", en: "Next ▶" }, go: { zh: "開始 ▶", en: "Start ▶" }, ok: { zh: "好", en: "OK" },
    part: { 1: { zh: "第 1 部分：拆彈員 💣", en: "Part 1: the Defuser 💣" }, 2: { zh: "第 2 部分：專家 📖", en: "Part 2: the Expert 📖" } },
    task: { zh: "你的任務", en: "Your task" }, later: { zh: "等一下", en: "Later" },
    stars: { zh: (n) => `你的成績：${"★".repeat(n)}${"☆".repeat(3 - n)}`, en: (n) => `Your result: ${"★".repeat(n)}${"☆".repeat(3 - n)}` },
    boom: { zh: "三次失誤！真正玩的時候炸彈會爆炸 💥。這裡是練習，失誤歸零，繼續加油！", en: "Three strikes! In the real game the bomb explodes 💥. This is practice, so the strikes go back to zero. Keep going!" },
    time: { zh: "時間到！真正玩的時候炸彈會爆炸 💥。這裡是練習，再給你一些時間。", en: "Time's up! In the real game the bomb explodes 💥. This is practice, so you get more time." },
    wrongMission: { zh: (n) => `那是任務 ${n}。拆彈員說的是任務 1（Mission one）。`, en: (n) => `That's Mission ${n}. The Defuser said Mission one.` },
    missions: { zh: "🎯 去玩任務", en: "🎯 MISSIONS" }, menu: { zh: "回主畫面", en: "Menu" },
    quit: { zh: "離開", en: "Quit" }, manualSide: { zh: "📖 手冊", en: "📖 Manual" }, bombSide: { zh: "💣 炸彈", en: "💣 Bomb" },
  };

  /* the bomb's top bar, the same markup as the game's BombComponent */
  /* the serial number, with its last digit boxed when `box` is on (the player typed the wrong last number) */
  const Serial = ({ serial, box }) => { const k = serial.search(/\d\D*$/);
    return box ? <>{serial.slice(0, k)}<span className="tut-digit">{serial[k]}</span>{serial.slice(k + 1)}</> : serial; };
  const TopBar = ({ team, label, serial, bomb, time, strikes, muted, setMuted, full = true, box }) => {
    const speed = 1 + 0.25 * strikes, tc = time < 30 ? "#ff0000" : time < 60 ? "#ff8800" : "#00ff00";
    return (<div className="bomb-header">
      <div className="timer-display" data-tut="timer" style={{ color: tc, textShadow: `0 0 15px ${tc}` }}>{Math.floor(time / 60)}:{String(time % 60).padStart(2, "0")}{strikes > 0 && <span className="speed-badge">⏩ ×{speed}</span>}</div>
      <div className="serial-display" data-tut="serial">{team && <div className="team-tag">{team[0]} {team[1]} · {label}</div>}<span className="serial-label">Serial Number:</span><span className="serial-value"><Serial serial={serial} box={box} /></span>{full && <div className="manual-code-tag">MANUAL CODE {G.getManualCode()}</div>}</div>
      {full && <div className="bomb-plate" data-tut="plate"><span className="battery-row">{bomb.batteryTypes.map((t, i) => <img key={i} className="pixel-art" alt={`${t} battery`} src={G.batterySrc(t)} width={G.BATTERY_CANVAS.w * 3} height={G.BATTERY_CANVAS.h * 3} />)}</span><span className="sticker"><img className="pixel-art" alt={bomb.sticker.name} src={G.stickerSrc(bomb.sticker)} width={48} height={48} /></span></div>}
      <div className="strikes-display" data-tut="strikes">{[0, 1, 2].map((i) => <span key={i} className={`strike-indicator ${i < strikes ? "active" : ""}`}>{i < strikes ? "❌" : "⭕"}</span>)}<button className="mute-btn" aria-label={muted ? "sound off" : "sound on"} onClick={() => { G.SFX.setMuted(!muted); setMuted(!muted); }}>{muted ? "🔇" : "🔊"}</button></div>
    </div>);
  };

  /* a module box, the same markup as the game's ModuleWrapper */
  const Box = ({ name, done, waiting, wide, lang, children }) => (<div data-tut={name} className={`module-wrapper ${done ? "success" : ""}`} style={wide ? { gridColumn: "1 / -1" } : null}>
    <div className="module-status-indicator">{done ? <span className="status-icon">✓</span> : <span className="status-dot"></span>}</div>
    {children}
    {done && <div className="module-complete"><span className="complete-badge"><span className="complete-icon">✅</span><span>MODULE DEFUSED</span></span></div>}
    {waiting && !done && <div className="tut-wait"><span>⏳ {W.later[lang]}</span></div>}
  </div>);

  const Walkthrough = ({ team, onMenu, onMissions }) => {
    const [lang, setLangState] = useState(startLang);
    const setLang = (l) => { setLangState(l); try { localStorage.setItem(LANG_KEY, l); } catch (e) {} };
    const code = G.getManualCode();
    const [S] = useState(() => steps(code, team || ["🐯", "TIGERS"]));
    const [i, setI] = useState(0);
    const [open, setOpen] = useState(true);         // the popup is showing (the timer is stopped)
    const [note, setNote] = useState(null);         // a short popup between steps: a strike, time up, a wrong number
    const [time, setTime] = useState(PART1_TIME);
    const [strikes, setStrikes] = useState(0);
    const [muted, setMuted] = useState(G.SFX.isMuted());
    const [done, setDone] = useState({});           // wires / monster / tour / solo
    const [tourAt, setTourAt] = useState(0);
    const [mission, setMission] = useState(null);   // the number tapped in the manual's SHOW: row
    const [result, setResult] = useState(null);     // stars at the end of part 1
    const [typed, setTyped] = useState("");         // the answer to an `ask` step
    const [miss, setMiss] = useState(false);        // a wrong answer: box the last digit, stay on this step
    useEffect(() => { setTyped(""); setMiss(false); }, [i]);
    const step = S[i];
    const stepRef = useRef(step); stepRef.current = step;
    const openRef = useRef(open); openRef.current = open || !!note;
    const t = (o) => (o ? o[lang] : null);

    const running = !open && !note && !!step.wait && (step.stage === "bomb" || step.stage === "solo");
    const speed = 1 + 0.25 * strikes;
    useEffect(() => { if (!running) return; const h = setInterval(() => setTime((x) => Math.max(0, x - 1)), 1000 / speed); return () => clearInterval(h); }, [running, speed]);
    useEffect(() => { if (running && time === 0) { setNote({ text: W.time, after: () => setTime(60) }); } }, [time, running]);

    const advance = () => {
      const n = S[i + 1]; if (!n) return;
      if (n.stage === "solo" && step.stage !== "solo") { setTime(SOLO_TIME); setStrikes(0); }
      setI(i + 1); setOpen(true);
    };
    const onNext = () => { if (step.wait) setOpen(false); else advance(); };
    const check = (e) => { e.preventDefault(); if (typed.trim() === step.ask) { G.SFX.ok(); advance(); } else { setMiss(true); setTyped(""); } };
    /* a task's event: if it's the one this step waits for, go on to the next popup */
    const fire = (ev) => { const s = stepRef.current; if (s.wait === ev && !openRef.current) { setI((x) => x + 1); setOpen(true); } };
    const strikesRef = useRef(0); strikesRef.current = strikes;
    const strike = () => {
      G.SFX.strike(); const n = strikesRef.current + 1; strikesRef.current = n; setStrikes(n);
      setNote(n >= 3 ? { text: W.boom, after: () => setStrikes(0) } : { text: stepRef.current.strike });
    };
    const solved = (name, ev) => { setDone((d) => ({ ...d, [name]: true })); G.SFX.defuse(); setTimeout(() => fire(ev), 700); };
    useEffect(() => { if (step.result) { G.SFX.win(); setResult(G.starsFor({ win: true, strikes, timeLeft: time, timer: PART1_TIME })); } }, [i]);

    /* light up the part this step is about, and bring it into view */
    useEffect(() => {
      document.querySelectorAll(".tut-focus").forEach((el) => el.classList.remove("tut-focus"));
      if (!step.focus) return;
      const el = step.focus === "htp" ? document.querySelector(".tut-page .how-to-play") : step.focus.startsWith("sec:") ? document.querySelector(`[data-sec="${step.focus.slice(4)}"]`) : document.querySelector(`[data-tut="${step.focus}"]`);
      if (el) { el.classList.add("tut-focus"); setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "start" }), 60); }
    }, [i, open, mission]);
    useEffect(() => { window.scrollTo(0, 0); }, [step.stage]);
    /* the solo part: start the manual at the Color Wires rules */
    useEffect(() => { if (!step.scroll || !matchMedia("(min-width:801px)").matches) return; const el = document.querySelector(`.tut-side [data-sec="${step.scroll}"]`); if (el) setTimeout(() => el.scrollIntoView({ block: "start" }), 120); }, [i]);

    /* in the manual: tapping a section title (Appendix A / B) */
    const onManualClick = (e) => { const h = e.target.closest("[data-sec] > h2"); if (h) fire(h.parentElement.dataset.sec); };
    const pickMission = (n) => {
      if (openRef.current || step.wait !== "mission") return;
      if (n !== 1) { setNote({ text: { zh: W.wrongMission.zh(n), en: W.wrongMission.en(n) } }); return; }
      setMission(1); fire("mission");
    };
    const M1 = G.MISSIONS[0];

    const TaskBar = () => {
      if (open || note || !step.task) return null;
      if (step.task === "tour") return (<div className="tut-task"><b>🎯 {t(W.task)}</b>
        <span>{lang === "zh" ? "照順序點：" : "Touch, in order:"} {ROUTE.map((p, k) => <span key={k} className={`tut-stop ${k < tourAt ? "ok" : k === tourAt ? "now" : ""}`}>{k + 1}. {p.name} <small>({mapWord(p)})</small></span>)}</span></div>);
      return <div className="tut-task"><b>🎯 {t(W.task)}</b><span>{t(step.task)}</span></div>;
    };

    const body = t(step);
    const popup = note ? (<div className="tut-pop note"><div className="tut-pop-in"><p>{typeof note.text === "string" ? note.text : t(note.text)}</p>
        <div className="tut-pop-btns"><button className="tut-next" onClick={() => { const a = note.after; setNote(null); if (a) a(); }}>{t(W.ok)}</button></div></div></div>)
      : open ? (<div className="tut-pop"><div className="tut-pop-in">
        <div className="tut-part">{t(W.part[step.part])} · {i + 1} / {S.length}</div>
        {body}
        {step.say && <div className="tut-talk">{step.say.map((s, k) => <Say key={k} {...s} lang={lang} />)}</div>}
        {step.task === "tour" && <ol className="tut-route">{ROUTE.map((p, k) => <li key={k}><b>{p.name}</b> <small>{lang === "zh" ? "地圖上：" : "on the map:"} {mapWord(p)}</small></li>)}</ol>}
        {step.result && result != null && <p className="tut-stars">{t({ zh: W.stars.zh(result), en: W.stars.en(result) })}</p>}
        {step.task && step.task !== "tour" && <p className="tut-taskline">🎯 {t(step.task)}</p>}
        {step.ask && (<form className="tut-ask" onSubmit={check}>
          <input inputMode="numeric" maxLength={1} value={typed} autoFocus onChange={(e) => { setTyped(e.target.value.replace(/\D/g, "")); }} placeholder="?" aria-label="last number" />
          <button type="submit" className="tut-next" disabled={!typed}>{lang === "zh" ? "確定" : "Check"}</button>
          {miss && <p className="tut-miss">{lang === "zh" ? "不對喔。看序號上框起來的地方：那是最後一個數字。再試一次！（這裡答錯不算失誤。）" : "Not quite. Look at the box on the serial number: that is the last number. Try again! (This is not a strike.)"}</p>}
        </form>)}
        {!step.ask && <div className="tut-pop-btns">{step.stage === "end"
          ? <><button className="tut-next" onClick={onMissions}>{t(W.missions)}</button><button className="tut-next alt" onClick={onMenu}>{t(W.menu)}</button></>
          : <button className="tut-next" onClick={onNext}>{step.wait ? t(W.go) : t(W.next)}</button>}</div>}
      </div></div>) : null;

    const block = open || !!note;
    return (<div className={`tut-page ${popup ? "has-pop" : ""}`}>
      <button className="back-btn" onClick={onMenu}><span className="back-arrow">←</span><span><span className="back-en">Quit</span><span className="back-zh">離開</span></span></button>
      <div className="tut-langs" role="group" aria-label="Language 語言"><button className={lang === "zh" ? "on" : ""} onClick={() => setLang("zh")}>中文</button><button className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>English</button></div>
      <h2 className="tut-title">🧭 WALK-THROUGH · 新手教學</h2>
      <TaskBar />

      {step.stage === "bomb" && (<div data-tut="bomb" className="bomb-container" style={{ borderColor: G.BOMB_COLORS[BOMB.color], boxShadow: `0 0 0 4px ${G.BOMB_COLORS[BOMB.color]},0 0 60px rgba(102,126,234,0.15),inset 0 0 60px rgba(0,0,0,0.3)` }}>
        <TopBar team={team} label="TUTORIAL" serial={SERIAL} box={miss} bomb={BOMB} time={time} strikes={strikes} muted={muted} setMuted={setMuted} />
        <div data-tut="modules" className={`modules-grid ${block ? "tut-block" : ""}`}>
          <Box name="wires" lang={lang} done={done.wires} waiting={step.active !== "wires"}><G.ColorWiresModule serialNumber={SERIAL} bomb={BOMB} preset={WIRES} onSuccess={() => solved("wires", "wires")} onStrike={strike} /></Box>
          <Box name="monster" lang={lang} done={done.monster} waiting={step.active !== "monster"}><G.MonsterLabModule bomb={BOMB} preset={MONSTER} onSuccess={() => solved("monster", "monster")} onStrike={strike} /></Box>
          <Box name="tour" lang={lang} wide done={done.tour} waiting={step.active !== "tour"}><TOUR.Component preset={PLANE} onStep={setTourAt} onSuccess={() => solved("tour", "tour")} onStrike={strike} /></Box>
        </div>
      </div>)}

      {step.stage === "manual" && (<div className={block ? "tut-block" : ""} onClickCapture={onManualClick}>
        <div className="manual-filter" data-tut="filter"><span>SHOW:</span><button className={!mission ? "active" : ""}>ALL</button>
          {G.MISSIONS.map((m) => <button key={m.id} className={mission === m.num ? "active" : ""} onClick={() => pickMission(m.num)}>{m.num}</button>)}
          {mission && <em>MISSION 1: {M1.name}</em>}</div>
        <p className="manual-stamp" data-tut="stamp">v{MANUAL.VERSION} · MANUAL CODE {code}</p>
        <G.ExpertManual key={mission ? "m1" : "all"} only={mission ? M1.modules : null} expand={!!mission} />
      </div>)}

      {(step.stage === "solo" || step.stage === "end") && (<div className="tut-split">
        <div className="tut-side">
          <div className="tut-side-h">{t(W.manualSide)}</div>
          <p className="manual-stamp">v{MANUAL.VERSION} · MANUAL CODE {code}</p>
          <G.ExpertManual only={["colorWires"]} expand />
        </div>
        <div className="tut-side">
          <div className="tut-side-h">{t(W.bombSide)}</div>
          <div data-tut="solo-bomb" className="bomb-container" style={{ margin: 0, borderColor: G.BOMB_COLORS.green, boxShadow: `0 0 0 4px ${G.BOMB_COLORS.green}` }}>
            <TopBar team={team} label="TUTORIAL" serial={SOLO_SERIAL} bomb={BOMB} time={time} strikes={strikes} muted={muted} setMuted={setMuted} full={false} />
            <div className={`modules-grid ${block ? "tut-block" : ""}`}>
              <Box name="solo-wires" lang={lang} done={done.solo}><G.ColorWiresModule serialNumber={SOLO_SERIAL} preset={SOLO_WIRES} onSuccess={() => solved("solo", "solo")} onStrike={strike} /></Box>
            </div>
          </div>
        </div>
      </div>)}

      {popup}
    </div>);
  };

  const css = document.createElement("style");
  css.textContent = `
    .tut-page{min-height:100vh;padding:4rem 0.5rem 2rem;}
    .tut-page.has-pop{padding-bottom:60vh;}
    .tut-title{font-family:'Orbitron','Noto Sans TC',sans-serif;color:#ffcc00;text-align:center;font-size:1rem;letter-spacing:2px;margin:0 0 0.5rem;}
    .tut-langs{position:fixed;top:max(0.75rem,env(safe-area-inset-top));right:max(0.75rem,env(safe-area-inset-right));z-index:1000;display:flex;border:2px solid #ffcc00;border-radius:8px;overflow:hidden;background:#0b0b14;}
    .tut-langs button{padding:0.4rem 0.8rem;background:none;border:none;color:#ffcc00;font-weight:700;cursor:pointer;font-family:'Noto Sans TC','Share Tech Mono',sans-serif;}
    .tut-langs button.on{background:#ffcc00;color:#111;}
    .tut-page [data-tut],.tut-page [data-sec]{scroll-margin-top:8rem;}
    .tut-focus{outline:4px solid #ffcc00 !important;outline-offset:4px;border-radius:8px;animation:tutGlow 1.2s ease-in-out infinite;}
    @keyframes tutGlow{0%,100%{box-shadow:0 0 0 0 rgba(255,204,0,0.6);}50%{box-shadow:0 0 22px 6px rgba(255,204,0,0.45);}}
    .tut-block{pointer-events:none;}
    .tut-wait{position:absolute;inset:0;z-index:6;background:rgba(10,10,20,0.78);display:flex;align-items:center;justify-content:center;}
    .tut-wait span{font-family:'Noto Sans TC','Orbitron',sans-serif;color:#aaa;border:1px dashed #666;border-radius:6px;padding:0.3rem 0.8rem;}
    .tut-task{position:sticky;top:3.6rem;z-index:20;margin:0 auto 0.6rem;max-width:900px;background:#2a2410;border:2px solid #ffcc00;border-radius:8px;padding:0.5rem 0.8rem;display:flex;flex-wrap:wrap;gap:0.3rem 0.8rem;align-items:baseline;font-family:'Noto Sans TC','Share Tech Mono',sans-serif;color:#fff;}
    .tut-task b{color:#ffcc00;}
    .tut-stop{display:inline-block;margin-right:0.6rem;color:#ccc;} .tut-stop.ok{color:#3bff6a;text-decoration:line-through;} .tut-stop.now{color:#ffcc00;font-weight:700;}
    .tut-stop small{opacity:0.7;}
    .tut-pop{position:fixed;left:0;right:0;bottom:0;z-index:1100;display:flex;justify-content:center;padding:0 0.75rem max(0.75rem,env(safe-area-inset-bottom));pointer-events:none;}
    .tut-pop-in{pointer-events:auto;width:100%;max-width:640px;max-height:55vh;overflow-y:auto;background:#14182a;border:2px solid #ffcc00;border-radius:12px;padding:0.9rem 1rem;box-shadow:0 -6px 30px rgba(0,0,0,0.7);
      font-family:'Noto Sans TC','Share Tech Mono',sans-serif;color:#e8e8ee;line-height:1.6;font-size:1rem;}
    .tut-pop.note .tut-pop-in{border-color:#ff4444;}
    .tut-pop-in p{margin:0.3rem 0;}
    .tut-part{font-family:'Orbitron','Noto Sans TC',sans-serif;font-size:0.7rem;color:#9aa0b8;letter-spacing:1px;margin-bottom:0.3rem;}
    .tut-rules{margin:0.3rem 0 0.3rem 1.4rem;} .tut-rules li{margin:0.15rem 0;}
    .tut-talk{border-left:3px solid #2b3150;padding-left:0.7rem;margin:0.5rem 0;}
    .tut-say{display:grid;grid-template-columns:6.5rem 1fr;gap:0.4rem;margin:0.35rem 0;align-items:baseline;}
    .tut-say b{font-family:'Orbitron',sans-serif;font-size:0.62rem;letter-spacing:1px;}
    .tut-say.e b{color:#4488ff;} .tut-say.d b{color:#ff4444;}
    .tut-say span{font-family:'Share Tech Mono',monospace;color:#36e0ff;font-weight:700;}
    .tut-say small{display:block;color:#9aa0b8;font-size:0.85rem;}
    .tut-route{margin:0.3rem 0 0.3rem 1.6rem;color:#fff;} .tut-route small{color:#9aa0b8;}
    .tut-ask{display:flex;flex-wrap:wrap;gap:0.6rem;align-items:center;justify-content:flex-end;margin-top:0.6rem;}
    .tut-ask input{width:4.2rem;font-size:1.6rem;text-align:center;font-family:'Orbitron',sans-serif;padding:0.3rem;background:#0a1520;color:#ffcc00;border:2px solid #ffcc00;border-radius:6px;}
    .tut-ask .tut-next:disabled{opacity:0.4;cursor:default;}
    .tut-miss{flex-basis:100%;color:#ff8a8a;margin:0;}
    .tut-digit{display:inline-block;outline:3px solid #ff4444;outline-offset:2px;border-radius:3px;background:rgba(255,68,68,0.25);animation:tutGlow 1s ease-in-out infinite;}
    .tut-stars{color:#ffcc00;font-size:1.2rem;letter-spacing:2px;}
    .tut-taskline{color:#ffcc00;font-weight:700;border-top:1px solid #2b3150;padding-top:0.4rem;}
    .tut-pop-btns{display:flex;gap:0.6rem;justify-content:flex-end;margin-top:0.6rem;flex-wrap:wrap;}
    .tut-next{font-family:'Orbitron','Noto Sans TC',sans-serif;font-weight:700;letter-spacing:1px;padding:0.6rem 1.4rem;background:#ffcc00;color:#111;border:none;border-radius:6px;cursor:pointer;font-size:0.95rem;}
    .tut-next.alt{background:transparent;color:#ffcc00;border:2px solid #ffcc00;}
    .tut-page .manual-filter{padding-top:0.5rem;}
    .tut-split{display:grid;grid-template-columns:minmax(0,1fr) minmax(300px,440px);gap:1rem;align-items:start;max-width:1300px;margin:0 auto;}
    .tut-side{min-width:0;}
    .tut-side:last-child{position:sticky;top:4rem;max-width:440px;width:100%;justify-self:center;}
    .tut-side-h{font-family:'Orbitron','Noto Sans TC',sans-serif;color:#ffcc00;font-size:0.8rem;letter-spacing:1px;margin-bottom:0.4rem;text-align:center;}
    .tut-side .manual-page-content{min-height:0;padding:1rem;border-radius:8px;}
    @media (max-width:800px){ .tut-split{grid-template-columns:1fr;} .tut-side:last-child{position:static;grid-row:1;} .tut-side .manual-page-content{padding:0.75rem;} }
  `;
  document.head.appendChild(css);

  window.Walkthrough = Walkthrough;
})();
