"""Analyseer een LeesRijk-opname (Claude-kant, niet in de app): Whisper met woordtijden, uitlijnen op de verwachte tekst,
foutsoorten (vervangen, overgeslagen, toegevoegd), aarzelingen en goede woorden per minuut.
Gebruik: python3 analyse.py <audio> <leesrijk.txt of tekstbestand> [--model small]"""
import re, sys, json, difflib, subprocess
import numpy as np
from faster_whisper import WhisperModel

def expected_from_txt(path):
    t = open(path, encoding='utf-8').read()
    m = re.search(r'TEKST OF WOORDRIJ[^\n]*:\n(.*?)\n\n', t, re.S)
    if m:  # LeesRijk-export: "1. woord" per regel
        return [re.sub(r'^\d+\.\s*', '', l).strip() for l in m.group(1).splitlines() if l.strip()]
    return t.split()

def split_glued(heard, exp):
    """Whisper plakt snel gelezen losse woorden soms aan elkaar ("verzieboot"). Knip ze terug in woorden uit de woordrij;
    wat overblijft, blijft staan (zo blijft een fout als 'boot' voor 'bot' zichtbaar)."""
    vocab = sorted({norm(e) for e in exp if len(norm(e)) >= 2}, key=len, reverse=True); out = []
    for w, a, b, p in heard:
        t = norm(w)
        if len(t) < 6 or t in vocab: out.append((w, a, b, p)); continue
        parts, rest = [], t
        while rest:
            hit = next((v for v in vocab if rest.startswith(v) and len(rest) - len(v) != 1), None)
            if not hit: parts.append(rest); break
            parts.append(hit); rest = rest[len(hit):]
        if len(parts) == 1: out.append((w, a, b, p)); continue
        step = (b - a) / len(parts)
        out += [(x, a + i * step, a + (i + 1) * step, p) for i, x in enumerate(parts)]
    return out

def norm(w): return re.sub(r'[^a-zà-ÿ0-9]', '', w.lower())

def load(audio):
    # via ffmpeg: werkt voor webm, m4a, wav, ogg
    raw = subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-i', audio, '-f', 's16le', '-ac', '1', '-ar', '16000', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0

def run(audio, exp, model='small'):
    m = WhisperModel(model, device='cpu', compute_type='int8')
    audio = load(audio)
    # geen tekst als prompt: dan "verbetert" het model het kind minder naar de verwachte tekst
    segs, info = m.transcribe(audio, language='nl', word_timestamps=True, condition_on_previous_text=False, vad_filter=False, beam_size=5)
    heard = [(w.word.strip(), w.start, w.end, w.probability) for s in segs for w in s.words]
    heard = split_glued(heard, exp)
    E, H = [norm(x) for x in exp], [norm(h[0]) for h in heard]
    sm = difflib.SequenceMatcher(a=E, b=H, autojunk=False)
    rows = []
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == 'equal':
            for k in range(i2 - i1): rows.append(('goed', exp[i1 + k], heard[j1 + k]))
        elif tag == 'replace':
            n = max(i2 - i1, j2 - j1)
            for k in range(n):
                e = exp[i1 + k] if i1 + k < i2 else None; h = heard[j1 + k] if j1 + k < j2 else None
                rows.append(('vervangen' if e and h else 'overgeslagen' if e else 'toegevoegd', e, h))
        elif tag == 'delete':
            for k in range(i1, i2): rows.append(('overgeslagen', exp[k], None))
        elif tag == 'insert':
            for k in range(j1, j2): rows.append(('toegevoegd', None, heard[k]))
    # waar stopte ze: laatste verwachte woord dat gehoord werd
    last = max([i for i, r in enumerate([r for r in rows if r[1] is not None]) if r[0] in ('goed', 'vervangen')] or [-1])
    pauses, prev = [], None
    for h in heard:
        if prev is not None and h[1] - prev[2] >= 2.0: pauses.append((prev[0], h[0], round(h[1] - prev[2], 1)))
        prev = h
    dur = heard[-1][2] - heard[0][1] if heard else 0
    good = sum(1 for r in rows if r[0] == 'goed')
    return dict(heard=' '.join(h[0] for h in heard), rows=rows, last=last, pauses=pauses, secs=round(dur, 1),
                good=good, cwpm=round(good / (dur / 60)) if dur > 5 else None,
                lowconf=[(h[0], round(h[3], 2)) for h in heard if h[3] < .5])

if __name__ == '__main__':
    audio, txt = sys.argv[1], sys.argv[2]
    model = sys.argv[sys.argv.index('--model') + 1] if '--model' in sys.argv else 'small'
    r = run(audio, expected_from_txt(txt), model)
    print('GEHOORD:', r['heard'])
    print('\nNIET GOED (verwacht -> gehoord):')
    for tag, e, h in r['rows']:
        if tag != 'goed': print(f"  {tag:12s} {e or '-':15s} -> {h[0] if h else '-'}" + (f"  ({h[1]:.1f}s, zekerheid {h[3]:.2f})" if h else ''))
    print('\nPAUZES >= 2 s:', r['pauses'] or 'geen')
    print('Onzeker gehoord (<0.5):', r['lowconf'] or 'geen')
    print(f"\nTot ongeveer woord {r['last'] + 1} gelezen · {r['good']} goed · {r['secs']} s spreektijd · {r['cwpm']} goede woorden per minuut")
