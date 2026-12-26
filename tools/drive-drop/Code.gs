// ESL Bomb Squad · Drive drop (Google Apps Script web app).
// Devices POST locked bomb records (web/drop.js); this saves each one as a file in a Drive folder. The teacher's
// machine GETs them with the secret (server/drop.mjs) and is the only one that can unlock them.
// Set up with tools/drive-drop/setup.mjs, which writes a copy of this file with the secret filled in. Then, in the
// Google account whose Drive should hold the folder: script.google.com → New project → paste it → Deploy → New
// deployment → Web app · Execute as: Me · Who has access: Anyone → Deploy (allow access) → copy the web app URL.
const SECRET = '__SECRET__';
const FOLDER_NAME = 'ESL Bomb Squad drop (locked records)';

function folder_() {
  const it = DriveApp.getFoldersByName(FOLDER_NAME);
  return it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER_NAME);
}
function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/** A device sends one locked record: { v: 1, k, iv, d, n } (n = record id and version, the file's name). */
function doPost(e) {
  const body = (e && e.postData && e.postData.contents) || '';
  if (body.length > 200000) return out_({ ok: false, error: 'too big' });
  let p;
  try { p = JSON.parse(body); } catch (err) { return out_({ ok: false, error: 'not json' }); }
  if (!p || p.v !== 1 || typeof p.k !== 'string' || typeof p.iv !== 'string' || typeof p.d !== 'string' || !/^[a-z0-9-]{6,60}$/.test(String(p.n || '')))
    return out_({ ok: false, error: 'not a locked record' });
  folder_().createFile(p.n + '.json', body, 'application/json');
  return out_({ ok: true });
}

/** The teacher's machine: ?key=SECRET&since=<ms>&skip=<n> → the files saved since then, oldest first, 200 at a time
 * from the n-th (the machine asks again with skip += 200 while there are more). */
function doGet(e) {
  const q = (e && e.parameter) || {};
  if (q.key !== SECRET) return out_({ error: 'no' });
  const since = Number(q.since || 0);
  const found = [];
  const it = folder_().searchFiles('createdDate >= "' + new Date(since).toISOString() + '"');
  while (it.hasNext()) {
    const f = it.next();
    const t = f.getDateCreated().getTime();
    if (t >= since) found.push({ f: f, t: t });
  }
  found.sort(function (a, b) { return a.t - b.t; });
  const skip = Math.max(0, Number(q.skip || 0));
  const page = found.slice(skip, skip + 200).map(function (x) { return { id: x.f.getId(), name: x.f.getName(), t: x.t, body: x.f.getBlob().getDataAsString() }; });
  return out_({ files: page, more: found.length > skip + page.length });
}
