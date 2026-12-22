# Vergleichsbild fürs Handy: je Stil Ritterin und Ork nebeneinander in der 3D-Vorschau, oben klein der heutige Stand
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drei_d import *
OUT = AUS + '/'
httpd, fehler = serve(), []
def zu(b, rand):
    from PIL import ImageChops
    k = ImageChops.difference(b, Image.new('RGB', b.size, (226, 231, 235))).convert('L').point(lambda v: 255 if v > 60 else 0).getbbox()
    return b.crop((max(0, k[0] - rand), max(0, k[1] - rand), min(b.width, k[2] + rand), min(b.height, k[3] + rand)))
with sync_playwright() as pw:
    br = browser(pw); ctx = br.new_context(viewport={'width': 1400, 'height': 900}); p = oeffnen(ctx, fehler); alle = p.evaluate(FARBEN)
    def paar(q, name):
        setze(p, q, 'trupp'); b = foto(p, 2400, 1500, [-0.16, -1, 0.2], 1.25, 0); b = zu(b, 150); b.save(OUT + name); print(name, b.size, p.evaluate('window.__fg.erg.probleme'), p.evaluate('window.__fg.erg.warnungen'))
    for st in ('kontur', 'holz', 'zinn'): paar(projekt(alle, [('ritterin', st, 0), ('ork', st, 0)]), f'f_{st}.png')
    alt = p.evaluate("async () => { const m = await import('./js/params.js'); return [m.ausVorlage('ritter'), m.ausVorlage('ork')]; }")
    paar({'massstab': 32, 'stil': 'comic', 'figuren': alt}, 'f_alt.png')
    br.close()
print(fehler)
