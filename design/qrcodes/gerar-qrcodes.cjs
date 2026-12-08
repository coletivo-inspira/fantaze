/* QR codes com moldura: Tour 3D, Faça sua reserva e Quiz. Um por página A5 + PNG de cada.
   Uso no ambiente do Claude: node design/qrcodes/gerar-qrcodes.cjs (deps em /tmp/t) */
const fs = require('fs');
const QR = require('/tmp/t/node_modules/qrcode');
const P = '/sessions/blissful-wizardly-hypatia/mnt/fantaze';
const OUT = P + '/design/qrcodes';
const SITE = 'https://fantaze.inspira.dev.br';
const CARDS = [
  { id: 'tour-3d', url: SITE + '/tour-3d', title: 'Tour 3D', sub: 'Passeie pelo salão antes de chegar' },
  { id: 'reserva', url: SITE + '/reservas', title: 'Faça sua reserva', sub: 'Garanta sua mesa na temporada' },
  { id: 'quiz', url: SITE + '/quiz', title: 'Quiz da temporada', sub: 'Quem fizer mais pontos vence' },
];

(async () => {
  for (const c of CARDS) c.svg = await QR.toString(c.url, { type: 'svg', margin: 0, errorCorrectionLevel: 'H', color: { dark: '#3d0f12', light: '#0000' } });
  const css = `
  @font-face { font-family: 'Fraunces'; font-weight: 600; src: url(../cardapio-impresso/fonts/fraunces-latin-600-normal.woff2); }
  @font-face { font-family: 'Nunito'; font-weight: 800; src: url(../cardapio-impresso/fonts/nunito-latin-800-normal.woff2); }
  @font-face { font-family: 'Nunito'; font-weight: 400; src: url(../cardapio-impresso/fonts/nunito-latin-400-normal.woff2); }
  @page { size: 148mm 210mm; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; background: #ccc; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .card { width: 148mm; height: 210mm; margin: 0 auto 6mm; position: relative; overflow: hidden; page-break-after: always;
    background: radial-gradient(ellipse at 50% 38%, #ffffff, #fde4d6 80%); display: flex; flex-direction: column; align-items: center; text-align: center; padding: 18mm 14mm 14mm; }
  @media print { html, body { background: none; } .card { margin: 0; } }
  .card::before { content: ''; position: absolute; inset: 6mm; border: .8mm solid #c9a24b; border-radius: 4mm; }
  .card::after { content: ''; position: absolute; inset: 8mm; border: .3mm solid rgba(142,26,31,.45); border-radius: 3mm; }
  .corner { position: absolute; width: 9mm; height: 9mm; border: .8mm solid #8e1a1f; z-index: 1; }
  .c1 { top: 10.5mm; left: 10.5mm; border-right: 0; border-bottom: 0; } .c2 { top: 10.5mm; right: 10.5mm; border-left: 0; border-bottom: 0; }
  .c3 { bottom: 10.5mm; left: 10.5mm; border-right: 0; border-top: 0; } .c4 { bottom: 10.5mm; right: 10.5mm; border-left: 0; border-top: 0; }
  .logo { width: 62mm; position: relative; z-index: 1; }
  .qr { margin-top: 10mm; position: relative; z-index: 1; padding: 6mm; background: #fff; border-radius: 5mm; border: .7mm solid #c9a24b; box-shadow: 0 0 0 2mm #fff, 0 0 0 2.4mm #8e1a1f, 0 3mm 8mm rgba(61,15,18,.18); }
  .qr svg { width: 72mm; height: 72mm; display: block; }
  .qr .wing { position: absolute; left: 50%; top: 50%; width: 15mm; height: 15mm; margin: -7.5mm 0 0 -7.5mm; background: #fff; border-radius: 3mm; padding: 1.5mm; }
  .qr .wing img { width: 100%; height: 100%; object-fit: contain; }
  h1 { font: 600 25pt/1.05 'Fraunces', serif; color: #8e1a1f; margin: 11mm 0 0; position: relative; z-index: 1; }
  .sub { font: 400 11pt/1.3 'Nunito'; color: rgba(61,15,18,.75); margin-top: 2.5mm; position: relative; z-index: 1; }
  .hint { margin-top: auto; font: 800 7pt/1 'Nunito'; letter-spacing: .26em; text-transform: uppercase; color: #d8302a; position: relative; z-index: 1; }
  `;
  const card = (c) => `<div class="card" id="${c.id}"><span class="corner c1"></span><span class="corner c2"></span><span class="corner c3"></span><span class="corner c4"></span>
    <img class="logo" src="../../src/assets/logo-completa.png" alt="Fantazê">
    <div class="qr">${c.svg}<span class="wing"><img src="../../src/assets/logo-asa.png" alt=""></span></div>
    <h1>${c.title}</h1><div class="sub">${c.sub}</div><div class="hint">Aponte a câmera do celular · @fantaze</div></div>`;
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>QR codes Fantazê</title><style>${css}</style></head><body>${CARDS.map(card).join('')}</body></html>`;
  fs.writeFileSync(OUT + '/qrcodes.html', html);
  const chromium = require('/tmp/t/node_modules/@sparticuz/chromium'); const pp = require('/tmp/t/node_modules/puppeteer-core');
  const b = await pp.launch({ executablePath: await chromium.executablePath(), args: [...chromium.args, '--allow-file-access-from-files'], headless: true });
  const pg = await b.newPage();
  await pg.goto('file://' + OUT + '/qrcodes.html', { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.pdf({ path: OUT + '/qrcodes-fantaze.pdf', width: '148mm', height: '210mm', printBackground: true });
  await pg.setViewport({ width: 700, height: 1000, deviceScaleFactor: 3 });
  await pg.addStyleTag({ content: 'html,body{background:#fff}.card{margin:0}' });
  for (const c of CARDS) await (await pg.$('#' + c.id)).screenshot({ path: `${OUT}/qr-${c.id}.png` });
  await b.close(); console.log('ok');
})();
