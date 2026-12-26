/* Linked play: two devices, one bomb. The Defuser's device makes a 4-letter code; the Expert types it in.
   Messages go through the Bomb Squad server (server/serve.mjs), which only passes them between the two devices.
   The relay keeps nothing, so whenever the other device (re)joins, this one says hello again and the game resends
   the bomb's state (see onChange "peer" in index.html).

   window.LINK
     .state          {code, role:"bomb"|"expert"|null, status, other}
                     status: "off" | "connecting" | "linked" (the other device is here) | "waiting" (it isn't)
                             | "full" (two devices already use this code) | "offline" (the relay can't be reached)
     .host()         this device has the bomb: make a new code
     .join(code)     this device has the manual: join a code
     .leave()        unlink
     .swap()         both devices swap roles (sends "swap"; the other device swaps too)
     .send(type, data)
     .on(fn)         fn(event, data): "change" (state changed), "peer" (the other device just arrived),
                     or a message type from the other device ("hello", "state", "away", "swap"...). Returns an "off" function.
     .available      false when no relay address is set (the link button is hidden)

   The code and role are kept for this tab (sessionStorage), so a reload joins the same room again. */
(function () {
  /* The live server (web/server.js names it). A page can use another one with ?relay=ws://localhost:8787 (for testing). */
  var RELAY_URL = window.BOMB_SERVER || "";
  var param = new URLSearchParams(location.search).get("relay");
  var relay = (param || RELAY_URL).replace(/\/+$/, "");

  var ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ"; /* no I or O: they look like 1 and 0 */
  var KEY = "eslbomb-link";
  var handlers = [];
  var ws = null, retry = 0, retryTimer = 0, pingTimer = 0, offlineTimer = 0;
  var state = { code: null, role: null, status: "off", other: false };

  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { return null; } }
  var clientId = ss("eslbomb-client");
  if (!clientId) { clientId = Math.random().toString(36).slice(2, 12).padEnd(8, "x"); ss("eslbomb-client", clientId); }

  function emit(ev, data) { handlers.slice().forEach(function (h) { try { h(ev, data); } catch (e) { console.error(e); } }); }
  function set(patch) { for (var k in patch) state[k] = patch[k]; emit("change", state); }
  function save() { ss(KEY, state.code ? JSON.stringify({ code: state.code, role: state.role }) : null); }
  function newCode() { var c = ""; for (var i = 0; i < 4; i++) c += ALPHABET[Math.floor(Math.random() * ALPHABET.length)]; return c; }
  function raw(obj) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(obj)); }
  function hello() { raw({ type: "hello", role: state.role, manualCode: window.LINK.manualCode || null, who: window.WHO && window.WHO.asked() && window.WHO.get() ? window.WHO.get().me : null }); }

  function stop() {
    clearTimeout(retryTimer); clearInterval(pingTimer); clearTimeout(offlineTimer);
    if (ws) { ws.onopen = ws.onclose = ws.onmessage = ws.onerror = null; try { ws.close(); } catch (e) {} ws = null; }
  }

  function connect() {
    stop();
    if (!state.code || !relay) return;
    if (state.status !== "linked" && state.status !== "waiting") set({ status: "connecting" });
    /* if it hasn't opened in 8 s, say so (it keeps trying) */
    offlineTimer = setTimeout(function () { if (!ws || ws.readyState !== 1) set({ status: "offline", other: false }); }, 8000);
    var sock;
    try { sock = new WebSocket(relay + "/room/" + state.code + "?client=" + clientId); } catch (e) { set({ status: "offline" }); return; }
    ws = sock;
    sock.onopen = function () {
      retry = 0; clearTimeout(offlineTimer);
      set({ status: "waiting", other: false });
      hello();
      pingTimer = setInterval(function () { raw({ type: "ping" }); }, 25000);
    };
    sock.onmessage = function (e) {
      var msg; try { msg = JSON.parse(e.data); } catch (err) { return; }
      if (!msg || typeof msg.type !== "string" || msg.type === "pong") return;
      if (msg.type === "full") { stop(); set({ status: "full", other: false }); return; }
      if (msg.type === "peers") {
        var was = state.other;
        set({ status: msg.other ? "linked" : "waiting", other: !!msg.other });
        if (msg.other && !was) { hello(); emit("peer"); }
        return;
      }
      if (msg.type === "hello") {
        /* two devices both said "bomb" for a new code: the code was already in use, so the host takes a new one */
        if (msg.role === "bomb" && state.role === "bomb" && !state.everLinked) { state.code = newCode(); save(); connect(); return; }
        state.everLinked = true;
        state.otherManualCode = msg.manualCode || null;
        state.otherRole = msg.role || null;
        state.otherWho = window.WHO ? window.WHO.clean(msg.who) : null; /* who the other player is, for the bomb's record */
        emit("change", state);
      }
      if (msg.type === "swap") { state.role = state.role === "bomb" ? "expert" : "bomb"; save(); emit("change", state); }
      emit(msg.type, msg);
    };
    sock.onclose = function () {
      if (ws !== sock) return;
      clearInterval(pingTimer); ws = null;
      if (!state.code || state.status === "full") return;
      if (state.status === "linked") set({ status: "waiting", other: false });
      retry = Math.min(retry + 1, 5);
      retryTimer = setTimeout(connect, [0, 1000, 2000, 4000, 8000, 10000][retry]);
    };
    sock.onerror = function () {};
  }

  window.LINK = {
    available: !!relay,
    state: state,
    manualCode: null, /* set by the game, so the two devices can check they run the same version */
    hello: hello,
    host: function (code) { state.everLinked = false; state.otherManualCode = null; set({ code: code || newCode(), role: "bomb", status: "connecting", other: false }); save(); connect(); },
    join: function (code) {
      code = String(code || "").toUpperCase().replace(/[^A-Z]/g, "");
      if (code.length !== 4) return false;
      state.everLinked = false; state.otherManualCode = null;
      set({ code: code, role: "expert", status: "connecting", other: false }); save(); connect(); return true;
    },
    leave: function () { stop(); state.everLinked = false; state.otherManualCode = null; state.otherWho = null; set({ code: null, role: null, status: "off", other: false }); save(); },
    swap: function () { if (!state.other) return; raw({ type: "swap" }); state.role = state.role === "bomb" ? "expert" : "bomb"; save(); emit("change", state); emit("swapped"); },
    send: function (type, data) { var o = { type: type }; for (var k in data || {}) o[k] = data[k]; raw(o); },
    on: function (fn) { handlers.push(fn); return function () { handlers = handlers.filter(function (h) { return h !== fn; }); }; },
    validCode: function (c) { return new RegExp("^[" + ALPHABET + "]{4}$").test(c); },
  };

  /* after a reload, join the same room again */
  try {
    var saved = JSON.parse(ss(KEY) || "null");
    if (saved && saved.code && relay) { state.code = saved.code; state.role = saved.role; state.everLinked = true; connect(); }
  } catch (e) {}
})();
