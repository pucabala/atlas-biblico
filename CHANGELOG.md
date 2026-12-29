# Changelog

Todas as mudanças relevantes deste projeto seguem este arquivo.

## 2026-12-29 — Bloco 5: SEO de Lugares Bíblicos (24 polos) & og-cover 72 gravuras

- **SEO geográfico (`/lugares/`)**: gerados hub `lugares/index.html` (agrupado pelas 8 regiões bíblicas) e **24 páginas estáticas** em `lugares/<slug>/index.html` com gravura Doré, sublocais incluídos, linha do tempo completa do local, encontros históricos, roteiros relacionados e Schema.org (`Place` com `GeoCoordinates`, `Article`, `BreadcrumbList`).
- **Cross-links**: etapas em `/roteiros/` agora apontam para suas respectivas páginas em `/lugares/`; modal de roteiros no app oferece acesso direto a `/lugares/`.
- **`sitemap.xml` expandido para 38 URLs** e **`og-cover.png` atualizada** para refletir `72 gravuras clássicas`.
- Workflows (`pages.yml`, `ci.yml`), `test/seo-print.test.js` e `test/browser-smoke.html` atualizados.

## 2026-12-29 — Bloco 4: 100% de Gravuras Doré (72 pranchas) & Polimento EBD

- **72 gravuras de Gustave Doré (1866 · Domínio Público)**: adicionadas 13 novas pranchas (Nascimento em Belém, Jesus aos 12 anos no Templo, Marta e Maria em Betânia, Multiplicação dos pães, Tempestade acalmada, Pesca maravilhosa, João Batista no deserto, Ecce Homo, Sepultamento, Igreja primitiva, O fariseu e o publicano, Miqueias e Visão de Zacarias) atingindo **68/68 personagens cobertos (100%)**.
- **Profundidade mínima garantida**: Malaquias, Zaqueu e Cornélio enriquecidos para que todos os 68 personagens tenham `>= 2` eventos cronológicos.
- **Folha EBD mais limpa**: `js/print-ebd.js` omite miniaturas de etapas quando a gravura é idêntica à capa do roteiro.
- `sw.js` atualizado para `2026-12-29-5`.

## 2026-12-29 — Bloco 3: SEO Estático, Folha EBD e Modularização

- **SEO orgânico**: adicionados `robots.txt`, `sitemap.xml` (13 URLs canônicas), hub `roteiros/index.html` e 11 páginas estáticas dedicadas (`/roteiros/<slug>/index.html`) com Open Graph, Schema.org (`Article`, `BreadcrumbList`, `ItemList`) e links diretos para cada etapa no mapa interativo.
- **Folha imprimível de EBD / PDF (`@media print`)**: novo módulo `js/print-ebd.js` e botões *Imprimir EBD* em roteiros e eventos com gravura de Gustave Doré, QR Code SVG e linhas de anotação em folha A4.
- **Modularização**: extraídos `js/compare-ui.js` e `js/quiz-ui.js` de `js/app.js` (~255 linhas a menos no orquestrador central).
- Workflows de CI/Pages (`ci.yml`, `pages.yml`), `sw.js` (`2026-12-29-4`) e `package.json` atualizados.

## 2026-12-29 — Evolução Editorial, Viralização e First-Load

- Correção do bug de primeiro carregamento no desktop via `ResizeObserver` em `#timeline-stage` e `#map-stage` + `syncViewport()` em `js/map.js`.
- Experiência mobile otimizada: abertura direta em modo **Mapa** (`Terra Santa`) sem `#hash`, ocultação do botão de projeção em telas `<= 560px` e fade lateral na barra de eras.
- Vitrine WhatsApp / Open Graph atualizada: nova `og-cover.png` (`1200×630` com mapa Natural Earth e gravura Doré), URLs absolutas (`og:image`, `og:url`, `canonical`) e `screenshots` no `manifest.webmanifest`.
- Cache offline dedicado (`stale-while-revalidate`) em `sw.js` para fontes Google (`Newsreader` e `Plus Jakarta Sans`).
- **Card PNG com Gravuras de Gustave Doré**: layouts `1080×1080` (lado a lado) e `1080×1920` (empilhado) com alternador `Mapa + Gravura` / `Só Mapa`.
- **Desafio Diário 2.0**: pergunta de Geografia com mini-mapa vetorial interativo (`A–D`) e miniatura Doré no feedback de resposta.
- Expansão do catálogo: **68 personagens (`36 AT + 32 NT`)**, **11 roteiros guiados**, **22 encontros** e **59 gravuras de Gustave Doré (1866 · Domínio Público)**.
- Limpeza de código morto em `data/geography.js` (removidos arrays legados substituídos por `data/world-map.js`).

## Fases anteriores

- Fase 1: validação de dados e CI.
- Fase 2: smoke tests desktop e móvel.
- Fase 3: compartilhamento completo da cena.
- Fase 4: semântica, teclado e foco acessíveis.
- Fase 5: estado, seletores, auditoria e documentação técnica separados.
- Fase 6: PWA, cache offline e atualização controlada.
- Fase 7: distinção entre confirmação textual, tradição e reconstrução editorial.
- Fase 8: publicação automatizada, preview de pull requests e diagnóstico de inicialização.
