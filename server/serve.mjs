// The Bomb Squad server: serves the game (web/) and, on the same port,
//   /room/ABCD   links two devices for one bomb (what relay/ did on Cloudflare): passes messages, keeps nothing
//   /ws          every device says who is playing and what it is doing; observers get a live screen; each bomb's
//                record is passed on to the teacher's machine. Student data is never written to disk here unless
//                this IS the teacher's machine (see "Records").
//
//   node server/serve.mjs [--port 8090] [--host 127.0.0.1] [--dir web]
//
// Observers (~/Projects/OBSERVER-SPEC.md), never in the code:
//   BOMB_TEACHER_KEY     records level: the live screen, and the records to keep
//   BOMB_COTEACHER_KEY   watch level: the live screen only
//   Flagged join combinations: a class + seat + name typed into the game's own "Who is playing?" boxes that the
//   teacher's folder flags (BOMB_GRADES, default ~/teaching/grades: observers/<school year>_<class>.md, the table
//   Kwizzit Live keeps). A server without that folder (Render: set BOMB_GRADES=none) gets them from the teacher's
//   machine over its observer connection, in memory only. The one name box is checked against the entry's name, or
//   its Chinese name if it has no other.
// Records: BOMB_RECORDS=<folder> makes this server keep records itself (the teacher's machine only; the service
//   sets ~/teaching/grades/.bomb-squad). One file per day, <date>.json { date, bombs: { <id>: record } }.
//   Class 000 is never saved. Without it, records only pass through to observers that keep them.
// BOMB_OBSERVER=<settings file>: this machine also logs in to other Bomb Squad servers (Render) as the teacher's
//   observer and keeps their records, steered at /observe and /api/observer (no login of its own: local only).
//   { "servers": ["https://….onrender.com"], "key": "…", "auto": "off" | "school" | "always" }
import { startDropPull } from './drop.mjs';
import { createReadStream, mkdirSync, readdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { homedir } from 'node:os';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import WebSocket, { WebSocketServer } from 'ws';

// ---------------------------------------------------------------------------------------------- small things
export const num = (v) => String(v ?? '').trim().replace(/^0+(?=\d)/, '');
const word = (v) => String(v ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
const int = (v, max = 1e6) => Math.max(0, Math.min(max, Math.round(Number(v) || 0)));
const str = (v, n = 60) => String(v ?? '').slice(0, n);
export const localDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** The school year a date is in: it starts in August. */
export const schoolYear = (d = new Date()) => (d.getMonth() >= 7 ? d.getFullYear() : d.getFullYear() - 1);
/** Classes that are never saved (the test class that leaves no trace). */
const NEVER = new Set(['000', '00', '0']);

/** A typed-in player -> { classNo, seat, name } or null. */
export function cleanWho(p) {
  if (!p || typeof p !== 'object') return null;
  const classNo = String(p.classNo ?? '').trim();
  const seat = num(p.seat);
  if (!/^\d{1,4}$/.test(classNo) || !/^\d{1,3}$/.test(seat)) return null;
  return { classNo, seat, name: str(p.name, 40).trim() };
}

/** A bomb's record as a device sent it -> only the fields we know, within bounds; null if it is not one. */
export function cleanRecord(r) {
  if (!r || typeof r !== 'object' || !/^[a-z0-9]{6,16}-[a-z0-9]{4,12}$/.test(String(r.id))) return null;
  const away = (a) => (a && typeof a === 'object' ? { count: int(a.count, 9999), ms: int(a.ms, 864e5), longestMs: int(a.longestMs, 864e5) } : undefined);
  const out = {
    id: r.id, v: 1, rev: int(r.rev, 1e14), at: int(r.at, 1e14),
    mission: r.mission && typeof r.mission === 'object' ? { id: str(r.mission.id, 12), num: int(r.mission.num, 999), name: str(r.mission.name, 60) } : null,
    fun: !!r.fun, team: str(r.team, 30),
    defuser: cleanWho(r.defuser), expert: cleanWho(r.expert), linked: !!r.linked,
    win: r.win === true ? true : r.win === false ? false : null,
    reason: r.reason === 'strikes' || r.reason === 'time' ? r.reason : null,
    timer: int(r.timer, 36000), timeLeft: int(r.timeLeft, 36000), secs: int(r.secs, 36000),
    strikes: int(r.strikes, 99), maxStrikes: int(r.maxStrikes, 99), stars: int(r.stars, 3), funStrikes: int(r.funStrikes, 99),
    modules: (Array.isArray(r.modules) ? r.modules : []).slice(0, 12).map((m) => ({
      id: str(m?.id, 40), name: str(m?.name, 60), level: str(m?.level, 4), puzzle: int(m?.puzzle, 9),
      strikes: int(m?.strikes, 99), solved: !!m?.solved, secs: m?.secs == null ? null : int(m.secs, 36000),
    })),
    away: away(r.away), expertAway: away(r.expertAway), manual: str(r.manual, 12), version: str(r.version, 24),
    tz: str(r.tz, 40),
  };
  if (!out.defuser && !out.expert) return null;
  return out;
}

// ---------------------------------------------------------------------------------------------- who may observe
const cells = (line) => line.trim().replace(/^\||\|$/g, '').split('|').map((x) => x.trim());
/** One class's observer file -> its flagged combinations ( | Seat | Name | Chinese name | Level | Who | ). */
export function parseObservers(classNo, md) {
  const out = [];
  for (const line of md.split('\n')) {
    const c = cells(line);
    if (c.length < 4 || !/^\d{1,3}$/.test(c[0])) continue;
    const level = c[3].toLowerCase();
    if (level !== 'records' && level !== 'watch') continue;
    out.push({ classNo: num(classNo), seat: num(c[0]), name: c[1], zh: c[2], level });
  }
  return out;
}
/** The level a typed-in player gets from these combinations, or null. The name box must match a checked field. */
export function matchLogin(list, who) {
  const w = cleanWho(who);
  if (!w || !w.name) return null;
  let best = null;
  for (const f of list) {
    if (f.classNo !== num(w.classNo) || f.seat !== w.seat) continue;
    const want = f.name || f.zh;
    if (!want || word(want) !== word(w.name)) continue;
    if (f.level === 'records') return 'records';
    best = 'watch';
  }
  return best;
}
export function makeObservers({ teacherKey = process.env.BOMB_TEACHER_KEY ?? '', coteacherKey = process.env.BOMB_COTEACHER_KEY ?? '', grades = process.env.BOMB_GRADES ?? join(homedir(), 'teaching', 'grades'), now = () => new Date() } = {}) {
  let fed = [];
  let cache = null;
  function local() {
    if (!grades || grades === 'none') return null;
    const dir = join(grades, 'observers');
    try {
      if (!statSync(dir).isDirectory()) return null;
    } catch {
      return null;
    }
    if (cache && Date.now() - cache.at < 5000) return cache.list;
    const year = schoolYear(now());
    const list = [];
    for (const f of readdirSync(dir)) {
      const m = /^(\d{4})_(\d{1,4})\.md$/.exec(f);
      if (!m || Number(m[1]) !== year) continue;
      try {
        list.push(...parseObservers(m[2], readFileSync(join(dir, f), 'utf8')));
      } catch {
        // unreadable: skip it
      }
    }
    cache = { at: Date.now(), list };
    return list;
  }
  const byLogin = (who) => matchLogin(local() ?? fed, who);
  return {
    check(key, who) {
      const k = String(key ?? '').trim();
      if (k && teacherKey && k === teacherKey) return 'records';
      if (k && coteacherKey && k === coteacherKey) return 'watch';
      return who ? byLogin(who) : null;
    },
    byLogin,
    feed(list) {
      fed = (Array.isArray(list) ? list : []).slice(0, 500).flatMap((f) => {
        const level = f?.level === 'records' || f?.level === 'watch' ? f.level : null;
        const classNo = num(f?.classNo);
        const seat = num(f?.seat);
        return level && classNo && seat ? [{ classNo, seat, name: str(f.name), zh: str(f.zh), level }] : [];
      });
    },
    local,
  };
}

// ---------------------------------------------------------------------------------------------- records on disk
/** The teacher's machine only. One file per day; the copy with the newer `rev` wins. */
export function recordStore(dir) {
  const file = (day) => join(dir, `${day}.json`);
  function load(day) {
    try {
      const f = JSON.parse(readFileSync(file(day), 'utf8'));
      if (f && typeof f.bombs === 'object') return f;
    } catch {
      // none yet
    }
    return { date: day, bombs: {} };
  }
  let saved = 0;
  let lastSaved = 0;
  return {
    dir,
    /** Says what happened to a record, always truthy (it is dealt with): 'kept', 'here' (already, as new or newer)
     * or 'skipped' (not a record, or no one in it to keep). */
    add(raw) {
      const r = cleanRecord(raw);
      if (!r) return 'skipped';
      for (const k of ['defuser', 'expert']) if (r[k] && NEVER.has(r[k].classNo)) r[k] = null;
      if (!r.defuser && !r.expert) return 'skipped';
      const day = localDay(new Date(r.at || Date.now()));
      r.day = day;
      const f = load(day);
      const was = f.bombs[r.id];
      if (was && (was.rev ?? 0) >= r.rev) return 'here';
      f.bombs[r.id] = r;
      mkdirSync(dir, { recursive: true, mode: 0o700 });
      const tmp = join(dir, `.${day}.json.tmp`);
      writeFileSync(tmp, JSON.stringify(f, null, 1) + '\n', { mode: 0o600 });
      renameSync(tmp, file(day));
      saved++;
      lastSaved = Date.now();
      return 'kept';
    },
    /** A device's MY RECORDS file ({ kind: 'esl-bomb-squad-records', records: [...] }) -> how many kept, already here,
     * skipped. Each record goes through add, so a file read twice changes nothing. */
    importFile(file) {
      if (!file || file.kind !== 'esl-bomb-squad-records' || !Array.isArray(file.records)) throw new Error('Not a Bomb Squad records file.');
      const n = { kept: 0, here: 0, skipped: 0 };
      for (const r of file.records.slice(0, 1000)) n[this.add(r)]++;
      return n;
    },
    stats: () => ({ saved, lastSaved }),
  };
}

// ---------------------------------------------------------------------------------------------- the hub
const ALLOWED_ORIGINS = [/^https:\/\/teacherjeremyford\.github\.io$/, /^https?:\/\/(localhost|127\.0\.0\.1|100\.\d+\.\d+\.\d+)(:\d+)?$/, /^https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.ts\.net(:\d+)?$/];
const CODE = /^[A-HJ-NP-Z]{4}$/; // the game's alphabet: no I or O
const MAX_MESSAGE = 32 * 1024;
const FORGET_MS = 10 * 60 * 1000; // a device that dropped out stays on the observer screen this long

export function attachHub(server, { observers = makeObservers(), store = null, log = () => {} } = {}) {
  const wss = new WebSocketServer({ noServer: true, maxPayload: MAX_MESSAGE });
  const rooms = new Map(); // code -> Map(client -> ws)
  const devices = new Map(); // client -> { ws, who, status, at, since, gone }
  const watchers = new Set(); // { ws, level, keeps }
  const waiting = new Map(); // record id -> client that sent it (until a keeper says "kept")
  const send = (ws, o) => {
    if (ws && ws.readyState === 1) {
      try {
        ws.send(JSON.stringify(o));
      } catch {
        // closing
      }
    }
  };
  const keeperHere = () => !!store || [...watchers].some((w) => w.keeps);
  let keeperWas = keeperHere();
  function tellKeeper() {
    const here = keeperHere();
    if (here === keeperWas) return;
    keeperWas = here;
    for (const d of devices.values()) send(d.ws, { type: 'keeper', here });
  }

  // The observer screen: every device that said who is playing (or is in a bomb), sent when something changes.
  let dashTimer = null;
  function dash() {
    const now = Date.now();
    for (const [id, d] of devices) if (d.gone && now - d.gone > FORGET_MS) devices.delete(id);
    return {
      type: 'dash', at: now, keeper: keeperHere(),
      devices: [...devices.entries()].filter(([, d]) => !d.observer).map(([id, d]) => ({ id: id.slice(0, 6), who: d.who, status: d.status, at: d.at, since: d.since, gone: d.gone || 0 })),
    };
  }
  function changed() {
    if (dashTimer || !watchers.size) return;
    dashTimer = setTimeout(() => {
      dashTimer = null;
      const d = dash();
      for (const w of watchers) send(w.ws, d);
    }, 400);
  }

  function room(ws, code, client) {
    const r = rooms.get(code) ?? new Map();
    rooms.set(code, r);
    const peers = () => [...r.values()].filter((x) => x.readyState === 1);
    const tell = () => {
      const live = peers();
      for (const x of live) send(x, { type: 'peers', other: live.length > 1 });
    };
    const old = r.get(client);
    if (old) {
      r.delete(client);
      try {
        old.close(4000, 'replaced');
      } catch {
        // gone already
      }
    }
    // a full room still accepts the socket, only to say "full": a refused upgrade looks like a network error
    if (peers().length >= 2) {
      send(ws, { type: 'full' });
      ws.close(4001, 'full');
      return;
    }
    r.set(client, ws);
    tell();
    ws.on('message', (data, binary) => {
      if (binary) return;
      const text = data.toString();
      if (text === '{"type":"ping"}') return ws.send('{"type":"pong"}');
      for (const x of peers()) if (x !== ws) x.send(text);
    });
    ws.on('close', () => {
      if (r.get(client) === ws) r.delete(client);
      if (!r.size) rooms.delete(code);
      else tell();
    });
    ws.on('error', () => {});
  }

  function device(ws, client) {
    const was = devices.get(client);
    if (was?.ws && was.ws !== ws) {
      try {
        was.ws.close(4000, 'replaced');
      } catch {
        // gone already
      }
    }
    const d = { ws, who: was?.who ?? null, status: was?.status ?? null, at: Date.now(), since: was?.since ?? Date.now(), gone: 0, observer: false };
    devices.set(client, d);
    let watcher = null;
    send(ws, { type: 'keeper', here: keeperHere() });
    ws.on('message', (data, binary) => {
      if (binary) return;
      let m;
      try {
        m = JSON.parse(data.toString());
      } catch {
        return;
      }
      if (!m || typeof m.type !== 'string') return;
      if (m.type === 'ping') return send(ws, { type: 'pong' });
      if (m.type === 'hello') {
        const me = cleanWho(m.who?.me);
        d.who = me ? { me, partner: cleanWho(m.who?.partner) } : null;
        // a flagged combination is an observer's login: never a player
        const level = me ? observers.byLogin(me) : null;
        d.observer = !!level;
        if (level) send(ws, { type: 'observer', level });
        d.at = Date.now();
        return changed();
      }
      if (m.type === 'status') {
        const s = m.s && typeof m.s === 'object' ? m.s : {};
        const b = s.bomb && typeof s.bomb === 'object' ? s.bomb : null;
        d.status = {
          screen: str(s.screen, 20), team: str(s.team, 30), away: s.away === 'hidden' || s.away === 'blur' ? s.away : 'here',
          link: s.link && typeof s.link === 'object' ? { code: str(s.link.code, 4), role: s.link.role === 'bomb' ? 'bomb' : s.link.role === 'expert' ? 'expert' : null, on: !!s.link.on } : null,
          bomb: b ? { status: str(b.status, 12), mission: str(b.mission, 70), timer: int(b.timer, 36000), timeLeft: int(b.timeLeft, 36000), speed: Math.min(3, Number(b.speed) || 1),
            strikes: int(b.strikes, 99), maxStrikes: int(b.maxStrikes, 99), solved: int(b.solved, 99), total: int(b.total, 99), now: str(b.now, 60), aways: int(b.aways, 9999) } : null,
        };
        d.at = Date.now();
        return changed();
      }
      if (m.type === 'record') {
        const r = cleanRecord(m.record);
        if (!r) return send(ws, { type: 'kept', ids: [str(m.record?.id, 40)] }); // not a record: never send it again
        if (store) {
          if (store.add(r)) send(ws, { type: 'kept', ids: [r.id] });
          return;
        }
        const keepers = [...watchers].filter((w) => w.keeps);
        if (!keepers.length) return; // the device keeps it until a keeper is here
        waiting.set(r.id, client);
        if (waiting.size > 5000) waiting.delete(waiting.keys().next().value);
        for (const w of keepers) send(w.ws, { type: 'record', record: r });
        return;
      }
      // ---- observers ----
      if (m.type === 'observe') {
        const level = observers.check(m.key, cleanWho(m.login));
        if (!level) return send(ws, { type: 'refused' });
        d.observer = true;
        if (watcher) watchers.delete(watcher);
        watcher = { ws, level, keeps: level === 'records' && !!m.keeps };
        watchers.add(watcher);
        if (level === 'records' && Array.isArray(m.logins)) observers.feed(m.logins);
        send(ws, { type: 'observer', level });
        send(ws, dash());
        tellKeeper();
        log(`observer in (${level}${watcher.keeps ? ', keeps records' : ''})`);
        return changed();
      }
      if (m.type === 'kept' && watcher?.keeps && Array.isArray(m.ids)) {
        for (const id of m.ids.slice(0, 100)) {
          const to = devices.get(waiting.get(id));
          waiting.delete(id);
          if (to) send(to.ws, { type: 'kept', ids: [id] });
        }
      }
    });
    ws.on('close', () => {
      if (watcher) {
        watchers.delete(watcher);
        tellKeeper();
      }
      if (devices.get(client) === d) {
        // an observer, or a device that never said anything, leaves no trace
        if (d.observer || (!d.who && !d.status?.bomb)) devices.delete(client);
        else d.gone = Date.now();
      }
      changed();
    });
    ws.on('error', () => {});
    changed();
  }

  server.on('upgrade', (req, socket, head) => {
    const url = new URL(req.url ?? '/', 'http://x');
    const origin = req.headers.origin ?? '';
    let own = false;
    try {
      own = !!origin && new URL(origin).host === req.headers.host;
    } catch {
      // not an address
    }
    const client = url.searchParams.get('client') ?? '';
    const m = /^\/room\/([A-Z]{4})$/.exec(url.pathname);
    const ok = (!origin || own || ALLOWED_ORIGINS.some((re) => re.test(origin))) && /^[a-z0-9]{6,32}$/.test(client) && ((m && CODE.test(m[1])) || url.pathname === '/ws');
    if (!ok) {
      socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
      socket.destroy();
      return;
    }
    wss.handleUpgrade(req, socket, head, (ws) => (m ? room(ws, m[1], client) : device(ws, client)));
  });
  return { rooms, devices, watchers, keeperHere };
}

// ---------------------------------------------------------------------------------------------- this machine as an observer
const AUTOS = ['off', 'school', 'always'];
const inSchoolHours = (d) => d.getDay() >= 1 && d.getDay() <= 5 && d.getHours() >= 7 && d.getHours() < 17;
const cleanServer = (s) => String(s ?? '').trim().replace(/\/+$/, '');

/** Logs in to other Bomb Squad servers with the teacher key and keeps the records they pass on. */
export function startObserver(configFile, { store, observers, log = () => {} }) {
  let config = { servers: [], key: '', auto: 'school' };
  try {
    const j = JSON.parse(readFileSync(configFile, 'utf8'));
    config = { servers: (Array.isArray(j.servers) ? j.servers : []).map(cleanServer).filter(Boolean), key: String(j.key ?? ''), auto: AUTOS.includes(j.auto) ? j.auto : 'school' };
  } catch {
    // no settings yet: set them from /observe
  }
  const saveConfig = () => {
    mkdirSync(join(configFile, '..'), { recursive: true, mode: 0o700 });
    writeFileSync(configFile, JSON.stringify(config, null, 2) + '\n', { mode: 0o600 });
  };
  const me = `machine${Math.random().toString(36).slice(2, 10)}`;
  const watches = new Map(); // server -> { ws, connected, level, error, retry, devices, got }
  const wanted = () => config.auto === 'always' || (config.auto === 'school' && inSchoolHours(new Date()));

  function open(server) {
    const w = watches.get(server);
    if (!w || w.ws) return;
    const ws = new WebSocket(`${server.replace(/^http/, 'ws')}/ws?client=${me}`);
    w.ws = ws;
    ws.on('open', () => ws.send(JSON.stringify({ type: 'observe', key: config.key, keeps: true, logins: observers.local() ?? [] })));
    ws.on('message', (data) => {
      let m;
      try {
        m = JSON.parse(data.toString());
      } catch {
        return;
      }
      if (m.type === 'observer') {
        w.connected = true;
        w.level = m.level;
        w.error = '';
        w.retry = 0;
        log(`observing ${server} (${m.level})`);
      } else if (m.type === 'refused') {
        w.error = 'The key was refused.';
      } else if (m.type === 'dash') {
        w.devices = (m.devices ?? []).filter((d) => !d.gone).length;
      } else if (m.type === 'record' && m.record) {
        if (store.add(m.record)) {
          w.got++;
          ws.send(JSON.stringify({ type: 'kept', ids: [m.record.id] }));
        }
      }
    });
    const closed = () => {
      if (w.ws !== ws) return;
      w.ws = null;
      w.connected = false;
      w.devices = 0;
    };
    ws.on('close', closed);
    ws.on('error', (e) => {
      w.error = w.error || String(e.message ?? e);
      closed();
    });
  }
  function tick() {
    const want = wanted() && !!config.key;
    for (const s of config.servers) if (!watches.has(s)) watches.set(s, { ws: null, connected: false, level: null, error: '', retry: 0, devices: 0, got: 0 });
    for (const [s, w] of watches) {
      if (!want || !config.servers.includes(s)) {
        w.ws?.close();
        if (!config.servers.includes(s)) watches.delete(s);
        continue;
      }
      // a dropped line is tried again every tick (15 s); a ping keeps a live one open
      if (!w.ws) open(s);
      else if (w.ws.readyState === 1) w.ws.send('{"type":"ping"}');
    }
  }
  const timer = setInterval(tick, 15000);
  timer.unref?.();
  tick();

  const status = () => ({
    servers: config.servers, hasKey: !!config.key, auto: config.auto, schoolHours: inSchoolHours(new Date()), watching: [...watches.values()].some((w) => w.connected),
    watches: [...watches.entries()].map(([server, w]) => ({ server, connected: w.connected, level: w.level, error: w.error, devices: w.devices, got: w.got })),
    records: store.dir, ...store.stats(),
  });
  async function handle(req, res, sub) {
    const json = (code, o) => res.writeHead(code, { 'content-type': 'application/json' }).end(JSON.stringify(o));
    try {
      if (req.method === 'GET' && !sub) return json(200, status());
      if (req.method === 'POST' && sub === 'config') {
        let body = '';
        for await (const c of req) {
          body += c;
          if (body.length > 20000) throw new Error('Too long.');
        }
        const b = JSON.parse(body || '{}');
        if (b.servers !== undefined) {
          const list = (Array.isArray(b.servers) ? b.servers : String(b.servers).split(/[\s,]+/)).map(cleanServer).filter(Boolean);
          for (const s of list) if (!/^https?:\/\/[^\s/]+$/.test(s)) throw new Error(`Not a server address: ${s}`);
          config.servers = [...new Set(list)];
        }
        if (typeof b.key === 'string' && b.key.trim()) config.key = b.key.trim();
        if (b.auto !== undefined) {
          if (!AUTOS.includes(String(b.auto))) throw new Error('auto: off, school or always.');
          config.auto = String(b.auto);
        }
        saveConfig();
        tick();
        return json(200, status());
      }
      json(404, { error: 'Not found.' });
    } catch (e) {
      json(400, { error: String(e.message ?? e) });
    }
  }
  return { handle, status, stop: () => clearInterval(timer) };
}

// ---------------------------------------------------------------------------------------------- the pages
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.jsx': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.md': 'text/plain; charset=utf-8' };

export function makeServer({ root, observers = makeObservers(), store = null, observerFile = '', dropFile = '', dropFetch, log = () => {} } = {}) {
  const observer = observerFile && store ? startObserver(observerFile, { store, observers, log }) : null;
  // The Drive drop (server/drop.mjs): only where records are kept, and only once it is set up.
  const drop = dropFile && store ? startDropPull({ configFile: dropFile, store, log, ...(dropFetch ? { fetchImpl: dropFetch } : {}) }) : null;
  const server = createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname);
    if (path === '/healthz') return res.writeHead(200, { 'content-type': 'text/plain' }).end('ok');
    // The game's own copy of web/server.js: this server, at the address the page came from.
    if (path === '/server.js') return res.writeHead(200, { 'content-type': TYPES['.js'], 'cache-control': 'no-cache' }).end('window.BOMB_SERVER = location.origin.replace(/^http/, "ws");\n');
    // The Drive drop's state, and "check now" (POST), for the observer page.
    if (path === '/api/drop') {
      const json = (code, o) => res.writeHead(code, { 'content-type': 'application/json' }).end(JSON.stringify(o));
      if (!drop) return json(404, { error: 'No Drive drop here.' });
      return json(200, req.method === 'POST' ? await drop.pull() : drop.status());
    }
    // The teacher's machine only (it keeps records): a device's MY RECORDS file, added to the day files.
    if (path === '/api/records/import') {
      const json = (code, o) => res.writeHead(code, { 'content-type': 'application/json' }).end(JSON.stringify(o));
      if (!store) return json(404, { error: 'This server keeps no records.' });
      if (req.method !== 'POST') return json(405, { error: 'POST a records file.' });
      try {
        let body = '';
        for await (const c of req) {
          body += c;
          if (body.length > 5 * 1024 * 1024) throw new Error('That file is too big.');
        }
        return json(200, store.importFile(JSON.parse(body)));
      } catch (e) {
        return json(400, { error: String(e.message ?? e) });
      }
    }
    const api = /^\/api\/observer(?:\/(\w+))?$/.exec(path);
    if (api) {
      if (!observer) return res.writeHead(404, { 'content-type': 'application/json' }).end(JSON.stringify({ error: 'This server is not an observer.' }));
      return observer.handle(req, res, api[1] ?? '');
    }
    let file = normalize(join(root, path));
    if (!file.startsWith(root)) return res.writeHead(403).end();
    try {
      if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
      await stat(file);
    } catch {
      if (path === '/observe') file = join(root, 'observe.html');
      else return res.writeHead(404, { 'content-type': 'text/plain' }).end('Not found');
    }
    // "no-cache": the browser keeps its copy but asks first, so a change shows up at once
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-cache' });
    createReadStream(file).pipe(res);
  });
  const hub = attachHub(server, { observers, store, log });
  return { server, hub, observer, drop };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const arg = (name, fallback) => {
    const i = args.indexOf(`--${name}`);
    return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
  };
  const port = Number(arg('port', process.env.PORT ?? '8090'));
  const host = arg('host', '127.0.0.1');
  const root = resolve(fileURLToPath(new URL('..', import.meta.url)), arg('dir', 'web'));
  const log = (m) => console.log(`[bomb] ${m}`);
  const store = process.env.BOMB_RECORDS ? recordStore(process.env.BOMB_RECORDS) : null;
  const { server } = makeServer({ root, store, observerFile: process.env.BOMB_OBSERVER ?? '', dropFile: process.env.BOMB_DROP ?? '', log });
  server.listen(port, host, () => log(`ESL Bomb Squad on http://${host}:${port}${store ? ` (records kept in ${store.dir})` : ' (records pass through, nothing kept)'}`));
}
