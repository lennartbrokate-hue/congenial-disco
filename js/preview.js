// preview.js – 3D-Bühne (three.js): Figur auf ihrer Base, ganzer Trupp, Zubehör oder Druckplatte.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { anzeige } from './maler.js';

const BETT = 256;

export class Buehne {
  constructor(el) {
    this.el = el;
    this.r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    this.r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.r.setClearColor(0x000000, 0);
    el.appendChild(this.r.domElement);
    this.szene = new THREE.Scene();
    this.kam = new THREE.PerspectiveCamera(26, 1, 1, 6000);
    this.kam.up.set(0, 0, 1);
    this.steuer = new OrbitControls(this.kam, this.r.domElement);
    this.steuer.enableDamping = true;
    this.steuer.dampingFactor = 0.12;
    this.steuer.maxPolarAngle = Math.PI * 0.94;
    this.steuer.addEventListener('change', () => this.zeichne());
    // Licht so gewählt, dass die Farben auf der stehenden Vorder- und Rückseite wie das Filament aussehen
    this.szene.add(new THREE.HemisphereLight(0xffffff, 0xdfe5ea, 1.6));
    for (const [x, y, z, h] of [[-90, -260, 150, 1.95], [110, 260, 140, 1.95], [-60, -40, 260, 0.35]]) { const l = new THREE.DirectionalLight(0xffffff, h); l.position.set(x, y, z); this.szene.add(l); }
    this.gruppe = new THREE.Group(); this.szene.add(this.gruppe);
    this.stoffe = new Map();
    this.geos = [];
    this.schatten = this.schattenBild();
    this.sicht = null; this.gross = 60; this.dreh = null;
    new ResizeObserver(() => this.groesse()).observe(el);
    this.groesse();
    const lauf = () => { if (this.dreh) this.dreheWeiter(); if (this.steuer.update()) this.zeichne(); requestAnimationFrame(lauf); };
    requestAnimationFrame(lauf);
  }

  schattenBild() {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'), v = g.createRadialGradient(64, 64, 6, 64, 64, 63);
    v.addColorStop(0, 'rgba(22,32,42,.46)'); v.addColorStop(0.55, 'rgba(22,32,42,.26)'); v.addColorStop(1, 'rgba(22,32,42,0)');
    g.fillStyle = v; g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }

  groesse() {
    const w = this.el.clientWidth || 300, h = this.el.clientHeight || 300;
    this.r.setSize(w, h, false);
    this.kam.aspect = w / h;
    this.kam.updateProjectionMatrix();
    if (this.sicht) this.einpassen(this.sicht, true);
    this.zeichne();
  }
  zeichne() { this.r.render(this.szene, this.kam); }

  leeren() {
    this.gruppe.clear();
    for (const g of this.geos) g.dispose();
    this.geos = [];
  }
  stoff(hex) {
    const f = anzeige(hex);
    if (!this.stoffe.has(f)) this.stoffe.set(f, new THREE.MeshStandardMaterial({ color: f, roughness: 0.86, metalness: 0, flatShading: true }));
    return this.stoffe.get(f);
  }
  geo(t) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(t.positions, 3));
    g.setIndex(new THREE.BufferAttribute(t.indices, 1));
    this.geos.push(g);
    return g;
  }
  teil(teile, farben, x = 0, y = 0) {
    const o = new THREE.Group();
    for (const t of teile) o.add(new THREE.Mesh(this.geo(t), this.stoff(farben[t.slot - 1])));
    o.position.set(x, y, 0);
    return o;
  }
  bodenschatten(x, y, b, t = b) {
    const g = new THREE.PlaneGeometry(b * 1.75, t * 1.75); this.geos.push(g);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: this.schatten, transparent: true, depthWrite: false }));
    m.position.set(x, y, -0.05);
    return m;
  }

  /** art: 'figur' (die bearbeitete Figur), 'trupp' (alle), 'platte' (Druckplatten). */
  zeige(erg, art, aktiv, halten) {
    this.leeren();
    const F = erg.filamente.map((f) => f.color);
    if (art === 'platte') {
      const geo = {};
      this.druckplatten(erg.platten, (pl, X, Y) => {
        for (const it of pl.items) {
          const o = new THREE.Group();
          for (const t of erg.teile[it.key]) { const g = (geo[it.key + '/' + t.slot] ||= this.geo(t)); o.add(new THREE.Mesh(g, this.stoff(F[t.slot - 1]))); }
          o.position.set(X + it.x, Y + it.y, 0); this.gruppe.add(o);
        }
      });
    } else {
      const wer = art === 'trupp' ? erg.figuren.flatMap((g) => Array.from({ length: g.anzahl }, (_, n) => ({ g, n }))) : [{ g: erg.figuren[Math.min(aktiv, erg.figuren.length - 1)], n: 0 }];
      // Aufstellung: große nach hinten, höchstens sechs in einer Reihe
      wer.sort((a, b) => a.g.meta.hoehe - b.g.meta.hoehe);
      const jeReihe = wer.length <= 4 ? wer.length : Math.min(7, Math.ceil(Math.sqrt(wer.length * 2.1)));
      let y = 0, hoch = 0, breit = 0, vorige = 0;
      for (let i = 0; i < wer.length; i += jeReihe) {
        const reihe = wer.slice(i, i + jeReihe), b = reihe.map((q) => Math.max(q.g.meta.D, q.g.meta.breite) + 5), W = b.reduce((s, v) => s + v, 0), D = Math.max(...reihe.map((q) => q.g.meta.B));
        if (i) y += vorige / 2 + D / 2 + 20;
        let x = -W / 2;
        reihe.forEach((q, j) => {
          const s = q.g.sockel[Math.min(q.n, q.g.sockel.length - 1)];
          this.gruppe.add(this.bodenschatten(x + b[j] / 2, y, q.g.meta.D, q.g.meta.B));
          this.gruppe.add(this.teil([...q.g.figur, ...s], F, x + b[j] / 2, y));
          x += b[j];
        });
        hoch = Math.max(hoch, ...reihe.map((q) => q.g.meta.hoehe + 6)); breit = Math.max(breit, W); vorige = D;
      }
      this.kasten = { c: [0, y / 2, hoch * 0.46], w: Math.max(breit, 34), h: hoch, t: y + vorige };
    }
    this.fertig(art, halten);
  }
  /** Druckplatten nebeneinander legen, Teile und Reinigungsturm darauf. */
  druckplatten(platten, belege) {
    const n = platten.length, spalten = Math.ceil(Math.sqrt(n)), abst = BETT + 26, w = spalten * abst - 26, h = Math.ceil(n / spalten) * abst - 26;
    platten.forEach((pl, i) => {
      const X = (i % spalten) * abst, Y = -Math.floor(i / spalten) * abst;
      const bg = new THREE.BoxGeometry(BETT, BETT, 3); this.geos.push(bg);
      const bett = new THREE.Mesh(bg, new THREE.MeshStandardMaterial({ color: 0x5f6a73, roughness: 1 })); bett.position.set(X + BETT / 2, Y + BETT / 2, -1.55); this.gruppe.add(bett);
      belege(pl, X, Y);
      if (pl.turm) {
        const tg = new THREE.BoxGeometry(pl.turm.w, pl.turm.d, 3); this.geos.push(tg);
        const t = new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ color: 0xffb44a, transparent: true, opacity: 0.75 })); t.position.set(X + pl.turm.x + pl.turm.w / 2, Y + pl.turm.y + pl.turm.d / 2, 1.5); this.gruppe.add(t);
      }
    });
    this.kasten = { c: [w / 2, BETT - h / 2, 0], w, h: 4, t: h };
  }
  /** Zubehör. z: Ergebnis aus dem Worker mit den Netzen (z.teile), farbe: Rolle -> Farbwert, art: 'bau' (aufgestellt) oder 'zplatte'. */
  zeigeZubehoer(z, farbe, art, halten) {
    this.leeren();
    const geo = z.teile.map((t) => t.koerper.map((k) => [this.geo(k), k.rolle])), teil = (nr) => { const o = new THREE.Group(); for (const [g, r] of geo[nr]) o.add(new THREE.Mesh(g, this.stoff(farbe(r)))); return o; };
    if (art === 'zplatte') this.druckplatten(z.platten, (pl, X, Y) => { for (const it of pl.items) { const o = teil(it.t); o.rotation.z = (it.dreh * Math.PI) / 180; o.position.set(X + it.x, Y + it.y, 0); this.gruppe.add(o); } });
    else {
      for (const [nr, m] of z.szene.teile) { const o = teil(nr); o.matrixAutoUpdate = false; o.matrix.fromArray(m); this.gruppe.add(o); }
      for (const [x, y, b, t] of z.szene.stand) this.gruppe.add(this.bodenschatten(x, y, b, t));
      const [x0, y0, z0, x1, y1, z1] = z.szene.kasten;
      this.kasten = { c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], w: x1 - x0, h: z1 - z0, t: y1 - y0, dir: { oben: [-0.12, -0.75, 1], schraeg: [-0.42, -1, 0.72], vorn: [-0.46, -1, 0.42] }[z.sicht] };
    }
    this.fertig(art, halten && this.zart === z.art); this.zart = z.art;
  }
  /** Nach dem Aufbauen: Kamera einpassen (oder halten) und zeichnen. */
  fertig(art, halten) {
    if (!halten || this.sicht !== art) this.einpassen(art);
    else { const k = this.kasten, q = this.kastenAlt; if (q && Math.abs(k.h - q.h) + Math.abs(k.w - q.w) + Math.abs(k.t - q.t) > 4) this.einpassen(art, true); }
    this.sicht = art; this.kastenAlt = this.kasten;
    this.zeichne();
  }

  /** Kamera so stellen, dass alles zu sehen ist (unten und oben bleibt Platz für die Knöpfe). */
  einpassen(art, richtungHalten = false) {
    const k = this.kasten;
    if (!k) return;
    const v = (this.kam.fov * Math.PI) / 360, a = this.kam.aspect, dir = new THREE.Vector3();
    if (richtungHalten) dir.copy(this.kam.position).sub(this.steuer.target).normalize();
    else if (art === 'platte' || art === 'zplatte') dir.set(0, -0.42, 1).normalize();
    else if (k.dir) dir.set(...k.dir).normalize();
    else dir.set(-0.34, -1, art === 'trupp' ? 0.5 : 0.2).normalize();
    // Abstand so, dass alle acht Ecken des Kastens ins Bild passen; oben bleibt Platz für die Umschalter
    const hoehe = this.el.clientHeight || 400, frei = hoehe < 460 ? 0.8 : 0.86, rechts = new THREE.Vector3(-dir.y, dir.x, 0).normalize(), hoch = new THREE.Vector3().crossVectors(dir, rechts);
    let d = 10;
    for (const x of [-0.5, 0.5]) for (const y of [-0.5, 0.5]) for (const z of [-0.5, 0.5]) {
      const p = new THREE.Vector3(x * k.w, y * k.t, z * k.h), tiefe = p.dot(dir);
      d = Math.max(d, tiefe + Math.abs(p.dot(rechts)) / (Math.tan(v) * a * 0.93), tiefe + Math.abs(p.dot(hoch)) / (Math.tan(v) * frei));
    }
    this.steuer.target.set(...k.c).addScaledVector(hoch, d * Math.tan(v) * (hoehe < 460 ? 0.12 : 0.05)); // etwas nach unten rücken
    this.kam.position.copy(this.steuer.target).addScaledVector(dir, d);
    this.kam.near = Math.max(1, d / 50); this.kam.far = d * 12; this.kam.updateProjectionMatrix();
    this.steuer.update();
    this.zeichne();
  }

  /** Einmal um die Figur herumgehen (halbe Drehung). */
  wenden() {
    const p = this.kam.position.clone().sub(this.steuer.target);
    this.dreh = { w0: Math.atan2(p.y, p.x), r: Math.hypot(p.x, p.y), z: p.z, t0: performance.now(), dauer: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 520 };
  }
  dreheWeiter() {
    const q = this.dreh, t = Math.min(1, (performance.now() - q.t0) / q.dauer), e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2, w = q.w0 + Math.PI * e;
    this.kam.position.set(this.steuer.target.x + q.r * Math.cos(w), this.steuer.target.y + q.r * Math.sin(w), this.steuer.target.z + q.z);
    this.steuer.update();
    this.zeichne();
    if (t >= 1) this.dreh = null;
  }

  /** Vorschaubilder für die Projektdatei: [png512, png128]. */
  async bilder() {
    const out = [], merke = this.kam.position.clone(), a = this.kam.aspect, z = this.steuer.target.clone(), g = this.r.getSize(new THREE.Vector2()), pr = this.r.getPixelRatio();
    this.r.setPixelRatio(1); this.kam.aspect = 1; this.r.setSize(512, 512, false); this.kam.updateProjectionMatrix();
    this.einpassen(this.sicht);
    for (const s of [512, 128]) {
      const cv = document.createElement('canvas'); cv.width = cv.height = s;
      cv.getContext('2d').drawImage(this.r.domElement, 0, 0, s, s);
      const b = await new Promise((ok) => cv.toBlob(ok, 'image/png'));
      out.push(new Uint8Array(await b.arrayBuffer()));
    }
    this.r.setPixelRatio(pr); this.r.setSize(g.x, g.y, false); this.kam.aspect = a; this.steuer.target.copy(z); this.kam.position.copy(merke); this.kam.updateProjectionMatrix(); this.steuer.update(); this.zeichne();
    return out;
  }
}
