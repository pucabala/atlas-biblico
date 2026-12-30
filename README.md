# Atlas Cronológico & Geográfico da Bíblia

Dashboard interativo 100% estático (HTML5 + CSS + ES Modules puros, sem dependências em produção) com **85 personagens** do Antigo (`48`) e Novo Testamento (`37`), incluindo os 12 Apóstolos, linha do tempo espaço-temporal, camada opcional de **Contexto Histórico Mundial**, **20 roteiros guiados**, **todos os 66 livros da Bíblia (`39/39` AT + `27/27` NT com YouVersion + BibleProject PT-BR)**, cartografia vetorial **Natural Earth 1:10m** e **110 gravuras clássicas de Gustave Doré (1866 · Domínio Público)**.

## Estrutura modular

```text
.
├── index.html            # Estrutura semântica + Open Graph absoluto / Schema.org
├── styles.css            # Visual editorial mineral (claro/escuro) + bottom sheet mobile
├── package.json          # Scripts de validação e testes (sem dependências npm)
├── .nojekyll             # Desativa processamento Jekyll no GitHub Pages
├── assets/
│   ├── illustrations/    # 110 gravuras WebP de Gustave Doré (carregamento sob demanda, 85/85 personagens)
│   └── screenshots/      # Capturas desktop/mobile para instalação PWA rica
├── data/
│   ├── geography.js      # 24 polos canônicos, sublocais reais, impérios, marcos mundiais e presets
│   ├── world-map.js      # Costas, lagos, rios, relevo e estradas antigas (Natural Earth 1:10m)
│   ├── characters.js     # 85 personagens (48 AT + 37 NT), 65 encontros, 20 roteiros e curiosidades
│   ├── book-guides.js    # Resumos autorais, blocos literários, rotas de epístolas e links BibleProject PT-BR (66/66 livros)
│   ├── territories.js    # 3 camadas territoriais opcionais (Províncias NT, Reino Dividido e 12 Tribos)
│   ├── feasts.js         # Guia das 7 Festas Bíblicas de Levítico 23 conectadas ao NT e ao mapa
│   └── illustrations.js  # Catálogo e associação das 110 gravuras a eventos, roteiros e contexto mundial
├── js/
│   ├── timeline.js       # Linha do tempo em SVG, escalas, faixa de impérios e hit-area 44px
│   ├── map.js            # Mapa vetorial em pixels reais (#map-geo / #map-overlay), curvas Bézier e ResizeObserver
│   ├── share-card.js     # Card PNG client-side (1:1 e 9:16), 1-toque Web Share / WhatsApp e cards de Comparador, Roteiros e Curiosidades
│   ├── daily-quiz.js     # Desafio Diário + 6 modos temáticos compartilháveis (#quiz=tema-data)
│   ├── compare.js        # Comparador "Quem Viveu Junto?" (sincronismo e distância)
│   ├── compare-ui.js     # Controlador de UI do comparador extraído de app.js
│   ├── print-ebd.js      # Gerador de folha editorial imprimível (A4/PDF) para EBD e células
│   ├── quiz-ui.js        # Controlador de UI do Desafio Diário com mini-mapa A–D
│   ├── bible-links.js    # Parser de referências, índice por livro ("Estou lendo agora"), busca sem acentos e links YouVersion
│   ├── distance-compare.js # Equivalências brasileiras e estimativa a pé
│   ├── progress.js       # Progresso local e selos (localStorage)
│   ├── qr-svg.js         # Gerador QR Code SVG zero-dependências (Modo Projeção)
│   ├── atlas-state.js    # Estado inicial isolado dos componentes visuais
│   ├── atlas-selectors.js # Índices, conexões e filtros derivados sem dependência do DOM
│   ├── atlas-audit.js    # Diagnósticos estruturados da integridade da interface e dos dados
│   ├── pwa.js            # Registro offline, estado de conexão e ativação de atualização
│   ├── content-quality.js # Classificação textual, tradicional e editorial dos marcos
│   ├── scene-url.js      # Serialização e validação dos deep-links de cenas
│   └── app.js            # Orquestra eventos, renderização, modais e sincronização da UI
├── test/                 # Testes unitários, credibilidade e smoke tests no Chrome
├── scripts/              # Executor dos smoke tests no Chrome headless
├── sw.js                 # Cache versionado (app shell + Google Fonts offline)
├── robots.txt            # Diretivas para indexadores de busca
├── sitemap.xml           # Mapa XML com home, /roteiros/ (20), /lugares/ (24), /personagens/ (85), /livros/ (66) e 4 hubs — 200 URLs
├── roteiros/             # Hub + 20 páginas HTML indexáveis e imprimíveis para EBD
├── lugares/              # Hub + 24 páginas HTML de polos geográficos bíblicos
├── personagens/          # Hub + 85 páginas HTML de personagens bíblicos (Person JSON-LD)
├── livros/               # Hub + 66 páginas HTML por livro (39/39 AT + 27/27 NT · YouVersion + BibleProject PT-BR)
├── docs/                 # Kit de divulgação pronto para WhatsApp, EBD, células e Reels
├── manifest.webmanifest  # Metadados e screenshots de instalação PWA
├── og-cover.png          # Capa editorial 1200×630 para WhatsApp/Open Graph
├── CHANGELOG.md          # Histórico das mudanças publicadas
├── RELEASE.md            # Política de versões, validação e privacidade
└── .github/workflows/    # CI de sintaxe, testes de dados e publicação GitHub Pages
```

## Publicação no GitHub Pages

Publicado em `https://pucabala.github.io/atlas-biblico/` via workflow `.github/workflows/pages.yml` após validação da branch `main`.

> **Dica para testar localmente:** por usar ES Modules (`type="module"`), abra com um servidor local simples (`python3 -m http.server 8000`) em vez de abrir o `index.html` via `file://`.

## Testes locais

Os testes usam o runner nativo do Node.js, sem dependências adicionais:

```bash
npm run check
npm test
npm run test:browser
```

O teste de navegador requer o Google Chrome instalado. GitHub Actions executa as verificações em cada push e pull request.

## Offline e instalação

Após a primeira visita por HTTP(S), o Service Worker instala o shell da aplicação, dados e cache dedicado para tipografia editorial (`Newsreader` e `Plus Jakarta Sans`). As 110 gravuras WebP carregam sob demanda e ficam em cache após a primeira visualização. A versão do cache está centralizada em `sw.js`.

## Metodologia histórica

Cada marco é distinguido como confirmação textual, tradição histórica ou reconstrução editorial. Datas marcadas como aproximadas são exibidas com `c.`; fontes extra-bíblicas são identificadas separadamente.

## Evolução planejada

As prioridades futuras estão documentadas em [ROADMAP.md](./ROADMAP.md).
