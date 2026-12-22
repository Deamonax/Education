"""Speelt elk soort spel in de browser en controleert het dagoverzicht in het Rapport.
Server: python3 -m http.server 8802 in deze map; daarna python3 tools/dagboek_flow.py [map voor schermafdrukken]"""
import json, sys, datetime
from playwright.sync_api import sync_playwright
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp'
today = datetime.date.today().isoformat(); di = (datetime.date.today() - datetime.date(1970, 1, 1)).days
old = {'id':'raf','name':'Rafael','groep':3,'days':{today:{'n':4,'ok':3,'ms':60000}},
 'kanga':{'level':'fun','skill':{'fun':{'puzzel':{'th':2,'n':5,'ok':4}}},'hist':{'fun':{'puzzel':[[di,50]]}},'contests':[],'seed':5,'served':3,'last':[]}}
SEED = "if(!localStorage.getItem('rekenrijk-spelers-v1'))localStorage.setItem('rekenrijk-spelers-v1',%s)" % json.dumps(json.dumps({'users':[old,{'id':'emm','name':'Emmanuelle','groep':6}],'active':'raf','voice':False}))
bad = 0
def check(c, m):
    global bad; print(('ok:   ' if c else 'FAIL: ') + m); bad += not c
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, service_workers='block'); ctx.add_init_script(SEED)
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('http://localhost:8802/'); pg.wait_for_selector('.app-shell')
    st = lambda i=0: json.loads(pg.evaluate("localStorage.getItem('rekenrijk-spelers-v1')"))['users'][i]
    def games(i=0):
        o = {}
        for d in st(i).get('log', {}).values():
            for k, v in d['g'].items(): g = o.setdefault(k.split('|')[0], [0,0]); g[0] += v['n']; g[1] += v['ok']
        return o
    act = lambda a, **k: pg.click(f'[data-action={a}]:visible:not([disabled]) >> nth=0', **k)
    nav = lambda x: pg.evaluate(f"document.querySelector('[data-action=nav][data-page={x}]').click()")
    # vult alle vakjes met een (meestal fout) antwoord, zoals een gokkend kind
    fill = lambda: pg.evaluate('''()=>{const f=q=>[...document.querySelectorAll(q)].filter(x=>!x.disabled);
      for(let i=0;i<40;i++){const c=f('main [data-action=pz-cell]')[i];if(c)c.click();const k=f('main [data-action=pz-key]').find(x=>x.dataset.k==='1');if(!k)break;k.click();if(!c)break;}
      const x=f('main [data-action=pz-x]')[0];if(x)x.click();const g=f('main [data-action=pz-check],main [data-action=st-check]')[0];if(g)g.click();}''')
    nav('report'); check('van voor de update' in pg.inner_text('#dagblok') and '4 sommen' in pg.inner_text('#dagblok'), 'oude gegevens van vandaag blijven zichtbaar')
    nav('kangoeroe'); act('kg-practice'); good = 0
    for i in range(6):
        pg.wait_for_timeout(300); pg.click('[data-action=kg-pick] >> nth=%d' % (i % 3)); good += 'Goed zo' in pg.inner_text('.kg-feedback'); act('kg-next')
    check(games().get('kangoeroe') == [6, good], f'kangoeroe telt 6 puzzels, {good} goed')
    act('kg-home'); act('kg-contest-intro'); act('kg-contest-start')
    for i in range(3): pg.click('[data-action=kg-answer] >> nth=0'); act('kg-nextq'); pg.wait_for_timeout(400)
    act('kg-submit'); act('kg-submit-yes')
    check(games().get('wedstrijd', [0])[0] == 3, 'wedstrijd: 3 beantwoorde vragen tellen, overgeslagen niet')
    pg.reload(); pg.wait_for_selector('.app-shell')
    # duel op een apparaat: beide spelers
    nav('battle'); acts = lambda: pg.eval_on_selector_all('main [data-action], #modal [data-action]', 'e=>e.filter(x=>!x.disabled&&x.offsetParent).map(x=>x.dataset.action)')
    act('duel-start')
    for i in range(80):
        a = acts()
        for want in ('duel-ready','duel-answer','duel-next','duel-attack','duel-round'):
            if want in a: act(want); break
        else:
            if 'duel-stop' not in a: break
            print('      duel:', set(a)); break
        pg.wait_for_timeout(60)
    r, e = games().get('arena'), games(1).get('arena'); check(bool(r) and bool(e) and r[0] == e[0] and 1 <= r[0] <= 5, f'duel: Rafael {r}, Emmanuelle {e}')
    check(st()['profile']['battleStats']['correct'] == r[1], 'duel: aantal goed klopt met de bestaande teller')
    # avontuur: foute antwoorden tot het spel het voordoet
    nav('home'); n0 = sum(v['n'] for v in st()['days'].values()); pg.click('[data-action=start][data-topic=add]')
    for i in range(6):
        for _ in range(25):
            if 'next' in acts(): break
            fill()
        act('next')
    a = games().get('avontuur'); act('hatch') if 'hatch' in acts() else None; check(a and a[0] == 6, f'avontuur telt 6 opdrachten: {a}')
    check(sum(v['n'] for v in st()['days'].values()) - n0 == 6, 'bestaande dagteller ongewijzigd')
    nav('home'); nav('sprint'); act('sprint-start'); pg.wait_for_timeout(200)
    for i in range(4): fill(); pg.wait_for_timeout(150)
    k = games().get('sprint'); check(k and k[0] >= 3, f'rekensprint wordt geteld: {k}')
    pg.reload(); pg.wait_for_selector('.app-shell'); check(games().get('avontuur') == a, 'blijft bewaard na herladen')
    nav('report'); t = pg.inner_text('#dagblok'); tot = sum(v[0] for v in games().values())
    check(f'{tot}\nopdrachten' in t, f'totaal in het blok = {tot}'); print(t)
    if pg.locator('.day-miss summary').count(): pg.click('.day-miss summary')
    pg.locator('#dagblok').screenshot(path=OUT + '/dag-telefoon.png')
    check(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"), 'niets valt buiten het scherm')
    act('day-prev'); check('Gisteren' in pg.inner_text('#dagblok') and 'niet geoefend' in pg.inner_text('#dagblok'), 'gisteren: leeg'); act('day-next'); check('Vandaag' in pg.inner_text('#dagblok'), 'terug naar vandaag')
    pg.set_viewport_size({'width':900,'height':900}); pg.locator('#dagblok').screenshot(path=OUT + '/dag-tablet.png')
    check(not errs, f'geen fouten in de browser {errs}'); b.close()
print('KLAAR' if not bad else f'{bad} FOUT'); sys.exit(bool(bad))
