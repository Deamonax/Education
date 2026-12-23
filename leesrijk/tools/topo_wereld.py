"""Maakt topo-europa.js en topo-wereld.js (School > Topografie, groep 7 en 8).
Gebruik: python3 tools/topo_wereld.py <map met Natural Earth 1:10m>. Bron: Natural Earth (publiek domein).
De Krim hoort hier bij Oekraïne, zoals in Nederlandse schoolatlassen."""
import json, math, sys
from pathlib import Path
from shapely.geometry import shape, box, Polygon, LineString, Point
from shapely.ops import unary_union, transform
G = Path(sys.argv[1]); OUT = Path(__file__).resolve().parent.parent
rd = lambda f: json.load(open(G / f))['features']
L = {f['properties']['NAME_NL']: shape(f['geometry']).buffer(0) for f in rd('ne_10m_admin_0_countries.geojson')}
krim = unary_union([shape(f['geometry']).buffer(0) for f in rd('ne_10m_admin_1_states_provinces.geojson') if f['properties'].get('name') in ('Crimea', 'Sevastopol')])
print('krim', round(krim.area, 2)); L['Oekraïne'] = L['Oekraïne'].union(krim.buffer(.01)); L['Rusland'] = L['Rusland'].difference(krim.buffer(.02))
RIV = {}
for f in rd('ne_10m_rivers_lake_centerlines.geojson'):
    if f['geometry']: RIV.setdefault(f['properties'].get('name'), []).append(shape(f['geometry']))
polys = lambda g: [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon' and not p.is_empty]
lines = lambda g: [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'LineString']
P = lambda *a: Polygon(a)
def alles(g): return unary_union([x for x in g])

def laea(lon0, lat0, k):
    f0, l0 = math.radians(lat0), math.radians(lon0)
    def f(lo, la):
        a, b = math.radians(la), math.radians(lo) - l0; q = math.sqrt(2 / max(1e-6, 1 + math.sin(f0) * math.sin(a) + math.cos(f0) * math.cos(a) * math.cos(b)))
        return k * q * math.cos(a) * math.sin(b), -k * q * (math.cos(f0) * math.sin(a) - math.sin(f0) * math.cos(a) * math.cos(b))
    return f
def eqe(k):   # Equal Earth
    A = (1.340264, -.081106, .000893, .003796); M = math.sqrt(3) / 2
    def f(lo, la):
        t = math.asin(M * math.sin(math.radians(la))); t2 = t * t; t6 = t2 ** 3
        return k * math.radians(lo) * math.cos(t) / (M * (A[0] + 3 * A[1] * t2 + t6 * (7 * A[2] + 9 * A[3] * t2))), -k * t * (A[0] + A[1] * t2 + t6 * (A[2] + A[3] * t2))
    return f
def maak(naam, var, pr, venster, blad, tol, mina, landen, vlakken, rivieren, steden, extra=()):
    ox, oy, w, h = blad
    xy = lambda lo, la: (pr(lo, la)[0] - ox, pr(lo, la)[1] - oy)
    kader = box(-w * .6, -h * .6, w * 1.6, h * 1.6)
    def pg(g): return transform(lambda x, y, z=None: tuple(zip(*[xy(a, b) for a, b in zip(x, y)])), g.segmentize(2))
    n1 = lambda v: '%g' % round(v, 1)
    ring = lambda r: 'M' + 'L'.join(n1(x) + ' ' + n1(y) for x, y in list(r.coords)[:-1]) + 'Z'
    def d(g, hou=False):
        ps = polys(g.buffer(0).intersection(kader).simplify(tol)); mx = max([p.area for p in ps] or [0])
        return ''.join(ring(p.exterior) + ''.join(ring(i) for i in p.interiors if Polygon(i).area > 3) for p in ps if p.area > mina or p.area == mx)
    A, C, R = {}, {}, {}; blk = box(0, 0, w, h)
    def mid(g): g = g.buffer(0).intersection(blk); b = max(polys(g), key=lambda p: p.area); c = b.centroid if b.contains(b.centroid) else b.representative_point(); return (round(c.x, 1), round(c.y, 1))
    for n in landen:
        g = pg(L[n].intersection(venster)); A[n] = d(g); C[n] = mid(g)
    for n, g in vlakken.items():
        g = pg(g.intersection(venster)); A[n] = d(g); C[n] = mid(g)
    for n, bron in rivieren.items():
        ls = [LineString([xy(*c[:2]) for c in l.coords]).simplify(tol * .7) for b in bron for g in RIV.get(b, []) for l in lines(g.intersection(venster))]
        assert ls, n; R[n] = ''.join('M' + 'L'.join(n1(x) + ' ' + n1(y) for x, y in l.coords) for l in ls); m = max([k for l in ls for k in lines(l.intersection(blk))], key=lambda l: l.length).interpolate(.5, normalized=True); C[n] = (round(m.x, 1), round(m.y, 1))
    D = {n: tuple(round(v, 1) for v in xy(*c)) for n, c in steden.items()}
    rest = pg(unary_union([g for n, g in L.items() if n not in landen and n != 'Antarctica']).intersection(venster))
    out = dict(w=w, h=h, buren=d(rest) or 'M0 0Z', land='', A=A, R=R, D=D, C=C)
    p = OUT / naam; p.write_text('/* Gemaakt door tools/topo_wereld.py. Kaartdata: Natural Earth (publiek domein). */\nwindow.%s = ' % var + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
    print(naam, p.stat().st_size // 1024, 'KB', len(A), len(D), {k: v for k, v in D.items() if not (0 < v[0] < w and 0 < v[1] < h)}, [k for k, v in C.items() if not (0 < v[0] < w and 0 < v[1] < h)])

# ---------- Europa
land = unary_union([g.simplify(.02) for g in L.values()])
zee = lambda pol: pol.difference(land)
EU = 'Nederland,België,Luxemburg,Duitsland,Frankrijk,Verenigd Koninkrijk,Ierland,Zwitserland,Oostenrijk,Denemarken,Noorwegen,Zweden,Finland,IJsland,Estland,Letland,Litouwen,Spanje,Portugal,Italië,Griekenland,Kroatië,Slovenië,Servië,Albanië,Turkije,Polen,Tsjechië,Slowakije,Hongarije,Roemenië,Bulgarije,Oekraïne,Belarus,Rusland'.split(',')
NM = {'Belarus': next(k for k in L if k in ('Belarus', 'Wit-Rusland'))}
for a, b in NM.items(): L[a] = L.pop(b) if a != b else L[a]
f = laea(14, 53, 850); x0, y1 = min(f(-24.5, 64)[0], f(-9.6, 37)[0]) - 14, f(24, 34.2)[1]; y0 = f(26, 71.8)[1]; x1 = f(42, 56)[0]
maak('topo-europa.js', 'LR_TOPO_EUROPA', f, box(-32, 25, 68, 82), (x0, y0, round(x1 - x0, 1), round(y1 - y0, 1)), .8, 1.8, EU, {
    'Noordzee': zee(P((-1.5, 51.2), (-3, 58.6), (-1, 61), (5, 61), (6, 58), (8.5, 57.2), (8.7, 53.4), (4, 51.2), (1.6, 50.9))),
    'Oostzee': zee(P((9.6, 54), (12.6, 56), (14.2, 55.4), (16.5, 57), (17, 60), (17, 63), (21, 65.9), (25.8, 65.9), (21.5, 61), (30.3, 60), (28, 59.2), (24, 58), (21.3, 55), (19.5, 54.2), (14, 53.6))),
    'Middellandse Zee': zee(P((-5.6, 35.9), (-1, 38), (3.5, 43.5), (8.9, 44.5), (15, 38.3), (12.2, 45.6), (13.8, 45.7), (20, 40), (23, 40.8), (26.2, 39.5), (28, 36.5), (36.3, 36.9), (36, 31), (20, 30), (10, 33), (10, 37), (-2, 35))),
    'Zwarte Zee': zee(P((27.4, 42), (28.5, 44.5), (31, 46.7), (33.5, 46.1), (36.6, 45.3), (39, 44.2), (41.8, 42), (41.5, 41), (36, 41), (31, 41), (29, 41.2))),
    'Atlantische Oceaan': zee(P((-30, 27), (-30, 62), (-8, 62), (-6.5, 58), (-10, 54), (-9, 51), (-4.8, 48.3), (-1.3, 46.5), (-1.3, 43.3), (-9, 43.4), (-8.8, 37), (-6, 36), (-9, 32), (-12, 27))),
    'Alpen': P((5.8, 44.2), (6.3, 46), (8, 46.9), (10.5, 47.5), (13, 47.7), (15.6, 47.6), (14, 46.4), (11, 45.9), (8.2, 45.9), (7.2, 44.1)).buffer(-.2).buffer(.35),
    'Pyreneeën': P((-1.7, 43.2), (0.5, 42.95), (2.6, 42.6), (2.5, 42.2), (0.6, 42.4), (-1.5, 42.8)).buffer(.12)},
    {'Rijn': ['Rhein', 'Rhine'], 'Donau': ['Donau', 'Danube'], 'Wolga': ['Volga']},
    {'Amsterdam': (4.9, 52.37), 'Brussel': (4.35, 50.85), 'Berlijn': (13.4, 52.52), 'Parijs': (2.35, 48.86), 'Londen': (-.13, 51.51), 'Dublin': (-6.26, 53.35), 'Bern': (7.45, 46.95), 'Wenen': (16.37, 48.21), 'Kopenhagen': (12.57, 55.68), 'Oslo': (10.75, 59.91), 'Stockholm': (18.07, 59.33), 'Helsinki': (24.94, 60.17), 'Reykjavik': (-21.9, 64.15), 'Madrid': (-3.7, 40.42), 'Lissabon': (-9.14, 38.72), 'Rome': (12.5, 41.9), 'Athene': (23.73, 37.98), 'Belgrado': (20.46, 44.8), 'Zagreb': (15.98, 45.81), 'Ankara': (32.86, 39.93), 'Istanbul': (28.98, 41.01), 'Warschau': (21.01, 52.23), 'Praag': (14.42, 50.09), 'Boedapest': (19.04, 47.5), 'Boekarest': (26.1, 44.43), 'Sofia': (23.32, 42.7), 'Kiev': (30.52, 50.45), 'Minsk': (27.56, 53.9), 'Moskou': (37.62, 55.76)})
# ---------- wereld
cont = {}
for q in rd('ne_10m_admin_0_countries.geojson'): cont.setdefault(q['properties']['CONTINENT'], []).append(shape(q['geometry']).buffer(0).simplify(.15))
rus = [shape(q['geometry']).buffer(0).simplify(.15) for q in rd('ne_10m_admin_0_countries.geojson') if q['properties']['ADMIN'] == 'Russia'][0]
oeral = P((60, 90), (60, 50), (30, 30), (-30, 30), (-30, 90)); eur = unary_union(cont['Europe']).difference(rus).union(rus.intersection(oeral)); eur = eur.intersection(box(-30, 34, 70, 82))
azi = unary_union(cont['Asia']).union(rus.difference(oeral)); V = box(-180, -57, 180, 84)
fijn = lambda g: g.buffer(.25).buffer(-.25)
W = 'Verenigde Staten,Canada,Mexico,Cuba,Brazilië,Argentinië,Chili,Peru,Colombia,Suriname,Marokko,Algerije,Egypte,Nigeria,Ghana,Ethiopië,Kenia,Zuid-Afrika,Congo-Kinshasa,China,India,Indonesië,Japan,Pakistan,Iran,Irak,Saoedi-Arabië,Thailand,Vietnam,Turkije,Rusland,Australië,Nieuw-Zeeland'.split(',')
for want, alt in (('Verenigde Staten', 'Verenigde Staten van Amerika'), ('China', 'Volksrepubliek China'), ('Saoedi-Arabië', 'Saudi-Arabië'), ('Congo-Kinshasa', 'Congo-Kinshasa')):
    if want not in L: L[want] = L.pop(next(k for k in L if k == alt or (want == 'Congo-Kinshasa' and 'Democratische' in k)))
print('mist', [n for n in W + EU if n not in L])
g = eqe(185); x0, x1 = g(-172, 5)[0], g(180, -8)[0]; y0, y1 = g(0, 80)[1], g(0, -56.5)[1]
maak('topo-wereld.js', 'LR_TOPO_WERELD', g, V, (x0, y0, round(x1 - x0, 1), round(y1 - y0, 1)), .7, 1.2, W, {
    'Europa': fijn(eur), 'Azië': fijn(azi), 'Afrika': fijn(unary_union(cont['Africa'])), 'Noord-Amerika': fijn(unary_union(cont['North America'])), 'Zuid-Amerika': fijn(unary_union(cont['South America'])), 'Oceanië': fijn(unary_union(cont['Oceania']).intersection(box(110, -50, 180, 5))),
    'Grote Oceaan': P((-180, 55), (-140, 55), (-122, 38), (-105, 18), (-85, 8), (-80, -5), (-75, -20), (-76, -56), (-180, -56)).difference(land.buffer(.6)),
    'Atlantische Oceaan': P((-65, 42), (-45, 52), (-15, 55), (-12, 40), (-20, 15), (-10, 3), (8, -2), (12, -20), (18, -36), (15, -56), (-60, -56), (-50, -30), (-33, -8), (-48, 5), (-60, 15), (-75, 28)).difference(land.buffer(.6)),
    'Indische Oceaan': P((45, 10), (60, 20), (78, 6), (92, 12), (97, 3), (105, -8), (114, -20), (115, -36), (118, -56), (30, -56), (32, -32), (42, -14)).difference(land.buffer(.6)),
    'Sahara': P((-14, 26), (-5, 31), (10, 32), (25, 30), (32, 29), (35, 20), (25, 16), (5, 16), (-14, 17)).buffer(-1).buffer(1.5).intersection(unary_union(cont['Africa'])),
    'Himalaya': P((74, 35.5), (80, 32.5), (88, 28.8), (95, 29.3), (95, 27.8), (88, 27.2), (80, 29.6), (74, 33.2)).buffer(.4),
    'Andes': P((-78, 8), (-74, 6), (-77, -3), (-73, -12), (-66, -18), (-68, -33), (-71, -50), (-74, -50), (-71.5, -30), (-70.5, -18), (-77, -11), (-80.5, -4)).buffer(.4)},
    {'Nijl': ['Nile', 'El Bahr el Abyad', 'Bahr el Jebel', 'White Nile'], 'Amazone': ['Amazonas'], 'Mississippi': ['Mississippi']},
    {'New York': (-74, 40.7), 'Washington': (-77.04, 38.9), 'Los Angeles': (-118.2, 34.05), 'Mexico-Stad': (-99.1, 19.4), 'Rio de Janeiro': (-43.2, -22.9), 'Buenos Aires': (-58.4, -34.6), 'Paramaribo': (-55.2, 5.85), 'Caïro': (31.24, 30.04), 'Kaapstad': (18.42, -33.9), 'Nairobi': (36.8, -1.3), 'Rabat': (-6.85, 34.0), 'Peking': (116.4, 39.9), 'Tokio': (139.7, 35.7), 'New Delhi': (77.2, 28.6), 'Jakarta': (106.8, -6.2), 'Bangkok': (100.5, 13.75), 'Bagdad': (44.4, 33.3), 'Teheran': (51.4, 35.7), 'Moskou': (37.6, 55.75), 'Sydney': (151.2, -33.9), 'Canberra': (149.1, -35.3)})
