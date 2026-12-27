"""Neemt de puzzels van RekenRijk over in LeesRijk (rekenpuzzels.js en rekenpuzzels.css). Draai dit na een wijziging in ../Rekenrijk/puzzles.*"""
import re
from pathlib import Path
W = Path(__file__).resolve().parent.parent; R = W.parent / 'Rekenrijk'
s = (R / 'puzzles.mjs').read_text()
namen = re.findall(r'^export (?:const|function) (\w+)', s, re.M)
assert 'import ' not in s.split('*/', 1)[1][:200]
s = re.sub(r'^export (const|function) ', r'\1 ', s, flags=re.M); assert not re.search(r'^export', s, re.M)
(W / 'rekenpuzzels.js').write_text('/* Gemaakt door tools/puzzels.py uit Rekenrijk/puzzles.mjs. Niet hier aanpassen. */\nwindow.LR_PZ = (function () {\n\'use strict\';\n' + s + '\nreturn { ' + ', '.join(namen) + ' };\n})();\n')
k = (R / 'coach.mjs').read_text(); kn = re.findall(r'^export (?:const|function) (\w+)', k, re.M)
k = re.sub(r"^import .*?;\n", "const { fmtN: F, euro, MIN } = window.LR_PZ;\n", k, flags=re.M); k = re.sub(r'^export (const|function) ', r'\1 ', k, flags=re.M); assert 'import ' not in k and not re.search(r'^export', k, re.M)
(W / 'rekencoach.js').write_text('/* Gemaakt door tools/puzzels.py uit Rekenrijk/coach.mjs. Niet hier aanpassen. */\nwindow.LR_COACH = (function () {\n\'use strict\';\n' + k + '\nreturn { ' + ', '.join(kn) + ' };\n})();\n')
c = re.sub(r'/\*.*?\*/', '', (R / 'puzzles.css').read_text(), flags=re.S)
def blok(t):
    out, i = '', 0
    while i < len(t):
        j = t.find('{', i)
        if j < 0: break
        kop = t[i:j].strip(); d, k = 1, j + 1
        while d: d += {'{': 1, '}': -1}.get(t[k], 0); k += 1
        inh = t[j + 1:k - 1]; i = k
        if kop.startswith('@media') or kop.startswith('@supports'): out += kop + '{' + blok(inh) + '}\n'
        elif kop.startswith('@'): out += kop + '{' + inh + '}\n'
        elif kop == ':root': out += '.lrpz{' + inh + '}\n'
        else: out += ','.join('.lrpz ' + x.strip() for x in re.split(r',(?![^(]*\))', kop)) + '{' + inh + '}\n'
    return out
(W / 'rekenpuzzels.css').write_text('/* Gemaakt door tools/puzzels.py uit Rekenrijk/puzzles.css. Niet hier aanpassen. */\n' + blok(c))
print(len(namen), 'functies')
