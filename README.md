# Atlas Cronológico & Geográfico da Bíblia

Dashboard interativo 100% offline/estático (HTML5 + CSS + ES Modules puros, sem dependências externas) com **38 personagens** do Antigo (a partir de Abraão) e Novo Testamento, linha do tempo espaço-temporal e mapa vetorial editorial sincronizados.

## Estrutura modular

```text
.
├── index.html          # Estrutura enxuta e semântica
├── styles.css          # Visual editorial responsivo + bottom sheet mobile
├── .nojekyll           # Desativa processamento Jekyll no GitHub Pages
├── data/
│   ├── geography.js    # 23 polos canônicos, sublocais reais, mapa vetorial, rios, impérios e presets
│   └── characters.js   # 38 personagens (22 AT + 16 NT), encontros, 3 roteiros e curiosidades
└── js/
    ├── timeline.js     # Linha do tempo em SVG, escalas, faixa de impérios e hit-area 44px
    ├── map.js          # Mapa vetorial em pixels reais (#map-geo / #map-overlay), curvas Bézier e pinch-to-zoom
    └── app.js          # Estado central, filtros combináveis, Anterior/Próximo, URL hash e autoauditoria 9/9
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
