/* Gera design/cardapio-impresso/cardapio.html (A4, frente e verso) a partir de src/data/menu.ts e exporta PDF */
const fs = require('fs'), path = require('path');
const QR = require('/tmp/t/node_modules/qrcode');
const P = '/sessions/blissful-wizardly-hypatia/mnt/fantaze';
const OUT = P + '/design/cardapio-impresso';

function loadTs(file) {
  let s = fs.readFileSync(file, 'utf8');
  s = s.replace(/^import type .*$/mg, '').replace(/export const (\w+)\s*:\s*[\w\[\]<>]+\s*=/g, 'exports.$1 =').replace(/export const (\w+)\s*=/g, 'exports.$1 =');
  s = s.replace(/\} as Record<number, string\[\]>/g, '}').replace(/^export type .*$/mg, '');
  const m = { exports: {} }; new Function('exports', 'module', s)(m.exports, m); return m.exports;
}
const { menuCategories, menuItems } = loadTs(P + '/src/data/menu.ts');
const { restaurant } = loadTs(P + '/src/data/restaurant.ts');

const TAGS = { vegetariano: 'Vegetariano', assinatura: 'Assinatura', 'sem-alcool': 'Sem álcool', 'com-alcool': 'Contém álcool', chef: 'Do chef' };
const brl = (v) => 'R$ ' + v.toFixed(2).replace('.', ',');
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');

function photoFor(id) {
  for (const ext of ['jpg', 'jpeg', 'png', 'webp']) {
    const f = `${P}/src/assets/pratos/${id}.${ext}`;
    if (fs.existsSync(f)) return `../../src/assets/pratos/${id}.${ext}`;
  }
  return null;
}
function item(it) {
  const ph = photoFor(it.id);
  const img = ph ? `<img src="${ph}" alt="">` : `<span class="ph" style="--c1:${it.colors[0]};--c2:${it.colors[1]}"><img src="../../src/assets/grafismos/${it.category === 'bebidas' ? 'cup' : 'plate'}.png" alt=""></span>`;
  const tags = it.tags.map((t) => `<span class="tag${t === 'assinatura' ? ' sig' : ''}">${TAGS[t]}</span>`).join('');
  return `<article class="item"><div class="photo">${img}</div><div class="txt">
    <div class="line"><h3>${esc(it.name)}</h3><span class="dots"></span><span class="price">${brl(it.price)}</span></div>
    <p>${esc(it.description)}</p>${tags ? `<div class="tags">${tags}</div>` : ''}</div></article>`;
}
function chefPanel() {
  const c = menuCategories.find((x) => x.id === 'chef');
  const items = menuItems.filter((i) => i.category === 'chef');
  if (!c || !items.length) return '';
  return `<section class="chef"><div class="chef-h"><span class="kick">${esc(c.subtitle)}</span><h2>${esc(c.label)}</h2><p>${esc(c.note || '')}</p></div>
    <div class="chef-g">${items.map((it) => { const ph = photoFor(it.id); return `<div class="ci"><div class="photo">${ph ? `<img src="${ph}" alt="">` : ''}</div><h3>${esc(it.name)}</h3><span class="price">${brl(it.price)}</span></div>`; }).join('')}</div></section>`;
}
function section(catId) {
  const c = menuCategories.find((x) => x.id === catId);
  const items = menuItems.filter((i) => i.category === catId);
  return `<section class="cat"><header><span class="kick">${esc(c.subtitle)}</span><h2>${esc(c.label)}</h2></header>
    <div class="grid">${items.map(item).join('')}</div></section>`;
}

(async () => {
  const qSite = await QR.toString('https://fantaze.inspira.dev.br/', { type: 'svg', margin: 0, color: { dark: '#3d0f12', light: '#0000' } });
  const qTour = await QR.toString('https://fantaze.inspira.dev.br/tour-3d', { type: 'svg', margin: 0, color: { dark: '#3d0f12', light: '#0000' } });
  const css = `
  @font-face { font-family: 'Fraunces'; font-weight: 600; src: url(fonts/fraunces-latin-600-normal.woff2) format('woff2'); }
  @font-face { font-family: 'Fraunces'; font-weight: 700; src: url(fonts/fraunces-latin-700-normal.woff2) format('woff2'); }
  @font-face { font-family: 'Nunito'; font-weight: 400; src: url(fonts/nunito-latin-400-normal.woff2) format('woff2'); }
  @font-face { font-family: 'Nunito'; font-weight: 700; src: url(fonts/nunito-latin-700-normal.woff2) format('woff2'); }
  @font-face { font-family: 'Nunito'; font-weight: 800; src: url(fonts/nunito-latin-800-normal.woff2) format('woff2'); }
  @font-face { font-family: 'Cormorant Garamond'; font-style: italic; font-weight: 600; src: url(fonts/cormorant-garamond-latin-600-italic.woff2) format('woff2'); }
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; background: #e9e2dc; }
  body { font-family: 'Nunito', sans-serif; color: #3d0f12; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .page { width: 210mm; height: 297mm; margin: 0 auto 10mm; position: relative; overflow: hidden; background: #fff8f4; padding: 14mm 14mm 12mm; display: flex; flex-direction: column; }
  @media print { html, body { background: none; } .page { margin: 0; page-break-after: always; } }
  .frame { position: absolute; inset: 6mm; border: 0.5mm solid #c9a24b; border-radius: 4mm; pointer-events: none; }
  .frame::after { content: ''; position: absolute; inset: 1.4mm; border: 0.25mm solid rgba(142,26,31,.35); border-radius: 3mm; }
  .deco { position: absolute; opacity: .16; width: 30mm; }
  .cover { text-align: center; padding-top: 2mm; }
  .cover img.logo { width: 62mm; display: block; margin: 0 auto; }
  .cover .kick, .kick { font: 800 7.5pt/1 'Nunito'; letter-spacing: .32em; text-transform: uppercase; color: #ff6b4a; }
  .cover .kick { display: block; margin-top: 3.5mm; }
  .cover .theme { font: italic 600 25pt/1 'Cormorant Garamond', serif; color: #1f2a4a; margin: 1.5mm 0 0; }
  .cover .tagline { font: italic 600 13pt/1.2 'Cormorant Garamond', serif; color: #8e1a1f; margin: 1.5mm 0 0; }
  .orn { display: flex; align-items: center; justify-content: center; gap: 3mm; margin: 2.5mm auto 0; color: #c9a24b; width: 70mm; }
  .orn::before, .orn::after { content: ''; flex: 1; height: .3mm; background: linear-gradient(90deg, transparent, #c9a24b); }
  .orn::after { background: linear-gradient(90deg, #c9a24b, transparent); }
  .orn img { width: 7mm; }
  .cat { margin-top: 5mm; }
  .chef { margin-top: 4mm; background: #fde4d6; border-radius: 4mm; padding: 4mm 5mm 4.5mm; border: .3mm solid rgba(201,162,75,.6); }
  .chef-h { text-align: center; }
  .chef-h h2 { font: 600 15pt/1 'Fraunces', serif; color: #8e1a1f; margin: 1.2mm 0 0; }
  .chef-h p { font: italic 400 8pt/1.35 'Nunito'; color: rgba(61,15,18,.75); margin: 1.2mm auto 0; max-width: 140mm; }
  .chef-g { display: grid; grid-template-columns: repeat(4, 1fr); gap: 3mm; margin-top: 3mm; }
  .ci { text-align: center; }
  .ci .photo { width: 22mm; height: 22mm; margin: 0 auto; }
  .ci h3 { font: 600 9pt/1.15 'Fraunces', serif; color: #3d0f12; margin: 1.8mm 0 .8mm; }
  .ci .price { font: 800 8pt/1 'Nunito'; color: #8e1a1f; }
  .cat header { display: flex; align-items: baseline; gap: 3mm; border-bottom: .3mm solid rgba(142,26,31,.25); padding-bottom: 1.5mm; margin-bottom: 3mm; }
  .cat h2 { font: 600 19pt/1 'Fraunces', serif; color: #8e1a1f; margin: 0; order: -1; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5mm 7mm; }
  .item { display: flex; gap: 3.5mm; align-items: flex-start; break-inside: avoid; }
  .photo { flex: none; width: 27mm; height: 27mm; border-radius: 50%; overflow: hidden; border: .7mm solid #fff; box-shadow: 0 0 0 .3mm #c9a24b, 0 1.5mm 3mm rgba(61,15,18,.18); background: #fbeee6; }
  .photo > img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .ph { display: grid; place-items: center; width: 100%; height: 100%; background: radial-gradient(circle at 35% 30%, #fff, color-mix(in srgb, var(--c1) 35%, #fff8f4) 70%); }
  .ph img { width: 58%; opacity: .55; }
  .txt { flex: 1; min-width: 0; padding-top: .5mm; }
  .line { display: flex; align-items: baseline; gap: 1.5mm; }
  .line h3 { font: 600 11pt/1.15 'Fraunces', serif; color: #3d0f12; margin: 0; }
  .dots { flex: 1; border-bottom: .35mm dotted rgba(142,26,31,.4); transform: translateY(-1mm); min-width: 4mm; }
  .price { font: 800 9.5pt/1 'Nunito'; color: #8e1a1f; white-space: nowrap; }
  .txt p { font: 400 8.3pt/1.4 'Nunito'; color: rgba(61,15,18,.78); margin: 1.2mm 0 0; }
  .tags { display: flex; flex-wrap: wrap; gap: 1.2mm; margin-top: 1.4mm; }
  .tag { font: 800 6pt/1 'Nunito'; letter-spacing: .12em; text-transform: uppercase; padding: 1mm 1.8mm; border-radius: 3mm; background: #fde4d6; color: #8e1a1f; }
  .tag.sig { background: #8e1a1f; color: #fff8f4; }
  .foot { margin-top: auto; display: grid; grid-template-columns: 1fr auto auto; gap: 6mm; align-items: center; border-top: .3mm solid rgba(142,26,31,.25); padding-top: 4mm; }
  .foot .info { font: 400 7.6pt/1.5 'Nunito'; color: rgba(61,15,18,.8); }
  .foot .info b { font-weight: 800; color: #8e1a1f; }
  .foot .info .ig { font: 800 9pt/1 'Nunito'; color: #d8302a; display: block; margin-bottom: 1.5mm; }
  .qr { text-align: center; width: 27mm; }
  .qr svg { width: 22mm; height: 22mm; display: block; margin: 0 auto 1.2mm; }
  .qr span { font: 800 6.3pt/1.2 'Nunito'; letter-spacing: .08em; text-transform: uppercase; color: #8e1a1f; }
  .p2top { display: flex; align-items: center; justify-content: space-between; }
  .p2top img { width: 42mm; }
  .p2top .theme { font: italic 600 15pt/1 'Cormorant Garamond', serif; color: #1f2a4a; }
  .spot { margin: 6mm 0 0; display: flex; gap: 5mm; align-items: center; background: #fde4d6; border-radius: 4mm; padding: 4.5mm 6mm; position: relative; }
  .spot img { width: 16mm; flex: none; }
  .spot .k { font: 800 7pt/1 'Nunito'; letter-spacing: .3em; text-transform: uppercase; color: #d8302a; }
  .spot h4 { font: 600 14pt/1.1 'Fraunces', serif; color: #8e1a1f; margin: 1.5mm 0 1mm; }
  .spot p { font: 400 8.5pt/1.45 'Nunito'; margin: 0; color: rgba(61,15,18,.8); }
  .note { font: 400 7pt/1.4 'Nunito'; color: rgba(61,15,18,.6); margin-top: 3mm; text-align: center; }
  `;
  const deco = (n, st) => `<img class="deco" src="../../src/assets/grafismos/${n}.png" style="${st}" alt="">`;
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Cardápio Fantazê · Bridgerton</title><style>${css}</style></head><body>
  <div class="page">
    <div class="frame"></div>${deco('cutlery', 'right:10mm;top:10mm;transform:rotate(12deg)')}${deco('sparkles', 'left:12mm;top:14mm;width:16mm')}
    <div class="cover">
      <img class="logo" src="../../src/assets/logo-completa.png" alt="Fantazê">
      <span class="kick">Cardápio da temporada</span>
      <p class="theme">Bridgerton</p>
      <p class="tagline">Uma noite de gala na Londres da Regência</p>
      <div class="orn"><img src="../../src/assets/logo-asa.png" alt=""></div>
    </div>
    ${chefPanel()}
    ${section('entradas')}
    ${section('pratos')}
  </div>
  <div class="page">
    <div class="frame"></div>${deco('cup', 'right:12mm;bottom:52mm;transform:rotate(-8deg)')}${deco('sparkles', 'left:14mm;bottom:56mm;width:14mm')}
    <div class="p2top"><img src="../../src/assets/logo-completa.png" alt="Fantazê"><span class="theme">Bridgerton</span></div>
    ${section('sobremesas')}
    ${section('bebidas')}
    <div class="spot"><img src="../../src/assets/grafismos/sparkles.png" alt=""><div><span class="k">Antes de ir embora</span>
      <h4>Cantinho da foto: Diamante da Temporada</h4>
      <p>Arco de flores, poltrona de veludo e a moldura dourada gigante esperam por você. Tire sua foto, poste e marque <b>@fantaze</b> com <b>#fantaze</b>. Peça também o carimbo do seu passaporte.</p></div></div>
    <p class="note">Pratos marcados como <b>Assinatura</b> foram criados para esta temporada. Informe à equipe sobre alergias e restrições.</p>
    <footer class="foot">
      <div class="info"><span class="ig">@${restaurant.instagram} · #fantaze</span>
        <b>${esc(restaurant.address.street)}</b> · ${esc(restaurant.address.district)}, ${esc(restaurant.address.city)}<br>
        ${restaurant.hours.map((h) => `${esc(h.days)}: ${esc(h.time)}`).join(' · ')}<br>
        Reservas: ${esc(restaurant.phone)}</div>
      <div class="qr">${qTour}<span>Tour 3D<br>do salão</span></div>
      <div class="qr">${qSite}<span>Reserve<br>sua mesa</span></div>
    </footer>
  </div>
  </body></html>`;
  fs.writeFileSync(OUT + '/cardapio.html', html);
  const chromium = require('/tmp/t/node_modules/@sparticuz/chromium'); const pp = require('/tmp/t/node_modules/puppeteer-core');
  const b = await pp.launch({ executablePath: await chromium.executablePath(), args: [...chromium.args, '--allow-file-access-from-files'], headless: true });
  const pg = await b.newPage();
  await pg.goto('file://' + OUT + '/cardapio.html', { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.pdf({ path: OUT + '/cardapio-bridgerton.pdf', format: 'A4', printBackground: true, preferCSSPageSize: true });
  await pg.setViewport({ width: 794, height: 1123, deviceScaleFactor: 1.5 });
  await pg.addStyleTag({ content: 'html,body{background:#fff8f4}.page{margin:0}' });
  const pages = await pg.$$('.page');
  for (let i = 0; i < pages.length; i++) await pages[i].screenshot({ path: `/tmp/t/card${i}.png` });
  await b.close();
  console.log('ok');
})();
