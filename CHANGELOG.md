# Changelog

Todas as mudanças relevantes deste projeto seguem este arquivo.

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
