/* Panfleto "Gazeta da Sociedade" (estilo jornal de fofocas da Regência) para a estreia do Fantazê.
   Página 1: A4 retrato (cartaz). Página 2: A4 paisagem com 2 panfletos A5 para recortar.
   Uso no ambiente do Claude: node design/panfleto/gerar-panfleto.cjs (deps em /tmp/t) */
const fs = require('fs');
const P = '/sessions/blissful-wizardly-hypatia/mnt/fantaze';
const OUT = P + '/design/panfleto';
const A = '../../src/assets/';

/* ramos ornamentais desenhados em SVG (espelhados dos dois lados do medalhão) */
function vine(flip) {
  let s = '<path d="M4 34 C30 34 44 20 70 24 S110 34 128 30" fill="none" stroke="#3a2d24" stroke-width="1.3"/>';
  const leaves = [[22, 32, -30], [38, 27, 25], [54, 23, -20], [74, 24, 30], [92, 29, -25], [108, 31, 20]];
  leaves.forEach(([x, y, r], i) => {
    s += `<path d="M${x} ${y} q6 -${9 + (i % 2) * 3} 14 -${4 + (i % 3)} q-6 7 -14 ${4 + (i % 3)}z" fill="#3a2d24" transform="rotate(${r} ${x} ${y})"/>`;
    s += `<path d="M${x + 2} ${y + 2} q4 8 12 7" fill="none" stroke="#3a2d24" stroke-width=".9"/>`;
  });
  [[46, 16], [86, 14], [118, 22]].forEach(([x, y]) => {
    for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; s += `<ellipse cx="${(x + Math.cos(a) * 3.2).toFixed(1)}" cy="${(y + Math.sin(a) * 3.2).toFixed(1)}" rx="2.4" ry="1.5" fill="none" stroke="#3a2d24" stroke-width=".8" transform="rotate(${(a * 57.3).toFixed(0)} ${(x + Math.cos(a) * 3.2).toFixed(1)} ${(y + Math.sin(a) * 3.2).toFixed(1)})"/>`; }
    s += `<circle cx="${x}" cy="${y}" r="1.2" fill="#3a2d24"/>`;
  });
  s += '<path d="M12 34 c-6 -10 4 -16 8 -8 c2 5 -4 7 -5 3" fill="none" stroke="#3a2d24" stroke-width="1"/>';
  return `<svg viewBox="0 0 132 44" class="vine" style="${flip ? 'transform:scaleX(-1)' : ''}">${s}</svg>`;
}
const rule = (w) => `<div class="rule" style="width:${w}"><span></span><svg viewBox="0 0 20 10"><path d="M10 0 L13 5 L10 10 L7 5Z M0 5 H6 M14 5 H20" fill="#3a2d24" stroke="#3a2d24" stroke-width=".8"/></svg><span></span></div>`;

const flyer = `<div class="flyer"><div class="paper"></div><div class="frame"></div>
  <div class="top">${vine(false)}<div class="medal"><img src="${A}logo-asa.png" alt=""></div>${vine(true)}</div>
  <h1>Gazeta da Sociedade</h1>
  <div class="sub">EDIÇÃO EXTRAORDINÁRIA</div>
  <div class="dateline"><span>Rumores extraordinários</span><b>✦</b><span>Mesas extraordinárias</span></div>
  ${rule('100%')}
  <p class="hello">Meus queridos e estimados leitores,</p>
  <p>Chegaram aos meus ouvidos rumores de um novo endereço que promete movimentar a sociedade e despertar até os mais adormecidos espíritos aventureiros. Dizem que existe um lugar onde mundos distantes atravessam fronteiras e vêm parar diretamente à nossa mesa. Sim, meus caros, ouviram bem!</p>
  <div class="present"><span>Apresento-lhes o</span><img src="${A}logo-completa.png" alt="Fantazê"></div>
  <p>um convite para viajar sem deixar a cadeira, descobrir universos a cada garfada e transformar simples encontros em histórias dignas de serem contadas por muitas temporadas.</p>
  <p>E, ao que tudo indica, sua primeira temporada está prestes a estrear! Novos mundos, sabores surpreendentes e experiências que prometem deixar esta sociedade inteira com gostinho de quero mais.</p>
  <p class="ask">Quem terá a sorte<br>de receber o primeiro convite?</p>
  <p class="sign">Sempre sua,<br><span>A Cronista da Temporada</span></p>
  ${rule('100%')}
  <div class="foot"><img src="${A}logo-completa.png" alt="Fantazê"><span>@fantaze · Savassi, Belo Horizonte</span></div>
</div>`;

(async () => {
  const css = `
  @font-face { font-family: 'Cormorant Garamond'; font-style: italic; font-weight: 600; src: url(../cardapio-impresso/fonts/cormorant-garamond-latin-600-italic.woff2); }
  @font-face { font-family: 'Fraunces'; font-weight: 600; src: url(../cardapio-impresso/fonts/fraunces-latin-600-normal.woff2); }
  @font-face { font-family: 'Nunito'; font-weight: 800; src: url(../cardapio-impresso/fonts/nunito-latin-800-normal.woff2); }
  @page { margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; background: #ccc; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .sheet { position: relative; overflow: hidden; background: #fff; margin: 0 auto 8mm; page-break-after: always; }
  .a4p { width: 210mm; height: 297mm; display: grid; place-items: center; }
  .a4l { width: 297mm; height: 210mm; display: flex; }
  @media print { html, body { background: none; } .sheet { margin: 0; } }
  .a4p .flyer { transform: scale(1.4); }
  .slot { width: 148.5mm; height: 210mm; display: grid; place-items: center; position: relative; }
  .slot + .slot { border-left: .3mm dashed #b9a9a0; }
  .flyer { isolation: isolate; width: 140mm; height: 204mm; position: relative; padding: 9mm 11mm 9mm; color: #2b2420; text-align: center; display: flex; flex-direction: column; align-items: center; overflow: hidden; }
  .paper { position: absolute; inset: 0; z-index: -1; background:
      radial-gradient(ellipse at 50% 45%, rgba(255,250,238,.0) 55%, rgba(120,90,55,.22) 100%),
      url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .45  0 0 0 0 .36  0 0 0 0 .25  0 0 0 .22 0'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>"),
      linear-gradient(160deg, #efe4cf, #e6d7bb 60%, #dfcdaa); }
  .frame { position: absolute; inset: 4mm; border: .5mm solid #3a2d24; pointer-events: none; }
  .frame::after { content: ''; position: absolute; inset: 1.2mm; border: .2mm solid #3a2d24; }
  .top { display: flex; align-items: center; justify-content: center; gap: 1mm; width: 100%; margin-top: -1mm; }
  .vine { width: 38mm; height: auto; }
  .medal { flex: none; width: 21mm; height: 25mm; border-radius: 50%; border: .55mm solid #3a2d24; outline: .25mm solid #3a2d24; outline-offset: .9mm; display: grid; place-items: center; background: rgba(255,250,238,.55); }
  .medal img { width: 15mm; }
  h1 { font: italic 600 27pt/1 'Cormorant Garamond', serif; margin: 3mm 0 0; letter-spacing: .01em; }
  .sub { font: 600 7.6pt/1 'Fraunces', serif; letter-spacing: .38em; margin-top: 1.6mm; }
  .dateline { display: flex; gap: 2.5mm; align-items: center; justify-content: center; font: 800 5pt/1 'Nunito'; letter-spacing: .22em; text-transform: uppercase; margin-top: 2.4mm; color: #4a3a2e; }
  .dateline b { font-size: 6pt; }
  .rule { display: flex; align-items: center; gap: 1.5mm; margin: 2.6mm 0 1mm; }
  .rule span { flex: 1; height: .35mm; background: #3a2d24; }
  .rule svg { width: 5mm; height: 2.5mm; }
  p { font: italic 600 11.2pt/1.34 'Cormorant Garamond', serif; margin: 1.6mm 0 0; color: #2b2420; }
  .hello { font-size: 18.5pt; line-height: 1.1; margin-top: 2.4mm; }
  .present { display: flex; align-items: center; justify-content: center; gap: 2.5mm; margin: 4mm 0 1mm; font: italic 600 15pt/1 'Cormorant Garamond', serif; }
  .present img { width: 50mm; }
  .ask { font-size: 15.5pt; line-height: 1.15; margin-top: 4.5mm; }
  .sign { font-size: 10.5pt; margin-top: 3.5mm; line-height: 1.25; }
  .sign span { font-size: 14.5pt; }
  .foot { margin-top: auto; display: flex; flex-direction: column; align-items: center; gap: 1mm; }
  .foot img { width: 38mm; }
  .foot span { font: 800 5.4pt/1 'Nunito'; letter-spacing: .2em; text-transform: uppercase; color: #4a3a2e; }
  `;
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Gazeta da Sociedade · Fantazê</title><style>${css}</style></head><body>
    <div class="sheet a4p" style="size:A4">${flyer}</div>
    <div class="sheet a4l"><div class="slot">${flyer}</div><div class="slot">${flyer}</div></div></body></html>`;
  fs.writeFileSync(OUT + '/panfleto.html', html);
  const chromium = require('/tmp/t/node_modules/@sparticuz/chromium'); const pp = require('/tmp/t/node_modules/puppeteer-core');
  const b = await pp.launch({ executablePath: await chromium.executablePath(), args: [...chromium.args, '--allow-file-access-from-files'], headless: true });
  const pg = await b.newPage();
  await pg.goto('file://' + OUT + '/panfleto.html', { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  /* PDF em duas partes (retrato e paisagem) unidas depois */
  await pg.addStyleTag({ content: '.a4l{display:none!important}' });
  await pg.pdf({ path: '/tmp/t/pf1.pdf', width: '210mm', height: '297mm', printBackground: true });
  await pg.addStyleTag({ content: '.a4l{display:flex!important}.a4p{display:none!important}' });
  await pg.pdf({ path: '/tmp/t/pf2.pdf', width: '297mm', height: '210mm', printBackground: true });
  await pg.addStyleTag({ content: '.a4p{display:grid!important}html,body{background:#fff}.sheet{margin:0}' });
  await pg.setViewport({ width: 900, height: 1300, deviceScaleFactor: 1.5 });
  await (await pg.$('.a4p')).screenshot({ path: '/tmp/t/panfleto.png' });
  await b.close(); console.log('ok');
})();
