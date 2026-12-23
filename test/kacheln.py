# Kachelbilder des Zubehörs neu zeichnen (bilder/zubehoer/*.webp), mit den Standardfarben aus der 3D-Bühne.
# Aufruf: python3 test/kacheln.py [id …]
import base64, sys
from seite import *
ZIEL = os.path.join(ROOT, 'bilder', 'zubehoer'); os.makedirs(ZIEL, exist_ok=True)
BILD = """() => {
  const b = window.__fg.buehne, W = 480, H = 400, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  b.gruppe.traverse((o) => { if (o.material && o.material.map) o.visible = false; });   // ohne Bodenschatten
  b.r.setPixelRatio(1); b.r.setSize(W, H, false); b.kam.aspect = W / H; b.kam.updateProjectionMatrix(); b.einpassen('bau');
  const d = b.steuer.target.clone().sub(b.kam.position).multiplyScalar(window.__naeher || 0.1); b.kam.position.add(d); b.steuer.update(); b.zeichne();
  cv.getContext('2d').drawImage(b.r.domElement, 0, 0, W, H); b.groesse(); return cv.toDataURL('image/webp', 0.86);
}"""
httpd, fehler = serve(), []
with sync_playwright() as pw:
    br = browser(pw); ctx = br.new_context(viewport={'width': 1300, 'height': 900}); p = oeffnen(ctx, fehler)
    p.click('#bereich [data-v="zubehoer"]'); fertig(p)
    ids = sys.argv[1:] or p.evaluate("[...document.querySelectorAll('#zbListe .opt')].map(b => b.dataset.v)")
    for i in ids:
        p.evaluate(f"document.querySelector('#zbListe [data-v=\"{i}\"]').click()"); fertig(p, 120000); p.wait_for_timeout(200)
        d = base64.b64decode(p.evaluate(BILD).split(',', 1)[1]); open(f'{ZIEL}/{i}.webp', 'wb').write(d); print(i, len(d) // 1024, 'KB', flush=True)
    br.close()
