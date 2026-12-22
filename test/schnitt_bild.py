# Druckbahnen aus dem G-Code zeichnen: erste Schicht (Vorderseite) und letzte Farbschicht (Rückseite) in Filamentfarben.
# Aufruf: python3 test/schnitt_bild.py platte.gcode platte.json bild.png [figur-Nr]
import sys, re, json, math, numpy as np, cv2
g, meta, aus = sys.argv[1:4]; M = json.load(open(meta)); nr = int(sys.argv[4]) if len(sys.argv) > 4 else 0
figs = [i for i in M['items'] if i['art'] == 'figur']; r = figs[nr]['rect']; T = M['T']
S = 26; pad = 1.5
W = int((r[2] - r[0] + 2 * pad) * S); H = int((r[3] - r[1] + 2 * pad) * S)
hx = lambda c: tuple(int(c[i:i + 2], 16) for i in (5, 3, 1))
def shade(c, k): return tuple(int(max(0, min(255, v * k + (18 if sum(c) < 90 else 0)))) for v in c)
ebenen = {0.2: 'vorn', T: 'hinten'}
bild = {k: np.full((H, W, 3), 232, np.uint8) for k in ebenen}
z = 0; x = y = e = 0; tool = 0; n = {}; laenge = {}
num = re.compile(r'([XYZEF])(-?\d*\.?\d+)')
A = math.pi * 1.75 ** 2 / 4
for line in open(g):
    if line[0] == 'T' and line[1:2].isdigit(): tool = int(line[1:].split()[0]); continue
    if not line.startswith(('G1', 'G0', 'G92')): continue
    d = {k: float(v) for k, v in num.findall(line)}
    if line.startswith('G92'): e = d.get('E', e); continue
    if 'Z' in d: z = round(d['Z'], 3)
    nx, ny, ne = d.get('X', x), d.get('Y', y), d.get('E', e)
    if ne > e and (nx != x or ny != y):
        L = math.hypot(nx - x, ny - y); b = (ne - e) * A / L / 0.2 + 0.2 * (1 - math.pi / 4)
        if z in bild and 0.1 < b < 1.5 and r[0] - 1 <= (x + nx) / 2 <= r[2] + 1 and r[1] - 1 <= (y + ny) / 2 <= r[3] + 1:
            c = hx(M['filamente'][tool]['color']); I = bild[z]
            p = lambda a, q: (int(((a - r[0] + pad) * S) * 16), int((H - (q - r[1] + pad) * S) * 16))
            cv2.line(I, p(x, y), p(nx, ny), shade(c, .74), max(1, round(b * S)), cv2.LINE_AA, 4)
            cv2.line(I, p(x, y), p(nx, ny), shade(c, .97), max(1, round((b - .09) * S)), cv2.LINE_AA, 4)
    x, y, e = nx, ny, ne
v = cv2.rotate(bild[0.2], cv2.ROTATE_180); v = cv2.flip(v, 1)   # Vorderseite von unten gesehen
h = cv2.rotate(bild[T], cv2.ROTATE_180)
cv2.imwrite(aus, np.hstack([v, h]))
