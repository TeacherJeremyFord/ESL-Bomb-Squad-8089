/* ===== CREATURE KIT — Advanced Monster Lab (M22) =====
 * PX.creature(recipe) -> data URL. A front-view monster drawn by code, so every feature a rule can ask
 * about (covering, heads, eyes, feet...) is placed exactly. Parts are drawn back to front, each with its
 * own outline ring so overlaps stay readable:
 *   wings -> tail -> ears/horns -> arms -> legs -> body (pattern, covering, gills) -> necks/heads -> face
 * Recipe (all optional, see DEFAULTS and PX.creature.OPTIONS):
 *   covering fur|feathers|scales|skin   color, pattern none|spots|stripes, patternColor
 *   height tall|short   build fat|thin   heads 1-3   headShape round|square|triangle
 *   eyes 1-4 (per head)   eyeShape round|square|triangle   eyeColor   nose bool   mouth mouth|beak
 *   ears none|pointy|round   horns none|horns|antennae   gills bool   wings bool
 *   arms 0-4   armType hands|tentacles|fins   legs 0-4   feet paws|hooves|feet|handfeet|tentacles
 *   tail none|long|fish   seed (decoration only: mouth style, spot layout)
 */
(function () {
  const W = 120, H = 112, CX = 60, GROUND = H - 3;
  const K = "#1b1424";

  // 4-tone ramps: [highlight, base, shade, deep].
  const RAMP = {
    red: ["#ff8f8f", "#e04848", "#a83038", "#6e1c28"], orange: ["#ffd28c", "#f39a2b", "#c26816", "#83420d"],
    yellow: ["#fff3a6", "#f7d843", "#c99a1f", "#8a6410"], green: ["#bdee90", "#6cc24a", "#3f8f3a", "#265c29"],
    blue: ["#a9c8ff", "#3f6fd8", "#2a4aa8", "#1c2c6e"], purple: ["#dcaaf4", "#a65bd6", "#773aa6", "#4c2170"],
    pink: ["#ffd0e0", "#f59ab8", "#c96d8d", "#8a4560"], brown: ["#c79a6a", "#8b5a2b", "#5a3618", "#3a220e"],
    gray: ["#e4e7ec", "#a3a8b2", "#6d7380", "#454b58"], white: ["#ffffff", "#eeeae2", "#c4c1ba", "#8e8b85"],
    black: ["#6a6a7a", "#3a3a48", "#26262f", "#15151b"],
  };
  const BONE = ["#ffffff", "#efe6cf", "#c9b98f", "#8f7f58"], BEAK = ["#ffe58a", "#f6b72c", "#c9851a", "#8a5a10"];
  const HOOF = ["#8a7a70", "#4e4038", "#352a24", "#1e1814"], GILL = "#c43a4a", INNER = "#f59ab8";

  const DEFAULTS = { covering: "skin", color: "green", pattern: "none", patternColor: "yellow", height: "short", build: "fat",
    heads: 1, headShape: "round", eyes: 2, eyeShape: "round", eyeColor: "blue", nose: true, mouth: "mouth", ears: "none",
    horns: "none", gills: false, wings: false, arms: 2, armType: "hands", legs: 2, feet: "paws", tail: "none", seed: 1 };

  /* --- masks --- */
  const mask = () => Array.from({ length: H }, () => new Uint8Array(W));
  const put = (m, x, y) => { x = Math.round(x); y = Math.round(y); if (y >= 0 && y < H && x >= 0 && x < W) m[y][x] = 1; };
  const on = (m, x, y) => y >= 0 && y < H && x >= 0 && x < W && m[y][x] === 1;
  const disc = (m, cx, cy, r) => { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) put(m, x, y); };
  const ellipse = (m, cx, cy, rx, ry) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(m, x, y); };
  const rect = (m, x0, y0, w, h) => { for (let y = Math.round(y0); y < y0 + h; y++) for (let x = Math.round(x0); x < x0 + w; x++) put(m, x, y); };
  const roundRect = (m, x0, y0, w, h, r) => { rect(m, x0 + r, y0, w - 2 * r, h); rect(m, x0, y0 + r, w, h - 2 * r);
    [[x0 + r, y0 + r], [x0 + w - 1 - r, y0 + r], [x0 + r, y0 + h - 1 - r], [x0 + w - 1 - r, y0 + h - 1 - r]].forEach(([x, y]) => disc(m, x, y, r)); };
  const stroke = (m, pts) => { for (let i = 0; i < pts.length - 1; i++) { const [x0, y0, r0] = pts[i], [x1, y1, r1] = pts[i + 1], n = Math.max(4, Math.hypot(x1 - x0, y1 - y0) * 2);
    for (let t = 0; t <= n; t++) { const f = t / n; disc(m, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, r0 + (r1 - r0) * f); } } };
  const poly = (m, pts) => { const ys = pts.map((p) => p[1]), xs = pts.map((p) => p[0]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
      let inside = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > y + 0.5) !== (yj > y + 0.5) && x + 0.5 < ((xj - xi) * (y + 0.5 - yi)) / (yj - yi) + xi) inside = !inside; }
      if (inside) put(m, x, y); } };
  const line = (m, x0, y0, x1, y1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let t = 0; t <= n; t++) put(m, x0 + ((x1 - x0) * t) / n, y0 + ((y1 - y0) * t) / n); };

  // Light from the upper left -> tone per pixel: 0 highlight, 1 base, 2 shade, 3 deep.
  const tones = (m) => { const run = (x, y, dx, dy) => { let n = 0; while (on(m, x + dx * (n + 1), y + dy * (n + 1)) && n < 8) n++; return n; };
    return (x, y) => { const d = Math.min(run(x, y, 0, 1), run(x, y, 1, 0) + 1), u = Math.min(run(x, y, 0, -1), run(x, y, -1, 0));
      if (d === 0) return 3; if (d <= 2) return 2; if (d === 3) return (x + y) % 2 ? 2 : 1; if (u === 0) return 0; return 1; }; };

  /* --- painting --- */
  const blank = () => Array.from({ length: H }, () => Array(W).fill(null));
  // Outline ring around the mask (over what is behind), then fill with color(x, y, tone).
  const paint = (buf, m, color, { ring = true } = {}) => {
    const tone = tones(m);
    if (ring) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!m[y][x] && (on(m, x + 1, y) || on(m, x - 1, y) || on(m, x, y + 1) || on(m, x, y - 1))) buf[y][x] = K;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m[y][x]) buf[y][x] = color(x, y, tone(x, y));
  };
  const flat = (ramp) => (x, y, t) => ramp[t];
  const dot = (buf, x, y, c) => { x = Math.round(x); y = Math.round(y); if (y >= 0 && y < H && x >= 0 && x < W) buf[y][x] = c; };

  /* --- deterministic decoration --- */
  const rng = (seed) => () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };

  /* --- coverings: [template rows, cell w, cell h]; "2" = shade line, "0" = highlight --- */
  const TEX = {
    fur: [["2.....", ".2....", ".2....", "......", "......"], 6, 5],
    feathers: [["....2....", ".2..2..2.", "..2.2.2..", "...222...", "....2....", "........."], 9, 6],
    scales: [[".0...", "2...2", ".222."], 5, 3],
    skin: null,
  };
  const texAt = (cov, x, y) => { const t = TEX[cov]; if (!t) return null; const [rows, w, h] = t, row = Math.floor(y / h), ox = row % 2 ? Math.floor(w / 2) : 0;
    const c = rows[((y % h) + h) % h][(((x + ox) % w) + w) % w]; return c === "." ? null : c; };

  // Fur: spiky edge. Feathers: pointed tips along the lower edge.
  const furEdge = (m, cx, cy, from = -Math.PI, to = Math.PI) => { const base = m.map((r) => r.slice());
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      if (!base[y][x] || (base[y - 1][x] && base[y + 1][x] && base[y][x - 1] && base[y][x + 1])) continue;
      if ((x * 7 + y * 13) % 4) continue; const a = Math.atan2(y - cy, x - cx); if (a < from || a > to) continue;
      const dx = Math.cos(a), dy = Math.sin(a); for (let i = 1; i <= 2; i++) put(m, x + dx * i, y + dy * i); } };
  const featherTips = (m, cx, cy, rx, ry) => { for (let a = 0.35; a < Math.PI - 0.3; a += 0.42) {
    const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry; poly(m, [[x - 2.5, y - 2], [x + 2.5, y - 2], [x + Math.cos(a) * 3, y + 3.5]]); } };

  /* --- pattern on the body --- */
  const patternFn = (r, bx, by, rx, ry) => {
    if (r.pattern === "spots") { const rand = rng(r.seed * 7 + 3), spots = [];
      for (let y = by - ry + 3; y < by + ry - 2; y += 7) for (let x = bx - rx + 3 + ((y / 7) % 2) * 3; x < bx + rx - 2; x += 8) spots.push([x + rand() * 3 - 1.5, y + rand() * 2 - 1, 2 + rand() * 0.8]);
      return (x, y) => spots.some(([sx, sy, sr]) => (x - sx) ** 2 + (y - sy) ** 2 <= sr * sr); }
    if (r.pattern === "stripes") return (x, y) => (((x + Math.round(Math.sin(y / 3) * 1.5)) % 7) + 7) % 7 < 2;
    return () => false; };

  /* --- layout from size --- */
  const layout = (r) => {
    const tall = r.height === "tall", fat = r.build === "fat";
    const rx = fat ? 18 : 11, ry = tall ? 16 : 11;
    const legLen = r.legs ? (tall ? 15 : 7) : 0, footH = r.legs ? (r.feet === "tentacles" ? 0 : 6) : 0;
    const bottom = GROUND - legLen - footH, cy = bottom - ry, top = cy - ry;
    const hs = [[17, 14], [15, 12.5], [13.5, 11.5]][r.heads - 1];
    return { tall, fat, rx, ry, cy, top, bottom, legLen, hrx: hs[0], hry: hs[1] };
  };
  const headCenters = (r, L) => { const y = L.top - L.hry + 5;
    if (r.heads === 1) return [[CX, y, 0]];
    if (r.heads === 2) return [[CX - 16, y - 5, -1], [CX + 16, y - 5, 1]];
    return [[CX - 28, y - 1, -1], [CX, y - 9, 0], [CX + 28, y - 1, 1]]; };

  /* --- heads --- */
  const headMask = (shape, hx, hy, rx, ry) => { const m = mask();
    if (shape === "round") ellipse(m, hx, hy, rx, ry);
    else if (shape === "square") roundRect(m, hx - rx, hy - ry, rx * 2 + 1, ry * 2 + 1, 2);
    else poly(m, [[hx, hy - ry * 1.45], [hx + rx * 1.15, hy + ry], [hx - rx * 1.15, hy + ry]]);
    return m; };
  // Face anchors: where the eye row, nose and mouth go, and how wide the face is at the eye row.
  const face = (shape, hx, hy, rx, ry) => shape === "triangle"
    ? { eyeY: hy + ry * 0.12, noseY: hy + ry * 0.48, mouthY: hy + ry * 0.75, span: rx * 1.15 }
    : { eyeY: hy - ry * 0.2, noseY: hy + ry * 0.25, mouthY: hy + ry * 0.58, span: rx * 1.6 };

  /* --- eyes: s = size in px (odd) --- */
  const eyeMask = (shape, ex, ey, s) => { const m = mask(), h = (s - 1) / 2;
    if (shape === "round") disc(m, ex, ey, h + 0.3);
    else if (shape === "square") rect(m, ex - h, ey - h, s, s);
    else poly(m, [[ex, ey - h - 1.5], [ex + h + 1.2, ey + h + 0.6], [ex - h - 1.2, ey + h + 0.6]]);
    return m; };
  const drawEye = (buf, shape, ex, ey, s, iris) => {
    paint(buf, eyeMask(shape, ex, ey, s), () => "#f6f4ef");
    const iy = shape === "triangle" ? ey + 1 : ey, ir = s >= 7 ? 1 : 0.6;
    for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) if (ir >= 1 || !(x && y)) dot(buf, ex + x, iy + y, iris[1]);
    dot(buf, ex, iy, K); dot(buf, ex - 1, iy - 1, "#ffffff");
  };
  const eyeSpots = (n, cx, eyeY, span, s) => {
    const g = s + 2;
    if (n === 4) return [[cx - g / 2, eyeY - g / 2], [cx + g / 2, eyeY - g / 2], [cx - g / 2, eyeY + g / 2], [cx + g / 2, eyeY + g / 2]];
    if (n === 3) return [[cx, eyeY - g * 0.55], [cx - g / 2 - 1, eyeY + g * 0.4], [cx + g / 2 + 1, eyeY + g * 0.4]];
    return Array.from({ length: n }, (_, i) => [cx + (i - (n - 1) / 2) * (g + 1), eyeY]); };

  /* --- arms: drawn on the left side (dir = -1) or right (dir = 1) from a shoulder --- */
  const drawArm = (buf, r, ramp, sx, sy, dir, thick) => {
    const m = mask(), X = (dx) => sx + dir * dx;
    if (r.armType === "hands") {
      stroke(m, [[sx, sy, thick], [X(8), sy + 3, thick * 0.9], [X(12), sy + 10, thick * 0.8]]);
      disc(m, X(12.5), sy + 13, 3.2);
      [[-1.5, 1], [0.4, 1.4], [2.2, 0.8]].forEach(([fx, fy]) => line(m, X(12.5 + fx), sy + 15, X(12.5 + fx * 1.6), sy + 17 + fy));
      paint(buf, m, flat(ramp));
    } else if (r.armType === "tentacles") {
      stroke(m, [[sx, sy, thick], [X(7), sy + 2, thick * 0.85], [X(11), sy + 7, thick * 0.7], [X(12), sy + 13, thick * 0.55], [X(9.5), sy + 17, 1.3], [X(6.5), sy + 16.5, 1]]);
      paint(buf, m, flat(ramp));
      [[7, 4], [10.5, 8.5], [11.5, 12.5]].forEach(([dx, dy]) => dot(buf, X(dx), sy + dy, INNER));
    } else { // fins
      poly(m, [[sx, sy - 4], [X(20), sy + 11], [X(13), sy + 9], [X(6), sy + 13], [sx, sy + 5]]);
      paint(buf, m, flat(ramp));
      [[6, 4], [11, 7], [16, 9]].forEach(([dx, dy]) => { const lm = mask(); line(lm, X(1), sy + 1, X(dx), sy + dy + 1); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (lm[y][x] && buf[y][x] !== K) buf[y][x] = ramp[2]; });
    }
  };

  /* --- legs and feet --- */
  const drawLeg = (buf, r, ramp, hx, hy, dir, L, thick) => {
    const m = mask(), ankleY = GROUND - (r.feet === "tentacles" ? 0 : 5), ax = hx + dir * 2;
    if (r.feet === "tentacles") {
      stroke(m, [[hx, hy, thick], [hx + dir * 1, (hy + ankleY) / 2, thick * 0.8], [hx + dir * 4, ankleY - 3, thick * 0.6], [hx + dir * 8, ankleY - 1, 1.4], [hx + dir * 10, ankleY - 4, 1]]);
      paint(buf, m, flat(ramp)); dot(buf, hx + dir * 4, ankleY - 4, INNER); dot(buf, hx + dir * 7, ankleY - 2, INNER); return;
    }
    stroke(m, [[hx, hy, thick], [ax, ankleY, r.feet === "hooves" ? thick * 0.7 : thick * 0.85]]);
    paint(buf, m, flat(ramp));
    const f = mask();
    if (r.feet === "paws") { // round pad, three toes, white claws
      ellipse(f, ax, GROUND - 3, 6, 3.6); [-3.6, 0, 3.6].forEach((t) => disc(f, ax + t, GROUND - 0.6, 1.8)); paint(buf, f, flat(ramp));
      [-1.8, 1.8].forEach((t) => [0, 1, 2].forEach((k) => dot(buf, ax + t, GROUND - k, K))); [-3.6, 0, 3.6].forEach((t) => dot(buf, ax + t, GROUND + 1, "#f6f4ef")); }
    else if (r.feet === "hooves") { // dark hoof, split in two
      roundRect(f, ax - 4, GROUND - 6, 9, 7, 1); paint(buf, f, flat(HOOF)); [0, 1, 2, 3].forEach((k) => dot(buf, ax, GROUND - k, K)); for (let x = -3; x <= 3; x++) dot(buf, ax + x, GROUND - 6, HOOF[0]); }
    else if (r.feet === "feet") { // long flat foot pointing out, with toes
      ellipse(f, ax + dir * 4, GROUND - 2.2, 8, 2.8); paint(buf, f, flat(ramp)); [10, 8, 6].forEach((t) => dot(buf, ax + dir * t, GROUND - 3 + (t === 10 ? 1 : 0), K)); }
    else { // handfeet: a palm with long spread fingers and a thumb
      disc(f, ax, GROUND - 4.5, 3.4); [-5.5, -2, 2, 5.5].forEach((fx) => stroke(f, [[ax + fx * 0.35, GROUND - 3, 1], [ax + fx, GROUND, 0.9]]));
      stroke(f, [[ax + dir * 3, GROUND - 6, 1], [ax + dir * 7, GROUND - 8, 0.9]]); paint(buf, f, flat(ramp)); }
  };
  const legXs = (n, cx, rx) => n === 1 ? [[cx, 0]] : n === 2 ? [[cx - rx * 0.5, -1], [cx + rx * 0.5, 1]]
    : n === 3 ? [[cx - rx * 0.62, -1], [cx, 0], [cx + rx * 0.62, 1]] : [[cx - rx * 0.78, -1], [cx - rx * 0.26, -1], [cx + rx * 0.26, 1], [cx + rx * 0.78, 1]];

  /* --- wings (behind the body) --- */
  const drawWing = (buf, r, ramp, sx, sy, dir) => {
    const m = mask(), X = (dx) => sx + dir * dx;
    if (r.covering === "feathers") {
      ellipse(m, X(15), sy - 8, 15, 9);
      [[6, 4], [12, 6], [18, 6], [24, 3]].forEach(([dx, dy]) => poly(m, [[X(dx - 3), sy - 2], [X(dx + 3), sy - 2], [X(dx + 1), sy + dy]]));
      const lr = [ramp[0], ramp[0], ramp[1], ramp[2]];
      paint(buf, m, flat(lr));
      [[6, 3], [12, 5], [18, 5], [24, 2]].forEach(([dx, dy]) => { const lm = mask(); line(lm, X(dx - 2), sy - 9, X(dx), sy + dy - 1); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (lm[y][x] && buf[y][x] !== K) buf[y][x] = ramp[2]; });
    } else { // bat wing: bones + membrane with a scalloped edge
      const wrist = [X(14), sy - 16], tips = [[X(31), sy - 6], [X(26), sy + 6], [X(15), sy + 10]];
      const notch = (a, b) => [(a[0] + b[0]) / 2 - dir * 3, (a[1] + b[1]) / 2 - 2];
      poly(m, [[sx, sy - 2], wrist, tips[0], notch(tips[0], tips[1]), tips[1], notch(tips[1], tips[2]), tips[2], [X(3), sy + 6]]);
      paint(buf, m, (x, y, t) => ramp[Math.min(3, t + 1)]);
      const bm = mask(); stroke(bm, [[sx, sy - 2, 1.2], [...wrist, 1.2]]); tips.forEach(([tx, ty]) => line(bm, wrist[0], wrist[1], tx, ty));
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (bm[y][x]) buf[y][x] = ramp[3];
    }
  };

  /* --- tail (behind the body, to the right) --- */
  const drawTail = (buf, r, ramp, L) => {
    const m = mask(), x = CX + L.rx * 0.5, y = L.bottom - 2;
    if (r.tail === "long") { stroke(m, [[x, y, 2.8], [x + 12, y + 2, 2.4], [x + 22, y - 2, 2.1], [x + 27, y - 10, 1.8], [x + 25, y - 17, 1.5]]);
      if (r.covering === "fur") disc(m, x + 25, y - 18, 3.2); }
    else { stroke(m, [[x, y, 3.2], [x + 14, y + 1, 2.4]]); poly(m, [[x + 13, y + 1], [x + 27, y - 9], [x + 22, y + 1], [x + 27, y + 10]]); }
    paint(buf, m, flat(ramp));
  };

  /* --- the creature --- */
  const cache = new Map();
  const creature = (recipe) => {
    const r = { ...DEFAULTS, ...recipe };
    const key = JSON.stringify(r); if (cache.has(key)) return cache.get(key);
    const ramp = RAMP[r.color], pRamp = RAMP[r.patternColor], eyeRamp = RAMP[r.eyeColor], L = layout(r), buf = blank(), rand = rng(r.seed);
    const thick = L.fat ? 3.4 : 2.6;
    const shoulders = [L.top + L.ry * 0.55, L.top + L.ry * 1.05];
    const sxAt = (sy, dir) => CX + dir * L.rx * Math.sqrt(Math.max(0.15, 1 - ((sy - L.cy) / L.ry) ** 2)) * 0.9;

    // 1. wings
    if (r.wings) [-1, 1].forEach((d) => drawWing(buf, r, ramp, sxAt(shoulders[0], d), shoulders[0] - 2, d));
    // 2. tail
    if (r.tail !== "none") drawTail(buf, r, ramp, L);
    // 3. arms (behind the body edge)
    const armSlots = [[0, -1], [0, 1], [1, -1], [1, 1]].slice(0, r.arms);
    if (r.arms === 1) armSlots[0] = [0, 1];
    if (r.arms === 3) armSlots.splice(0, 3, [0, -1], [0, 1], [1, -1]);
    armSlots.forEach(([row, d]) => drawArm(buf, r, ramp, sxAt(shoulders[row], d), shoulders[row], d, thick * 0.85));
    // 4. legs
    legXs(r.legs || 0, CX, L.rx).slice(0, r.legs).forEach(([x, d]) => drawLeg(buf, r, ramp, x, L.bottom - 3, d, L, thick));
    // 5. body: shape, covering edge, pattern, texture, gills
    const bm = mask(); ellipse(bm, CX, L.cy, L.rx, L.ry);
    if (r.covering === "fur") furEdge(bm, CX, L.cy);
    if (r.covering === "feathers") featherTips(bm, CX, L.cy, L.rx - 1, L.ry - 1);
    const pat = patternFn(r, CX, L.cy, L.rx, L.ry);
    paint(buf, bm, (x, y, t) => { const rr = pat(x, y) ? pRamp : ramp, tx = texAt(r.covering, x, y);
      if (tx === "2") return rr[Math.min(3, t + 2)]; if (tx === "0") return rr[0]; return rr[t]; });
    if (r.gills) [-1, 1].forEach((d) => [0, 4, 8].forEach((ox) => { const gx = CX + d * (L.rx - 3 - ox * 0.55), gy = L.top + L.ry * 0.35 + ox * 0.5;
      [-2, -1, 0, 1, 2].forEach((k) => { const bend = Math.abs(k) >= 2 ? 1 : 0; dot(buf, gx - d * bend, gy + k, K); dot(buf, gx - d * (bend + 1), gy + k, GILL); }); }));
    // 6. heads (necks, ears, horns behind each head)
    const heads = headCenters(r, L);
    heads.forEach(([hx, hy, tilt]) => {
      if (r.heads > 1) { const nm = mask(); stroke(nm, [[CX + tilt * L.rx * 0.45, L.top + 4, thick], [hx, hy + L.hry * 0.5, thick * 0.9]]); paint(buf, nm, flat(ramp)); }
      const top = r.headShape === "triangle" ? hy - L.hry * 1.2 : hy - L.hry;
      if (r.horns === "horns") [-1, 1].forEach((d) => { const m = mask(), bx = hx + d * L.hrx * (r.headShape === "triangle" ? 0.3 : 0.55), by = top + 3;
        stroke(m, [[bx, by, 2.4], [bx + d * 3, by - 5, 1.8], [bx + d * 2, by - 9, 1]]); paint(buf, m, flat(BONE)); });
      if (r.horns === "antennae") [-1, 1].forEach((d) => { const m = mask(), bx = hx + d * L.hrx * 0.3, by = top + 2;
        line(m, bx, by, bx + d * 4, by - 9); disc(m, bx + d * 4.5, by - 10.5, 2.2); paint(buf, m, flat(RAMP.yellow)); });
      if (r.ears !== "none") [-1, 1].forEach((d) => { const m = mask(), ex = hx + d * L.hrx * 0.85, ey = hy - L.hry * 0.55, s = L.hrx * 0.5;
        if (r.ears === "pointy") poly(m, [[ex - d * s * 0.7, ey + s * 0.6], [ex + d * s * 0.9, ey - s * 1.3], [ex + d * s * 0.6, ey + s * 0.4]]); else disc(m, ex + d * s * 0.3, ey - s * 0.2, s * 0.75);
        paint(buf, m, flat(ramp)); });
      const hm = headMask(r.headShape, hx, hy, L.hrx, L.hry);
      if (r.covering === "fur") furEdge(hm, hx, hy, -Math.PI, 0);
      if (r.covering === "feathers") [-3, 0, 3].forEach((dx) => poly(hm, [[hx + dx - 1.5, top + 2], [hx + dx + 1.5, top + 2], [hx + dx * 1.6, top - 4]]));
      paint(buf, hm, flat(ramp));
      // face
      const F = face(r.headShape, hx, hy, L.hrx, L.hry), es = 7;
      eyeSpots(r.eyes, hx, F.eyeY, F.span, es).forEach(([ex, ey]) => drawEye(buf, r.eyeShape, Math.round(ex), Math.round(ey), es, eyeRamp));
      const low = r.eyes >= 3 ? (r.heads === 1 ? 3 : 2) : 0, my = F.mouthY + low, ny = F.noseY + low;
      if (r.mouth === "beak") { const m = mask(), bw = r.heads === 1 ? 5 : 3.5; poly(m, [[hx - bw, ny - 1], [hx + bw, ny - 1], [hx, my + 3]]); paint(buf, m, flat(BEAK)); dot(buf, hx - 1, ny, K); dot(buf, hx + 1, ny, K); }
      else {
        if (r.nose) { const m = mask(); ellipse(m, hx, ny, r.heads === 1 ? 2.6 : 1.8, 1.5); paint(buf, m, (x, y, t) => ramp[Math.min(3, t + 1)]); dot(buf, hx - 1, ny + 0.5, K); dot(buf, hx + 1, ny + 0.5, K); }
        const style = ["smile", "fangs", "open"][Math.floor(rand() * 3)], w = r.heads === 1 ? 5 : 3, y0 = Math.round(my);
        for (let x = -w; x <= w; x++) dot(buf, hx + x, y0 + (Math.abs(x) === w ? -1 : 0), K);
        if (style === "fangs") [-w + 2, w - 2].forEach((x) => dot(buf, hx + x, y0 + 1, "#ffffff"));
        if (style === "open") for (let x = -w + 2; x <= w - 2; x++) { dot(buf, hx + x, y0 + 1, "#c43a4a"); dot(buf, hx + x, y0 + 2, K); }
      }
    });
    // pixels -> image
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const ctx = cv.getContext("2d");
    buf.forEach((row, y) => row.forEach((c, x) => { if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); } }));
    const url = cv.toDataURL(); cache.set(key, url); return url;
  };

  creature.size = { w: W, h: H };
  creature.DEFAULTS = DEFAULTS;
  creature.OPTIONS = {
    covering: ["fur", "feathers", "scales", "skin"], color: Object.keys(RAMP), pattern: ["none", "spots", "stripes"], patternColor: Object.keys(RAMP),
    height: ["tall", "short"], build: ["fat", "thin"], heads: [1, 2, 3], headShape: ["round", "square", "triangle"], eyes: [1, 2, 3, 4],
    eyeShape: ["round", "square", "triangle"], eyeColor: ["blue", "green", "red", "yellow", "purple", "brown"], nose: [true, false], mouth: ["mouth", "beak"],
    ears: ["none", "pointy", "round"], horns: ["none", "horns", "antennae"], gills: [false, true], wings: [false, true], arms: [0, 1, 2, 3, 4],
    armType: ["hands", "tentacles", "fins"], legs: [0, 1, 2, 3, 4], feet: ["paws", "hooves", "feet", "handfeet", "tentacles"], tail: ["none", "long", "fish"],
  };
  PX.creature = creature;
})();
