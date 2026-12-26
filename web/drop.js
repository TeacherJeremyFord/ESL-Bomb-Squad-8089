/* Drive drop: how a device sends its bomb records to the teacher's Google Drive (records.js uses it).
   Each record is locked on the device before it leaves: a fresh AES key locks the record, and the teacher's public
   key (below) locks that AES key. Only the teacher's machine has the private key, so Drive, Google and anyone who
   finds the address only ever see locked data. The teacher's machine picks the files up (server/drop.mjs).

   BOMB_DROP.url  the teacher's Apps Script web app (tools/drive-drop/Code.gs), "" = no Drive drop
   BOMB_DROP.key  the teacher's public key (SPKI, base64), made by tools/drive-drop/setup.mjs

   Works in a browser on https (GitHub Pages) and in Node (the tests): it needs crypto.subtle. */
globalThis.BOMB_DROP = { url: "", key: "MIIBojANBgkqhkiG9w0BAQEFAAOCAY8AMIIBigKCAYEAvutdLWBE6nN79s4dThySy7ggjc8hoA0Snl3tWdMbL3DZkhkOWJhz3FlqOM1HtKct8fiJPE3iJT7O7ATJplzumzTgBTqoISUKA34w0xLkYWIeC4SMGXH4HPRwJdrlqQOrBff85KpW97G64xc43j5Bc0Y1Y6JBRnAF1247LfnKloJHX70ObIBn7NRCc1t8EiD078j61phA4w5q3slJD9WIx52sTjUC3JngYXkNYvyAcDzBmRaJkmC9IAM2ksrgvjTvunNHefihE6lwqFpt3ZP+lkasFcvXz1/kq+ScFwM50/PBnSWi1MPVfCR59Ja17PqWFfHy0FB8HGs1z/muzccKVtTZG4+phmGeKgFow7B0eEr3YrFgBKVzg7TxVPxsyacIxXsy1APhOknjqlYRs5R488yPFxSJOQiFcQ5yscKKSmaJVPrLP/d6TQ1lQx2Uu3l2z6V0/WQnWRLW2W6XV/ufpEXWwHv9NV44kzidotuOlYSb3P6y7sDm7wsnq4FVdyA/AgMBAAE=" };

(function (g) {
  var toB64 = function (buf) {
    var bytes = new Uint8Array(buf), s = "";
    for (var i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s);
  };
  var fromB64 = function (b) { var s = atob(b), out = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i); return out; };
  g.BombDrop = {
    /** Can this page lock records? (Not on plain http, where browsers hide crypto.subtle.) */
    ready: function () { return !!(g.crypto && g.crypto.subtle && g.BOMB_DROP && g.BOMB_DROP.url && g.BOMB_DROP.key); },
    /** obj -> { v: 1, k, iv, d } (base64): d is the record locked with AES-256-GCM, k that key locked with RSA-OAEP-256. */
    seal: async function (obj, spkiB64) {
      var subtle = g.crypto.subtle;
      var pub = await subtle.importKey("spki", fromB64(spkiB64), { name: "RSA-OAEP", hash: "SHA-256" }, false, ["encrypt"]);
      var aes = await subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt"]);
      var iv = g.crypto.getRandomValues(new Uint8Array(12));
      var d = await subtle.encrypt({ name: "AES-GCM", iv: iv }, aes, new TextEncoder().encode(JSON.stringify(obj)));
      var k = await subtle.encrypt({ name: "RSA-OAEP" }, pub, await subtle.exportKey("raw", aes));
      return { v: 1, k: toB64(k), iv: toB64(iv), d: toB64(d) };
    },
  };
})(globalThis);
