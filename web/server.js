/* Where the Bomb Squad server is (server/serve.mjs): it links two devices, shows the teacher who is playing, and
   passes each bomb's record on to the teacher's machine. It keeps nothing itself.
   When the game is served BY that server, the server sends its own copy of this file with its own address.
   This copy is what a plain file host (GitHub Pages) serves: put the server's address here once it is live,
   e.g. "wss://esl-bomb-squad.onrender.com". Empty = no server: the game plays as before, records stay on the device. */
window.BOMB_SERVER = window.BOMB_SERVER || "";
