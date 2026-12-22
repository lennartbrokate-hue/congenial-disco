# Vergleichstafel: oben klein der heutige Stand, darunter A, B und C (Hochformat fürs Handy)
import base64, os, sys
from playwright.sync_api import sync_playwright
O = os.environ.get('OUT', '/tmp/stilproben') + '/'; NM = os.environ['NODE_MODULES'] + '/@fontsource/'
b64 = lambda f: base64.b64encode(open(f, 'rb').read()).decode()
img = lambda n: f'data:image/png;base64,{b64(O + n)}'
reihe = lambda L, name, zeile, n: f'<section><div class="t"><b>{L}</b><div><h2>{name}</h2><p>{zeile}</p></div></div><img src="{img(n)}"></section>'
html = f'''<!doctype html><meta charset="utf-8"><style>
@font-face {{ font-family: A; src: url(data:font/woff2;base64,{b64(NM + "archivo-black/files/archivo-black-latin-400-normal.woff2")}); }}
@font-face {{ font-family: F; font-weight: 500; src: url(data:font/woff2;base64,{b64(NM + "fira-sans/files/fira-sans-latin-500-normal.woff2")}); }}
* {{ box-sizing: border-box; margin: 0; }} body {{ width: 1400px; background: rgb(226,231,235); font-family: F; color: #0a2989; }}
section {{ position: relative; height: 890px; border-top: 3px solid #c3ccd4; overflow: hidden; }} section img {{ position: absolute; right: -34px; bottom: -58px; width: 1400px; -webkit-mask-image: linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent), linear-gradient(0deg, transparent 4%, #000 9%); -webkit-mask-composite: source-in; mask-composite: intersect; }}
.t {{ position: absolute; left: 44px; top: 30px; z-index: 2; display: flex; gap: 26px; align-items: center; }} .t b {{ font: 120px/1 A; }} h2 {{ font: 54px/1.1 A; }} p {{ font-size: 38px; line-height: 1.25; color: #3d4b5c; font-weight: 500; white-space: nowrap; }}
.alt {{ height: 440px; border: 0; }} .alt img {{ width: 640px; right: 60px; bottom: -8px; -webkit-mask-image: linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent), linear-gradient(0deg, transparent 0, #000 4%); }} .alt .t {{ top: 150px; }}
</style><section class="alt"><div class="t"><div><h2>Bisher</h2><p>Version 1.0</p></div></div><img src="{img('f_alt.png')}"></section>
{reihe('A', 'Klare Kontur', 'flächig und am buntesten', 'f_kontur.png')}{reihe('B', 'Holzschnitt', 'harte Schatten, nur drei Farben', 'f_holz.png')}{reihe('C', 'Zinnfigur', 'helles Metall, dazu eine Farbe', 'f_zinn.png')}'''
with sync_playwright() as pw:
    br = pw.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True); p = br.new_page(viewport={'width': 1400, 'height': 3110}); p.set_content(html); p.wait_for_timeout(600)
    p.screenshot(path=O + 'stilproben.png', full_page=True); br.close()
