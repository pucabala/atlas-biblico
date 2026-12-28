# Política de release

## Versões

- Use tags semânticas no formato `vMAJOR.MINOR.PATCH`.
- `PATCH` corrige dados ou defeitos sem mudar formatos públicos.
- `MINOR` adiciona conteúdo ou capacidades compatíveis.
- `MAJOR` altera formatos de dados, URL ou comportamento essencial.

## Antes de publicar

1. Execute `npm run check`, `npm test` e `npm run test:browser`.
2. Atualize `CHANGELOG.md` e confirme que o Service Worker usa uma nova versão de cache em `sw.js`.
3. Abra o pull request e descarregue o artefato de preview gerado pela CI.
4. Confirme alterações visuais, acessibilidade dos fluxos principais e funcionamento HTTP(S).

## Publicação

- Mesclar em `main` inicia a publicação no GitHub Pages.
- O deploy só deve ficar ativo depois que a pipeline validar sintaxe, dados e navegador.
- Para reverter, restaure o commit anterior em `main` ou faça o redeploy do commit conhecido; ambos acionam um novo cache PWA.

## Privacidade

O projeto não usa analytics ou rastreamento. Dados de navegação e cenas permanecem no dispositivo; o hash da URL pode conter o estado compartilhado da cena.
