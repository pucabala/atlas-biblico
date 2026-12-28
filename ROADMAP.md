# Roadmap do Atlas Bíblico

Este roadmap organiza a evolução do projeto em incrementos independentes. O objetivo é preservar a arquitetura estática, sem dependências externas em produção, e melhorar a confiabilidade, a acessibilidade e a capacidade de manutenção.

## Fase 1: Segurança da base

**Prioridade:** alta
**Objetivo:** estabelecer uma proteção contra erros em dados e comportamento existentes.

- Criar testes automatizados para dados geográficos e personagens.
- Validar quantidade de personagens, testes, papéis, corpus e eventos.
- Garantir que todos os locais de eventos existem em `PLACE_MAP` e `SUBPLACES`.
- Impedir referências, sublocais ou encontros duplicados ou inválidos.
- Configurar lint mínimo e execução automatizada de testes em GitHub Actions.
- Tornar o relatório de autoauditoria uma ferramenta de diagnósticos, não uma simples contagem de elementos.

**Critério de conclusão:** cada alteração em dados ou módulos críticos é coberta por uma validação automatizada que pode rodar sem o navegador.

## Fase 2: Testes de interface

**Prioridade:** alta
**Objetivo:** verificar fluxos reais no navegador e evitar regressões visuais e funcionais.

- Testar carregamento inicial, filtros, alternância de Testamento e modos de visualização.
- Testar navegação anterior/próximo, scrubber temporal e reprodução automática.
- Testar URL de compartilhamento e restauração de cena.
- Testar gaveta de filtros, painel de detalhes, modal de roteiros e estados vazios.
- Verificar desktop e principais larguras móveis.

**Critério de conclusão:** os principais fluxos possuem testes de navegador repetíveis em uma pipeline do GitHub.

## Fase 3: Compartilhamento completo

**Prioridade:** alta
**Objetivo:** permitir que um link represente exatamente a cena apresentada.

- Adicionar ao hash os personagens selecionados e os filtros ativos.
- Incluir escala temporal, período, região, lugar, corpus, papel e foco de conexões.
- Preservar modo de mapa, estilo de marcador, modo de rota e personagem destacado.
- Validar parâmetros desconhecidos ou incompatíveis ao restaurar uma cena.
- Evitar links excessivamente longos por meio de uma representação curta e segura.

**Critério de conclusão:** uma cena pode ser compartilhada, aberta em outra aba e restaurada sem perda de estado relevante.

## Fase 4: Acessibilidade

**Prioridade:** alta
**Objetivo:** tornar todas as funções principais acessíveis por teclado e tecnologias assistivas.

- Substituir ou complementar interações SVG por controles HTML acessíveis.
- Adicionar estados `aria-pressed`, `aria-selected` e relações entre abas e painéis.
- Marcar modais e gavetas como componentes acessíveis com foco inicial e contenção de foco.
- Restaurar o foco ao fechar overlays.
- Melhorar nomes dos gráficos e permitir descrição textual dos eventos visíveis.
- Definir estados de foco visíveis consistentes em todos os controles.

**Critério de conclusão:** os fluxos principais podem ser concluídos por teclado e a auditoria automatizada de acessibilidade não apresenta violações críticas.

## Fase 5: Organização técnica

**Prioridade:** média
**Objetivo:** reduzir acoplamento e facilitar evolução dos módulos.

- Separar o estado central dos componentes de renderização.
- Extrair funções de URL, filtros, deep-link e auditoria para módulos próprios.
- Padronizar callbacks e interfaces dos componentes de linha do tempo e mapa.
- Substituir partes extensas de `innerHTML` por templates ou criação DOM segura.
- Introduzir tipos ou schemas para personagens, eventos, locais e roteiros.
- Adicionar documentação curta para os principais fluxos e formatos de dados.

**Critério de conclusão:** mudanças em filtros ou URL não exigem alterações diretas espalhadas em vários módulos.

## Fase 6: Offline e instalação

**Prioridade:** média
**Objetivo:** reforçar o funcionamento offline anunciado pelo projeto.
**Status:** implementada.

- Avaliar o uso de Service Worker com cache de versão.
- Garantir que dados e módulos sejam disponíveis após a primeira visita.
- Mostrar uma experiência clara durante atualização ou indisponibilidade temporária.
- Definir estratégia de invalidação de cache a cada publicação.
- Avaliar a instalação como PWA sem alterar o núcleo estático.

**Critério de conclusão:** após uma visita inicial, a aplicação continua utilizável offline e atualizações não deixam recursos antigos ativos.

## Fase 7: Conteúdo e qualidade histórica

**Prioridade:** média
**Objetivo:** aumentar a utilidade acadêmica sem confundir fato bíblico, tradição e aproximação.
**Status:** implementada.

- Revisar os eventos com fontes bíblicas e referências consistentes.
- Explicitar intervalos incertos, datas aproximadas e fontes extra-bíblicas.
- Separar visualmente confirmação bíblica, tradição histórica e reconstrução editorial.
- Ampliar o conjunto de personagens de forma curada, mantendo o desempenho.
- Adicionar notas de metodologia e limites das aproximações geográficas.

**Critério de conclusão:** cada categoria editorial possui uma definição clara na interface e na documentação.

## Fase 8: Publicação e observabilidade

**Prioridade:** baixa
**Objetivo:** tornar lançamentos previsíveis e identificar problemas após a publicação.
**Status:** implementada.

- Adicionar uma política de release e changelog.
- Configurar preview por pull request.
- Automatizar validação e publicação no GitHub Pages.
- Registrar erros de inicialização em uma superfície de diagnóstico acessível.
- Avaliar métricas locais e de privacidade antes de introduzir analytics.

**Critério de conclusão:** cada publicação é validada antes do deploy e pode ser revertida ou corrigida com baixo custo.
