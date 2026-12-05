"""Zet een markdown-bestand met leesteksten (## Tekst N: titel) om naar school-<id>-teksten.js. Python 3.
Gebruik: python3 tools/school_md.py <bestand.md> <unit-id>"""
import json, re, sys
from pathlib import Path
src, uid = Path(sys.argv[1]).read_text(encoding='utf-8'), sys.argv[2]
texts = []
for m in re.finditer(r'^## Tekst (\d+): (.+?)\n(.*?)(?=^## |\Z)', src, re.S | re.M):
    body = m.group(3).strip()
    help_ = re.search(r'^\*Deze tekst helpt bij vraag (.+?)\.\*$', body, re.M)
    body = re.sub(r'^\*Deze tekst helpt bij vraag .+?\*$', '', body, flags=re.M).strip()
    texts.append({'n': int(m.group(1)), 'title': m.group(2).strip(), 'body': body, 'vragen': help_.group(1) if help_ else ''})
root = Path(__file__).resolve().parent.parent
out = root / f'school-{uid}-teksten.js'
out.write_text('/* Gemaakt door tools/school_md.py uit de leesteksten van papa. */\nwindow.LR_SCHOOL_TEXTS = window.LR_SCHOOL_TEXTS || {};\nwindow.LR_SCHOOL_TEXTS[' + json.dumps(uid) + '] = ' + json.dumps(texts, ensure_ascii=False, indent=1) + ';\n', encoding='utf-8')
print(f'{len(texts)} teksten naar {out.name}')
