# Stilproben in der echten 3D-Vorschau des Generators fotografieren (Arbeitskopie stilrepo)
import os, sys, json, io, base64; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../test'))
from seite import *
from PIL import Image
AUS = os.environ.get('OUT', '/tmp/stilproben'); os.makedirs(AUS, exist_ok=True)
FARBEN = "async () => { const m = await import('./js/stil/stile.js'); const o = {}; for (const f of Object.keys(m.FIGUREN)) for (const s of Object.keys(m.STILE)) o[f + '/' + s] = { ...m.farbenVon(f, s), base: m.FIGUREN[f].base, name: m.FIGUREN[f].name }; return o; }"
def projekt(alle, liste, **k):
    fs = []
    for figur, stil, boden in liste:
        q = alle[f'{figur}/{stil}']; r = q['rollen']; hell = r.get('mittel') or r.get('metall') or 2
        fs.append({'name': q['name'], 'anzahl': 1, 'probe': {'figur': figur, 'stil': stil}, 'sp': {'volk': 'ork' if figur == 'ork' else 'mensch'},
                   'farben': {'fil': q['fil'], 'rollen': {'linie': 1, 'sockel': 1, 'boden': boden or 1, 'rand': 1, **{a: r.get(a, 1) for a in ('haut', 'haar', 'stoff', 'hose', 'metall', 'leder', 'hell')}, 'akzent': r.get('umhang', r.get('stoff', 1))}},
                   'base': {'form': 'rund', 'groesse': q['base'], 'boden': 'stein' if figur != 'ork' else 'erde', 'rand': False, 'text': ''}})
    return {'massstab': 32, 'stil': 'comic', 'figuren': fs, **k}
def setze(p, q, sicht='trupp'):
    p.evaluate("""(q) => new Promise((ok) => { const d = new File([JSON.stringify(q)], 'x.json'), t = new DataTransfer(); t.items.add(d); const f = document.querySelector('#fileLoad'); f.files = t.files; f.dispatchEvent(new Event('change')); setTimeout(ok, 250); })""", q)
    fertig(p); p.click(f'#ansicht [data-v="{sicht}"]'); p.wait_for_timeout(400)
def foto(p, w, h, richtung, naeher=1.0, hoch=0.0):
    d = p.evaluate("""([w, h, r, n, hoch]) => { const B = window.__fg.buehne, k = B.kam, z = B.steuer.target;
      B.r.setPixelRatio(1); B.r.setSize(w, h, false); k.aspect = w / h; k.updateProjectionMatrix(); B.einpassen(B.sicht);
      const d = k.position.distanceTo(z), l = Math.hypot(...r); k.position.set(z.x + r[0] / l * d, z.y + r[1] / l * d, z.z + r[2] / l * d);
      const v = k.position.clone().sub(z).multiplyScalar(1 / n); z.z += hoch; k.position.copy(z).add(v); B.steuer.update(); B.zeichne();
      return B.r.domElement.toDataURL('image/png').split(',')[1]; }""", [w, h, richtung, naeher, hoch])
    b = Image.open(io.BytesIO(base64.b64decode(d))).convert('RGBA'); g = Image.new('RGBA', b.size, (226, 231, 235, 255)); g.alpha_composite(b); return g.convert('RGB')
if __name__ == '__main__':
    httpd, fehler = serve(), []
    with sync_playwright() as pw:
        br = browser(pw); ctx = br.new_context(viewport={'width': 1400, 'height': 900}); p = oeffnen(ctx, fehler); alle = p.evaluate(FARBEN)
        bilder = []
        for st in ('kontur', 'holz', 'zinn'):
            for fi in ('ritterin', 'ork'):
                setze(p, projekt(alle, [(fi, st, 0)]), 'figur'); bilder.append(foto(p, 900, 940, [-0.3, -1, 0.2], 1.0))
                if p.evaluate('window.__fg.erg.probleme.length + window.__fg.erg.warnungen.length'): print(fi, st, p.evaluate('window.__fg.erg.probleme'), p.evaluate('window.__fg.erg.warnungen'))
        o = Image.new('RGB', (1800, 940 * 3))
        for i, b in enumerate(bilder): o.paste(b, ((i % 2) * 900, (i // 2) * 940))
        o.save(AUS + '/stil3d.png'); o.resize((1200, 1880), Image.LANCZOS).save(AUS + '/stil3d_k.png')
        br.close()
    print('Fehler', fehler)
