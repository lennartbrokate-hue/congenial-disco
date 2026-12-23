# Bilder für die README aus der echten Vorschau: python3 test/bilder.py     (schreibt nach bilder/)
import io, json, sys
from seite import *
from PIL import Image, ImageChops
ZIEL = os.path.join(ROOT, 'bilder')
NUR = '.leiste-kopf, header, .leiste-fuss, .seiten, main > :not(.buehne), .buehne > :not(#three):not(#flach) { display: none !important; }'

def setze(p, projekt, sicht, dreh=None):
    p.evaluate("""([q, sicht]) => new Promise((ok) => { const d = new File([JSON.stringify(q)], 'x.json'), t = new DataTransfer(); t.items.add(d); const f = document.querySelector('#fileLoad'); f.files = t.files; f.dispatchEvent(new Event('change')); setTimeout(ok, 250); })""", [projekt, sicht])
    fertig(p); p.click(f'#ansicht [data-v="{sicht}"]'); p.wait_for_timeout(400)

def zu(b, rand=26):
    """Leeren Rand abschneiden (die weichen Schatten dürfen anliegen)."""
    k = ImageChops.difference(b, Image.new('RGB', b.size, (238, 242, 245))).convert('L').point(lambda v: 255 if v > 40 else 0).getbbox()
    return b.crop((max(0, k[0] - rand), max(0, k[1] - rand), min(b.width, k[2] + rand), min(b.height, k[3] + rand)))

def foto(p, w, h, richtung=None, naeher=1.0, hoch=0.0):
    """Bild der 3D-Bühne in w × h Pixeln; richtung: Blickrichtung der Kamera."""
    d = p.evaluate("""([w, h, r, n, hoch]) => {
      const B = window.__fg.buehne, k = B.kam, z = B.steuer.target;
      B.r.setPixelRatio(1); B.r.setSize(w, h, false); k.aspect = w / h; k.updateProjectionMatrix(); B.einpassen(B.sicht);
      if (r) { const d = k.position.distanceTo(z), l = Math.hypot(...r); k.position.set(z.x + r[0] / l * d, z.y + r[1] / l * d, z.z + r[2] / l * d); }
      const v = k.position.clone().sub(z).multiplyScalar(1 / n); z.z += hoch; k.position.copy(z).add(v); B.steuer.update(); B.zeichne();
      return B.r.domElement.toDataURL('image/png').split(',')[1]; }""", [w, h, richtung, naeher, hoch])
    import base64
    b = Image.open(io.BytesIO(base64.b64decode(d))).convert('RGBA')
    g = Image.new('RGBA', b.size, (238, 242, 245, 255)); g.alpha_composite(b)
    return g.convert('RGB')

NUR_ZB = 'zubehoer' in sys.argv
httpd, fehler = serve(), []
with sync_playwright() as pw:
    br = browser(pw); ctx = br.new_context(viewport={'width': 1500, 'height': 950}); p = oeffnen(ctx, fehler)
    if not NUR_ZB:
      alle = p.evaluate("async () => { const m = await import('./js/params.js'); return m.VORLAGEN.map((v) => m.ausVorlage(v.id)); }")
      ids = p.evaluate("async () => (await import('./js/params.js')).VORLAGEN.map((v) => v.id)")
      F = dict(zip(ids, alle)); P = lambda fs, **k: {'massstab': 32, 'figuren': fs, **k}
      art = lambda *a: [q for q in alle if q['sp']['art'] in a]
      setze(p, P(art('fuss')), 'trupp'); zu(foto(p, 2100, 1300, [-0.12, -1, 0.42], 1.05, 2)).save(f'{ZIEL}/beispiele.png', optimize=True)
      setze(p, P(art('reiter', 'tier')), 'trupp'); zu(foto(p, 2100, 1300, [-0.12, -1, 0.5], 1.05, 2)).save(f'{ZIEL}/reiter_und_tiere.png', optimize=True)
      # Vorder- und Rückseite (dieselbe Figur, einmal umrundet)
      b = []
      for v in ('ork', 'ritter', 'daemon'):
          setze(p, P([F[v]]), 'figur'); b += [foto(p, 460, 620, [-0.42, -1, 0.24], 1.05), foto(p, 460, 620, [-0.42, 1, 0.24], 1.05)]
      o = Image.new('RGB', (460 * 6, 620)); [o.paste(x, (460 * i, 0)) for i, x in enumerate(b)]
      o = zu(o, 10); o.resize((1840, round(o.height * 1840 / o.width)), Image.LANCZOS).save(f'{ZIEL}/vorn_hinten.png', optimize=True)
      # Druckplatte
      trupp = []
      for v, n in (('ork', 4), ('goblin', 5), ('troll', 1)): q = json.loads(json.dumps(F[v])); q['anzahl'] = n; q['farben']['fil'] = F['ork']['farben']['fil']; trupp.append(q)
      setze(p, P(trupp, nummern=True), 'platte'); zu(foto(p, 1300, 1000, [0, -0.3, 1], 1.0), 6).save(f'{ZIEL}/platte.png', optimize=True)
      setze(p, P(trupp, nummern=True), 'trupp'); zu(foto(p, 1600, 1000, [-0.15, -1, 0.4], 1.05, 2)).save(f'{ZIEL}/trupp.png', optimize=True)
      print('Platten', p.evaluate('window.__fg.erg.platten.length'), p.evaluate('window.__fg.erg.rw'))
    # Zubehör: alle 16 Teile in Standardfarben, vier je Reihe
    b = []
    p.click('#bereich [data-v="zubehoer"]'); fertig(p, 120000)
    for v in p.evaluate("[...document.querySelectorAll('#zbListe .opt')].map(b => b.dataset.v)"):
        p.evaluate(f"document.querySelector('#zbListe [data-v=\"{v}\"]').click()"); fertig(p, 120000); p.wait_for_timeout(200); b.append(foto(p, 520, 440, None, 1.04))
    o = Image.new('RGB', (520 * 4, 440 * 4)); [o.paste(x, (520 * (i % 4), 440 * (i // 4))) for i, x in enumerate(b)]; o.resize((1840, 1557), Image.LANCZOS).quantize(255, dither=Image.Dither.NONE).save(f'{ZIEL}/zubehoer.png', optimize=True)
    br.close()
print('Fehler:', fehler); os.system(f'ls -la {ZIEL}')
