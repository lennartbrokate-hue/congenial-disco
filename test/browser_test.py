# Browser-Test am Rechner: Vorlagen, Auswahl, Farben, Trupp, Speichern/Laden/Link, Zurücknehmen, Downloads.
# Aufruf: python3 test/browser_test.py     (Bibliotheken aus node_modules, NODE_MODULES=… setzen)
import json, io, zipfile, sys
from seite import *
OUT = os.environ.get('OUT', '/tmp/fg-browser'); os.makedirs(OUT, exist_ok=True)
mist = []
def check(ok, was):
    print(('ok  ' if ok else 'XX  ') + was)
    if not ok: mist.append(was)
def zustand(p): return p.evaluate("() => ({ p: window.__fg.p, aktiv: window.__fg.aktiv, w: window.__fg.erg.warnungen, pr: window.__fg.erg.probleme, rw: window.__fg.erg.rw, n: window.__fg.erg.platten.length, fil: window.__fg.erg.filamente.map(f => f.id) })")

httpd, fehler = serve(), []
with sync_playwright() as pw:
    br = browser(pw); ctx = br.new_context(viewport={'width': 1400, 'height': 880}, accept_downloads=True); ctx.grant_permissions(['clipboard-read', 'clipboard-write'])
    p = oeffnen(ctx, fehler)
    z = zustand(p); check(z['p']['figuren'][0]['name'] == 'Ritterin' and not z['pr'], 'Start mit fertiger Figur, Prüfung ohne Fehler')
    n = p.locator('#vorlagen .opt').count()
    for i in range(n):
        p.locator('#vorlagen .opt').nth(i).click(); fertig(p); z = zustand(p)
        if z['pr']: check(False, f'Vorlage {z["p"]["figuren"][0]["name"]}: {z["pr"]}')
    check(n >= 18, f'{n} Vorlagen durchgeklickt')
    p.click('#vorlagen .opt[data-v="ritter"]'); fertig(p)
    for s in (2, 3): p.evaluate(f"document.querySelector('#st{s}').open = true")
    for g in ['volk', 'gesicht', 'kopf', 'haar', 'bart', 'haltung', 'waffe', 'neben', 'ruestung', 'ruecken', 'emblem']:
        ids = p.evaluate(f"[...document.querySelectorAll('#{g} .opt')].filter(b => !b.hidden).map(b => b.dataset.v)")
        for v in ids:
            p.evaluate(f"document.querySelector('#{g} .opt[data-v=\"{v}\"]').click()"); fertig(p); z = zustand(p)
            if z['p']['figuren'][0]['sp'][g] != v or z['pr']: check(False, f'{g} = {v}: {z["pr"] or z["p"]["figuren"][0]["sp"][g]}')
        leer = p.evaluate(f"[...document.querySelectorAll('#{g} .opt:not([hidden]):not(.leer) canvas')].filter(c => {{ const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i]) return false; return true; }}).length")
        check(leer == 0, f'{g}: {len(ids)} Möglichkeiten, alle Kacheln gezeichnet')
        p.click('#vorlagen .opt[data-v="ritter"]'); fertig(p)
    # Farben
    p.evaluate("document.querySelector('#st4').open = true"); p.click('.fach[data-i="2"]'); p.click('#palette button[data-id="nachtblau"]'); fertig(p)
    check('nachtblau' in zustand(p)['fil'], 'Kleidung auf Nachtblau umgestellt')
    p.click('.rolle[data-r="haar"] button[data-i="4"]'); fertig(p); check(zustand(p)['p']['figuren'][0]['farben']['rollen']['haar'] == 4, 'Haare bekommen Filament 4')
    p.click('#btnFarbStandard'); fertig(p); check('rotbasic' in zustand(p)['fil'], 'Standardfarben zurück')
    # Größe, Stil, Base
    p.evaluate("document.querySelector('#st5').open = true")
    for m in (28, 40, 54, 75, 32):
        p.click(f'#massstab [data-v="{m}"]'); fertig(p); z = zustand(p); check(not z['pr'] and z['p']['massstab'] == m, f'Maßstab {m} mm')
    for b in ('wiese', 'erde', 'holz', 'wasser', 'lava', 'glatt', 'stein'):
        p.click(f'#boden [data-v="{b}"]'); fertig(p)
        if zustand(p)['pr']: check(False, 'Boden ' + b)
    for b in ('sechseck', 'eckig', 'rund'):
        p.click(f'#form [data-v="{b}"]'); fertig(p)
        if zustand(p)['pr']: check(False, 'Form ' + b)
    p.fill('#text', 'Mira'); p.wait_for_timeout(500); fertig(p); check(zustand(p)['p']['figuren'][0]['base']['text'] == 'Mira' and not zustand(p)['w'], 'Schrift auf der Base')
    p.fill('#text', 'Ein viel zu langer Name x'); p.wait_for_timeout(500); fertig(p); check(any('zu lang' in w for w in zustand(p)['w']), 'zu lange Schrift wird gemeldet')
    p.fill('#text', ''); p.wait_for_timeout(500); fertig(p)
    # Alte Datei aus Version 1.0 (mit Pixel-Stil, ohne die Rolle „Holz und Griffe“)
    alt = {'generator': 'Figurengenerator', 'version': '1.0', 'projekt': {'massstab': 40, 'stil': 'pixel', 'figuren': [{'name': 'Alt', 'anzahl': 1, 'sp': {'volk': 'zwerg', 'waffe': 'axt', 'ruestung': 'platte'}, 'farben': {'fil': ['schwarz', 'beige', 'rot', 'grau'], 'rollen': {'linie': 1, 'haut': 2, 'haar': 3, 'stoff': 3, 'akzent': 3, 'hose': 4, 'metall': 4, 'leder': 1, 'hell': 2, 'sockel': 1, 'boden': 4, 'rand': 3}}, 'base': {'form': 'rund', 'groesse': 0, 'boden': 'stein', 'rand': True, 'text': ''}}]}}
    json.dump(alt, open(f'{OUT}/alt.json', 'w')); p.set_input_files('#fileLoad', f'{OUT}/alt.json'); p.wait_for_timeout(300); fertig(p); z = zustand(p)
    check(z['p']['massstab'] == 40 and 'stil' not in z['p'] and z['p']['figuren'][0]['farben']['rollen']['holz'] == 1 and not z['pr'], 'Datei aus Version 1.0 lässt sich laden')
    p.click('#btnZurueck'); fertig(p)
    # Trupp
    p.evaluate("document.querySelector('#st6').open = true"); p.click('.mann [data-d="1"]'); p.click('.mann [data-d="1"]'); fertig(p)
    check(zustand(p)['p']['figuren'][0]['anzahl'] == 3 and zustand(p)['n'] == 1, 'drei gleiche Figuren auf einer Platte')
    p.click('#btnNeu'); fertig(p); check(len(zustand(p)['p']['figuren']) == 2 and zustand(p)['aktiv'] == 1, 'neue Figur im Trupp')
    p.click('#btnKopie'); fertig(p); check(len(zustand(p)['p']['figuren']) == 3, 'Kopie angelegt')
    p.click('#btnFarbAlle'); fertig(p); check(zustand(p)['n'] == 1 and len(zustand(p)['fil']) <= 4, 'gleiche Filamente: alles auf einer Platte')
    p.check('#nummern'); fertig(p); check(not zustand(p)['pr'], 'Basen nummeriert'); p.screenshot(path=f'{OUT}/trupp.png')
    vorher = json.dumps(zustand(p)['p'], sort_keys=True); p.click('#btnWuerfel'); fertig(p); p.click('#btnZurueck'); fertig(p)
    check(json.dumps(zustand(p)['p'], sort_keys=True) == vorher, 'Würfeln zurückgenommen')
    # Dateien
    for knopf, endung in (('#btnLaden', '.3mf'), ('#dlStl', '_STL.zip'), ('#dlRep', '_Pruefbericht.txt'), ('#btnSave', '_Einstellungen.json')):
        with p.expect_download(timeout=60000) as d: p.click(knopf)
        f = f'{OUT}/trupp{endung}'; d.value.save_as(f); g = os.path.getsize(f); check(d.value.suggested_filename.endswith(endung) and g > 500, f'{d.value.suggested_filename} ({g // 1024} KB)')
        if endung == '.3mf':
            q = zipfile.ZipFile(f); check(q.testzip() is None and 'Metadata/plate_1.png' in q.namelist() and b'first_layer_print_sequence' in q.read('Metadata/model_settings.config'), 'Projektdatei mit Vorschaubild und Farbreihenfolge')
    p.click('#btnLink'); p.wait_for_timeout(300); link = p.evaluate('navigator.clipboard.readText()')
    q = ctx.new_page(); q.on('pageerror', lambda e: fehler.append(str(e))); q.goto(link); fertig(q)
    check(json.dumps(zustand(q)['p'], sort_keys=True) == vorher, f'Link öffnet denselben Trupp ({len(link)} Zeichen)'); q.close()
    p.click('#vorlagen .opt[data-v="ork"]'); fertig(p); p.set_input_files('#fileLoad', f'{OUT}/trupp_Einstellungen.json'); p.wait_for_timeout(300); fertig(p)
    check(json.dumps(zustand(p)['p'], sort_keys=True) == vorher, 'gespeicherte Einstellungen geladen')
    p.reload(); fertig(p); check(json.dumps(zustand(p)['p'], sort_keys=True) == vorher, 'Stand bleibt nach dem Neuladen')
    for v in ('trupp', 'flach', 'platte', 'figur'): p.click(f'#ansicht [data-v="{v}"]'); p.wait_for_timeout(250); p.screenshot(path=f'{OUT}/ansicht_{v}.png')
    br.close()
check(not fehler, f'keine Fehler in der Konsole {fehler[:3] if fehler else ""}')
print('\n' + (f'{len(mist)} Punkte offen' if mist else 'alles in Ordnung')); sys.exit(1 if mist else 0)
