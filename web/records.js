/* Who is playing, the record of every bomb played on this device, and the line to the Bomb Squad server.

   window.WHO
     .get()            {me:{classNo,seat,name}, partner:{classNo,seat,name}|null} or null (nobody typed in yet)
     .asked()          true if this device was asked today (a login or "not in a class" lasts for the day)
     .set(who)         who = that object, or {guest:true} for "not in a class" (nothing is recorded for a guest)
     .guest()          true if this device said "not in a class"
     .clean(p)         a typed-in person -> {classNo,seat,name}, or null if class or seat is missing or wrong
     .label(p)         "101-5 Tester"

   window.RECORDS
     .add(record)      keep a bomb's record (the last 300) and send it; a record with the same id replaces the old one
     .list()           every record kept on this device, oldest first
     .waiting()        how many are not yet on the teacher's machine
     .status(s)        what this device is doing now, for the teacher's observer screen
     .on(fn)           fn(event, data): "change" (connected, records sent), "observer" (this login is an observer)
     .dropWaiting()    how many are not yet in the teacher's Google Drive (drop.js; -1 = no Drive drop here)
     .download()       saves every record kept here as one file (bomb-squad-records-….json) for the teacher's machine
                       (its observer page: "Add records from a file"); the records stay on the device. Returns how many.
     .state            {server, connected, keeper}

   A record leaves this device's waiting list only when the server says the teacher's machine has it ("kept"), so
   nothing is lost while that machine is off: it goes the next time both are there. The server keeps nothing. */
(function () {
  var P = "eslbomb-";
  function get(k, d) { try { var v = localStorage.getItem(P + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) {} }

  var num = function (v) { return String(v == null ? "" : v).trim().replace(/^0+(?=\d)/, ""); };
  function clean(p) {
    if (!p) return null;
    var c = String(p.classNo == null ? "" : p.classNo).trim(), s = num(p.seat);
    if (!/^\d{1,4}$/.test(c) || !/^\d{1,3}$/.test(s)) return null;
    return { classNo: c, seat: s, name: String(p.name || "").trim().slice(0, 40) };
  }
  var today = function () { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  var handlers = [];
  function emit(ev, data) { handlers.slice().forEach(function (h) { try { h(ev, data); } catch (e) { console.error(e); } }); }

  window.WHO = {
    get: function () { var w = get("who", null); if (!w || w.guest) return null; var me = clean(w.me); return me ? { me: me, partner: clean(w.partner) } : null; },
    guest: function () { var w = get("who", null); return !!(w && w.guest); },
    asked: function () { var w = get("who", null); return !!(w && w.day === today() && (w.guest || clean(w.me))); },
    set: function (w) { set("who", w && w.guest ? { guest: true, day: today() } : w ? { me: clean(w.me), partner: clean(w.partner), day: today() } : null); hello(); emit("change"); },
    today: today,
    clean: clean,
    label: function (p) { return p ? p.classNo + "-" + p.seat + (p.name ? " " + p.name : "") : ""; },
  };

  /* ---- the records on this device ---- */
  var KEEP = 300;
  var device = get("device", null);
  if (!device) { device = Math.random().toString(36).slice(2, 10).padEnd(6, "x"); set("device", device); }
  function list() { return get("bomb-log", []); }
  function outbox() { return get("bomb-outbox", []); }
  function add(rec) {
    if (!rec || !rec.id) return;
    /* the device's time zone (e.g. Asia/Taipei): shows where a copy of the game is played */
    if (!rec.tz) try { rec.tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { rec.tz = ""; }
    var l = list().filter(function (r) { return r.id !== rec.id; }); l.push(rec); set("bomb-log", l.slice(-KEEP));
    /* nothing to send for a guest: no student is in it */
    if (rec.defuser || rec.expert) {
      var o = outbox().filter(function (id) { return id !== rec.id; }); o.push(rec.id); set("bomb-outbox", o.slice(-KEEP)); flush();
      if (dropOn()) { var q = dropOut().filter(function (id) { return id !== rec.id; }); q.push(rec.id); set("bomb-drop-outbox", q.slice(-KEEP)); dropFlush(); }
    }
    emit("change");
  }

  /* ---- the Drive drop (drop.js): each record locked here, then sent to the teacher's Apps Script, which saves it
     in the teacher's Drive. A record stays in the queue until the script says it is saved; the device keeps its
     own copy either way. Works whenever the device is online: the teacher's machine collects later. ---- */
  function dropOn() { return !!(window.BombDrop && window.BombDrop.ready()); }
  function dropOut() { return get("bomb-drop-outbox", []); }
  var dropBusy = false;
  function dropFlush() {
    if (dropBusy || !dropOn() || navigator.onLine === false) return;
    var byId = {}; list().forEach(function (r) { byId[r.id] = r; });
    var ids = dropOut().filter(function (id) { return byId[id]; });
    if (!ids.length) return;
    dropBusy = true;
    var one = function (id) {
      var r = byId[id];
      return window.BombDrop.seal(r, window.BOMB_DROP.key).then(function (p) {
        p.n = (r.id + "-" + (r.rev || 0)).toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 60);
        return fetch(window.BOMB_DROP.url, { method: "POST", body: JSON.stringify(p) });
      }).then(function (res) { return res.json(); }).then(function (j) {
        if (!j || !j.ok) throw new Error((j && j.error) || "not saved");
        set("bomb-drop-outbox", dropOut().filter(function (x) { return x !== id; })); emit("change");
      });
    };
    var chain = Promise.resolve();
    ids.slice(0, 10).forEach(function (id) { chain = chain.then(function () { return one(id); }); });
    chain.then(function () { dropBusy = false; if (dropOut().length) setTimeout(dropFlush, 1000); }, function () { dropBusy = false; });
  }
  setTimeout(dropFlush, 3000); setInterval(dropFlush, 60000); window.addEventListener("online", dropFlush);

  /* ---- the line to the server ---- */
  var param = new URLSearchParams(location.search).get("relay");
  var server = (param || window.BOMB_SERVER || "").replace(/\/+$/, "");
  var ws = null, retry = 0, retryTimer = 0, pingTimer = 0, statusTimer = 0;
  var state = { server: !!server, connected: false, keeper: false };
  var status = { screen: "menu" }, statusSent = "";

  function raw(o) { if (ws && ws.readyState === 1) { ws.send(JSON.stringify(o)); return true; } return false; }
  function hello() { raw({ type: "hello", who: window.WHO.asked() ? window.WHO.get() : null }); statusSent = ""; sendStatus(); }
  function sendStatus() {
    var s = JSON.stringify(status);
    if (s === statusSent) return;
    if (raw({ type: "status", s: status })) statusSent = s;
  }
  /* Records wait until the teacher's machine is listening, then go a few at a time. */
  function flush() {
    if (!state.connected || !state.keeper) return;
    var ids = outbox(); if (!ids.length) return;
    var byId = {}; list().forEach(function (r) { byId[r.id] = r; });
    var gone = ids.filter(function (id) { return !byId[id]; });
    if (gone.length) set("bomb-outbox", ids.filter(function (id) { return byId[id]; }));
    ids.filter(function (id) { return byId[id]; }).slice(0, 20).forEach(function (id) { raw({ type: "record", record: byId[id] }); });
  }
  function connect() {
    clearTimeout(retryTimer);
    if (!server) return;
    var sock;
    try { sock = new WebSocket(server + "/ws?client=" + device); } catch (e) { return; }
    ws = sock;
    sock.onopen = function () {
      retry = 0; state.connected = true; hello(); emit("change");
      clearInterval(pingTimer); pingTimer = setInterval(function () { raw({ type: "ping" }); }, 25000);
    };
    sock.onmessage = function (e) {
      var m; try { m = JSON.parse(e.data); } catch (err) { return; }
      if (!m || typeof m.type !== "string") return;
      if (m.type === "keeper") { state.keeper = !!m.here; flush(); emit("change"); }
      if (m.type === "kept" && Array.isArray(m.ids)) {
        set("bomb-outbox", outbox().filter(function (id) { return m.ids.indexOf(id) < 0; }));
        emit("change"); flush();
      }
      if (m.type === "observer") emit("observer", m);
    };
    sock.onclose = function (e) {
      if (ws !== sock) return;
      ws = null; state.connected = false; state.keeper = false; clearInterval(pingTimer); emit("change");
      /* another tab on this device took the line: take it back only when this tab is looked at again */
      if (e && e.code === 4000) { replaced = true; return; }
      retry = Math.min(retry + 1, 5);
      retryTimer = setTimeout(connect, [0, 1000, 2000, 4000, 8000, 15000][retry]);
    };
    sock.onerror = function () {};
  }

  var replaced = false;
  function back() { if (replaced && !document.hidden) { replaced = false; connect(); } }
  document.addEventListener("visibilitychange", back); window.addEventListener("focus", back);

  window.RECORDS = {
    device: device,
    state: state,
    add: add,
    list: list,
    waiting: function () { return outbox().length; },
    dropWaiting: function () { return dropOn() ? dropOut().length : -1; },
    download: function () {
      var recs = list().filter(function (r) { return r.defuser || r.expert; });
      var me = window.WHO.get(), who = me && me.me ? "-" + me.me.classNo + "-" + me.me.seat : "";
      var file = { kind: "esl-bomb-squad-records", v: 1, device: device, exported: Date.now(), records: recs };
      var url = URL.createObjectURL(new Blob([JSON.stringify(file)], { type: "application/json" }));
      var a = document.createElement("a"); a.href = url; a.download = "bomb-squad-records-" + today() + who + "-" + device + ".json";
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      return recs.length;
    },
    /* Sent at most once a second; the clock alone does not send (the server counts down from the last report). */
    status: function (s) { status = s || { screen: "menu" }; clearTimeout(statusTimer); statusTimer = setTimeout(sendStatus, 300); },
    on: function (fn) { handlers.push(fn); return function () { handlers = handlers.filter(function (h) { return h !== fn; }); }; },
  };
  connect();
})();
