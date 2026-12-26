// Sets up the Drive drop on the teacher's machine (see web/drop.js, server/drop.mjs, Code.gs here).
//   node tools/drive-drop/setup.mjs              make the key pair and secret (once; an existing key is never replaced),
//                                                write the teacher's own Code.gs, put the public key into web/drop.js
//   node tools/drive-drop/setup.mjs --url <URL>  after deploying the Apps Script: its web app address, into
//                                                drop.json (for collecting) and web/drop.js (for the devices)
// --dir <folder> instead of ~/.config/esl-bomb-squad; --web <file> instead of web/drop.js (the tests use both).
import { generateKeyPairSync, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const arg = (n, d) => (args.indexOf(`--${n}`) >= 0 ? args[args.indexOf(`--${n}`) + 1] : d);
const dir = resolve(arg('dir', join(homedir(), '.config', 'esl-bomb-squad')));
const webFile = resolve(arg('web', join(here, '..', '..', 'web', 'drop.js')));
const url = arg('url', '');

mkdirSync(dir, { recursive: true, mode: 0o700 });
const keyFile = join(dir, 'drop-private.pem');
const pubFile = join(dir, 'drop-public.txt');
const confFile = join(dir, 'drop.json');
const gsFile = join(dir, 'drop-Code.gs');

if (!existsSync(keyFile)) {
  const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 3072 });
  writeFileSync(keyFile, privateKey.export({ type: 'pkcs8', format: 'pem' }), { mode: 0o600, flag: 'wx' });
  writeFileSync(pubFile, publicKey.export({ type: 'spki', format: 'der' }).toString('base64') + '\n', { mode: 0o644 });
  console.log(`New key pair: ${keyFile} (private: keep it, and backed up) and ${pubFile}`);
}
const pub = readFileSync(pubFile, 'utf8').trim();
let conf = {};
try {
  conf = JSON.parse(readFileSync(confFile, 'utf8'));
} catch {
  // first time
}
if (!conf.secret) conf.secret = randomBytes(24).toString('base64url');
if (url) {
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)) throw new Error('That is not an Apps Script web app address (https://script.google.com/macros/s/…/exec).');
  conf.url = url;
}
writeFileSync(confFile, JSON.stringify(conf, null, 2) + '\n', { mode: 0o600 });
writeFileSync(gsFile, readFileSync(join(here, 'Code.gs'), 'utf8').replace('__SECRET__', conf.secret), { mode: 0o600 });

// The devices' side: the public key, and the address once there is one. Nothing secret goes in here.
const web = readFileSync(webFile, 'utf8');
const line = `globalThis.BOMB_DROP = { url: ${JSON.stringify(conf.url || '')}, key: ${JSON.stringify(pub)} };`;
const next = web.replace(/^globalThis\.BOMB_DROP = .*$/m, line);
if (next === web && !web.includes(line)) throw new Error(`No BOMB_DROP line in ${webFile}`);
writeFileSync(webFile, next);

console.log(`Settings: ${confFile}`);
console.log(`Your Apps Script (secret filled in, never commit it): ${gsFile}`);
console.log(conf.url ? `Drive drop address: ${conf.url}` : 'Next: deploy that script as a web app, then run this again with --url <its address>.');
