/* A small QR code maker (byte mode, error correction M, versions 1-9: up to 180 bytes), for the partner QR in
   linked play. It follows the QR standard the same way Project Nayuki's QR Code generator does.

   window.QR.make(text)  -> {size, dark(x, y)}   the code without its quiet zone
   window.QR.path(text, border=2) -> {path, size} an SVG path ("M x y.5 h run" per dark run) and the full width,
                                                  drawn like the menu's GameQR: <path stroke="#111" d={path}/> */
(function () {
  var EC_PER_BLOCK = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22];   /* level M, by version */
  var BLOCKS = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5];
  var MAX_VERSION = 9;

  function rawModules(v) {
    var r = (16 * v + 128) * v + 64;
    if (v >= 2) { var n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; }
    return r;
  }
  function dataCodewords(v) { return Math.floor(rawModules(v) / 8) - EC_PER_BLOCK[v] * BLOCKS[v]; }
  function bit(x, i) { return ((x >>> i) & 1) !== 0; }

  /* Reed-Solomon over GF(256), polynomial 0x11D */
  function mul(x, y) { var z = 0; for (var i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; }
  function divisor(deg) {
    var r = []; for (var i = 0; i < deg; i++) r.push(0); r[deg - 1] = 1;
    var root = 1;
    for (i = 0; i < deg; i++) {
      for (var j = 0; j < r.length; j++) { r[j] = mul(r[j], root); if (j + 1 < r.length) r[j] ^= r[j + 1]; }
      root = mul(root, 2);
    }
    return r;
  }
  function remainder(data, div) {
    var r = div.map(function () { return 0; });
    data.forEach(function (b) {
      var f = b ^ r.shift(); r.push(0);
      div.forEach(function (c, i) { r[i] ^= mul(c, f); });
    });
    return r;
  }

  function utf8(s) { return Array.from(new TextEncoder().encode(s)); }

  function make(text) {
    var bytes = utf8(text), v;
    for (v = 1; v <= MAX_VERSION; v++) if (4 + 8 + bytes.length * 8 <= dataCodewords(v) * 8) break;
    if (v > MAX_VERSION) throw new Error("QR: text too long");
    var size = v * 4 + 17, cap = dataCodewords(v) * 8;

    /* data bits: byte mode, 8-bit length, the bytes, terminator, pad */
    var bits = [];
    function put(val, len) { for (var i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); }
    put(4, 4); put(bytes.length, 8); bytes.forEach(function (b) { put(b, 8); });
    put(0, Math.min(4, cap - bits.length));
    put(0, (8 - bits.length % 8) % 8);
    for (var pad = 0xEC; bits.length < cap; pad ^= 0xEC ^ 0x11) put(pad, 8);
    var data = [];
    for (var i = 0; i < bits.length; i += 8) { var b = 0; for (var j = 0; j < 8; j++) b = (b << 1) | bits[i + j]; data.push(b); }

    /* split into blocks, add error correction, interleave */
    var nb = BLOCKS[v], ecl = EC_PER_BLOCK[v], raw = Math.floor(rawModules(v) / 8);
    var nShort = nb - raw % nb, shortLen = Math.floor(raw / nb), div = divisor(ecl), blocks = [], k = 0;
    for (i = 0; i < nb; i++) {
      var d = data.slice(k, k + shortLen - ecl + (i < nShort ? 0 : 1)); k += d.length;
      var ec = remainder(d, div);
      if (i < nShort) d.push(0);
      blocks.push(d.concat(ec));
    }
    var all = [];
    for (i = 0; i < blocks[0].length; i++)
      for (j = 0; j < nb; j++) if (i !== shortLen - ecl || j >= nShort) all.push(blocks[j][i]);

    /* the grid */
    var mod = [], fn = [];
    for (i = 0; i < size; i++) { mod.push(new Array(size).fill(false)); fn.push(new Array(size).fill(false)); }
    function setF(x, y, dark) { mod[y][x] = dark; fn[y][x] = true; }

    for (i = 0; i < size; i++) { setF(6, i, i % 2 === 0); setF(i, 6, i % 2 === 0); }
    function finder(cx, cy) {
      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
        var x = cx + dx, y = cy + dy, dist = Math.max(Math.abs(dx), Math.abs(dy));
        if (x >= 0 && x < size && y >= 0 && y < size) setF(x, y, dist !== 2 && dist !== 4);
      }
    }
    finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
    var align = [];
    if (v >= 2) {
      var na = Math.floor(v / 7) + 2, step = Math.floor((v * 8 + na * 3 + 5) / (na * 4 - 4)) * 2;
      align = [6];
      for (var pos = size - 7; align.length < na; pos -= step) align.splice(1, 0, pos);
    }
    for (i = 0; i < align.length; i++) for (j = 0; j < align.length; j++) {
      var last = align.length - 1;
      if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) continue;
      for (var ay = -2; ay <= 2; ay++) for (var ax = -2; ax <= 2; ax++)
        setF(align[i] + ax, align[j] + ay, Math.max(Math.abs(ax), Math.abs(ay)) !== 1);
    }
    function formatBits(mask) {
      var dd = (0 << 3) | mask, r = dd;   /* level M = 0 */
      for (var n = 0; n < 10; n++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      var fb = ((dd << 10) | r) ^ 0x5412;
      for (n = 0; n <= 5; n++) setF(8, n, bit(fb, n));
      setF(8, 7, bit(fb, 6)); setF(8, 8, bit(fb, 7)); setF(7, 8, bit(fb, 8));
      for (n = 9; n < 15; n++) setF(14 - n, 8, bit(fb, n));
      for (n = 0; n < 8; n++) setF(size - 1 - n, 8, bit(fb, n));
      for (n = 8; n < 15; n++) setF(8, size - 15 + n, bit(fb, n));
      setF(8, size - 8, true);
    }
    formatBits(0);
    if (v >= 7) {
      var r = v; for (i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25);
      var vb = (v << 12) | r;
      for (i = 0; i < 18; i++) { var a = size - 11 + i % 3, c = Math.floor(i / 3); setF(a, c, bit(vb, i)); setF(c, a, bit(vb, i)); }
    }

    /* codewords, in the zigzag */
    var bi = 0;
    for (var right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < size; vert++) for (j = 0; j < 2; j++) {
        var x = right - j, up = ((right + 1) & 2) === 0, y = up ? size - 1 - vert : vert;
        if (!fn[y][x] && bi < all.length * 8) { mod[y][x] = bit(all[bi >>> 3], 7 - (bi & 7)); bi++; }
      }
    }

    function maskOn(m, x, y) {
      switch (m) {
        case 0: return (x + y) % 2 === 0;
        case 1: return y % 2 === 0;
        case 2: return x % 3 === 0;
        case 3: return (x + y) % 3 === 0;
        case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
        case 5: return x * y % 2 + x * y % 3 === 0;
        case 6: return (x * y % 2 + x * y % 3) % 2 === 0;
        default: return ((x + y) % 2 + x * y % 3) % 2 === 0;
      }
    }
    function applyMask(m) { for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) if (!fn[y][x] && maskOn(m, x, y)) mod[y][x] = !mod[y][x]; }
    function penalty() {
      var p = 0, dark = 0, x, y;
      function lines(get) {
        for (var a = 0; a < size; a++) {
          var run = 1, line = [get(a, 0)];
          for (var b2 = 1; b2 < size; b2++) {
            var cur = get(a, b2); line.push(cur);
            if (cur === get(a, b2 - 1)) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1;
          }
          /* finder-like 1011101 with 4 light modules on one side */
          var s = line.map(function (q) { return q ? "1" : "0"; }).join("");
          var pad = "0000" + s + "0000", idx = -1;
          while ((idx = pad.indexOf("1011101", idx + 1)) !== -1) {
            if (pad.slice(idx - 4, idx) === "0000" || pad.slice(idx + 7, idx + 11) === "0000") p += 40;
          }
        }
      }
      lines(function (a, b2) { return mod[a][b2]; });
      lines(function (a, b2) { return mod[b2][a]; });
      for (y = 0; y < size - 1; y++) for (x = 0; x < size - 1; x++) {
        var q = mod[y][x];
        if (q === mod[y][x + 1] && q === mod[y + 1][x] && q === mod[y + 1][x + 1]) p += 3;
      }
      for (y = 0; y < size; y++) for (x = 0; x < size; x++) if (mod[y][x]) dark++;
      var total = size * size;
      p += (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10;
      return p;
    }
    var best = 0, bestP = Infinity;
    for (var m = 0; m < 8; m++) {
      applyMask(m); formatBits(m);
      var pp = penalty(); if (pp < bestP) { bestP = pp; best = m; }
      applyMask(m);
    }
    applyMask(best); formatBits(best);
    return { size: size, version: v, mask: best, dark: function (x, y) { return mod[y][x]; } };
  }

  function path(text, border) {
    if (border == null) border = 2;
    var q = make(text), out = [];
    for (var y = 0; y < q.size; y++) {
      var x = 0;
      while (x < q.size) {
        if (!q.dark(x, y)) { x++; continue; }
        var start = x; while (x < q.size && q.dark(x, y)) x++;
        out.push("M" + (start + border) + " " + (y + border + 0.5) + "h" + (x - start));
      }
    }
    return { path: out.join(""), size: q.size + border * 2 };
  }

  window.QR = { make: make, path: path };
})();
