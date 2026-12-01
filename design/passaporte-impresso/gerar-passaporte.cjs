/* Gera o passaporte impresso do Fantazê (HTML + PDF).
   Folha A4 frente e verso = 2 passaportes A6 (dobrar ao meio e cortar na linha tracejada).
   Página 3: cartela de carimbos adesivos do tema em cartaz.
   Uso no ambiente do Claude: node design/passaporte-impresso/gerar-passaporte.cjs (deps em /tmp/t) */
const fs = require('fs');
const QR = require('/tmp/t/node_modules/qrcode');
const P = '/sessions/blissful-wizardly-hypatia/mnt/fantaze';
const OUT = P + '/design/passaporte-impresso';

function loadTs(file) {
  let s = fs.readFileSync(file, 'utf8');
  s = s.replace(/^import type .*$/mg, '').replace(/^export type .*$/mg, '')
    .replace(/export const (\w+)\s*:\s*[\w\[\]<>]+\s*=/g, 'exports.$1 =').replace(/export const (\w+)\s*=/g, 'exports.$1 =')
    .replace(/\} as Record<number, string\[\]>/g, '}');
  const m = { exports: {} }; new Function('exports', 'module', s)(m.exports, m); return m.exports;
}
const { passportSlots, passportRewards } = loadTs(P + '/src/data/passport.ts');
const { restaurant } = loadTs(P + '/src/data/restaurant.ts');
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const WING = '../../src/assets/logo-asa.png';

/* carimbo circular (mesmo desenho do StampArt do site) */
let uid = 0;
function stamp(name, label, colors, size) {
  const id = 's' + (uid++); const [ink, accent] = colors;
  const top = `✦ ${name.toUpperCase()} ✦`, fs1 = Math.min(10, 128 / (top.length * 0.82));
  return `<svg viewBox="0 0 120 120" style="width:${size};height:${size}"><defs>
    <path id="t${id}" d="M60,60 m-44,0 a44,44 0 1,1 88,0"/><path id="b${id}" d="M14,60 a46,46 0 0,0 92,0"/></defs>
    <circle cx="60" cy="60" r="56" fill="none" stroke="${ink}" stroke-width="3"/>
    <circle cx="60" cy="60" r="52" fill="none" stroke="${ink}" stroke-width=".8" stroke-dasharray="2 3"/>
    <circle cx="60" cy="60" r="32" fill="#fff" fill-opacity=".6"/><circle cx="60" cy="60" r="32" fill="${accent}" opacity=".18"/>
    <circle cx="60" cy="60" r="32" fill="none" stroke="${ink}" stroke-width="1.5"/>
    <text fill="${ink}" font-size="${fs1}" font-weight="800" letter-spacing="1" font-family="Nunito"><textPath href="#t${id}" startOffset="50%" text-anchor="middle">${esc(top)}</textPath></text>
    <text fill="${ink}" font-size="8.5" font-weight="800" letter-spacing="1.6" font-family="Nunito"><textPath href="#b${id}" startOffset="50%" text-anchor="middle">${esc(label.toUpperCase())}</textPath></text>
    <image href="${WING}" x="40" y="40" width="40" height="40"/></svg>`;
}

(async () => {
  const qr = await QR.toString('https://fantaze.inspira.dev.br/passaporte', { type: 'svg', margin: 0, color: { dark: '#ffb86f', light: '#0000' } });
  const cur = passportSlots.find((s) => s.themeId);
  const css = `
  @font-face { font-family: 'Fraunces'; font-weight: 600; src: url(../cardapio-impresso/fonts/fraunces-latin-600-normal.woff2); }
  @font-face { font-family: 'Nunito'; font-weight: 400; src: url(../cardapio-impresso/fonts/nunito-latin-400-normal.woff2); }
  @font-face { font-family: 'Nunito'; font-weight: 700; src: url(../cardapio-impresso/fonts/nunito-latin-700-normal.woff2); }
  @font-face { font-family: 'Nunito'; font-weight: 800; src: url(../cardapio-impresso/fonts/nunito-latin-800-normal.woff2); }
  @font-face { font-family: 'Cormorant Garamond'; font-style: italic; font-weight: 600; src: url(../cardapio-impresso/fonts/cormorant-garamond-latin-600-italic.woff2); }
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; background: #ddd; }
  body { font-family: 'Nunito', sans-serif; color: #3d0f12; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .sheet { width: 210mm; height: 297mm; background: #fff; margin: 0 auto 8mm; position: relative; overflow: hidden; }
  @media print { html, body { background: none; } .sheet { margin: 0; page-break-after: always; } }
  .spread { position: absolute; left: 0; width: 210mm; height: 148.5mm; display: flex; }
  .spread.a { top: 0; } .spread.b { top: 148.5mm; }
  .cut { position: absolute; left: 0; right: 0; top: 148.5mm; border-top: .3mm dashed #b9a9a0; }
  .cut::after { content: '✂ cortar'; position: absolute; left: 4mm; top: -2.4mm; font: 700 6pt 'Nunito'; color: #b9a9a0; background: #fff; padding: 0 1mm; }
  .fold { position: absolute; top: 0; bottom: 0; left: 105mm; border-left: .25mm dotted rgba(0,0,0,.18); }
  .page { width: 105mm; height: 148.5mm; padding: 5mm; position: relative; }
  .panel { width: 100%; height: 100%; border-radius: 3mm; position: relative; overflow: hidden; }
  /* capa */
  .cover { background: radial-gradient(ellipse at 50% 35%, #a72a2c, #8e1a1f 55%, #6a1016); color: #fff8f4; display: flex; flex-direction: column; align-items: center; text-align: center; padding: 9mm 7mm; }
  .cover::before { content: ''; position: absolute; inset: 3mm; border: .5mm solid #c9a24b; border-radius: 2mm; }
  .cover::after { content: ''; position: absolute; inset: 4.4mm; border: .2mm solid rgba(201,162,75,.6); border-radius: 1.5mm; }
  .cover .logo { width: 62mm; margin-top: 2mm; filter: brightness(0) invert(1); position: relative; z-index: 1; }
  .cover .lw { width: 56mm; overflow: hidden; margin-top: 3mm; position: relative; z-index: 1; }
  .cover .lw img { width: 67.2mm; margin-left: -11.2mm; display: block; }
  .cover .wingbig { width: 34mm; margin: 10mm 0 6mm; filter: drop-shadow(0 1mm 2mm rgba(0,0,0,.3)); }
  .cover h1 { font: 600 22pt/1 'Fraunces', serif; letter-spacing: .14em; color: #ffb86f; margin: 0; }
  .cover .sub { font: 800 6.5pt/1 'Nunito'; letter-spacing: .34em; text-transform: uppercase; color: #fbdccb; margin-top: 3mm; }
  .cover .tag { font: italic 600 12pt/1.2 'Cormorant Garamond', serif; color: #fbdccb; margin-top: auto; }
  .cover .no { font: 800 7pt/1 'Nunito'; letter-spacing: .2em; color: #ffb86f; margin-top: 3mm; }
  /* contracapa */
  .backc { background: #6a1016; color: #fbdccb; padding: 10mm 9mm; display: flex; flex-direction: column; }
  .backc::before { content: ''; position: absolute; inset: 3mm; border: .5mm solid #c9a24b; border-radius: 2mm; }
  .backc h3 { font: 600 13pt/1.15 'Fraunces', serif; color: #ffb86f; margin: 0 0 3mm; }
  .backc p { font: 400 8pt/1.5 'Nunito'; margin: 0 0 3mm; }
  .backc .rw { display: flex; gap: 3mm; align-items: center; margin: 1.5mm 0; font: 400 7.8pt/1.35 'Nunito'; }
  .backc .rw b { font-weight: 800; color: #fff8f4; }
  .backc .n { flex: none; width: 9mm; height: 9mm; border-radius: 50%; border: .4mm solid #ffb86f; display: grid; place-items: center; font: 600 11pt 'Fraunces'; color: #ffb86f; }
  .backc .bot { margin-top: auto; display: flex; align-items: flex-end; justify-content: space-between; gap: 4mm; }
  .backc .qr svg { width: 20mm; height: 20mm; display: block; }
  .backc .qr span { display: block; font: 800 5.6pt/1.2 'Nunito'; letter-spacing: .1em; text-transform: uppercase; color: #ffb86f; margin-top: 1.2mm; text-align: center; }
  .backc .ig { font: 800 8.5pt/1.3 'Nunito'; color: #fff8f4; }
  .backc .ig small { display: block; font: 400 6.6pt/1.4 'Nunito'; color: #fbdccb; }
  /* miolo */
  .inner { background: #fff8f4; border: .3mm solid rgba(201,162,75,.7); padding: 7mm 7mm; }
  .inner::before { content: ''; position: absolute; inset: 0; background: url(../../src/assets/logo-asa.png) center 62% / 52mm no-repeat; opacity: .05; }
  .kick { font: 800 6pt/1 'Nunito'; letter-spacing: .3em; text-transform: uppercase; color: #ff6b4a; }
  .inner h2 { font: 600 14pt/1.1 'Fraunces', serif; color: #8e1a1f; margin: 1.5mm 0 4mm; }
  .field { margin-bottom: 4mm; }
  .field label { display: block; font: 800 6pt/1 'Nunito'; letter-spacing: .14em; text-transform: uppercase; color: rgba(61,15,18,.6); margin-bottom: 1.5mm; }
  .field .ln { border-bottom: .3mm solid rgba(142,26,31,.45); height: 5mm; }
  .row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; }
  .how { font: 400 7.6pt/1.5 'Nunito'; color: rgba(61,15,18,.82); margin: 1mm 0 0; }
  .how b { color: #8e1a1f; }
  .stamps { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm 4mm; margin-top: 2mm; }
  .slot { position: relative; display: flex; flex-direction: column; align-items: center; }
  .ring { width: 33mm; height: 33mm; border-radius: 50%; border: .45mm dashed rgba(142,26,31,.4); display: grid; place-items: center; text-align: center; background: rgba(253,228,214,.35); }
  .ring .num { font: 600 15pt/1 'Fraunces', serif; color: rgba(142,26,31,.35); }
  .ring .nm { font: 800 5.6pt/1.25 'Nunito'; letter-spacing: .14em; text-transform: uppercase; color: rgba(142,26,31,.5); margin-top: 1mm; }
  .gift { position: absolute; top: -1mm; right: 2mm; font: 800 5.2pt/1 'Nunito'; letter-spacing: .1em; text-transform: uppercase; background: #8e1a1f; color: #fff8f4; padding: 1.2mm 1.8mm; border-radius: 3mm; }
  /* cartela de adesivos */
  .stk { padding: 12mm 12mm; }
  .stk h2 { font: 600 16pt/1 'Fraunces', serif; color: #8e1a1f; margin: 0; }
  .stk p { font: 400 8.5pt/1.4 'Nunito'; color: rgba(61,15,18,.75); margin: 2mm 0 6mm; }
  .stk .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 5mm 6mm; justify-items: center; }
  .stk .one { width: 40mm; height: 40mm; border-radius: 50%; outline: .25mm dashed #cbbdb5; outline-offset: 1mm; display: grid; place-items: center; }
  `;
  const coverFront = `<div class="page"><div class="panel cover">
      <div class="lw"><img src="../../src/assets/logo-letras-branco.png" alt="Fantazê"></div>
      <img class="wingbig" src="${WING}" alt="">
      <h1>PASSAPORTE</h1><div class="sub">Viajante de universos</div>
      <div class="tag">Um novo mundo à mesa,<br>a cada temporada.</div>
      <div class="no">Nº ____________</div></div></div>`;
  const coverBack = `<div class="page"><div class="panel backc">
      <h3>Colecione universos</h3>
      <p>A cada temporada o Fantazê vira um mundo novo. Venha, viva o tema em cartaz e ganhe o carimbo dele no seu passaporte.</p>
      ${passportRewards.map((r) => `<div class="rw"><span class="n">${r.stampsRequired}</span><span><b>${esc(r.title)}</b><br>${esc(r.description)}</span></div>`).join('')}
      <div class="bot"><div class="ig">@${restaurant.instagram}<small>${esc(restaurant.address.street)} · ${esc(restaurant.address.district)}<br>${esc(restaurant.address.city)}</small></div>
        <div class="qr">${qr}<span>Passaporte<br>digital</span></div></div></div></div>`;
  const innerLeft = `<div class="page"><div class="panel inner">
      <span class="kick">Dados do viajante</span><h2>Este passaporte pertence a</h2>
      <div class="field"><label>Nome</label><div class="ln"></div></div>
      <div class="row2"><div class="field"><label>Primeira visita</label><div class="ln"></div></div><div class="field"><label>Aniversário</label><div class="ln"></div></div></div>
      <div class="field"><label>Universo que quero ver</label><div class="ln"></div></div>
      <span class="kick">Como funciona</span>
      <p class="how">Peça o carimbo à equipe em cada visita a um tema novo. Com <b>3 carimbos</b>, a sobremesa é por conta da casa; com <b>6</b>, o jantar para dois. Você também pode registrar os carimbos no site, em <b>Passaporte</b>.</p></div></div>`;
  const innerRight = `<div class="page"><div class="panel inner">
      <span class="kick">Carimbos</span><h2>Mundos visitados</h2>
      <div class="stamps">${passportSlots.map((s, i) => `<div class="slot"><div class="ring"><div><div class="num">${i + 1}</div><div class="nm">${s.themeId ? esc(s.name) : 'Próximo<br>universo'}</div></div></div>${(i + 1) === 3 ? '<span class="gift">Sobremesa</span>' : (i + 1) === 6 ? '<span class="gift">Jantar</span>' : ''}</div>`).join('')}</div></div></div>`;
  const outside = `<div class="spread a">${coverBack}${coverFront}</div><div class="spread b">${coverBack}${coverFront}</div><div class="cut"></div><div class="fold"></div>`;
  const inside = `<div class="spread a">${innerLeft}${innerRight}</div><div class="spread b">${innerLeft}${innerRight}</div><div class="cut"></div><div class="fold"></div>`;
  const stickers = `<div class="stk"><span class="kick">Cartela de carimbos</span><h2>Carimbo da temporada: ${esc(cur.name)}</h2>
      <p>Imprima em papel adesivo, recorte e cole no círculo nº 1 do passaporte de quem visitar o salão. Também dá para usar como carimbo de mesa, na comanda ou na sacolinha.</p>
      <div class="grid">${Array.from({ length: 20 }, () => `<div class="one">${stamp(cur.name, 'Temporada 1', cur.colors, '40mm')}</div>`).join('')}</div></div>`;
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Passaporte Fantazê</title><style>${css}</style></head><body>
    <div class="sheet">${outside}</div><div class="sheet">${inside}</div><div class="sheet">${stickers}</div></body></html>`;
  fs.writeFileSync(OUT + '/passaporte.html', html);
  const chromium = require('/tmp/t/node_modules/@sparticuz/chromium'); const pp = require('/tmp/t/node_modules/puppeteer-core');
  const b = await pp.launch({ executablePath: await chromium.executablePath(), args: [...chromium.args, '--allow-file-access-from-files'], headless: true });
  const pg = await b.newPage();
  await pg.goto('file://' + OUT + '/passaporte.html', { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.pdf({ path: OUT + '/passaporte-fantaze.pdf', format: 'A4', printBackground: true, preferCSSPageSize: true });
  await pg.setViewport({ width: 794, height: 1123, deviceScaleFactor: 1.4 });
  await pg.addStyleTag({ content: 'html,body{background:#fff}.sheet{margin:0}' });
  const s = await pg.$$('.sheet'); for (let i = 0; i < s.length; i++) await s[i].screenshot({ path: `/tmp/t/pass${i}.png` });
  await b.close(); console.log('ok');
})();
