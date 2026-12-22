// Testschnitt vorbereiten: schreibt eine Druckplatte als PrusaSlicer-3MF (Teile mit Extruder je Filament).
// node --import ./test/register.mjs test/schnitt.mjs aus.3mf projekt.json   (danach schnitt_bild.py)
import fs from 'node:fs';
import './laden.mjs';
import { zipSync, strToU8 } from '../js/vendor.js';
import { buildModel } from '../js/model.js';
const [, , aus, ein] = process.argv, r = buildModel(JSON.parse(fs.readFileSync(ein, 'utf8'))), pl = r.platten[0];
let mesh = '', items = '', cfg = '';
pl.items.forEach((it, n) => {
  const V = [], T = [], vol = [];
  for (const t of it.teile) {
    const o = V.length, a = T.length, P = t.arrays.positions, I = t.arrays.indices;
    for (let i = 0; i < P.length; i += 3) V.push(`<vertex x="${P[i].toFixed(5)}" y="${P[i + 1].toFixed(5)}" z="${P[i + 2].toFixed(5)}"/>`);
    for (let i = 0; i < I.length; i += 3) T.push(`<triangle v1="${I[i] + o}" v2="${I[i + 1] + o}" v3="${I[i + 2] + o}"/>`);
    vol.push(`<volume firstid="${a}" lastid="${T.length - 1}"><metadata type="volume" key="name" value="F${t.slot}"/><metadata type="volume" key="volume_type" value="ModelPart"/><metadata type="volume" key="matrix" value="1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 1"/><metadata type="volume" key="extruder" value="${t.slot}"/></volume>`);
  }
  mesh += `<object id="${n + 1}" type="model"><mesh><vertices>${V.join('')}</vertices><triangles>${T.join('')}</triangles></mesh></object>`;
  const x = (it.rect[0] + it.rect[2]) / 2 - (it.bb[0] + it.bb[2]) / 2, y = (it.rect[1] + it.rect[3]) / 2 - (it.bb[1] + it.bb[3]) / 2;
  items += `<item objectid="${n + 1}" transform="1 0 0 0 1 0 0 0 1 ${x} ${y} 0" printable="1"/>`;
  cfg += `<object id="${n + 1}" instances_count="1"><metadata type="object" key="name" value="${it.art}"/>${vol.join('')}</object>`;
});
const xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
fs.writeFileSync(aus, zipSync({
  '[Content_Types].xml': strToU8(xml + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>'),
  '_rels/.rels': strToU8(xml + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel-1" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>'),
  '3D/3dmodel.model': strToU8(`${xml}<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:slic3rpe="http://schemas.slic3r.org/3mf/2017/06"><metadata name="slic3rpe:Version3mf">1</metadata><resources>${mesh}</resources><build>${items}</build></model>`),
  'Metadata/Slic3r_PE_model.config': strToU8(`${xml}<config>${cfg}</config>`),
}));
fs.writeFileSync(aus.replace('.3mf', '.json'), JSON.stringify({ filamente: r.filamente, items: pl.items.map((i) => ({ art: i.art, rect: i.rect, name: i.name })), T: r.T, turm: pl.turmPos }));
