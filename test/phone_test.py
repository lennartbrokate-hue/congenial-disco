# Handy-Test: Aufteilung auf sechs Bildschirmgrößen und Bedienung mit echten Touch-Ereignissen.
# Aufruf: python3 test/phone_test.py
import sys, math
from seite import *
OUT = os.environ.get('OUT', '/tmp/fg-phone'); os.makedirs(OUT, exist_ok=True)
mist = []
def check(ok, was):
    print(('ok  ' if ok else 'XX  ') + was)
    if not ok: mist.append(was)
LAGE = """() => {
  const da = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && !e.closest('[hidden]') && (!e.closest('details:not([open])') || e.matches('summary')); };
  const klein = [], schrift = [], ab = [];
  for (const e of document.querySelectorAll('button, summary, label.haken, nav label, nav a, .input')) { if (!da(e) || e.disabled) continue; const r = e.getBoundingClientRect(); if (r.height < 39.5) klein.push((e.id || e.className || e.textContent.trim().slice(0, 18)) + ' ' + Math.round(r.height)); }
  for (const e of document.querySelectorAll('input[type=text]')) if (da(e) && parseFloat(getComputedStyle(e).fontSize) < 16) schrift.push(e.id);
  for (const e of document.querySelectorAll('.opt span, .btn, .seg button, .fach')) if (da(e) && e.scrollWidth > e.clientWidth + 1) ab.push(e.textContent.trim().slice(0, 24));
  const f = document.querySelector('.leiste-fuss').getBoundingClientRect(), b = document.querySelector('.buehne').getBoundingClientRect();
  return { sw: document.scrollingElement.scrollWidth, iw: innerWidth, ih: innerHeight, klein, schrift, ab, fuss: f.bottom, bh: b.height, bw: b.width };
}"""
def ziehen(cdp, von, nach, n=12):
    cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y, 'id': i} for i, (x, y) in enumerate(von)]})
    for k in range(1, n + 1):
        t = k / n; cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': a[0] + (b[0] - a[0]) * t, 'y': a[1] + (b[1] - a[1]) * t, 'id': i} for i, (a, b) in enumerate(zip(von, nach))]})
    cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
kam = lambda p: p.evaluate("() => { const B = window.__fg.buehne, c = B.kam.position, t = B.steuer.target; return [c.x, c.y, c.z, c.distanceTo(t)]; }")
httpd, fehler = serve(), []
with sync_playwright() as pw:
    br = browser(pw)
    for (w, h) in [(320, 568), (360, 740), (390, 844), (430, 932), (844, 390), (768, 1024)]:
        ctx = br.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, is_mobile=True, has_touch=True); p = oeffnen(ctx, fehler)
        klein, schrift, ab = set(), set(), set()
        def schau(ks):
            for k in ks:
                p.evaluate(f"document.querySelector('#{k}').open = true"); p.wait_for_timeout(200)
                if k == 'st4': p.evaluate("document.querySelector('.fach').click()"); p.wait_for_timeout(80)
                if k == 'zs2': p.evaluate("document.querySelector('.zbfarbe').click()"); p.wait_for_timeout(80)
                r = p.evaluate(LAGE); klein.update(r['klein']); schrift.update(r['schrift']); ab.update(r['ab'])
        schau([f'st{k}' for k in range(1, 7)])
        p.evaluate("document.querySelector('#art [data-v=\"reiter\"]').click()"); fertig(p); schau(['st1', 'stT', 'st3', 'st4', 'st5'])
        p.evaluate("document.querySelector('#bereich [data-v=\"zubehoer\"]').click()"); fertig(p, 120000)
        for z in ('wappenbox', 'ringe', 'marschblock', 'taverne', 'mauern'): p.evaluate(f"document.querySelector('#zbListe [data-v=\"{z}\"]').click()"); fertig(p, 120000); schau(['zs1', 'zs2', 'zs3'])
        p.screenshot(path=f'{OUT}/{w}x{h}_zubehoer.png'); p.evaluate("document.querySelector('#bereich [data-v=\"figuren\"]').click()"); fertig(p)
        p.evaluate("window.scrollTo(0, 0)"); r = p.evaluate(LAGE); t = f'{w}×{h}'
        check(r['sw'] <= r['iw'] + 1, f'{t}: kein seitliches Scrollen'); check(not klein, f'{t}: Tippflächen ab 40 px {sorted(klein)[:5] if klein else ""}')
        check(not schrift, f'{t}: Eingabefelder mit 16 px'); check(not ab, f'{t}: nichts abgeschnitten {sorted(ab)[:6] if ab else ""}')
        check(r['fuss'] <= r['ih'] + 1, f'{t}: Knöpfe unten im Bild'); check(r['bh'] >= 200, f'{t}: Bühne {round(r["bw"])} × {round(r["bh"])} px')
        p.screenshot(path=f'{OUT}/{w}x{h}.png'); ctx.close()
    ctx = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True, accept_downloads=True); p = oeffnen(ctx, fehler); cdp = ctx.new_cdp_session(p)
    p.tap('#vorlagen .opt[data-v="ork"]'); fertig(p); check(p.evaluate("window.__fg.p.figuren[0].sp.volk") == 'ork', 'Vorlage angetippt')
    p.tap('#btnWuerfel'); fertig(p); check(p.evaluate("window.__fg.alt.length") >= 2, 'gewürfelt'); p.tap('#btnZurueck'); fertig(p); check(p.evaluate("window.__fg.p.figuren[0].sp.volk") == 'ork', 'zurückgenommen')
    b = p.locator('#three canvas').bounding_box(); cx, cy = b['x'] + b['width'] / 2, b['y'] + b['height'] / 2; a = kam(p)
    ziehen(cdp, [(cx - 60, cy)], [(cx + 60, cy + 10)]); p.wait_for_timeout(500); c = kam(p); check(math.dist(a[:3], c[:3]) > 5, 'Figur mit einem Finger gedreht')
    ziehen(cdp, [(cx - 30, cy), (cx + 30, cy)], [(cx - 110, cy), (cx + 110, cy)]); p.wait_for_timeout(500); d = kam(p); check(d[3] < c[3] * 0.95, 'mit zwei Fingern gezoomt')
    p.tap('#btnMitte'); p.wait_for_timeout(200); p.tap('#btnWenden'); p.wait_for_timeout(900); check(kam(p)[1] > 0, 'Rückseite per Knopf'); p.screenshot(path=f'{OUT}/rueckseite.png')
    p.tap('#st4 > summary'); p.wait_for_timeout(700); check(p.evaluate("document.querySelectorAll('.step.nur-figuren[open]').length") == 1, 'nur ein Schritt offen')
    o = p.evaluate("[document.querySelector('#st4 > summary').getBoundingClientRect().top, document.querySelector('.buehne').getBoundingClientRect().bottom]"); check(-2 <= o[0] - o[1] <= 40, f'geöffneter Schritt steht unter der Bühne ({round(o[0] - o[1])} px)')
    p.tap('.fach[data-i="1"]'); p.wait_for_timeout(150); p.tap('#palette button[data-id="magenta"]'); fertig(p); check('magenta' in p.evaluate("window.__fg.p.figuren[0].farben.fil"), 'Farbe angetippt'); p.screenshot(path=f'{OUT}/farben.png')
    for v in ('trupp', 'flach', 'platte', 'figur'): p.tap(f'#ansicht [data-v="{v}"]'); p.wait_for_timeout(250); p.screenshot(path=f'{OUT}/ansicht_{v}.png')
    with p.expect_download(timeout=60000) as d: p.tap('#btnLaden')
    check(d.value.suggested_filename.endswith('.3mf'), 'Projektdatei geladen: ' + d.value.suggested_filename)
    # Beritten und Zubehör mit dem Finger
    p.evaluate("window.scrollTo(0, 0)"); p.wait_for_timeout(300)
    if not p.is_visible('#art'): p.tap('#st1 > summary'); p.wait_for_timeout(700)
    p.tap('#art [data-v="reiter"]'); fertig(p); p.tap('#stT > summary'); p.wait_for_timeout(700); p.tap('#tier [data-v="wolf"]'); fertig(p); check(p.evaluate("window.__fg.p.figuren[0].sp.tier") == 'wolf' and not p.evaluate("window.__fg.erg.probleme.length"), 'auf den Wolf gestiegen'); p.screenshot(path=f'{OUT}/reiter.png')
    p.evaluate("window.scrollTo(0, 0)"); p.wait_for_timeout(300); p.tap('#bereich [data-v="zubehoer"]'); fertig(p, 120000); p.tap('#zbListe [data-v="drache"]'); fertig(p, 120000); check(p.evaluate("window.__fg.zb.erg.art") == 'drache', 'Drachenschlund angetippt'); p.screenshot(path=f'{OUT}/drache.png')
    p.tap('#zs2 > summary'); p.wait_for_timeout(700); p.tap('.zbfarbe[data-r="haut"]'); p.wait_for_timeout(500); p.tap('#zbPalette [data-id="bambusgruen"]'); fertig(p); check(p.evaluate("window.__fg.zb.erg.farben.haut") == 'bambusgruen', 'Drache umgefärbt'); p.screenshot(path=f'{OUT}/drache_gruen.png')
    p.tap('#zs3 > summary'); p.wait_for_timeout(600); check(p.evaluate("document.querySelectorAll('.step.nur-zubehoer[open]').length") == 1, 'nur ein Schritt offen (Zubehör)')
    with p.expect_download(timeout=60000) as d: p.tap('#btnLaden')
    check(d.value.suggested_filename == 'Wuerfelturm_Drachenschlund.3mf', 'Zubehör geladen: ' + d.value.suggested_filename)
    br.close()
check(not fehler, f'keine Fehler in der Konsole {fehler[:3] if fehler else ""}')
print('\n' + (f'{len(mist)} Punkte offen' if mist else 'alles in Ordnung')); sys.exit(1 if mist else 0)
