// The Drive drop end to end, with temp folders and a stand-in for the Apps Script: a record locked the way a device
// locks it (web/drop.js), saved by the "script", collected, unlocked and kept by the teacher's machine.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { openDrop, startDropPull } from './drop.mjs';
import { recordStore } from './serve.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const tmp = mkdtempSync(join(tmpdir(), 'bomb-drop-'));
await import('../web/drop.js');

const record = (id, over = {}) => ({ id, v: 1, rev: 5, at: Date.now(), mission: { id: 'm1', num: 1, name: 'Just Wires' }, team: 'TIGERS',
  tz: 'Asia/Taipei', defuser: { classNo: '101', seat: '5', name: 'Tester A' }, expert: { classNo: '101', seat: '6', name: 'Tester B' }, win: true, strikes: 1, maxStrikes: 3, modules: [], ...over });

/** The Apps Script, as far as the machine and devices can tell: POST saves, GET with the secret lists. */
function fakeScript(secret) {
  const files = [];
  let n = 0;
  return {
    files,
    post(body) {
      const p = JSON.parse(body);
      if (!(p.v === 1 && /^[a-z0-9-]{6,60}$/.test(p.n))) return { ok: false };
      files.push({ id: `f${++n}`, name: `${p.n}.json`, t: 1000 + Math.floor(n / 3), body });
      return { ok: true };
    },
    fetch: async (url) => {
      const q = new URL(url).searchParams;
      if (q.get('key') !== secret) return { json: async () => ({ error: 'no' }) };
      const found = files.filter((f) => f.t >= Number(q.get('since')));
      const skip = Number(q.get('skip') || 0);
      return { json: async () => ({ files: found.slice(skip, skip + 2), more: found.length > skip + 2 }) };
    },
  };
}

test('setup makes a key once, a secret, the Apps Script and the devices\' line; refuses a wrong address', () => {
  const dir = join(tmp, 'conf');
  const web = join(tmp, 'drop.js');
  copyFileSync(join(root, 'web', 'drop.js'), web);
  const run = (...a) => execFileSync(process.execPath, [join(root, 'tools', 'drive-drop', 'setup.mjs'), '--dir', dir, '--web', web, ...a], { encoding: 'utf8' });
  run();
  const pem = readFileSync(join(dir, 'drop-private.pem'), 'utf8');
  const conf = JSON.parse(readFileSync(join(dir, 'drop.json'), 'utf8'));
  assert.match(readFileSync(join(dir, 'drop-Code.gs'), 'utf8'), new RegExp(`SECRET = '${conf.secret}'`));
  assert.match(readFileSync(web, 'utf8'), /BOMB_DROP = \{ url: "", key: "MII/);
  run('--url', 'https://script.google.com/macros/s/AKfyc-test_1/exec');
  assert.equal(readFileSync(join(dir, 'drop-private.pem'), 'utf8'), pem, 'the key is never replaced');
  assert.equal(JSON.parse(readFileSync(join(dir, 'drop.json'), 'utf8')).secret, conf.secret);
  assert.match(readFileSync(web, 'utf8'), /url: "https:\/\/script\.google\.com\/macros\/s\/AKfyc-test_1\/exec"/);
  assert.doesNotMatch(readFileSync(web, 'utf8'), new RegExp(conf.secret), 'the secret never goes to the devices');
  assert.throws(() => run('--url', 'https://example.com/x'));
});

test('a device-locked record is unreadable without the key, and the machine collects each one once', async () => {
  const dir = join(tmp, 'conf');
  const conf = JSON.parse(readFileSync(join(dir, 'drop.json'), 'utf8'));
  const pub = readFileSync(join(dir, 'drop-public.txt'), 'utf8').trim();
  const pem = readFileSync(join(dir, 'drop-private.pem'), 'utf8');
  const script = fakeScript(conf.secret);
  const ids = ['dropaaaa-aaaaaaaa', 'dropaaaa-bbbbbbbb', 'dropaaaa-cccccccc', 'dropaaaa-dddddddd', 'dropaaaa-eeeeeeee'];
  for (const id of ids) {
    const p = await globalThis.BombDrop.seal(record(id), pub);
    assert.doesNotMatch(JSON.stringify(p), /Tester|101/, 'nothing readable leaves the device');
    p.n = `${id}-5`;
    assert.deepEqual(script.post(JSON.stringify(p)), { ok: true });
  }
  assert.equal(openDrop(JSON.parse(script.files[0].body), pem).defuser.name, 'Tester A');
  script.files.push({ id: 'junk', name: 'junk.json', t: 1001, body: '{"v":1,"k":"AAAA","iv":"AAAA","d":"AAAAAAAAAAAAAAAAAAAAAAAA"}' });

  const store = recordStore(join(tmp, 'rec'));
  const pull = startDropPull({ configFile: join(dir, 'drop.json'), store, fetchImpl: script.fetch, everyMs: 1e9 });
  let st = await pull.pull();
  assert.equal(st.error, '');
  assert.equal(st.got, 5);
  assert.equal(st.unreadable, 1);
  assert.deepEqual(st.zones, { 'Asia/Taipei': 5 }, 'each record\'s time zone, counted');
  const day = JSON.parse(readFileSync(join(tmp, 'rec', readdirSync(join(tmp, 'rec')).find((f) => f.endsWith('.json'))), 'utf8'));
  assert.deepEqual(Object.keys(day.bombs).sort(), ids);
  assert.equal(day.bombs[ids[1]].tz, 'Asia/Taipei', 'the time zone is kept with the record');
  // Again: nothing new. A newer version of one record: kept over the old.
  st = await pull.pull();
  assert.equal(st.got, 5);
  const p = await globalThis.BombDrop.seal(record(ids[0], { rev: 9, strikes: 3 }), pub);
  p.n = `${ids[0]}-9`;
  script.post(JSON.stringify(p));
  st = await pull.pull();
  assert.equal(st.got, 6);
  const again = JSON.parse(readFileSync(join(tmp, 'rec', readdirSync(join(tmp, 'rec')).find((f) => f.endsWith('.json'))), 'utf8'));
  assert.equal(again.bombs[ids[0]].strikes, 3);
  // A wrong secret is said plainly.
  const bad = startDropPull({ configFile: join(dir, 'drop.json'), store, fetchImpl: fakeScript('other').fetch, everyMs: 1e9 });
  assert.match((await bad.pull()).error, /secret is wrong/);
  pull.stop();
  bad.stop();
});
