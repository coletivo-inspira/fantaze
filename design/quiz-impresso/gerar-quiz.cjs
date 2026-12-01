/* Cartaz do Quiz da Temporada (QR para /quiz) + roteiro do apresentador com gabarito.
   Uso no ambiente do Claude: node design/quiz-impresso/gerar-quiz.cjs (deps em /tmp/t) */
const fs = require('fs');
const QR = require('/tmp/t/node_modules/qrcode');
const P = '/sessions/blissful-wizardly-hypatia/mnt/fantaze';
const OUT = P + '/design/quiz-impresso';

let src = fs.readFileSync(P + '/src/data/quiz.ts', 'utf8');
src = src.replace(/export interface[\s\S]*?\n\}\n/g, '').replace(/export const (\w+)\s*:\s*[\w\[\]<>]+\s*=/g, 'exports.$1 =')
  .replace(/export const (\w+) = \((\w+): string\)/g, 'exports.$1 = ($2)').replace(/export function (\w+)\((\w+): number, (\w+): number\): string/g, 'exports.$1 = function ($2, $3)');
const m = { exports: {} }; new Function('exports', 'module', src)(m.exports, m);
const quiz = m.exports.quizzes.find((q) => q.themeId === 'bridgerton');
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const L = ['A', 'B', 'C', 'D'];

(async () => {
  const qr = await QR.toString('https://fantaze.inspira.dev.br/quiz', { type: 'svg', margin: 0, color: { dark: '#3d0f12', light: '#0000' } });
  const css = `
  @font-face { font-family: 'Fraunces'; font-weight: 600; src: url(../cardapio-impresso/fonts/fraunces-latin-600-normal.woff2); }
  @font-face { font-family: 'Nunito'; font-weight: 400; src: url(../cardapio-impresso/fonts/nunito-latin-400-normal.woff2); }
  @font-face { font-family: 'Nunito'; font-weight: 800; src: url(../cardapio-impresso/fonts/nunito-latin-800-normal.woff2); }
  @font-face { font-family: 'Cormorant Garamond'; font-style: italic; font-weight: 600; src: url(../cardapio-impresso/fonts/cormorant-garamond-latin-600-italic.woff2); }
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; background: #ddd; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; color: #3d0f12; font-family: 'Nunito'; }
  .sheet { width: 210mm; height: 297mm; margin: 0 auto 8mm; position: relative; overflow: hidden; background: #fff8f4; }
  @media print { html, body { background: none; } .sheet { margin: 0; page-break-after: always; } }
  .poster { padding: 16mm 18mm; text-align: center; display: flex; flex-direction: column; align-items: center; background: radial-gradient(ellipse at 50% 30%, #fff, #fde4d6 75%); }
  .poster::before { content: ''; position: absolute; inset: 8mm; border: .7mm solid #c9a24b; border-radius: 5mm; }
  .poster::after { content: ''; position: absolute; inset: 10mm; border: .3mm solid rgba(142,26,31,.4); border-radius: 4mm; }
  .poster .logo { width: 92mm; margin-top: 4mm; }
  .k { font: 800 10pt/1 'Nunito'; letter-spacing: .4em; text-transform: uppercase; color: #ff6b4a; margin-top: 12mm; }
  .poster h1 { font: 600 40pt/1 'Fraunces', serif; color: #8e1a1f; margin: 4mm 0 0; }
  .poster .th { font: italic 600 34pt/1 'Cormorant Garamond', serif; color: #1f2a4a; margin-top: 2mm; }
  .qrbox { margin-top: 10mm; background: #fff; padding: 7mm; border-radius: 6mm; box-shadow: 0 2mm 6mm rgba(61,15,18,.15); border: .5mm solid #c9a24b; }
  .qrbox svg { width: 74mm; height: 74mm; display: block; }
  .steps { display: flex; gap: 6mm; margin-top: 10mm; }
  .step { width: 48mm; font: 400 10pt/1.35 'Nunito'; color: rgba(61,15,18,.85); }
  .step b { display: block; font: 600 22pt/1 'Fraunces'; color: #d8302a; margin-bottom: 1.5mm; }
  .foot { margin-top: auto; font: 800 9pt/1 'Nunito'; letter-spacing: .2em; color: #8e1a1f; }
  .host { padding: 13mm 15mm; }
  .host h2 { font: 600 18pt/1 'Fraunces', serif; color: #8e1a1f; margin: 1mm 0 1mm; }
  .host .intro { font: 400 8.6pt/1.45 'Nunito'; color: rgba(61,15,18,.8); margin: 0 0 4mm; }
  .host ol { margin: 0; padding: 0; list-style: none; columns: 2; column-gap: 8mm; }
  .host li { break-inside: avoid; margin-bottom: 3.2mm; font: 400 8pt/1.35 'Nunito'; }
  .host li .q { font: 800 8.4pt/1.3 'Nunito'; color: #3d0f12; }
  .host li .q span { color: #d8302a; }
  .host li .o { color: rgba(61,15,18,.7); }
  .host li .o b { color: #0f6b3f; }
  .host .head { display: flex; align-items: center; justify-content: space-between; }
  .host .head img { width: 40mm; }
  `;
  const poster = `<div class="sheet poster"><img class="logo" src="../../src/assets/logo-completa.png" alt="Fantazê">
    <div class="k">Quiz da temporada</div><h1>Quanto você sabe?</h1><div class="th">Bridgerton</div>
    <div class="qrbox">${qr}</div>
    <div class="steps"><div class="step"><b>1</b>Aponte a câmera do celular para o QR code</div><div class="step"><b>2</b>Digite seu nome e a sua mesa</div><div class="step"><b>3</b>Responda rápido: acerto + rapidez = mais pontos</div></div>
    <div class="foot">QUEM FIZER MAIS PONTOS NO SALÃO VENCE · @FANTAZE</div></div>`;
  const host = `<div class="sheet host"><div class="head"><div><span class="k" style="margin:0;display:block">Roteiro do apresentador</span><h2>Gabarito · Quiz Bridgerton</h2></div><img src="../../src/assets/logo-completa.png" alt=""></div>
    <p class="intro">Leia cada pergunta em voz alta e dê o sinal para todos responderem no celular (${quiz.secondsPerQuestion} s por pergunta). Acerto = 100 pontos + até 50 de bônus por rapidez. No fim, peça para todos mostrarem a tela de resultado: vence a maior pontuação; no empate, quem terminou primeiro.</p>
    <ol>${quiz.questions.map((q, i) => `<li><div class="q"><span>${i + 1}.</span> ${esc(q.question)}</div><div class="o">${q.options.map((o, j) => (j === q.answer ? `<b>${L[j]}) ${esc(o)} ✓</b>` : `${L[j]}) ${esc(o)}`)).join(' · ')}</div></li>`).join('')}</ol></div>`;
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Quiz da Temporada · Fantazê</title><style>${css}</style></head><body>${poster}${host}</body></html>`;
  fs.writeFileSync(OUT + '/quiz.html', html);
  const chromium = require('/tmp/t/node_modules/@sparticuz/chromium'); const pp = require('/tmp/t/node_modules/puppeteer-core');
  const b = await pp.launch({ executablePath: await chromium.executablePath(), args: [...chromium.args, '--allow-file-access-from-files'], headless: true });
  const pg = await b.newPage();
  await pg.goto('file://' + OUT + '/quiz.html', { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.pdf({ path: OUT + '/quiz-da-temporada.pdf', format: 'A4', printBackground: true, preferCSSPageSize: true });
  await pg.setViewport({ width: 794, height: 1123, deviceScaleFactor: 1.2 });
  await pg.addStyleTag({ content: 'html,body{background:#fff}.sheet{margin:0}' });
  const s = await pg.$$('.sheet'); for (let i = 0; i < s.length; i++) await s[i].screenshot({ path: `/tmp/t/qz${i}.png` });
  await b.close(); console.log('ok');
})();
