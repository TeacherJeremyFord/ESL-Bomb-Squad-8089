# Link relay

> Replaced 2026-12-25 by the Bomb Squad server (`server/serve.mjs`, see `server/README.md`), which does the same
> at `/room/ABCD`. This Cloudflare version is kept for reference only.

Lets two devices play one bomb together ("linked play"): the Defuser's device shows a 4-letter code, the Expert
types it in, and from then on the Expert's manual follows the bomb (its modules, the timer, strikes, solved
modules). The Expert still never sees the bomb itself: no serial number, color, batteries or sticker.

It is a Cloudflare Worker with one Durable Object per room code (free plan). The relay only passes messages
between the two devices; all the game logic is in `web/link.js` and `web/index.html`.

```
cd relay
npx wrangler login          # once
npx wrangler dev            # local test on http://localhost:8787 (open the game with ?relay=ws://localhost:8787)
npx wrangler deploy         # live; the workers.dev address it prints goes in RELAY_URL in web/link.js
```

If the relay can't be reached, nothing breaks: the game plays unlinked, as before.
