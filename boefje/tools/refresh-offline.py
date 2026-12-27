"""Na een wijziging: python3 tools/refresh-offline.py, zodat de offline-versie wordt bijgewerkt."""
import hashlib, json, os, re
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public')
files = sorted(f for f in os.listdir(P) if f != 'sw.js')
h = hashlib.sha1(b''.join(open(os.path.join(P, f), 'rb').read() for f in files)).hexdigest()[:12]
sw = os.path.join(P, 'sw.js'); s = open(sw).read()
s = re.sub(r"CACHE='([a-z]+)-[0-9a-f]+'", lambda m: f"CACHE='{m[1]}-{h}'", s)
s = re.sub(r'FILES=\[.*?\]', 'FILES=' + json.dumps(['./'] + ['./' + f for f in files]), s)
open(sw, 'w').write(s); print('offline-versie', h)
