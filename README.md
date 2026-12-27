# Education

Twee leer-apps voor thuis, elk als eigen Netlify-site:

- `leesrijk/`: LeesRijk, dagelijkse leesoefening (Leesroute, 12 weken).
- `Rekenrijk/`: RekenRijk, rekenavonturen, Kangoeroe-oefening en rekenarena.

Elke speler heeft een code (Instellingen of het tandwieltje bij de speler). Met die code ziet elk apparaat dezelfde voortgang.
Dat loopt via `netlify/functions/sync.mjs` en Netlify Blobs. Zonder internet werken de apps gewoon door.

Na een wijziging: `python3 tools/refresh-offline.py` in de map van de app, zodat de offline-versie wordt bijgewerkt.

Spellen, elk ook een eigen Netlify-site (map `public/` gaat online):

- `boefje/`: Boefje op de vlucht, 3D-renspel met leervragen (https://boefje-op-de-vlucht.netlify.app). De scorelijst loopt via `netlify/functions/scores.mjs`.
- `kitahey/`: הכיתה של איתן, Hebreeuws rekenspel voor כיתה ה, met online synchronisatie en een volgpagina (`/#follow`).
- `emberbridge/`: Ember Bridge, 3D-legerspel (https://emberbridge.netlify.app). Alle balanswaarden staan in `public/config.js`.

De 3D-modellen komen uit `tools/models.py` (Blender, `pip install bpy`), uitvoeren vanuit de map van het spel.
