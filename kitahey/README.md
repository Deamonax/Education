# הכיתה של איתן (kitahey)

Hebrew math game for כיתה ה. Site: Netlify, folder `kitahey/`, publishes `public/`, function in `netlify/functions`.

- `public/core.js` helpers and drawings, `art.js` characters, `mod/*.js` content per topic, `key.js` answers for the parents, `app.js` engine and screens.
- New topic or subject: see `MODULES.md` (Hebrew). Add a file in `public/mod/` and one line in `public/index.html` (and in `tools/build-standalone.py`).
- After every change: `python3 tools/refresh-sw.py`, so phones pick up the new version.
- `python3 tools/build-standalone.py` makes `kita-hey-math.html`, a single file without sync.
- Never rename a topic `id`: stars are stored under it.
- Progress syncs under a random code (`/api/sync`, Netlify Blobs, store `progress`). The parent code stays on the device.
- A sync code is made as soon as a child taps start. `/#follow-CODE` opens the read-only follow page for that child.
