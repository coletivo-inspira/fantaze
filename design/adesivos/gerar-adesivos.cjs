/* Cartela de adesivos do Fantazê (A4, para papel adesivo; recortar na linha cinza em volta da borda branca).
   Uso no ambiente do Claude: node design/adesivos/gerar-adesivos.cjs (deps em /tmp/t) */
const fs = require('fs');
const P = '/sessions/blissful-wizardly-hypatia/mnt/fantaze';
const OUT = P + '/design/adesivos';
const A = '../../src/assets/';

/* contorno "die-cut": linha de corte cinza + borda branca grossa por trás do desenho */
const cut = (shape) => `<g>${shape.replace('/>', ' fill="#fff" stroke="#c9beb7" stroke-width="13" stroke-linejoin="round"/>')}${shape.replace('/>', ' fill="#fff" stroke="#fff" stroke-width="11" stroke-linejoin="round"/>')}</g>`;
const svg = (w, h, inner, vb) => `<svg viewBox="${vb || `-8 -8 ${w + 16} ${h + 16}`}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
let n = 0; const id = () => 'p' + (n++);

function arcText(text, r, cx, cy, size, color, top = true, ls = 2) {
  const i = id();
  const d = top ? `M${cx - r},${cy} a${r},${r} 0 1,1 ${2 * r},0` : `M${cx - r},${cy} a${r},${r} 0 0,0 ${2 * r},0`;
  return `<defs><path id="${i}" d="${d}"/></defs><text fill="${color}" font-family="Nunito" font-weight="800" font-size="${size}" letter-spacing="${ls}"><textPath href="#${i}" startOffset="50%" text-anchor="middle">${text}</textPath></text>`;
}
function scallop(cx, cy, r, k, amp) {
  let d = ''; for (let i = 0; i <= 360; i += 2) { const a = (i * Math.PI) / 180, rr = r + Math.cos(a * k) * amp; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(2) + ',' + (cy + Math.sin(a) * rr).toFixed(2); }
  return `<path d="${d}Z"/>`;
}
function star(cx, cy, R, r, pts) {
  let d = ''; for (let i = 0; i < pts * 2; i++) { const a = (i * Math.PI) / pts - Math.PI / 2, rr = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(2) + ',' + (cy + Math.sin(a) * rr).toFixed(2); }
  return `<path d="${d}Z"/>`;
}
const T = (x, y, txt, size, color, font = 'Fraunces', weight = 600, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="${font}" font-weight="${weight}" font-size="${size}" fill="${color}" ${extra}>${txt}</text>`;
const IMG = (src, x, y, w, h) => `<image href="${A}${src}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`;

const S = [];
/* 1. asa grande recortada */
S.push({ w: 46, html: `<img class="dc" src="${A}logo-asa.png" style="width:38mm">` });
/* 2. logo completa num selo branco */
S.push({ w: 68, html: svg(240, 70, cut('<rect x="0" y="0" width="240" height="70" rx="35"/>') + `<rect x="0" y="0" width="240" height="70" rx="35" fill="#fff8f4"/>` + IMG('logo-completa.png', 22, 8, 196, 54)) });
/* 3. selo redondo "Eu atravessei o portal" */
S.push({ w: 41, html: svg(140, 140, cut('<circle cx="70" cy="70" r="70"/>') + `<circle cx="70" cy="70" r="70" fill="#8e1a1f"/><circle cx="70" cy="70" r="62" fill="none" stroke="#c9a24b" stroke-width="2"/><circle cx="70" cy="70" r="36" fill="#fff8f4"/>` + arcText('EU ATRAVESSEI', 48, 70, 70, 11, '#ffb86f') + arcText('O PORTAL ✦', 56, 70, 70, 11, '#ffb86f', false) + IMG('logo-asa.png', 46, 46, 48, 48)) });
/* 4. flor "Diamante da Temporada" */
S.push({ w: 41, html: svg(140, 140, cut(scallop(70, 70, 64, 12, 6)) + scallop(70, 70, 64, 12, 6).replace('/>', ' fill="#f6c3cf"/>') + `<circle cx="70" cy="70" r="50" fill="#fff8f4" stroke="#c9a24b" stroke-width="1.5"/>
    <path d="M56 52 h28 l9 11 -23 27 -23 -27z" fill="#bfe3f5" stroke="#8e1a1f" stroke-width="2" stroke-linejoin="round"/><path d="M47 63 h46 M61 52 l9 38 9 -38" fill="none" stroke="#8e1a1f" stroke-width="1.4"/>` + T(70, 106, 'Diamante da', 10.5, '#8e1a1f') + T(70, 119, 'Temporada', 10.5, '#8e1a1f')) });
/* 5. balão #fantaze */
S.push({ w: 44, html: svg(160, 96, cut('<path d="M18 0 H142 a18 18 0 0 1 18 18 V58 a18 18 0 0 1 -18 18 H58 L34 96 L38 76 H18 a18 18 0 0 1 -18 -18 V18 a18 18 0 0 1 18 -18z"/>') + `<path d="M18 0 H142 a18 18 0 0 1 18 18 V58 a18 18 0 0 1 -18 18 H58 L34 96 L38 76 H18 a18 18 0 0 1 -18 -18 V18 a18 18 0 0 1 18 -18z" fill="#ff6b4a"/>` + T(80, 49, '#fantaze', 26, '#fff8f4')) });
/* 6. faixa "Personagem principal" */
S.push({ w: 65, html: svg(240, 70, cut('<path d="M0 18 L30 18 L30 6 L210 6 L210 18 L240 18 L226 40 L240 62 L200 62 L200 50 L40 50 L40 62 L0 62 L14 40Z"/>') + `<path d="M0 18 L40 18 L40 62 L0 62 L14 40Z" fill="#8e1a1f"/><path d="M240 18 L200 18 L200 62 L240 62 L226 40Z" fill="#8e1a1f"/><path d="M30 6 H210 V50 H30Z" fill="#d8302a"/><path d="M30 50 L40 62 V50Z M210 50 L200 62 V50Z" fill="#5a0f12"/>` + T(120, 34, 'PERSONAGEM PRINCIPAL', 13, '#fff8f4', 'Nunito', 800, 'letter-spacing="1.5"')) });
/* 7. portal em arco */
S.push({ w: 34, html: svg(110, 150, cut('<path d="M0 150 V55 A55 55 0 0 1 110 55 V150Z"/>') + `<defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb86f"/><stop offset=".6" stop-color="#f26b2d"/><stop offset="1" stop-color="#d8302a"/></linearGradient></defs><path d="M0 150 V55 A55 55 0 0 1 110 55 V150Z" fill="url(#pg)"/><path d="M10 150 V57 A45 45 0 0 1 100 57 V150" fill="none" stroke="#fff8f4" stroke-width="2"/>` + IMG('grafismos/sparkles.png', 64, 22, 26, 26).replace('href', 'style="filter:brightness(0) invert(1)" href') + T(55, 92, 'Um novo', 15, '#fff8f4') + T(55, 110, 'mundo', 15, '#fff8f4') + T(55, 128, 'à mesa', 15, '#fff8f4')) });
/* 8. macaron */
S.push({ w: 36, html: svg(130, 130, cut('<circle cx="65" cy="65" r="65"/>') + `<circle cx="65" cy="65" r="65" fill="#fff8f4"/><ellipse cx="65" cy="44" rx="46" ry="17" fill="#f6b3c4"/><rect x="22" y="52" width="86" height="10" rx="5" fill="#fffaf2" stroke="#f0d6c8" stroke-width="1"/><ellipse cx="65" cy="70" rx="46" ry="15" fill="#e58aa4"/><ellipse cx="52" cy="38" rx="13" ry="4" fill="#fff" opacity=".5"/>` + T(65, 104, 'DOCE', 11, '#8e1a1f', 'Nunito', 800, 'letter-spacing="1.5"') + T(65, 117, 'TEMPORADA', 11, '#8e1a1f', 'Nunito', 800, 'letter-spacing="1.5"')) });
/* 9. xícara (grafismo) recortada com etiqueta */
S.push({ w: 38, html: `<div class="combo"><img class="dc" src="${A}grafismos/cup.png" style="width:30mm"><span class="lab" style="background:#8fb3dd">Chá das cinco</span></div>` });
/* 10. talheres + frase */
S.push({ w: 44, html: svg(150, 150, cut('<rect x="0" y="0" width="150" height="150" rx="30"/>') + `<rect x="0" y="0" width="150" height="150" rx="30" fill="#ffb86f"/><rect x="8" y="8" width="134" height="134" rx="24" fill="none" stroke="#8e1a1f" stroke-width="2" stroke-dasharray="4 4"/>` + IMG('grafismos/cutlery.png', 32, 16, 86, 80) + T(75, 112, 'Bom apetite,', 15, '#8e1a1f') + T(75, 130, 'viajante!', 15, '#8e1a1f')) });
/* 11. ingressos "Próxima parada" */
S.push({ w: 59, html: svg(220, 90, cut('<path d="M0 0 H220 V30 a15 15 0 0 0 0 30 V90 H0 V60 a15 15 0 0 0 0 -30Z"/>') + `<path d="M0 0 H220 V30 a15 15 0 0 0 0 30 V90 H0 V60 a15 15 0 0 0 0 -30Z" fill="#fbdccb"/><line x1="160" y1="8" x2="160" y2="82" stroke="#8e1a1f" stroke-width="2" stroke-dasharray="5 5"/>` + T(84, 36, 'PRÓXIMA PARADA', 11, '#d8302a', 'Nunito', 800, 'letter-spacing="2"') + T(84, 62, 'outro universo', 20, '#8e1a1f') + IMG('grafismos/tickets.png', 166, 20, 48, 50)) });
/* 12. brilhos recortados */
S.push({ w: 34, html: svg(110, 110, cut('<circle cx="55" cy="55" r="55"/>') + `<circle cx="55" cy="55" r="55" fill="#ffb86f"/>` + IMG('grafismos/sparkles.png', 22, 18, 66, 66) + T(55, 96, 'MÁGICO', 10, '#8e1a1f', 'Nunito', 800, 'letter-spacing="1.5"')) });
/* 13. claquete "Em cartaz" */
S.push({ w: 40, html: svg(140, 140, cut('<circle cx="70" cy="70" r="70"/>') + `<circle cx="70" cy="70" r="70" fill="#231510"/><circle cx="70" cy="70" r="62" fill="none" stroke="#ffb86f" stroke-width="1.5" stroke-dasharray="3 4"/>` + IMG('grafismos/clapper-ambar.png', 38, 22, 64, 60) + T(70, 106, 'EM CARTAZ', 15, '#ffb86f', 'Nunito', 800, 'letter-spacing="2"')) });
/* 14. estrela "Aqui a fantasia é servida" */
S.push({ w: 43, html: svg(150, 150, cut(star(75, 75, 75, 58, 14)) + star(75, 75, 75, 58, 14).replace('/>', ' fill="#f26b2d"/>') + `<circle cx="75" cy="75" r="52" fill="#fff8f4"/>` + T(75, 64, 'Aqui a', 13, '#8e1a1f') + T(75, 82, 'fantasia é', 13, '#8e1a1f') + T(75, 100, 'servida', 13, '#d8302a')) });
/* 15. carimbo Bridgerton */
const stamp = (() => { const i = id(), j = id(); const top = '✦ BRIDGERTON ✦';
  return `<circle cx="60" cy="60" r="60" fill="#fff8f4"/><defs><path id="${i}" d="M60,60 m-44,0 a44,44 0 1,1 88,0"/><path id="${j}" d="M14,60 a46,46 0 0,0 92,0"/></defs>
  <circle cx="60" cy="60" r="56" fill="none" stroke="#8E1A1F" stroke-width="3"/><circle cx="60" cy="60" r="52" fill="none" stroke="#8E1A1F" stroke-width=".8" stroke-dasharray="2 3"/>
  <circle cx="60" cy="60" r="32" fill="#8fb3dd" opacity=".18"/><circle cx="60" cy="60" r="32" fill="none" stroke="#8E1A1F" stroke-width="1.5"/>
  <text fill="#8E1A1F" font-size="9.5" font-weight="800" letter-spacing="1" font-family="Nunito"><textPath href="#${i}" startOffset="50%" text-anchor="middle">${top}</textPath></text>
  <text fill="#8E1A1F" font-size="8.5" font-weight="800" letter-spacing="1.6" font-family="Nunito"><textPath href="#${j}" startOffset="50%" text-anchor="middle">TEMPORADA 1</textPath></text>${IMG('logo-asa.png', 40, 40, 40, 40)}`; })();
S.push({ w: 34, html: svg(120, 120, cut('<circle cx="60" cy="60" r="60"/>') + stamp) });
/* 16. dado "Vote no próximo tema" */
S.push({ w: 52, html: svg(190, 80, cut('<rect x="0" y="0" width="190" height="80" rx="40"/>') + `<rect x="0" y="0" width="190" height="80" rx="40" fill="#8fb3dd"/>` + IMG('grafismos/dice.png', 10, 10, 60, 60) + T(126, 36, 'Vote no', 15, '#3d0f12') + T(126, 56, 'próximo tema', 15, '#3d0f12')) });
/* 17. coração "Vim, comi, viajei" */
S.push({ w: 38, html: svg(140, 126, cut('<path d="M70 126 C10 86 0 56 0 36 A36 36 0 0 1 70 22 A36 36 0 0 1 140 36 C140 56 130 86 70 126Z"/>') + `<path d="M70 126 C10 86 0 56 0 36 A36 36 0 0 1 70 22 A36 36 0 0 1 140 36 C140 56 130 86 70 126Z" fill="#d8302a"/>` + T(70, 52, 'Vim, comi,', 14, '#fff8f4') + T(70, 72, 'viajei', 18, '#ffb86f')) });
/* 18. leque */
S.push({ w: 41, html: svg(150, 90, cut('<path d="M75 88 L4 40 A80 80 0 0 1 146 40Z"/>') + `<path d="M75 88 L4 40 A80 80 0 0 1 146 40Z" fill="#f6c3cf"/>` + Array.from({ length: 11 }, (_, i) => { const a = Math.PI + 0.55 + i * ((Math.PI - 1.1) / 10); return `<line x1="75" y1="88" x2="${(75 + Math.cos(a) * 82).toFixed(1)}" y2="${(88 + Math.sin(a) * 82).toFixed(1)}" stroke="#c4485a" stroke-width="1.2" opacity=".6"/>`; }).join('') + `<path d="M4 40 A80 80 0 0 1 146 40" fill="none" stroke="#c9a24b" stroke-width="4"/><circle cx="75" cy="86" r="6" fill="#c9a24b"/>` + T(75, 62, 'abanando', 11, '#8e1a1f') + T(75, 76, 'na temporada', 11, '#8e1a1f')) });

(async () => {
  const css = `
  @font-face { font-family: 'Fraunces'; font-weight: 600; src: url(../cardapio-impresso/fonts/fraunces-latin-600-normal.woff2); }
  @font-face { font-family: 'Nunito'; font-weight: 800; src: url(../cardapio-impresso/fonts/nunito-latin-800-normal.woff2); }
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; background: #ddd; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .sheet { width: 210mm; height: 297mm; background: #fff; margin: 0 auto; padding: 10mm 10mm; display: flex; flex-wrap: wrap; align-content: space-evenly; align-items: center; justify-content: space-evenly; gap: 4mm 4mm; }
  @media print { html, body { background: none; } }
  .head { width: 100%; text-align: center; font: 800 7pt 'Nunito'; letter-spacing: .3em; color: #b9a9a0; margin-bottom: 1mm; }
  .st { display: flex; align-items: center; justify-content: center; }
  .st svg { width: 100%; height: auto; display: block; filter: drop-shadow(0 .6mm .8mm rgba(61,15,18,.18)); }
  .dc { display: block; filter: drop-shadow(.9mm 0 0 #fff) drop-shadow(-.9mm 0 0 #fff) drop-shadow(0 .9mm 0 #fff) drop-shadow(0 -.9mm 0 #fff) drop-shadow(.6mm .6mm 0 #fff) drop-shadow(-.6mm -.6mm 0 #fff) drop-shadow(0 0 .15mm #b9aca5) drop-shadow(0 .6mm .8mm rgba(61,15,18,.18)); }
  .combo { position: relative; display: flex; flex-direction: column; align-items: center; }
  .lab { margin-top: -2mm; font: 800 6.5pt/1 'Nunito'; letter-spacing: .12em; text-transform: uppercase; color: #fff8f4; padding: 2mm 3.5mm; border-radius: 4mm; box-shadow: 0 0 0 1.1mm #fff, 0 0 0 1.35mm #c9beb7; position: relative; }
  `;
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Adesivos Fantazê</title><style>${css}</style></head><body>
    <div class="sheet"><div class="head">ADESIVOS FANTAZÊ · RECORTE NA LINHA CINZA</div>${S.map((s) => `<div class="st" style="width:${s.w}mm">${s.html}</div>`).join('')}</div></body></html>`;
  fs.writeFileSync(OUT + '/adesivos.html', html);
  const chromium = require('/tmp/t/node_modules/@sparticuz/chromium'); const pp = require('/tmp/t/node_modules/puppeteer-core');
  const b = await pp.launch({ executablePath: await chromium.executablePath(), args: [...chromium.args, '--allow-file-access-from-files'], headless: true });
  const pg = await b.newPage();
  await pg.goto('file://' + OUT + '/adesivos.html', { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.pdf({ path: OUT + '/adesivos-fantaze.pdf', format: 'A4', printBackground: true, preferCSSPageSize: true });
  await pg.setViewport({ width: 794, height: 1123, deviceScaleFactor: 1.6 });
  await pg.addStyleTag({ content: 'html,body{background:#fff}' });
  await (await pg.$('.sheet')).screenshot({ path: '/tmp/t/adesivos.png' });
  await b.close(); console.log('ok');
})();
