/* Tag-convite "Passe da Temporada" (brinde da apresentação / eventos).
   A4 frente e verso (virar pela borda longa) com 9 tags de 55 x 95 mm. Furar no círculo e passar uma fita.
   Uso no ambiente do Claude: node design/convite-impresso/gerar-convite.cjs (deps em /tmp/t) */
const fs = require('fs');
const QR = require('/tmp/t/node_modules/qrcode');
const P = '/sessions/blissful-wizardly-hypatia/mnt/fantaze';
const OUT = P + '/design/convite-impresso';

/* guirlanda de folhas e flores em volta do medalhão (SVG gerado) */
function wreath() {
  let s = '';
  const cx = 50, cy = 50, rx = 33, ry = 38;
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * Math.PI * 2, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
    const rot = (a * 180) / Math.PI + (i % 2 ? 50 : -50);
    s += `<ellipse cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" rx="3.4" ry="1.3" fill="${i % 3 ? '#7d9a6a' : '#a7b98f'}" transform="rotate(${rot.toFixed(1)} ${x.toFixed(2)} ${y.toFixed(2)})"/>`;
  }
  [[0.1, '#e8a0b4'], [0.62, '#f6c3cf'], [1.15, '#c9a24b'], [1.75, '#e8a0b4'], [2.4, '#f6c3cf'], [3.0, '#d9a0d6'], [3.6, '#e8a0b4'], [4.25, '#f6c3cf'], [4.85, '#c9a24b'], [5.5, '#d9a0d6']].forEach(([a, c]) => {
    const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
    for (let k = 0; k < 5; k++) { const b = (k / 5) * Math.PI * 2; s += `<circle cx="${(x + Math.cos(b) * 1.5).toFixed(2)}" cy="${(y + Math.sin(b) * 1.5).toFixed(2)}" r="1.4" fill="${c}"/>`; }
    s += `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r=".9" fill="#fff5d6"/>`;
  });
  return `<svg viewBox="0 0 100 100" class="wr">${s}
    <ellipse cx="50" cy="50" rx="27" ry="32" fill="#fbf1ec" stroke="#8e1a1f" stroke-width=".8"/>
    <ellipse cx="50" cy="50" rx="24.5" ry="29.5" fill="none" stroke="#c9a24b" stroke-width=".5" stroke-dasharray="1.2 1.2"/>
    <image href="../../src/assets/logo-asa.png" x="31" y="31" width="38" height="38"/></svg>`;
}
const flourish = (w) => `<svg viewBox="0 0 120 10" style="width:${w}" class="fl"><path d="M2 5 H48 M72 5 H118" stroke="#c9a24b" stroke-width=".7"/><path d="M48 5 q6 -5 12 0 q6 5 12 0" fill="none" stroke="#8e1a1f" stroke-width=".7"/><circle cx="60" cy="5" r="1.6" fill="#8e1a1f"/><circle cx="44" cy="5" r=".9" fill="#c9a24b"/><circle cx="76" cy="5" r=".9" fill="#c9a24b"/></svg>`;

(async () => {
  const qr = await QR.toString('https://fantaze.inspira.dev.br/', { type: 'svg', margin: 0, color: { dark: '#3d0f12', light: '#0000' } });
  const css = `
  @font-face { font-family: 'Fraunces'; font-weight: 600; src: url(../cardapio-impresso/fonts/fraunces-latin-600-normal.woff2); }
  @font-face { font-family: 'Nunito'; font-weight: 400; src: url(../cardapio-impresso/fonts/nunito-latin-400-normal.woff2); }
  @font-face { font-family: 'Nunito'; font-weight: 800; src: url(../cardapio-impresso/fonts/nunito-latin-800-normal.woff2); }
  @font-face { font-family: 'Cormorant Garamond'; font-style: italic; font-weight: 600; src: url(../cardapio-impresso/fonts/cormorant-garamond-latin-600-italic.woff2); }
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; background: #ddd; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; color: #3d0f12; }
  .sheet { width: 210mm; height: 297mm; background: #fff; margin: 0 auto 8mm; padding: 6mm 22.5mm; display: grid; grid-template-columns: repeat(3, 55mm); grid-auto-rows: 95mm; gap: 0; align-content: start; }
  @media print { html, body { background: none; } .sheet { margin: 0; page-break-after: always; } }
  .tag { width: 55mm; height: 95mm; position: relative; background: #fbf6ec; outline: .2mm dashed #cbbdb5; overflow: hidden; text-align: center; padding: 13mm 4mm 4mm; display: flex; flex-direction: column; align-items: center; }
  .tag::before { content: ''; position: absolute; inset: 2.5mm; border: .45mm solid #8e1a1f; border-radius: 1mm; pointer-events: none; }
  .tag::after { content: ''; position: absolute; inset: 3.6mm; border: .2mm solid #c9a24b; border-radius: .6mm; pointer-events: none; }
  .hole { position: absolute; top: 5.2mm; left: 50%; width: 4.6mm; height: 4.6mm; margin-left: -2.3mm; border-radius: 50%; border: .3mm dashed #b9a9a0; background: #fff; }
  .wr { width: 27mm; height: 27mm; }
  h1 { font: 600 12.6pt/1 'Fraunces', serif; letter-spacing: .1em; color: #3d0f12; margin: 1.5mm 0 0; }
  .it { font: italic 600 10pt/1.15 'Cormorant Garamond', serif; color: #8e1a1f; margin: 1mm 0 0; }
  .fl { display: block; margin: 1.6mm auto; }
  .th { font: italic 600 13pt/1 'Cormorant Garamond', serif; color: #1f2a4a; }
  .sm { font: 800 5.4pt/1.3 'Nunito'; letter-spacing: .16em; text-transform: uppercase; color: rgba(61,15,18,.75); margin-top: 1mm; }
  .inv { font: italic 600 9.6pt/1.15 'Cormorant Garamond', serif; color: #3d0f12; margin-top: auto; }
  .brand { font: 800 5.6pt/1 'Nunito'; letter-spacing: .28em; color: #d8302a; margin: 1.6mm 0 1mm; }
  /* verso */
  .back { padding-top: 12mm; }
  .back .logo { width: 38mm; margin-top: .5mm; }
  .back .k { font: 800 5.4pt/1 'Nunito'; letter-spacing: .26em; text-transform: uppercase; color: #ff6b4a; margin-top: 3mm; }
  .back h2 { font: 600 11pt/1.15 'Fraunces', serif; color: #8e1a1f; margin: 1.2mm 0 0; }
  .back p { font: 400 6.4pt/1.4 'Nunito'; color: rgba(61,15,18,.8); margin: 1.2mm 0 0; }
  .back .nm { width: 100%; text-align: left; margin-top: 2.6mm; font: 800 5pt/1 'Nunito'; letter-spacing: .14em; text-transform: uppercase; color: rgba(61,15,18,.55); padding: 0 1.5mm; }
  .back .nm i { display: block; border-bottom: .25mm solid rgba(142,26,31,.45); height: 4mm; }
  .back .qr { margin-top: auto; display: flex; align-items: center; gap: 2mm; text-align: left; }
  .back .qr svg { width: 14mm; height: 14mm; flex: none; }
  .back .qr span { font: 800 5.2pt/1.35 'Nunito'; letter-spacing: .08em; text-transform: uppercase; color: #8e1a1f; }
  .back .qr span b { display: block; color: #d8302a; font-size: 6pt; letter-spacing: .04em; text-transform: none; }
  .back .val { font: 400 5.2pt/1.3 'Nunito'; color: rgba(61,15,18,.6); margin-top: 1.6mm; }
  `;
  const front = `<div class="tag"><span class="hole"></span>${wreath()}
    <h1>PASSE DA TEMPORADA</h1><div class="it">Um convite para o baile</div>${flourish('34mm')}
    <div class="th">Bridgerton</div><div class="sm">Uma noite de gala na<br>Londres da Regência</div>
    <div class="inv">Você está cordialmente<br>convidado(a)</div>${flourish('26mm')}<div class="brand">FANTAZÊ</div></div>`;
  const back = `<div class="tag back"><span class="hole"></span>
    <img class="logo" src="../../src/assets/logo-completa.png" alt="Fantazê">
    <div class="k">O portal está aberto</div><h2>Venha e descubra</h2>
    <p>Um novo mundo à mesa espera por você. A cada temporada, o salão, o cardápio e a trilha viram um universo diferente.</p>
    <div class="nm">Convidado(a)<i></i></div>
    <div class="qr">${qr}<span><b>@fantaze</b>Reserve sua mesa<br>e faça o tour 3D</span></div>
    <div class="val">Em cartaz até 28/02/2027</div></div>`;
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Passe da Temporada · Fantazê</title><style>${css}</style></head><body>
    <div class="sheet">${front.repeat(9)}</div><div class="sheet">${back.repeat(9)}</div></body></html>`;
  fs.writeFileSync(OUT + '/convite.html', html);
  const chromium = require('/tmp/t/node_modules/@sparticuz/chromium'); const pp = require('/tmp/t/node_modules/puppeteer-core');
  const b = await pp.launch({ executablePath: await chromium.executablePath(), args: [...chromium.args, '--allow-file-access-from-files'], headless: true });
  const pg = await b.newPage();
  await pg.goto('file://' + OUT + '/convite.html', { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.pdf({ path: OUT + '/passe-da-temporada.pdf', format: 'A4', printBackground: true, preferCSSPageSize: true });
  await pg.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
  await pg.addStyleTag({ content: 'html,body{background:#fff}.sheet{margin:0}' });
  const t = await pg.$$('.tag'); await t[0].screenshot({ path: '/tmp/t/tagF.png' }); await t[9].screenshot({ path: '/tmp/t/tagB.png' });
  await b.close(); console.log('ok');
})();
