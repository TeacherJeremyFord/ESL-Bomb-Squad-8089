/* ESL Bomb Squad link relay (Cloudflare Worker + one Durable Object per room).

   Two devices join the same room by its 4-letter code: wss://<worker>/room/ABCD?client=<id>
   The relay doesn't know about the game. It passes every message from one device to the other and tells each
   device whether the other one is there ({type:"peers", other}). It stores nothing: when a device (re)joins, the
   other one hears "peers" and sends its hello and the bomb's state again. Which device is the Defuser and which
   is the Expert is decided in the game, so the players can swap roles without a new code.

   - At most two devices per room. A device that reconnects (same client id) takes its old place.
   - Only the game's own pages (and local addresses, for testing) may connect. */

const ALLOWED_ORIGINS = [/^https:\/\/teacherjeremyford\.github\.io$/, /^http:\/\/(localhost|127\.0\.0\.1|100\.\d+\.\d+\.\d+)(:\d+)?$/];
const CODE = /^[A-HJ-NP-Z]{4}$/; /* the game's alphabet: no I or O */
const MAX_MESSAGE = 8 * 1024;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/" || url.pathname === "/health") return new Response("ESL Bomb Squad link relay: ok\n");
    const m = /^\/room\/([A-Z]{4})$/.exec(url.pathname);
    if (!m || !CODE.test(m[1])) return new Response("not found", { status: 404 });
    const origin = request.headers.get("Origin") || "";
    if (!ALLOWED_ORIGINS.some((re) => re.test(origin))) return new Response("forbidden", { status: 403 });
    if (request.headers.get("Upgrade") !== "websocket") return new Response("expected a websocket", { status: 426 });
    if (!/^[a-z0-9]{6,32}$/.test(url.searchParams.get("client") || "")) return new Response("bad client id", { status: 400 });
    return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(request);
  },
};

export class Room {
  constructor(ctx) {
    this.ctx = ctx;
    /* keep-alive pings are answered without waking the room */
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('{"type":"ping"}', '{"type":"pong"}'));
  }

  /* open sockets only (a replaced or dropped one can linger in the list while it closes) */
  peers() {
    return this.ctx.getWebSockets().filter((ws) => ws.readyState === 1);
  }

  async fetch(request) {
    const client = new URL(request.url).searchParams.get("client");
    for (const ws of this.ctx.getWebSockets(client)) { try { ws.close(4000, "replaced"); } catch {} }
    const others = this.peers().filter((ws) => !this.ctx.getTags(ws).includes(client));
    const pair = new WebSocketPair();
    const theirs = pair[1];
    this.ctx.acceptWebSocket(theirs, [client]);
    /* a full room still accepts the socket, only to say "full": a refused upgrade looks like a network error */
    if (others.length >= 2) {
      theirs.send('{"type":"full"}');
      theirs.close(4001, "full");
    } else {
      this.broadcastPeers();
    }
    return new Response(null, { status: 101, webSocket: pair[0] });
  }

  broadcastPeers() {
    const live = this.peers();
    for (const ws of live) { try { ws.send(JSON.stringify({ type: "peers", other: live.length > 1 })); } catch {} }
  }

  async webSocketMessage(ws, text) {
    if (typeof text !== "string" || text.length > MAX_MESSAGE) return;
    if (text === '{"type":"ping"}') { ws.send('{"type":"pong"}'); return; }
    for (const other of this.peers()) if (other !== ws) { try { other.send(text); } catch {} }
  }

  async webSocketClose(ws) {
    try { ws.close(); } catch {}
    this.broadcastPeers();
  }

  async webSocketError(ws) {
    await this.webSocketClose(ws);
  }
}
