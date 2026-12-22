"""Maakt topo-kaart.js (kaart van Nederland voor School > Topografie).
Gebruik: python3 tools/topo_kaart.py <map met brondata>
Bron: provincies (click_that_hood, MIT), Natural Earth 1:10m (publiek domein), plaatsen: cities.json (GeoNames, CC BY 4.0)."""
import json, math, sys
from pathlib import Path
from shapely.geometry import shape, box, Polygon, LineString, MultiPolygon, Point
from shapely.ops import unary_union
G = Path(sys.argv[1]); OUT = Path(__file__).resolve().parent.parent / 'topo-kaart.js'
L0, B1, K = 3.1, 53.68, 230.0; CX = math.cos(math.radians(52.2)) * K
xy = lambda lon, lat: (round((lon - L0) * CX, 1), round((B1 - lat) * K, 1))
P = lambda *pts: Polygon(pts)
def polys(g): return [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon' and not p.is_empty]
def ring(r): return 'M' + 'L'.join('%g %g' % xy(*c[:2]) for c in list(r.coords)[:-1]) + 'Z'
def dpoly(g, tol=.0022, mina=.00004):
    return ''.join(ring(p.exterior) + ''.join(ring(i) for i in p.interiors if Polygon(i).area > .0004) for p in polys(g.simplify(tol)) if p.area > mina)
def dline(pts): return 'M' + 'L'.join('%g %g' % xy(*c[:2]) for c in pts)

prov = {f['properties']['name']: shape(f['geometry']).buffer(0) for f in json.load(open(G / 'the-netherlands.geojson'))['features']}
land = unary_union(list(prov.values())).buffer(.0004)
view = box(0.5, 49.6, 10.5, 54.6)   # ruimer dan het kaartblad, zodat de randen altijd gevuld zijn
buren = unary_union([shape(f['geometry']).buffer(0) for f in json.load(open(G / 'ne_10m_admin_0_countries.geojson'))['features'] if f['properties']['ADMIN'] in ('Germany', 'Belgium', 'France', 'Luxembourg', 'United Kingdom', 'Denmark')]).intersection(view).buffer(.012).difference(land)

A = {}   # vlakken
for n, g in prov.items(): A[n] = g
def island(pr, lon, lat): return min(polys(prov[pr]), key=lambda p: p.distance(Point(lon, lat)))
A['Texel'] = island('Noord-Holland', 4.80, 53.07); A['Vlieland'] = island('Friesland', 5.02, 53.27)
A['Terschelling'] = island('Friesland', 5.32, 53.40); A['Ameland'] = island('Friesland', 5.75, 53.45)
A['Schiermonnikoog'] = island('Friesland', 6.18, 53.48)
A['Waddenzee'] = P((4.72, 52.95), (4.80, 53.05), (4.86, 53.17), (4.95, 53.245), (5.08, 53.30), (5.2, 53.37), (5.5, 53.435), (5.65, 53.44), (5.95, 53.455), (6.12, 53.475), (6.3, 53.49), (6.55, 53.54), (6.9, 53.5), (6.98, 53.42), (6.9, 53.3), (6.2, 53.25), (5.5, 53.15), (5.40, 53.05), (5.33, 53.073), (5.12, 52.965), (5.035, 52.935), (4.9, 52.86), (4.78, 52.93)).difference(land).difference(buren)
A['IJsselmeer'] = P((5.035, 52.935), (5.12, 52.965), (5.33, 53.073), (5.55, 53.05), (5.9, 52.83), (5.75, 52.78), (5.73, 52.6), (5.62, 52.57), (5.47, 52.51), (5.443, 52.53), (5.452, 52.589), (5.405, 52.638), (5.359, 52.669), (5.29, 52.70), (5.2, 52.70), (4.95, 52.76), (4.95, 52.92)).difference(land)
A['Markermeer'] = P((5.29, 52.70), (5.359, 52.669), (5.405, 52.638), (5.452, 52.589), (5.443, 52.53), (5.45, 52.50), (5.3, 52.4), (5.13, 52.33), (4.95, 52.35), (4.93, 52.6), (5.05, 52.70)).difference(land)
A['Oosterschelde'] = P((3.66, 51.66), (3.70, 51.59), (3.95, 51.53), (4.05, 51.40), (4.23, 51.42), (4.24, 51.60), (4.17, 51.68), (4.0, 51.63), (3.8, 51.70)).difference(land)
A['Westerschelde'] = P((3.52, 51.45), (3.55, 51.38), (3.8, 51.30), (4.0, 51.34), (4.24, 51.33), (4.26, 51.40), (4.0, 51.43), (3.8, 51.45)).difference(land)
A['Zeeuws-Vlaanderen'] = unary_union([p for p in polys(prov['Zeeland']) if p.centroid.y < 51.36])
A['Haarlemmermeer'] = P((4.61, 52.36), (4.72, 52.385), (4.80, 52.33), (4.79, 52.27), (4.70, 52.22), (4.62, 52.20), (4.56, 52.23), (4.59, 52.30)).buffer(-.025).buffer(.025, 8).intersection(land)
A['Twente'] = P((6.38, 52.42), (6.62, 52.49), (6.80, 52.55), (7.1, 52.45), (7.1, 52.2), (6.75, 52.08), (6.5, 52.17), (6.40, 52.27)).buffer(-.07).buffer(.07, 8).intersection(prov['Overijssel'])
A['Veluwe'] = P((5.62, 51.995), (5.88, 52.0), (6.03, 52.03), (6.07, 52.16), (6.03, 52.30), (6.02, 52.42), (5.86, 52.46), (5.70, 52.38), (5.57, 52.27), (5.62, 52.12)).buffer(-.12).buffer(.12, 8).intersection(prov['Gelderland'])
A['Randstad'] = P((4.02, 51.96), (4.25, 51.86), (4.72, 51.77), (4.95, 51.90), (5.2, 52.03), (5.43, 52.13), (5.42, 52.22), (5.3, 52.40), (5.05, 52.46), (4.80, 52.50), (4.58, 52.48), (4.48, 52.30), (4.25, 52.10)).buffer(-.12).buffer(.14, 8).intersection(land)
A['Rijnmond'] = P((4.0, 51.98), (4.12, 52.0), (4.30, 51.95), (4.62, 51.96), (4.64, 51.87), (4.45, 51.82), (4.20, 51.83), (4.0, 51.90)).intersection(land)
A['Biesbosch'] = P((4.68, 51.76), (4.74, 51.80), (4.90, 51.80), (4.90, 51.74), (4.80, 51.70), (4.68, 51.72)).buffer(.015)
A['Noordzee'] = P((0.5, 54.6), (7.0, 54.6), (6.75, 53.7), (6.4, 53.56), (5.7, 53.49), (5.1, 53.36), (4.72, 53.12), (4.62, 52.8), (4.42, 52.4), (4.0, 52.05), (3.7, 51.78), (3.4, 51.5), (3.3, 51.4), (3.0, 51.25), (1.5, 50.9), (0.5, 51.6)).difference(land).difference(buren)

riv = {}
for f in json.load(open(G / 'ne_10m_rivers_lake_centerlines.geojson'))['features']:
    n = f['properties'].get('name')
    if n in ('IJssel', 'Lek', 'Maas', 'Nederrijn', 'Rhine', 'Waal') and f['geometry']:
        g = shape(f['geometry']).intersection(view)
        for l in getattr(g, 'geoms', [g]):
            if l.geom_type == 'LineString': riv.setdefault('Rijn' if n == 'Rhine' else n, []).append([c[:2] for c in l.coords])
R = {n: ls for n, ls in riv.items()}
# Natural Earth noemt de Waal in Nederland nog 'Rhine', en laat Lek en Maas te ver doorlopen. Verdeel ze zoals op de Nederlandse kaart.
def cut(ls, keep): 
    out = []
    for l in ls:
        cur = []
        for c in l:
            if keep(c): cur.append(c)
            elif cur: out.append(cur + [c]); cur = []
        if len(cur) > 1: out.append(cur)
    return [l for l in out if len(l) > 1]
rhein, lek, maas, wmond = R['Rijn'], R['Lek'], R['Maas'], R['Waal']
R['Rijn'] = cut(rhein, lambda c: c[0] >= 6.03); R['Waal'] = cut(rhein, lambda c: c[0] < 6.05) + cut(wmond, lambda c: c[0] > 4.97)
R['Lek'] = cut(lek, lambda c: c[0] > 4.63); R['Maas'] = cut(maas, lambda c: c[0] > 4.78)
R['_overig'] = cut(lek, lambda c: c[0] <= 4.66) + cut(wmond, lambda c: c[0] <= 5.0) + cut(maas, lambda c: c[0] <= 4.80)
R['Noordzeekanaal'] = [[(4.55, 52.465), (4.62, 52.463), (4.70, 52.445), (4.78, 52.42), (4.85, 52.405), (4.92, 52.383)]]
R['Nieuwe Waterweg'] = [[(4.08, 51.99), (4.16, 51.955), (4.25, 51.915), (4.33, 51.90)]]
R['Amsterdam-Rijnkanaal'] = [[(4.95, 52.378), (4.98, 52.34), (5.03, 52.28), (5.02, 52.18), (5.06, 52.11), (5.08, 52.06), (5.13, 52.02), (5.24, 51.98), (5.34, 51.968), (5.38, 51.93), (5.41, 51.89)]]
R['Afsluitdijk'] = [[(5.035, 52.935), (5.12, 52.965), (5.335, 53.073)]]
R['_dijk'] = [[(5.29, 52.70), (5.359, 52.669), (5.405, 52.638), (5.452, 52.589), (5.443, 52.53)]]

C = {x['name']: x for x in json.load(open(G / 'cj/package/cities.json')) if x['country'] == 'NL' and not (x['name'] == 'Hengelo' and x['admin1'] == '03')}
al = {'Den Haag': 'The Hague', 'Almere': 'Almere Stad'}
plaatsen = "Alkmaar,Almelo,Almere,Alphen aan den Rijn,Amersfoort,Amstelveen,Amsterdam,Apeldoorn,Arnhem,Assen,Bergen op Zoom,Breda,Delft,Delfzijl,Den Haag,Den Helder,Deventer,Doetinchem,Dordrecht,Drachten,Eindhoven,Emmeloord,Emmen,Enkhuizen,Enschede,Gouda,Groningen,Haarlem,Heerenveen,Heerlen,Helmond,Hengelo,'s-Hertogenbosch,Hilversum,Hoogeveen,Kampen,Leeuwarden,Leiden,Lelystad,Maastricht,Meppel,Middelburg,Nijmegen,Oss,Purmerend,Roermond,Roosendaal,Rotterdam,Sneek,Terneuzen,Tilburg,Utrecht,Veendam,Venlo,Vlissingen,Wageningen,Zaandam,Zoetermeer,Zutphen,Zwolle".split(',')
D = {}
for n in plaatsen:
    x = C[al.get(n, n)] if al.get(n, n) in C else None
    if not x: print('MIST', n); continue
    D[n] = xy(float(x['lng']), float(x['lat']))
D['Schiphol'] = xy(4.76, 52.31); D['Vaalserberg'] = xy(6.021, 50.755)

out = {'w': xy(7.45, 50.6)[0], 'h': xy(7.45, 50.6)[1], 'buren': dpoly(buren, .006), 'land': '',
       'A': {}, 'R': {}, 'D': D, 'C': {}}
for n, g in A.items():
    out['A'][n] = dpoly(g, .0022 if n not in ('Noordzee',) else .006)
    b = max(polys(g), key=lambda p: p.area); c = b.representative_point() if not b.contains(b.centroid) else b.centroid
    out['C'][n] = xy(c.x, c.y)
for n, ls in R.items():
    ls = [list(LineString(l).simplify(.002).coords) for l in ls if len(l) > 1]
    out['R'][n] = ''.join(dline(l) for l in ls)
    if n[0] != '_' and ls:
        m = max(ls, key=lambda l: LineString(l).length); q = LineString(m).interpolate(.5, normalized=True); out['C'][n] = xy(q.x, q.y)
OUT.write_text('/* Gemaakt door tools/topo_kaart.py. Kaartdata: click_that_hood (MIT), Natural Earth (publiek domein), GeoNames (CC BY 4.0). */\nwindow.LR_TOPO_MAP = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
print(OUT.stat().st_size // 1024, 'KB', out['w'], out['h'], len(D), len(out['A']), {k: len(v) for k, v in out['A'].items() if len(v) < 60})
