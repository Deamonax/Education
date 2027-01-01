# Kore
Reading trainer for people who speak Hebrew but read it slowly. Plain web app, no build step.

- `public/engine.js` logic (no screen code), `public/app.js` screens, `public/data.js` generated content.
- Content: edit `tools/content/*.txt`. `tools/nik.py` adds vowels (dicta-onnx model), `tools/gen.py` holds the hand-made corrections, compares every word with the written pronunciation and writes `data.js` (the paths at the top of the scripts point to the original work folder).
- Test: `node tools/tests/engine.js`. Before a deploy: `python3 tools/refresh-sw.py`.
- Progress is stored on the device and, under a random code, in Netlify Blobs.
- Word counts: hermitdave/FrequencyWords (OpenSubtitles 2018), CC BY-SA. Fonts: SIL OFL.
