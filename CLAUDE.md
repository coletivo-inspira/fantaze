# CLAUDE.md — Site do Fantazê

Site do restaurante temático **Fantazê** (projeto de Publicidade e Propaganda, UNA), tratado como produto real para o cliente final. Responda ao usuário em **português**, de forma concisa.

## Stack e comandos

Vite 8 · React 19 · TypeScript estrito · Tailwind CSS v4 (`@theme` em `src/index.css`) · framer-motion · react-router-dom 7 · lucide-react / react-icons · `cn` (clsx + tailwind-merge).

```bash
npm install
npm run dev
npm run build     # tsc -b + vite build
npm run lint      # ESLint (react-hooks, react-refresh)
```

Depois de qualquer mudança, rode `npx tsc -b && npx eslint . && npx vite build`. Não há navegador headless no ambiente do Claude: a verificação visual é feita pelo usuário (ele manda prints).

## Estrutura

- `src/App.tsx`: rotas lazy dentro de `Layout`. Rotas: `/`, `/tema-do-mes` (exibida como "Em cartaz"), `/tour-3d`, `/quiz`, `/cardapio`, `/proximos-temas`, `/reservas`, `/passaporte`, `/sobre`.
- `src/pages/`, `src/components/{layout,ui,home,theme,menu,vote,reservation,passport}/`.
- `src/data/`: conteúdo editável (`restaurant`, `themes`, `menu`, `upcoming`, `passport`).
- `src/services/`: contrato (interface) + implementação local em localStorage para votos, reservas e passaporte. Para usar backend, crie outra implementação e troque o export no fim do arquivo.
- `src/lib/photos.ts`: fotos reais opcionais (ver abaixo). `design/`: fontes vetoriais e grafismos antigos (não entram no build).

## Regras da marca (não contradizer sem consultar o usuário)

- **Logo** (nova, nov/2026, do manual "Identidade visual em ação"): asa em degradê vermelho/laranja/amarelo + "Fantazê" manuscrito e "restaurante temático" em **laranja** (fundo claro). Versão negativa: mesmo desenho com nome em **branco** (fundos cacau/chocolate/bordô). Nunca recolorir a asa. PNGs 1200×265 (proporção `aspect-[1200/265]`), gerados dos originais `fantaze_logo_laranja_fundo_claro.png` / `fantaze_logo_branca_fundo_escuro.png`. `LogoPrincipal` (`logo-completa.png`, laranja) na navbar e na splash. Os carimbos e o favicon usam só a asa (`logo-asa.png`). `public/logo-fantaze.png` (og:image) = logo laranja sobre pêssego. O tour 3D usa a versão branca embutida em base64.
- **Rodapé** usa `Logo.tsx` (nome branco + asa em camada própria, que bate no hover: `logo-letras-branco.png` + `logo-asa-canvas.png`, mesmo canvas; origem da batida `.wing-l` em `index.css`).
- **Favicon** = asa sobre quadrado arredondado pêssego (`public/favicon.svg` com PNG embutido, PNGs e apple-touch). Se a logo vetorial sair do grupo, substituir os PNGs por SVG.
- Versões coloridas da logo (verde, roxo, azul etc.) ficam para depois; por ora só a vermelha/laranja.
- **Grafismos** (`src/assets/grafismos`, via `ui/grafismos.ts` e `<Decor name=…/>`): conjunto de cinema e mesa (chair, clapper, tickets, cutlery, bowl, sparkles, plate, cup, wing, dice, cards) em traço bordô (`nome.png`) e âmbar (`nome-ambar.png`, com `tom="escuro"`, como no rodapé). Os originais em índigo estão em `design/grafismos-indigo/`; os antigos em `design/grafismos-antigos/`.
- Paleta oficial como `brand-*`, agora em **vermelho e laranja** (os nomes dos tokens foram mantidos): indigo = vermelho profundo `#8e1a1f`, purple = vermelho `#d8302a`, blue = laranja `#f26b2d`, pink = coral `#ff6b4a`, ink = `#3d0f12`, mais cream, amber, peach, sand e paper (tons quentes). Fontes (padrão único em todo o site, inclusive nas páginas do tema): Fraunces (todos os títulos, cards e números, peso 600), Nunito (texto corrido), Cormorant Garamond itálico **só** no nome do tema e na frase de efeito dele (`theme.name`, `tagline`, `badge`, nome dos candidatos na votação). Não usar `font-theme` em títulos de seção, cards ou parágrafos. Por tema muda só a cor (`--t-*`) e as imagens. O deck de identidade visual está no Claude Artifacts ("Fantazê — Identidade Visual").
- **Sem modo escuro**: o site é sempre claro (decisão do cliente, nov/2026). O `ThemeToggle`, o script do `index.html` e o CSS `data-theme="dark"` foram removidos; não recriar variantes `dark:`.
- O site deve ser **responsivo para mobile** em tudo que for criado.
- Instagram: `@fantaze`.

## Conceito de conteúdo

- Não existe mais "tema do mês". Cada tema fica **em cartaz por cerca de 4 meses**, sem escrever isso explicitamente. Use "Em cartaz", "temporada", "até <data>". Evite "todo mês", "do mês", "mensal".
- Tema atual: Bridgerton, 01/11/2026 a 28/02/2027 (`src/data/themes.ts`). O site escolhe o tema ativo pela data. A paleta do tema vai por variáveis CSS `--t-*` (`ThemeScope`); a marca usa sempre `brand-*`.
- A votação dos próximos temas continua, **sem** campo de sugestão de tema. Os candidatos aparecem como portais em arco (`VoteCard`).
- O site é para o cliente final: **não** escrever "fictício", "demonstração", "nesta versão", "ilustrativo", "projeto acadêmico" nem avisos de teste.

## Imagens

- O Claude não gera nem baixa fotos (sem acesso a bancos de imagem). As imagens vêm do usuário (geradas por IA) e são comprimidas para JPG ~1600 px.
- Ambientes: `src/assets/ambiente/{salao,jardim,cha}.jpg` (3 salas) e `cartaz.jpg` (portal da home). Sem arquivo, cai na ilustração `ThemeScene`.
- Pratos: `src/assets/pratos/<id-do-prato>.jpg` (ids em `src/data/menu.ts`). Sem arquivo, cai na ilustração `DishArt`.
- Fotos de referência do moodboard em `src/assets/photos` (usadas em Sobre).

## Tour 3D do salão

Página estática em `public/salao-3d/index.html` (three.js r128 via cdnjs, sem build), servida em `/salao-3d/index.html` (sempre com `index.html` explícito: no `npm run dev` o Vite não resolve `/salao-3d/` e cai no 404 do app). Aceita `?tema=<id>` (bridgerton, harry, stranger, ghibli) e `?embed=1` (pula a intro e não captura a rolagem do mouse). Fica embutida em `/tema-do-mes#tour-3d` pelo `components/theme/Salao3D.tsx`, que só carrega o iframe após o clique (capa: `src/assets/ambiente/salao-3d.jpg`). Também tem página própria `/tour-3d` (`pages/Tour3D.tsx`, iframe aberto direto, item "Tour 3D" no menu e no rodapé); o botão "Tour 3D do salão" do `ThemeSpotlight` leva para ela. URL montada por `lib/tour3d.ts`. Links internos da página 3D usam `target="_top"`.

Conteúdo temático do 3D (muda com o tema; tudo em `public/salao-3d/index.html`, bloco "COMIDA TEMÁTICA", "QUADROS VIVOS" e "CANTINHO DA FOTO"):
- **Cantinho da foto** à direita do portal (`spots.<tema>`): Bridgerton "Diamante da Temporada" (arco de flores, poltrona, moldura gigante), Harry Potter "Masmorra das poções" (arco de pedra, caldeirão com fumaça, chapéu e vassoura), Stranger Things "Sala anos 80" (sofá xadrez, TV chiando, pisca-pisca), Ghibli "Jardim de verão" (árvore com balanço, lanternas, guarda-chuva). Parada `foto` (`?ponto=foto`). Extras: Bridgerton candelabros, mesa de macarons, tiara no pedestal, leque e pétalas; HP velas flutuantes, baús com livro e pena, gaiola, frascos; ST puff, rádio, jogos/fitas, pôsteres, polaroides, bicicleta; Ghibli piquenique, casinha de passarinho, canteiro e borboletas. A luz do cantinho projeta sombra.
- **Realismo (nov/2026)**: `public/salao-3d/vendor/fx.js` = scripts do three r128 `examples/js` (EffectComposer, SSAOPass, FXAA, GammaCorrection, EXRLoader + fflate), concatenados com `;` entre arquivos. `vendor/ambiente.exr` = HDRI de interior CC0 (Poly Haven, via `@pmndrs/assets`) usado como reflexo/luz ambiente; a força por tema é `THEMES.<tema>.envI` (temas noturnos mais baixos). Em computador (`HQ`) roda oclusão de ambiente (SSAO) + FXAA; no celular, render direto. Sem bloom (deixava a toalha branca estourada). Normal maps gerados das próprias texturas (`normalMapFrom`). Móveis detalhados em código: cadeira medalhão capitonê (`pillow`/`tuftGrid`), poltrona bergère no cantinho Bridgerton, sofá capitonê, talheres recortados. Bancos de modelos 3D (Poly Haven etc.) não são acessíveis do ambiente do Claude, por isso os móveis são modelados em código. Teste forçando qualidade alta com `?hq=1`.
- **Troca de tema** no 3D mostra a tela `#switching` (asa batendo + nome do tema) enquanto `applyTheme` + `renderer.compile` rodam (`switchTheme`).
- **Quadros vivos**: 2 retratos animados em canvas na parede do fundo (x ±5), parada `quadros`. Personagens **próprios do Fantazê**: nunca desenhar personagens, rostos, brasões ou cenas reconhecíveis dos filmes/séries.
- **Comida nos pratos** (instanciada por lugar, dentro de `drinks.<tema>`): bolo e macarons / coxa, purê e abóbora / hambúrguer com fritas / lámen.
- No site: seção `components/theme/PhotoSpot.tsx` em "Em cartaz" (texto em `theme.photoSpot`, imagem `src/assets/cantinho/<id-do-tema>.jpg`, render do 3D; botão `/tour-3d?ponto=foto`). Ao criar um tema novo no site, preencher `photoSpot` e gerar a imagem.

## Cardápio impresso

`design/cardapio-impresso/`: `cardapio.html` (A4 frente e verso, abre no navegador e imprime com Ctrl+P), `cardapio-bridgerton.pdf` e `gerar-cardapio.cjs` (gera HTML + PDF a partir de `src/data/menu.ts`; usa puppeteer/@sparticuz/chromium e qrcode instalados em `/tmp/t` no ambiente do Claude). Fotos dos pratos vêm de `src/assets/pratos/<id>.jpg` (as mesmas do site); sem foto, mostra a ilustração do prato. QR codes: `/tour-3d` e a home. Fontes OFL em `fonts/`. A categoria `chef` ("Recomendações do Chef", com frase em `note`, tag `chef`) sai no impresso como painel destacado no topo da frente e no site como primeira seção do cardápio. Itens do chef = o que o grupo leva para a apresentação (pão de queijo, cookies, bolo, suco de uva, chá nas xícaras), com nomes temáticos; guardanapo não entra no cardápio. O quadro "Cantinho da foto" do verso foi retirado a pedido.

## Passaporte impresso

`design/passaporte-impresso/`: `gerar-passaporte.cjs` gera `passaporte.html` e `passaporte-fantaze.pdf` a partir de `src/data/passport.ts` (mesmas deps do cardápio). Folha A4 frente e verso (virar pela borda longa) = 2 passaportes A6: cortar na linha tracejada e dobrar ao meio. Capa bordô com nome branco + asa, contracapa com brindes e QR de `/passaporte`, miolo com dados do viajante e 6 círculos de carimbo. Página 3: cartela com 20 carimbos adesivos do tema em cartaz (desenho do `StampArt`).

## Passe da Temporada (tag-convite)

`design/convite-impresso/gerar-convite.cjs` gera `convite.html` e `passe-da-temporada.pdf`: tag 55×95 mm (9 por A4, frente e verso pela borda longa), frente com medalhão de flores e a asa, "Passe da Temporada · Um convite para o baile · Bridgerton"; verso com logo, "Venha e descubra" (sem oferta de brinde, decisão do grupo), campo de nome, QR da home e "em cartaz até". Furar no círculo e passar fita.

## Adesivos

`design/adesivos/gerar-adesivos.cjs` gera `adesivos.html` e `adesivos-fantaze.pdf`: cartela A4 com 18 adesivos estilo die-cut (borda branca + linha de corte cinza): asa, logo, "Eu atravessei o portal", "Diamante da Temporada", #fantaze, "Personagem principal", portal "Um novo mundo à mesa", macaron, xícara, "Bom apetite, viajante!", "Próxima parada: outro universo", "Mágico", "Em cartaz", "Aqui a fantasia é servida", carimbo Bridgerton, "Vote no próximo tema", "Vim, comi, viajei", leque. Só arte própria e grafismos da marca.

## Panfleto "Gazeta da Sociedade"

`design/panfleto/gerar-panfleto.cjs` gera `panfleto.html`; o PDF final `gazeta-da-sociedade.pdf` junta pág. 1 (A4 retrato, cartaz) e pág. 2 (A4 paisagem, 2 panfletos A5) com `pdfunite /tmp/t/pf1.pdf /tmp/t/pf2.pdf`. Estilo jornal de fofocas da Regência em papel envelhecido, texto do grupo ("Meus queridos e estimados leitores..."). Título próprio ("Gazeta da Sociedade", assinatura "A Cronista da Temporada") e a asa no medalhão, sem o nome/cabeçalho nem a silhueta da coluna da série.

## Quiz da temporada

Rota `/quiz` (`pages/Quiz.tsx`, perguntas em `src/data/quiz.ts`, uma lista por `themeId`). Jogado ao vivo no salão: cada pessoa entra pelo QR, digita nome (e mesa opcional), responde 15 perguntas com 20 s cada; acerto = 100 + até 50 de bônus por rapidez. Progresso e resultado ficam no localStorage (`fantaze:quiz:<tema>`), sem ranking compartilhado (o site não tem backend): no fim, a pessoa mostra a tela de resultado e vence a maior pontuação. A tela final leva para `/proximos-temas#harry-potter` (o `VoteCard` tem `id` = id do candidato). Link no rodapé e bloco na página Em cartaz. Impresso: `design/quiz-impresso/gerar-quiz.cjs` → cartaz com QR + gabarito do apresentador.

## Passaporte

6 carimbos (`src/data/passport.ts`), brindes aos 3 e 6 carimbos. Códigos atuais de teste: `FNT-BRIDGERTON`, `FNT-CARIMBO-02` a `FNT-CARIMBO-06` (não aparecem na tela). Estado salvo em localStorage (`fantaze:passaporte`). O carimbo (`StampArt`) leva a logo ao centro e o nome do tema em arco (fonte reduz para nomes longos).

## Splash

`Splash.tsx` aparece **toda vez** que o site é aberto/recarregado (sem sessionStorage), por ~2,2 s, com a logo principal (asa + nome). Sem cortinas nem botão "entrar".

## Deploy

GitHub Actions → GitHub Pages (`.github/workflows/deploy.yml`), push na `main`. Domínio próprio `fantaze.inspira.dev.br`, base `/`. Só use a variável de repositório `BASE_PATH` se publicar em subpasta. O build gera `404.html` para o fallback de SPA.

## Armadilhas conhecidas

- Navbar: com 7 links, os links de desktop só aparecem a partir de `xl` (abaixo disso, menu hambúrguer); em `lg` eles quebravam linha.
- O botão "voltar ao topo" some em `/reservas` (cobria o "Continuar") e `/tour-3d`.

- `backdrop-filter` em um ancestral faz filhos `position: fixed` se posicionarem em relação a ele (por isso o menu mobile fica fora do `<header>`).
- Arquivos `.fuse_hidden*` podem aparecer na pasta; apague-os e não commite.
- Não use `pkill -f` no ambiente de shell do Claude (derruba o próprio shell).
- Ao mexer em nomes de grafismos, atualize todos os `<Decor name=…>` e a prop `decor` do `PageHeader`.
