/* ===== HOME ROOMS (daytime) — M23 Cookie Thief, later M28 Moving House =====
 * PX.homeRoom({ kind, window, crumbs }) -> 64×40 data URL
 *   kind: bedroom | bathroom | kitchen | living room | dining room | garage | laundry room | attic | basement
 * Each room is known by one or two big, obvious things (bed, bathtub, fridge and stove, sofa and TV, table and
 * chairs, car, washing machine, roof beams and boxes, shelves and pipes), so a room needs no name on it.
 * crumbs: cookie crumbs and a broken cookie on the floor.
 * (M07's PX.room is the night version of four of these rooms; this file does not change it.)
 */
(function () {
  const W = 64, H = 40, FLOOR = 30;
  const WALL = {
    bedroom: ["#b9c8ec", "#aebde2"], bathroom: ["#a8dcd5", "#9cd0c9"], kitchen: ["#f1e6a6", "#e8dc98"],
    "living room": ["#e6c9a2", "#dcbe96"], "dining room": ["#e7b4b4", "#dda8a8"], garage: ["#b4b8bf", "#aab0b8"],
    "laundry room": ["#cdb8ea", "#c2acdf"], attic: ["#b88a5a", "#ad7f50"], basement: ["#8d8f96", "#84868d"],
  };
  const FLOORS = {
    tile: (x, y) => (((x >> 2) + (y >> 2)) % 2 ? "#e6e8ee" : "#c3c8d2"),
    wood: (x, y) => (y % 3 === 0 ? "#8a5a30" : "#a8703c"),
    rug: (x, y) => (y % 3 === 0 ? "#8a5a30" : "#a8703c"),
    concrete: (x, y) => ((x * 7 + y * 13) % 11 === 0 ? "#7d8088" : "#969aa2"),
    plank: (x, y) => (x % 9 === 0 ? "#6a4220" : "#8b5a2b"),
  };
  const FLOOR_OF = { bedroom: "wood", bathroom: "tile", kitchen: "tile", "living room": "rug", "dining room": "wood",
    garage: "concrete", "laundry room": "tile", attic: "plank", basement: "concrete" };

  PX.homeRoom = ({ kind, window: win, crumbs }) => PX.paint(W, H, (set) => {
    const rect = (x0, y0, w, h, c) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) set(x, y, c); };
    const [w1, w2] = WALL[kind], fl = FLOORS[FLOOR_OF[kind]];
    for (let y = 0; y < FLOOR; y++) for (let x = 0; x < W; x++) set(x, y, (x >> 2) % 2 ? w1 : w2);
    for (let y = FLOOR; y < H; y++) for (let x = 0; x < W; x++) set(x, y, fl(x, y));
    rect(0, FLOOR - 1, W, 1, "#3a2a1a");

    if (kind === "attic") { // roof beams slope in from both sides
      for (let y = 0; y < FLOOR; y++) { const d = Math.max(0, 14 - y); rect(0, y, d, 1, "#5a3a1c"); rect(W - d, y, d, 1, "#5a3a1c"); }
      rect(30, 0, 4, FLOOR, "#6a4422");
    }
    if (win) { // a day window: blue sky and a cloud
      const wx = kind === "attic" ? 25 : 4, wy = kind === "attic" ? 4 : 3, ww = kind === "attic" ? 14 : 16, wh = kind === "attic" ? 10 : 12;
      rect(wx, wy, ww, wh, "#f4f1e8"); rect(wx + 1, wy + 1, ww - 2, wh - 2, "#7cc4f4");
      rect(wx + 3, wy + 3, 5, 2, "#ffffff"); rect(wx + 2, wy + 4, 7, 2, "#ffffff");
      rect(wx + (ww >> 1), wy + 1, 1, wh - 2, "#f4f1e8"); rect(wx + 1, wy + (wh >> 1), ww - 2, 1, "#f4f1e8");
    }

    if (kind === "bedroom") {
      rect(34, 18, 3, 13, "#5a3618"); rect(37, 24, 24, 6, "#f4f6fa"); rect(37, 22, 6, 4, "#ffffff");
      rect(43, 22, 18, 6, "#e85a7a"); rect(43, 27, 18, 2, "#b83a5a"); rect(60, 22, 2, 9, "#5a3618");
      rect(24, 22, 6, 8, "#a8703c"); rect(26, 17, 2, 5, "#5a3618"); rect(24, 13, 6, 4, "#ffd86a"); // nightstand + lamp
    }
    if (kind === "bathroom") {
      rect(34, 21, 26, 9, "#ffffff"); rect(35, 21, 24, 2, "#5ab4ec"); rect(36, 30, 2, 2, "#9aa3b0"); rect(56, 30, 2, 2, "#9aa3b0");
      rect(56, 12, 2, 9, "#b8bec8"); rect(53, 12, 5, 2, "#b8bec8"); // shower pipe
      rect(23, 22, 7, 8, "#ffffff"); rect(22, 19, 9, 3, "#eef0f4"); rect(23, 13, 7, 6, "#ffffff"); // toilet
    }
    if (kind === "kitchen") {
      rect(23, 6, 11, 24, "#f4f6fa"); rect(23, 15, 11, 1, "#9aa3b0"); rect(32, 9, 1, 4, "#9aa3b0"); rect(32, 18, 1, 5, "#9aa3b0"); // fridge
      rect(38, 19, 22, 11, "#c3c8d2"); rect(38, 18, 22, 2, "#5d6372"); rect(41, 17, 5, 1, "#ff6a3a"); rect(51, 17, 5, 1, "#ff6a3a");
      rect(41, 22, 16, 6, "#474b57"); rect(42, 23, 14, 1, "#ffb43a"); // stove + oven
      rect(4, 18, 16, 12, "#c58a4a"); rect(4, 18, 16, 2, "#e8e0d0"); rect(9, 13, 6, 5, "#d8c08a"); rect(10, 12, 4, 1, "#a8703c"); // counter + cookie jar
    }
    if (kind === "living room") {
      rect(32, 17, 28, 6, "#4a7ad8"); rect(30, 21, 32, 9, "#5a8ae8"); rect(30, 21, 3, 9, "#3a5ab8"); rect(59, 21, 3, 9, "#3a5ab8");
      rect(32, 30, 2, 2, "#3a2010"); rect(58, 30, 2, 2, "#3a2010"); // sofa
      rect(3, 15, 18, 11, "#1b1424"); rect(4, 16, 16, 9, "#5ac8e8"); rect(6, 18, 5, 3, "#ffffff"); rect(11, 26, 2, 3, "#1b1424"); rect(7, 29, 10, 1, "#1b1424"); // TV
      rect(8, 33, 48, 5, "#d84a4a"); rect(8, 33, 48, 1, "#f07a7a"); // rug
    }
    if (kind === "dining room") {
      rect(20, 20, 30, 3, "#8b5a2b"); rect(22, 23, 2, 8, "#5a3618"); rect(46, 23, 2, 8, "#5a3618"); // table
      rect(24, 18, 6, 2, "#ffffff"); rect(40, 18, 6, 2, "#ffffff"); rect(33, 14, 4, 6, "#f0e060"); rect(34, 12, 2, 2, "#ff9a3a"); // plates + candle
      rect(12, 14, 2, 17, "#6a4220"); rect(12, 22, 7, 2, "#6a4220"); rect(17, 24, 2, 7, "#6a4220"); // chair left
      rect(56, 14, 2, 17, "#6a4220"); rect(51, 22, 7, 2, "#6a4220"); rect(51, 24, 2, 7, "#6a4220"); // chair right
      rect(26, 2, 12, 2, "#c9a52f"); rect(31, 4, 2, 3, "#c9a52f"); rect(28, 7, 8, 2, "#ffe26a"); // lamp
    }
    if (kind === "garage") {
      rect(14, 18, 40, 9, "#e04848"); rect(20, 12, 26, 7, "#e04848"); rect(22, 13, 9, 5, "#9fd6f5"); rect(33, 13, 11, 5, "#9fd6f5");
      rect(14, 22, 40, 2, "#b83434"); rect(52, 20, 3, 2, "#ffe26a"); // car body
      rect(18, 26, 8, 6, "#1b1424"); rect(20, 28, 4, 2, "#9aa3b0"); rect(42, 26, 8, 6, "#1b1424"); rect(44, 28, 4, 2, "#9aa3b0"); // wheels
      rect(56, 6, 6, 1, "#5d6372"); rect(57, 7, 1, 6, "#5d6372"); rect(60, 7, 1, 5, "#5d6372"); // tools
    }
    if (kind === "laundry room") {
      rect(30, 12, 18, 18, "#f4f6fa"); rect(30, 12, 18, 3, "#c3c8d2"); rect(32, 13, 3, 1, "#5ad870");
      for (let y = 16; y < 28; y++) for (let x = 32; x < 46; x++) { const d = (x - 39) ** 2 + (y - 22) ** 2; if (d < 36) set(x, y, d < 20 ? "#5ab4ec" : "#5d6372"); } // round door
      rect(52, 22, 10, 8, "#d8b46a"); rect(52, 22, 10, 1, "#a8843a"); rect(54, 19, 3, 3, "#e85a7a"); rect(57, 20, 3, 2, "#5a8ae8"); // basket
      rect(22, 4, 1, 1, "#5d6372"); rect(22, 5, 40, 1, "#5d6372"); rect(26, 6, 4, 5, "#ffd86a"); rect(36, 6, 3, 4, "#5ad870"); // clothesline
    }
    if (kind === "attic") {
      rect(8, 20, 14, 10, "#c8a06a"); rect(8, 20, 14, 1, "#8a6a3a"); rect(14, 20, 2, 10, "#8a6a3a"); // box
      rect(42, 18, 16, 12, "#6a4220"); rect(42, 18, 16, 3, "#8b5a2b"); rect(49, 22, 2, 2, "#ffd86a"); // old trunk
      rect(24, 24, 10, 6, "#c8a06a"); rect(24, 24, 10, 1, "#8a6a3a");
    }
    if (kind === "basement") {
      rect(4, 8, 2, 22, "#5d6372"); rect(26, 8, 2, 22, "#5d6372"); rect(4, 14, 24, 2, "#5d6372"); rect(4, 22, 24, 2, "#5d6372"); // shelves
      rect(8, 10, 5, 4, "#e04848"); rect(15, 11, 6, 3, "#3f6fd8"); rect(8, 18, 7, 4, "#c8a06a"); rect(18, 19, 5, 3, "#5ad870");
      rect(34, 2, 30, 3, "#a8703c"); rect(56, 5, 3, 25, "#a8703c"); // pipes
      rect(36, 20, 14, 10, "#c8a06a"); rect(36, 20, 14, 1, "#8a6a3a"); rect(42, 20, 2, 10, "#8a6a3a"); // box
    }

    if (crumbs) { // a broken cookie and crumbs on the floor
      const cx = 10, cy = 34;
      for (let y = -3; y <= 3; y++) for (let x = -4; x <= 4; x++) if (x * x / 16 + y * y / 9 <= 1 && !(x > 1 && y < 0)) set(cx + x, cy + y, (x + y) % 3 ? "#d39a52" : "#6a3a1a");
      [[17, 35], [19, 33], [21, 36], [15, 38], [23, 34], [4, 37], [25, 37]].forEach(([x, y]) => { set(x, y, "#c48a4c"); set(x + 1, y, "#6a3a1a"); });
    }
  });
  PX.homeRoom.size = { w: W, h: H };

  // A standing dog, side view (24×16): body, legs, tail up, a floppy ear and a red collar. Looks like a dog at any size.
  const DOG = [
    "........................",
    "...................KK...",
    "..................KbbK..",
    ".K...............KbbbbKK",
    "KbK..............KbebbbbK",
    ".KbK.............KbbbbbnK",
    "..KbK............KdbbbKK.",
    "...KbKKKKKKKKKKKKrrrKK...",
    "....KbbbbbbbbbbbbbbbK....",
    "....KbbbbbbbbbbbbbbbK....",
    "....KbbbbwwwwwwbbbbbK....",
    ".....KbbKKKKKKKKKbbK.....",
    ".....KbK.KbK.KbK.KbK.....",
    ".....KbK.KbK.KbK.KbK.....",
    ".....KKK.KKK.KKK.KKK.....",
    "........................",
  ].map((r) => r.slice(0, 24).padEnd(24, "."));
  const DOGC = { K: "#2a1a0e", b: "#c48a4c", d: "#8a5a2a", w: "#e8c08a", e: "#1b1424", n: "#1b1424", r: "#e04848" };
  PX.homeDog = () => PX.paint(24, 16, (set) => DOG.forEach((row, y) => [...row].forEach((ch, x) => DOGC[ch] && set(x, y, DOGC[ch]))));
})();
