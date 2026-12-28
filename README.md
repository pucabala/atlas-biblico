# Atlas Cronológico & Geográfico da Bíblia

Dashboard interativo 100% offline/estático (HTML5 + CSS + ES Modules puros, sem dependências externas) com **65 personagens** do Antigo (incluindo Noé, Jó, Juízes, Profetas) e Novo Testamento (incluindo todos os 12 Apóstolos), linha do tempo espaço-temporal, camada opcional de **Contexto Histórico Mundial**, **10 roteiros guiados** e mapa vetorial editorial sincronizados.

## Estrutura modular

```text
.
├── index.html          # Estrutura enxuta e semântica
├── styles.css          # Visual editorial responsivo + bottom sheet mobile
├── package.json        # Scripts de validação e testes (sem dependências npm)
├── .nojekyll           # Desativa processamento Jekyll no GitHub Pages
├── data/
│   ├── geography.js    # 23 polos canônicos, sublocais reais, mapa vetorial, rios, impérios, marcos mundiais e presets
│   └── characters.js   # 65 personagens (33 AT + 32 NT), encontros, 10 roteiros e curiosidades
├── js/
│   ├── timeline.js     # Linha do tempo em SVG, escalas, faixa de impérios e hit-area 44px
│   ├── map.js          # Mapa vetorial em pixels reais (#map-geo / #map-overlay), curvas Bézier e pinch-to-zoom
│   ├── atlas-state.js  # Estado inicial isolado dos componentes visuais
│   ├── atlas-selectors.js # Índices, conexões e filtros derivados sem dependência do DOM
│   ├── atlas-audit.js  # Diagnósticos estruturados da integridade da interface e dos dados
│   ├── pwa.js          # Registro offline, estado de conexão e ativação de atualização
│   ├── content-quality.js # Classificação textual, tradicional e editorial dos marcos
│   ├── scene-url.js    # Serialização e validação dos deep-links de cenas
│   └── app.js          # Orquestra eventos, renderização e sincronização da interface
├── test/               # Testes de dados, filtros, deep-links e fluxos de interface
├── scripts/            # Executor dos smoke tests no Chrome headless
├── sw.js               # Cache versionado e estratégias de disponibilidade offline
├── manifest.webmanifest # Metadados de instalação PWA
├── icon.svg            # Ícone vetorial do aplicativo
├── CHANGELOG.md        # Histórico das mudanças publicadas
├── RELEASE.md          # Política de versões, validação e privacidade
└── .github/workflows/  # CI de sintaxe, testes de dados e navegador
```

## Publicação no GitHub Pages

1. Crie um repositório público no GitHub (ex.: `atlas-biblico`).
2. Envie todos os arquivos mantendo a estrutura de pastas na raiz:
   ```bash
   git init
   git add .
   git commit -m "Versão modular do Atlas Bíblico"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/atlas-biblico.git
   git push -u origin main
   ```
3. No GitHub, abra **Settings → Pages**.
4. Em **Build and deployment**, selecione **Deploy from a branch**, escolha `main` e `/ (root)` e clique em **Save**.
5. Em cerca de 1 minuto o Atlas ficará disponível em `https://SEU-USUARIO.github.io/atlas-biblico/`.

> **Dica para testar localmente:** por usar ES Modules (`type="module"`), abra com um servidor local simples (`python3 -m http.server 8000` ou extensão *Live Server* no VS Code) em vez de clicar duas vezes no `index.html` via `file://`.

## Testes locais

Os testes usam o runner nativo do Node.js, sem dependências adicionais:

```bash
npm run check
npm test
npm run test:browser
```

O teste de navegador requer o Google Chrome instalado. GitHub Actions executa as verificações em cada push e pull request.

## Offline e instalação

Após a primeira visita por HTTP(S), o Service Worker instala o shell da aplicação e seus dados no cache. A aplicação continua utilizável sem conexão e mostra o estado offline. Novas versões ficam como uma atualização aguardando confirmação; ao escolher **Atualizar**, o worker antigo é substituído, os caches obsoletos são removidos e a página é recarregada. A versão do cache está centralizada em `sw.js`.

## Organização interna

`js/atlas-state.js` cria o estado inicial; `js/atlas-selectors.js` deriva eventos, encontros e locais visíveis a partir desse estado; `js/scene-url.js` codifica e valida cenas compartilhadas; e `js/atlas-audit.js` avalia os diagnósticos da interface. A camada visual (`app.js`, `timeline.js` e `map.js`) consome essas interfaces. Os formatos centrais de personagem, evento, encontro, roteiro e local estão descritos em JSDoc junto aos módulos de dados.

## Acessibilidade

Eventos e locais no mapa e na linha do tempo podem ser percorridos com **Tab** e ativados com **Enter** ou **Espaço**. Abas aceitam as setas; filtros e diálogos mantêm o foco dentro da camada aberta e o devolvem ao controle de origem ao fechar.

## Compartilhamento de cenas

O botão de compartilhar inclui filtros, personagens selecionados, período, escala, opções do mapa, evento em foco e etapa de roteiro na URL. Links antigos com Testamento, visualização, ano, evento e local continuam sendo restaurados.

## Metodologia histórica

Cada marco é distinguido como confirmação textual, tradição histórica ou reconstrução editorial. Datas marcadas como aproximadas são exibidas com `c.`; fontes extra-bíblicas são identificadas separadamente. Os polos geográficos são regiões canônicas e os sublocais são posições ilustrativas usadas para representar diferentes pontos sem apresentar coordenadas modernas como confirmação bíblica direta.

## Evolução planejada

As prioridades futuras estão documentadas em [ROADMAP.md](./ROADMAP.md).
