/* Notices when a student leaves the game: another tab, a minimized window or a sleeping screen ("hidden"), or the
   page still showing but another window has focus, such as one covering it or beside it ("blur").
   Short blips (a notification, a click on the address bar) don't count: a state is only reported once it has lasted
   2 s, and then the time away is counted from the moment it began. Focus moving into the page's own iframe is not
   "away". Plain-JS copy of ESL Taxi's src/core/away.ts (also in ESL Guess Who); keep them the same.
   Bomb Squad has no teacher view, so the log stays on this device (see AwayLog in index.html). */
(function () {
  function rawState() {
    if (document.hidden) return "hidden";
    if (!document.hasFocus() && !(document.activeElement instanceof HTMLIFrameElement)) return "blur";
    return "here";
  }

  function AwayWatcher(options) {
    options = options || {};
    var self = this;
    var graceMs = options.graceMs == null ? 2000 : options.graceMs;
    var handlers = [];
    var raw = "here", leftAt = 0, count = 0, ms = 0, longest = 0, graceTimer = 0;
    self.state = "here";

    function report(state) {
      self.state = state;
      var log = self.log();
      handlers.slice().forEach(function (h) { h(state, log); });
    }
    function check() {
      var now = rawState();
      if (now === raw) return;
      var wasHere = raw === "here";
      raw = now;
      if (now === "here") {
        clearTimeout(graceTimer); graceTimer = 0;
        if (self.state !== "here") {
          var away = Date.now() - leftAt;
          ms += away; longest = Math.max(longest, away);
          report("here");
        }
        return;
      }
      if (self.state !== "here") { report(now); return; } /* already away; only the kind changed */
      if (wasHere) leftAt = Date.now();
      if (!graceTimer) graceTimer = setTimeout(function () {
        graceTimer = 0;
        if (raw === "here") return;
        count++;
        report(raw);
      }, graceMs);
    }

    /* Counts so far, the time away right now included. */
    self.log = function () {
      var now = self.state === "here" ? 0 : Date.now() - leftAt;
      return { count: count, ms: ms + now, longestMs: Math.max(longest, now) };
    };
    /* Starts the counts again (a new game). */
    self.reset = function () {
      count = 0; ms = 0; longest = 0;
      if (self.state !== "here") { count = 1; leftAt = Date.now(); }
    };
    /* Returns a function that stops listening. */
    self.onChange = function (h) {
      handlers.push(h);
      return function () { var i = handlers.indexOf(h); if (i >= 0) handlers.splice(i, 1); };
    };

    document.addEventListener("visibilitychange", check);
    window.addEventListener("blur", check);
    window.addEventListener("focus", check);
    setInterval(check, 1000); /* blur/focus events are missed in a few cases (focus in and out of an iframe) */
    check();
  }

  window.AwayWatcher = AwayWatcher;
  /* One watcher for the page. */
  window.awayWatcher = new AwayWatcher();
  /* "1:05" for a time in ms. */
  window.awayTime = function (ms) {
    var s = Math.round(ms / 1000);
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  };
})();
