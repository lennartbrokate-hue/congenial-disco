# Browser-Test am Rechner: Vorlagen, Auswahl, Reiter, Tiere, Farben, Trupp, Zubehör, Speichern/Laden/Link, Zurücknehmen, Downloads.
# Aufruf: python3 test/browser_test.py     (Bibliotheken aus node_modules, NODE_MODULES=… setzen)
import json, io, zipfile, sys
from seite import *
OUT = os.environ.get('OUT', '/tmp/fg-browser'); os.makedirs(OUT, exist_ok=True)
mist = []
def check(ok, was):
    print(('ok  ' if ok else 'XX  ') + was)
    if not ok: mist.append(was)
def zustand(p): return p.evaluate("() => ({ p: window.__fg.p, aktiv: window.__fg.aktiv, w: window.__fg.erg.warnungen, pr: window.__fg.erg.probleme, rw: window.__fg.erg.rw, n: window.__fg.erg.platten.length, fil: window.__fg.erg.filamente.map(f => f.id) })")

def zustand_p(p): return p.evaluate('() => window.__fg.p')

httpd, fehler = serve(), []
with sync_playwright() as pw:
    br = browser(pw); ctx = br.new_context(viewport={'width': 1400, 'height': 880}, accept_downloads=True); ctx.grant_permissions(['clipboard-read', 'clipboard-write'])
    p = oeffnen(ctx, fehler)
    z = zustand(p); check(z['p']['figuren'][0]['name'] == 'Ritterin' and not z['pr'], 'Start mit fertiger Figur, Prüfung ohne Fehler')
    waehle = lambda g, v: (p.evaluate(f"document.querySelector('#{g} .opt[data-v=\"{v}\"]').click()"), fertig(p))
    sicht = lambda g: p.evaluate(f"[...document.querySelectorAll('#{g} .opt')].filter(b => !b.hidden).map(b => b.dataset.v)")
    leere = lambda g: p.evaluate(f"[...document.querySelectorAll('#{g} .opt:not([hidden]):not(.leer) canvas')].filter(c => {{ const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i]) return false; return true; }}).length")
    n = 0
    for art in ('fuss', 'reiter', 'tier'):
        p.click(f'#art [data-v="{art}"]'); fertig(p)
        for v in sicht('vorlagen'):
            waehle('vorlagen', v); z = zustand(p); n += 1
            if z['pr'] or z['p']['figuren'][0]['sp']['art'] != art: check(False, f'Vorlage {v}: {z["pr"]} {z["p"]["figuren"][0]["sp"]["art"]}')
        check(leere('vorlagen') == 0, f'{art}: {len(sicht("vorlagen"))} Vorlagen, alle gezeichnet')
    check(n >= 35, f'{n} Vorlagen durchgeklickt')
    # Reiter und Tiere
    p.click('#art [data-v="reiter"]'); fertig(p); waehle('vorlagen', 'pferderitter')
    for s in ('T', 2, 3): p.evaluate(f"document.querySelector('#st{s}').open = true")
    for g in ('tier', 'pose', 'geschirr', 'volk', 'haltung', 'waffe', 'neben', 'ruestung', 'ruecken', 'emblem'):
        ids = sicht(g)
        for v in ids:
            waehle(g, v); z = zustand(p)
            if z['p']['figuren'][0]['sp'][g] != v or z['pr'] or z['n'] != 1: check(False, f'Reiter {g} = {v}: {z["pr"]}')
        check(leere(g) == 0, f'Reiter, {g}: {len(ids)} Möglichkeiten, alle Kacheln gezeichnet'); waehle('vorlagen', 'pferderitter')
    check('troll' not in sicht('volk') and 'adler' not in sicht('tier') and 'wache' not in sicht('haltung'), 'große Völker, Adler und Wache gibt es im Sattel nicht')
    z = zustand(p)['p']['figuren'][0]; p.click('#art [data-v="fuss"]'); fertig(p); q = zustand(p)['p']['figuren'][0]; check(q['base']['form'] == 'rund' and q['sp']['waffe'] == z['sp']['waffe'] and q['farben']['fil'] == z['farben']['fil'], 'abgestiegen: runde Base, Ausrüstung und Filamente bleiben')
    waehle('volk', 'troll'); p.click('#art [data-v="reiter"]'); fertig(p); q = zustand(p); check(q['p']['figuren'][0]['sp']['volk'] == 'ork' and q['p']['figuren'][0]['base']['form'] == 'oval' and not q['pr'], 'Troll steigt nicht auf – ein Ork übernimmt')
    p.click('#art [data-v="tier"]'); fertig(p)
    for g in ('tier', 'pose', 'geschirr'):
        ids = sicht(g)
        for v in ids:
            waehle(g, v); z = zustand(p)
            if z['p']['figuren'][0]['sp'][g] != v or z['pr']: check(False, f'Tier {g} = {v}: {z["pr"]}')
        check(leere(g) == 0, f'Tier, {g}: {len(ids)} Möglichkeiten'); waehle('tier', 'wolf')
    waehle('tier', 'adler'); check(zustand(p)['p']['figuren'][0]['base']['form'] == 'rund' and not p.is_visible('#geschirr'), 'Adler: runde Base, kein Geschirr')
    waehle('tier', 'baer'); waehle('geschirr', 'decke'); check(p.is_visible('#emblem2'), 'Zeichen auf der Decke wählbar'); waehle('emblem2', 'krone'); check(zustand(p)['p']['figuren'][0]['sp']['emblem'] == 'krone' and not p.is_visible('#st3') and not p.is_visible('#st2'), 'Tier: Kopf und Ausrüstung ausgeblendet')
    for art in ('tier', 'reiter', 'fuss'):
        p.click(f'#art [data-v="{art}"]'); fertig(p)
        for _ in range(4): p.click('#btnWuerfel'); fertig(p); p.click('#btnWuerfel2'); fertig(p); z = zustand(p); z['pr'] and check(False, f'gewürfelt {art}: {z["pr"]}')
        check(z['p']['figuren'][0]['sp']['art'] == art, f'Würfeln bleibt bei „{art}“')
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
    for b in ('oval', 'sechseck', 'eckig', 'rund'):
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
    waehle('vorlagen', 'ork'); p.set_input_files('#fileLoad', f'{OUT}/trupp_Einstellungen.json'); p.wait_for_timeout(300); fertig(p)
    check(json.dumps(zustand(p)['p'], sort_keys=True) == vorher, 'gespeicherte Einstellungen geladen')
    p.reload(); fertig(p); check(json.dumps(zustand(p)['p'], sort_keys=True) == vorher, 'Stand bleibt nach dem Neuladen')
    for v in ('trupp', 'flach', 'platte', 'figur'): p.click(f'#ansicht [data-v="{v}"]'); p.wait_for_timeout(250); p.screenshot(path=f'{OUT}/ansicht_{v}.png')
    # Zubehör
    zb = lambda: p.evaluate("() => { const S = window.__fg, e = S.zb.erg; return { id: S.p.zubehoer.id, w: S.zb.werte(), pr: e.probleme, h: e.hinweise, art: e.art, fil: e.filamente.map(f => f.id), n: e.platten.length, stueck: e.stueck, rw: e.rw, farben: e.farben, teile: e.szene.teile.length }; }")
    p.click('#bereich [data-v="zubehoer"]'); fertig(p, 120000); ids = p.evaluate("[...document.querySelectorAll('#zbListe .opt')].map(b => b.dataset.v)")
    for v in ids:
        p.evaluate(f"document.querySelector('#zbListe [data-v=\"{v}\"]').click()"); fertig(p, 120000); z = zb()
        if z['art'] != v or z['pr'] or z['h'] or z['teile'] < 1: check(False, f'Zubehör {v}: {z["pr"]} {z["h"]}')
    check(len(ids) == 16 and p.evaluate("[...document.querySelectorAll('#zbListe img')].every(i => i.complete && i.naturalWidth > 0)"), f'{len(ids)} Zubehörteile gebaut, alle Kachelbilder da')
    zbw = lambda v: (p.evaluate(f"document.querySelector('#zbListe [data-v=\"{v}\"]').click()"), fertig(p, 120000))
    for s in (1, 2, 3): p.evaluate(f"document.querySelector('#zs{s}').open = true")
    zbw('wachturm'); p.click('.zbfarbe[data-r="stein"]'); p.click('#zbPalette [data-id="beige"]'); fertig(p); p.click('.zbfarbe[data-r="banner"]'); p.click('#zbPalette [data-id="nachtblau"]'); fertig(p); z = zb()
    check(z['farben']['stein'] == 'beige' and 'nachtblau' in z['fil'] and 'grau' not in z['fil'], 'Mauern beige, Banner nachtblau'); p.screenshot(path=f'{OUT}/zubehoer.png')
    p.click('.zbfarbe[data-r="efeu"]'); p.click('#zbPalette [data-id="schwarz"]'); fertig(p); check(any('gleiche Farbe wie die Kontur' in x for x in zb()['h']), 'Hinweis, wenn eine Farbe der Kontur gleicht'); p.click('#btnZurueck'); fertig(p); check(not zb()['h'], 'zurückgenommen')
    t0 = p.evaluate('performance.now()'); p.click('#zbStandard'); fertig(p); t1 = p.evaluate('performance.now()'); check(zb()['farben']['stein'] == 'grau' and t1 - t0 < 4000, f'Standardfarben ohne neue Geometrie ({round(t1 - t0)} ms)')
    p.click('#zbFigurFarben'); fertig(p); z = zb(); check(set(z['fil']) <= set(zustand(p)['p']['figuren'][0]['farben']['fil']), f'Filamente der Figur übernommen: {z["fil"]}')
    p.click('#btnWuerfel'); fertig(p); z = zb(); check(len(set(z['farben'].values())) == 4 and not z['h'], f'Farben gewürfelt: {z["farben"]}')
    p.evaluate("document.querySelector('#zbZeichen [data-v=\"turm\"]').click()"); fertig(p); check(zb()['w']['zeichen'] == 'turm' and p.locator('#zbZeichen .opt').count() == 14 and p.locator('#zbZeichen [data-v="blitz"]').count() == 0, 'Wappen auf dem Banner, kein Blitz')
    zbw('kerker'); check(p.input_value('#zbText') == 'SCHULDIG', 'Schild mit Vorgabe'); p.fill('#zbText', 'Pech'); p.wait_for_timeout(600); fertig(p); check(zb()['w']['text'] == 'Pech', 'eigene Schrift auf dem Kerker')
    zbw('ringe'); p.click('#zbGroesse [data-v="60o"]'); fertig(p); check(zb()['w']['groesse'] == '60o' and not zb()['pr'], 'Ringe für längliche Bases')
    k = '#zbStueck .stueck[data-k="brennt"]'; p.click(f'{k} [data-d="1"]'); p.click(f'{k} [data-d="1"]'); fertig(p); check(zb()['stueck'] == 10 and p.inner_text(f'{k} b') == '3', 'drei brennende Ringe')
    zbw('marschblock'); p.click('#zbReihen [data-v="4"]'); fertig(p); p.click('#zbLaenge [data-v="216"]'); fertig(p); check(zb()['w']['reihen'] == 4 and not zb()['pr'], 'Marschblock mit vier Reihen')
    zbw('baeume'); k = '#zbStueck .stueck[data-k="Eiche"]'; p.click(f'{k} [data-d="-1"]'); fertig(p); check(zb()['stueck'] == 6 and p.is_disabled(f'{k} [data-d="-1"]'), 'Eiche abgewählt')
    for v in ('zplatte', 'bau'): p.click(f'#ansichtZb [data-v="{v}"]'); p.wait_for_timeout(250); p.screenshot(path=f'{OUT}/zubehoer_{v}.png')
    zbw('kerker'); vorher = json.dumps(zustand_p(p), sort_keys=True)
    for knopf, endung in (('#btnLaden', '.3mf'), ('#dlStl', '_STL.zip'), ('#dlRep', '_Pruefbericht.txt'), ('#btnSave', '_Einstellungen.json')):
        with p.expect_download(timeout=60000) as d: p.click(knopf)
        f = f'{OUT}/zubehoer{endung}'; d.value.save_as(f); g = os.path.getsize(f); check(d.value.suggested_filename.endswith(endung) and g > 200, f'{d.value.suggested_filename} ({g // 1024} KB)')
        if endung == '.3mf':
            q = zipfile.ZipFile(f); check(q.testzip() is None and 'Metadata/plate_1.png' in q.namelist() and b'sparse_infill_density' in q.read('Metadata/model_settings.config'), 'Zubehör-Projekt mit Vorschaubild und Druckeinstellungen je Teil')
    check('ohne Fehler' in open(f'{OUT}/zubehoer_Pruefbericht.txt', encoding='utf-8').read(), 'Prüfbericht fürs Zubehör')
    p.click('#btnLink'); p.wait_for_timeout(300); link = p.evaluate('navigator.clipboard.readText()')
    q = ctx.new_page(); q.on('pageerror', lambda e: fehler.append(str(e))); q.goto(link); fertig(q, 120000); check(json.dumps(zustand_p(q), sort_keys=True) == vorher and q.is_visible('#zs1'), f'Link öffnet das Zubehör ({len(link)} Zeichen)')
    q.click('#bereich [data-v="figuren"]'); fertig(q); check(q.is_visible('#st1') and not q.is_visible('#zs1') and q.evaluate("!!window.__fg.erg"), 'zurück zu den Figuren'); q.close()
    br.close()
check(not fehler, f'keine Fehler in der Konsole {fehler[:3] if fehler else ""}')
print('\n' + (f'{len(mist)} Punkte offen' if mist else 'alles in Ordnung')); sys.exit(1 if mist else 0)
