// Tests for the server. Records go to a temp folder, never the teacher's real one.
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import WebSocket from 'ws';
import { cleanRecord, localDay, makeObservers, makeServer, matchLogin, parseObservers, recordStore, schoolYear } from './serve.mjs';

const tmp = mkdtempSync(join(tmpdir(), 'bomb-test-'));
const open = [];
after(() => open.forEach((s) => s.closeAllConnections?.() || s.close()));

async function start(opts = {}) {
  const made = makeServer({ root: join(tmp, 'web'), ...opts });
  await new Promise((r) => made.server.listen(0, '127.0.0.1', r));
  open.push(made.server);
  return { ...made, at: `127.0.0.1:${made.server.address().port}` };
}
/** A socket that remembers what it was sent; next(type) waits for the next message of that type. */
function sock(at, path) {
  const ws = new WebSocket(`ws://${at}${path}`);
  const got = [];
  const want = [];
  ws.on('message', (d) => {
    const m = JSON.parse(d.toString());
    const i = want.findIndex((w) => w.type === m.type);
    if (i >= 0) want.splice(i, 1)[0].done(m);
    else got.push(m);
  });
  ws.next = (type, ms = 2000) => new Promise((done, fail) => {
    const i = got.findIndex((m) => m.type === type);
    if (i >= 0) return done(got.splice(i, 1)[0]);
    want.push({ type, done });
    setTimeout(() => fail(new Error(`no "${type}" in ${ms} ms`)), ms).unref();
  });
  ws.say = (o) => ws.send(JSON.stringify(o));
  ws.ready = new Promise((r) => ws.on('open', r));
  return ws;
}
const record = (id, over = {}) => ({
  id, rev: 5, at: Date.now(), mission: { id: 'm1', num: 1, name: 'Just Wires' }, defuser: { classNo: '101', seat: '5', name: 'Tester A' }, expert: { classNo: '101', seat: '06', name: 'Tester B' },
  win: true, timer: 300, timeLeft: 200, secs: 100, strikes: 1, maxStrikes: 3, stars: 3, modules: [{ id: 'colorWires', name: 'Color Wires', level: 'A1', puzzle: 2, strikes: 1, solved: true, secs: 90 }], away: { count: 0, ms: 0, longestMs: 0 }, extra: 'dropped', ...over,
});

test('a record keeps only what we know', () => {
  const r = cleanRecord(record('abcdefgh-12345678'));
  assert.equal(r.extra, undefined);
  assert.deepEqual(r.expert, { classNo: '101', seat: '6', name: 'Tester B' });
  assert.equal(r.modules[0].strikes, 1);
  assert.equal(cleanRecord(record('bad id')), null);
  assert.equal(cleanRecord(record('abcdefgh-12345678', { defuser: null, expert: null })), null);
});

test('flagged logins: the name box must match', () => {
  const list = parseObservers('101', '| Seat | Name | Chinese name | Level | Who |\n|---|---|---|---|---|\n| 99 | Watcher | | watch | co-teacher |\n| 98 | | 老師 | records | me |\n| 97 | | | records | nobody |');
  assert.equal(list.length, 3);
  assert.equal(matchLogin(list, { classNo: '101', seat: '99', name: 'watcher' }), 'watch');
  assert.equal(matchLogin(list, { classNo: '101', seat: '99', name: 'Tester A' }), null);
  assert.equal(matchLogin(list, { classNo: '101', seat: '98', name: '老師' }), 'records');
  assert.equal(matchLogin(list, { classNo: '101', seat: '97', name: '' }), null);
  assert.equal(matchLogin(list, { classNo: '000', seat: '99', name: 'Watcher' }), null);
});

test('the store keeps the newer copy and never class 000', () => {
  const store = recordStore(join(tmp, 'store'));
  store.add(record('abcdefgh-aaaaaaaa'));
  store.add(record('abcdefgh-aaaaaaaa', { rev: 3, strikes: 9 }));
  store.add(record('abcdefgh-bbbbbbbb', { defuser: { classNo: '000', seat: '1', name: 'Test' }, expert: null }));
  store.add(record('abcdefgh-cccccccc', { defuser: { classNo: '000', seat: '1', name: 'Test' } }));
  const f = JSON.parse(readFileSync(join(tmp, 'store', `${localDay()}.json`), 'utf8'));
  assert.deepEqual(Object.keys(f.bombs).sort(), ['abcdefgh-aaaaaaaa', 'abcdefgh-cccccccc']);
  assert.equal(f.bombs['abcdefgh-aaaaaaaa'].strikes, 1);
  assert.equal(f.bombs['abcdefgh-cccccccc'].defuser, null);
  assert.equal(f.bombs['abcdefgh-cccccccc'].expert.seat, '6');
});

test("a device's records file adds to the day files once, and only where records are kept", async () => {
  const store = recordStore(join(tmp, 'import'));
  const file = { kind: 'esl-bomb-squad-records', v: 1, device: 'dev12345', exported: Date.now(),
    records: [record('importaa-aaaaaaaa'), record('importaa-bbbbbbbb', { rev: 2 }), { id: 'nonsense' }, record('importaa-cccccccc', { defuser: null, expert: null })] };
  assert.deepEqual(store.importFile(file), { kept: 2, here: 0, skipped: 2 });
  assert.deepEqual(store.importFile(file), { kept: 0, here: 2, skipped: 2 });
  assert.throws(() => store.importFile({ records: [] }), /Not a Bomb Squad records file/);
  const f = JSON.parse(readFileSync(join(tmp, 'import', `${localDay()}.json`), 'utf8'));
  assert.deepEqual(Object.keys(f.bombs).sort(), ['importaa-aaaaaaaa', 'importaa-bbbbbbbb']);
  // Over HTTP: the teacher's machine takes it; a server that keeps nothing (Render) says no.
  const keeper = await start({ store: recordStore(join(tmp, 'import2')) });
  const post = (at, body) => fetch(`http://${at}/api/records/import`, { method: 'POST', body: JSON.stringify(body) }).then(async (r) => [r.status, await r.json()]);
  assert.deepEqual(await post(keeper.at, file), [200, { kept: 2, here: 0, skipped: 2 }]);
  assert.equal((await post(keeper.at, { hello: 1 }))[0], 400);
  const passing = await start({});
  assert.equal((await post(passing.at, file))[0], 404);
});

test('a room passes messages between two devices and turns a third away', async () => {
  const { at } = await start({ observers: makeObservers({ grades: 'none' }) });
  const a = sock(at, '/room/ABCD?client=aaaaaa');
  assert.deepEqual(await a.next('peers'), { type: 'peers', other: false });
  const b = sock(at, '/room/ABCD?client=bbbbbb');
  assert.equal((await b.next('peers')).other, true);
  assert.equal((await a.next('peers')).other, true);
  a.say({ type: 'state', strikes: 2 });
  assert.equal((await b.next('state')).strikes, 2);
  const c = sock(at, '/room/ABCD?client=cccccc');
  await c.next('full');
  b.close();
  assert.equal((await a.next('peers')).other, false);
  a.close();
});

test('records wait for a keeper, pass through, and are acknowledged; observers see who is playing', async () => {
  const { at } = await start({ observers: makeObservers({ teacherKey: 'tkey', coteacherKey: 'ckey', grades: 'none' }) });
  const dev = sock(at, '/ws?client=device1');
  assert.equal((await dev.next('keeper')).here, false);
  dev.say({ type: 'hello', who: { me: { classNo: '101', seat: '5', name: 'Tester A' }, partner: null } });
  dev.say({ type: 'status', s: { screen: 'playing', away: 'hidden', bomb: { status: 'playing', mission: '1: Just Wires', timeLeft: 250, timer: 300, strikes: 1, maxStrikes: 3, solved: 0, total: 1 } } });

  const bad = sock(at, '/ws?client=nobody1');
  await bad.ready;
  bad.say({ type: 'observe', key: 'wrong' });
  await bad.next('refused');
  bad.close();

  const co = sock(at, '/ws?client=coteach');
  await co.ready;
  co.say({ type: 'observe', key: 'ckey', keeps: true });
  assert.equal((await co.next('observer')).level, 'watch');
  const d = await co.next('dash');
  assert.equal(d.keeper, false, 'a watch observer never keeps records');
  assert.equal(d.devices.length, 1);
  assert.equal(d.devices[0].who.me.seat, '5');
  assert.equal(d.devices[0].status.away, 'hidden');
  assert.equal(d.devices[0].status.bomb.strikes, 1);

  // the teacher's machine arrives, with a flagged login for the server's memory
  const keeper = sock(at, '/ws?client=machine1');
  await keeper.ready;
  keeper.say({ type: 'observe', key: 'tkey', keeps: true, logins: [{ classNo: '101', seat: '99', name: 'Watcher', zh: '', level: 'watch' }] });
  assert.equal((await keeper.next('observer')).level, 'records');
  assert.equal((await dev.next('keeper')).here, true);
  dev.say({ type: 'record', record: record('device1x-aaaaaaaa') });
  const got = await keeper.next('record');
  assert.equal(got.record.defuser.name, 'Tester A');
  keeper.say({ type: 'kept', ids: [got.record.id] });
  assert.deepEqual((await dev.next('kept')).ids, ['device1x-aaaaaaaa']);

  // a flagged combination typed into the game is an observer, never a player
  const flagged = sock(at, '/ws?client=flagged');
  await flagged.ready;
  flagged.say({ type: 'hello', who: { me: { classNo: '101', seat: '99', name: 'watcher' } } });
  assert.equal((await flagged.next('observer')).level, 'watch');
  flagged.say({ type: 'observe', login: { classNo: '101', seat: '99', name: 'watcher' } });
  await flagged.next('observer');
  assert.equal((await flagged.next('dash')).devices.length, 1);

  keeper.close();
  assert.equal((await dev.next('keeper')).here, false);
  for (const s of [dev, co, flagged]) s.close();
});

test("the teacher's machine keeps records itself, and reads flagged logins from its folder", async () => {
  const grades = join(tmp, 'grades');
  mkdirSync(join(grades, 'observers'), { recursive: true });
  writeFileSync(join(grades, 'observers', `${schoolYear()}_101.md`), '| Seat | Name | Chinese name | Level | Who |\n|---|---|---|---|---|\n| 99 | Watcher | | records | me |\n');
  const store = recordStore(join(tmp, 'kept'));
  const { at } = await start({ observers: makeObservers({ grades }), store });
  const dev = sock(at, '/ws?client=device2');
  assert.equal((await dev.next('keeper')).here, true);
  dev.say({ type: 'record', record: record('device2x-aaaaaaaa') });
  assert.deepEqual((await dev.next('kept')).ids, ['device2x-aaaaaaaa']);
  assert.deepEqual(readdirSync(join(tmp, 'kept')), [`${localDay()}.json`]);
  dev.say({ type: 'hello', who: { me: { classNo: '101', seat: '99', name: 'Watcher' } } });
  assert.equal((await dev.next('observer')).level, 'records');
  dev.close();
});

test('this machine observes another server and keeps what it passes on', async () => {
  const pub = await start({ observers: makeObservers({ teacherKey: 'tkey', grades: 'none' }) });
  const cfg = join(tmp, 'observer.json');
  writeFileSync(cfg, JSON.stringify({ servers: [`http://${pub.at}`], key: 'tkey', auto: 'always' }));
  const store = recordStore(join(tmp, 'home'));
  const home = await start({ observers: makeObservers({ grades: 'none' }), store, observerFile: cfg });
  const dev = sock(pub.at, '/ws?client=device3');
  for (let i = 0; i < 2; i++) if ((await dev.next('keeper')).here) break;
  dev.say({ type: 'record', record: record('device3x-aaaaaaaa') });
  assert.deepEqual((await dev.next('kept')).ids, ['device3x-aaaaaaaa']);
  const f = JSON.parse(readFileSync(join(tmp, 'home', `${localDay()}.json`), 'utf8'));
  assert.equal(f.bombs['device3x-aaaaaaaa'].stars, 3);
  const st = await (await fetch(`http://${home.at}/api/observer`)).json();
  assert.equal(st.watching, true);
  assert.equal(st.watches[0].got, 1);
  const off = await (await fetch(`http://${home.at}/api/observer/config`, { method: 'POST', body: JSON.stringify({ auto: 'off' }) })).json();
  assert.equal(off.auto, 'off');
  home.observer.stop();
  dev.close();
});
