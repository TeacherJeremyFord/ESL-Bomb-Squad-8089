// Drive drop, the teacher's machine's side: collects the locked records devices sent to the teacher's Apps Script
// (tools/drive-drop/Code.gs, which keeps them in a Drive folder), unlocks them with the private key that only this
// machine has, and keeps them like any other record (recordStore in serve.mjs). Nothing is removed from Drive.
//   settings  BOMB_DROP=<file> { "url": "<Apps Script web app>", "secret": "…" }   (tools/drive-drop/setup.mjs)
//   key       drop-private.pem beside it (made by setup.mjs; keep it backed up: without it the files can't be read)
//   state     drop-state.json beside it: how far it has read, and the files it has had
import { constants, createDecipheriv, privateDecrypt } from 'node:crypto';
import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

/** A locked record ({ v: 1, k, iv, d }, as web/drop.js makes it) -> the record. Throws if it can't be unlocked. */
export function openDrop(p, privatePem) {
  if (!p || p.v !== 1) throw new Error('not a locked record');
  const key = privateDecrypt({ key: privatePem, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, Buffer.from(p.k, 'base64'));
  const iv = Buffer.from(p.iv, 'base64');
  const d = Buffer.from(p.d, 'base64');
  const dec = createDecipheriv('aes-256-gcm', key, iv);
  dec.setAuthTag(d.subarray(d.length - 16));
  return JSON.parse(Buffer.concat([dec.update(d.subarray(0, d.length - 16)), dec.final()]).toString('utf8'));
}

const readJson = (f, d) => {
  try {
    return JSON.parse(readFileSync(f, 'utf8'));
  } catch {
    return d;
  }
};

/** Checks the drop every `everyMs` (and once at start). status() says how it went, for the observer page. */
export function startDropPull({ configFile, store, log = () => {}, fetchImpl = fetch, everyMs = 5 * 60 * 1000 }) {
  const dir = dirname(configFile);
  const keyFile = join(dir, 'drop-private.pem');
  const stateFile = join(dir, 'drop-state.json');
  const st = { setUp: false, lastCheck: 0, lastGot: 0, got: 0, files: 0, unreadable: 0, zones: {}, error: '' };
  let busy = false;

  async function pull() {
    const config = readJson(configFile, {});
    let pem = '';
    try {
      pem = readFileSync(keyFile, 'utf8');
    } catch {
      // not set up
    }
    st.setUp = !!(config.url && config.secret && pem);
    if (!st.setUp || busy) return st;
    busy = true;
    try {
      const state = readJson(stateFile, { since: 0, seen: [] });
      const seen = new Set(state.seen);
      let skip = 0;
      let newest = state.since;
      for (let pages = 0; pages < 50; pages++) {
        const url = `${config.url}${config.url.includes('?') ? '&' : '?'}key=${encodeURIComponent(config.secret)}&since=${state.since}&skip=${skip}`;
        const res = await fetchImpl(url, { redirect: 'follow' });
        const j = await res.json();
        if (!j || !Array.isArray(j.files)) throw new Error(j && j.error === 'no' ? 'The Apps Script says the secret is wrong.' : 'The Apps Script gave no list.');
        for (const f of j.files) {
          newest = Math.max(newest, Number(f.t) || 0);
          if (seen.has(f.id)) continue;
          seen.add(f.id);
          st.files++;
          try {
            const r = openDrop(JSON.parse(f.body), pem);
            const tz = String(r?.tz || 'unknown').slice(0, 40);
            st.zones[tz] = (st.zones[tz] || 0) + 1;
            if (store.add(r) === 'kept') {
              st.got++;
              st.lastGot = Date.now();
            }
          } catch {
            st.unreadable++; // not locked with our key (or not a record): left in Drive, skipped here
          }
        }
        skip += j.files.length;
        if (!j.more || !j.files.length) break;
      }
      // Next time from the newest file's moment (files from that same moment are read again and passed over).
      state.since = newest;
      state.seen = [...seen].slice(-20000);
      const tmp = `${stateFile}.tmp`;
      writeFileSync(tmp, JSON.stringify(state) + '\n', { mode: 0o600 });
      renameSync(tmp, stateFile);
      st.error = '';
    } catch (e) {
      st.error = String(e.message ?? e);
      log(`Drive drop: ${st.error}`);
    } finally {
      st.lastCheck = Date.now();
      busy = false;
    }
    return st;
  }
  const timer = setInterval(pull, everyMs);
  timer.unref?.();
  setTimeout(pull, 2000).unref?.();
  return { pull, status: () => ({ ...st, zones: { ...st.zones } }), stop: () => clearInterval(timer) };
}
