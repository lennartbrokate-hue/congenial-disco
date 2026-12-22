# Druckdatei mit allen Stilproben: Platte 1 Ritterin A/B/C (Schwarz, Weiß, Rot, Grau), Platte 2 Ork A/B/C (Schwarz, Weiß, Grün, Grau)
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drei_d import *
FIL = {('ritterin', 'kontur'): ['schwarz', 'weiss', 'rot', 'grau'], ('ritterin', 'holz'): ['schwarz', 'weiss', 'rot', 'grau'], ('ritterin', 'zinn'): ['schwarz', 'weiss', 'rot', 'grau'],
       ('ork', 'kontur'): ['schwarz', 'gruen', 'grau', 'weiss'], ('ork', 'holz'): ['schwarz', 'weiss', 'gruen', 'grau'], ('ork', 'zinn'): ['schwarz', 'weiss', 'gruen', 'grau']}
NAME = {'kontur': 'A', 'holz': 'B', 'zinn': 'C'}
if __name__ == '__main__':
    httpd, fehler = serve(), []
    with sync_playwright() as pw:
        br = browser(pw); ctx = br.new_context(viewport={'width': 1300, 'height': 900}, device_scale_factor=2, accept_downloads=True); p = oeffnen(ctx, fehler); alle = p.evaluate(FARBEN)
        def mit(figs):
            q = projekt(alle, [(f, s, 0) for f in figs for s in ('kontur', 'holz', 'zinn')])
            for f, (fi, st) in zip(q['figuren'], [(f, s) for f in figs for s in ('kontur', 'holz', 'zinn')]):
                f['farben']['fil'] = FIL[(fi, st)]; f['name'] = f"{f['name']} {NAME[st]}"; f['base']['text'] = ''
            return q
        for n, figs in (('ritterin', ['ritterin']), ('ork', ['ork']), ('alle', ['ritterin', 'ork'])):
            q = mit(figs); open(AUS + f'/proj_{n}.json', 'w').write(json.dumps(q)); setze(p, q, 'platte')
            print(n, p.evaluate("({ n: window.__fg.erg.platten.length, wechsel: window.__fg.erg.platten.map(x => x.swaps), w: window.__fg.erg.warnungen, pr: window.__fg.erg.probleme, rw: window.__fg.erg.rw })"))
            if n == 'alle':
                p.locator('.buehne').screenshot(path=AUS + '/sp_platte.png')
                with p.expect_download(timeout=60000) as d: p.click('#btnLaden')
                d.value.save_as(AUS + '/Stilproben_32mm.3mf')
                with p.expect_download(timeout=60000) as d: p.click('#dlRep')
                d.value.save_as(AUS + '/sp_bericht.txt')
        br.close()
    print('Fehler', fehler)
