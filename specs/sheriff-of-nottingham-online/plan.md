# Implementation Plan: Sheriff of Nottingham Online

**Branch**: `sheriff-of-nottingham-online` | **Date**: 2026-06-30 | **Revisado**: 2026-07-01 | **Spec**: `specs/sheriff-of-nottingham-online/spec.md`

**Revisão 2026-07-01 (comunicação, transparência e regras opcionais)**: Adicionados chat de partida, transparência de barraca/declaração, resumo em camadas de resultado de Fiscalização, suborno com itens da barraca, configuração de regras opcionais pelo anfitrião (Mercadorias Reais, mão de 7, limites de tempo), timer fixo de Transação e tooltip de ajuda por fase. Ver User Story 6 em `spec.md` e Phase 9 em `tasks.md`.

**Revisão 2026-07-01 (ilustração das cartas; suborno com promessa da Bolsa; Regra para 6 Participantes)**: Redesenhado o layout de `GoodCard.tsx` com ilustração centralizada de cada mercadoria (`frontend/src/components/goodIcons.tsx`); adicionado `Bribe.bagPromiseGoodIds` para suborno com promessa (possivelmente blefe) de itens da Bolsa fechada, liquidado apenas se o item realmente existir no momento da resolução; e implementada a variante oficial de 6 participantes com 2 Fiscais simultâneos, Ficha de Espólios compartilhada e fim de partida fixo em 3 rodadas, ativada automaticamente ao iniciar com 6 jogadores. Ver User Stories 7-8 em `spec.md` e Phase 10 em `tasks.md`.

**Revisão 2026-07-02 (reformulação da UX do tabuleiro)**: `GameBoardPage.tsx` reorganizado em cabeçalho (`GameHeader.tsx`) + 3 colunas (trilho de jogadores `PlayerRail.tsx`, palco central com as telas de fase já existentes, e barra lateral de chat/votação); paleta migrada para tema escuro de taverna (NFR-001 revisado); `StallBoard.tsx` removido — a barraca de cada jogador agora é exibida agregada por tipo e só sob demanda, ao clicar no jogador (`PlayerRail.tsx`); `InspectionResultsPanel.tsx` reestilizado como histórico compacto de log. Nenhuma rota, regra ou dado novo — puramente reorganização de componentes React e CSS existentes. Ver Phase 11 em `tasks.md`.

**Revisão 2026-07-02 (arrastar-e-soltar, cor por jogador, votação pelo card, sorteio de Xerife, Ilícitos ocultos, Fim de Rodada automático, histórico contínuo)**: `CardPlacementBoard.tsx`/`CardBack.tsx` substituem a seleção simples de cartas em Carregamento/Transação por arrastar-e-soltar (+ clique-clique) com bolsa virada para baixo (revelação sob hover de 3s) e lixeira virada para cima; `Player.color` sorteado em `startMatch` (`assignPlayerColors`, `shared/game/rules.ts`) e propagado a todo lugar que exibe nome/avatar/card de jogador; primeiro Xerife/par de Fiscais agora sorteado (antes sempre o primeiro jogador da sala); votação de expulsão iniciada por um botão no card do jogador (`PlayerRail.tsx`) com `ConfirmModal.tsx`, mantendo o painel de votação ativa na lateral; `RoundEndPanel.tsx` novo com cronômetro automático de 1:30 (`ROUND_END_TIME_LIMIT_MS` em `gameService.ts`); `PhaseTimerBar.tsx` novo (barra decrescente) substitui o texto simples de cronômetro em toda fase com prazo; `InspectionResultsPanel.tsx` renomeado para `HistoryPanel.tsx`, agora sempre visível, cobrindo toda a partida (não só a rodada atual) e incluindo declarações/votações, com itens ilícitos de terceiros agregados como "Ilícitos ×N" (`aggregateGoods.ts`); correção de segurança em `roomSerializer.ts` para redigir `bribe` também dentro de `match.actions` (vazamento pré-existente, não pego por nenhuma UI anterior). Ver User Story 9 em `spec.md` e Phase 12 em `tasks.md`.

**Revisão 2026-07-02 (ajustes finos pós-Phase 12)**: tempo de revelação da bolsa reduzido de 3s para 1s (`CardPlacementBoard.tsx`); cartas de promessa da Bolsa na Declaração reduzidas em 20% (`.good-card-scale-80` em `global.css`); `DeclarationBoard.tsx` redesenhado como mesa circular (`BagIcon.tsx` novo) — bolsa colorida por jogador com o conteúdo declarado abaixo, ordem fixa desde o início da partida rotacionada a partir do Xerife/Fiscal atual, ícone de Xerife no lugar da bolsa para quem exerce o papel, e revelação da própria bolsa real só sob hover do dono; `SheriffActionsReminder` deixou de ser exibido embutido em `MerchantPhasePage.tsx` e passou a ser um popover sob demanda, acionado pelo nome do Xerife em `PhaseNavigator.tsx`, pelo ícone na mesa circular, ou pelo ícone na lista de jogadores (`PlayerRail.tsx`).

**Revisão 2026-07-02 (correção de stacking-context, revelações públicas pós-Fiscalização, e refinamentos de Declaração/layout)**: `IconPopover.tsx` migrado para `createPortal(..., document.body)` com posicionamento `position: fixed` calculado via `getBoundingClientRect()` do elemento âncora, e `.declaration-circle__seat` deixou de usar `transform` para centralização (agora `left`/`top` com `calc(50% + Npx)`) — corrige o popover "O que o Xerife pode fazer" ficando preso atrás de outros ícones de bolsa e do painel de chat por causa do contexto de empilhamento criado pelo `transform` do assento (NFR-011). `DeclarationBoard.tsx` ganhou revelação por hover do conteúdo real de bolsas já inspecionadas na rodada (`getRevealedInspectionGoods`, nunca para quem só foi deixado passar) e do suborno efetivamente recebido pelo Xerife/Fiscal ao passar o mouse no ícone dele (`getBribeReceivedThisRound`), reaproveitando `aggregateGoodsForDisplay` para a ocultação "Ilícitos ×N" (FR-047, FR-048). `MerchantPhasePage.tsx` passou a exibir a própria bolsa (colorida, com hover-reveal) centralizada sob o aviso de espera do Carregamento (FR-049). Corrigido seletor CSS de `input`/`select` que não cobria `<input>` sem atributo `type` explícito (agora `input:not([type='checkbox']):not([type='radio'])`).

Nesta mesma revisão: correção do botão "Enviar" do chat vazando do container (causa raiz: ausência de `box-sizing: border-box` global, resolvida com um reset universal em `global.css`, mais uma classe dedicada `.chat-panel__input-row` com `min-width: 0` no input); `.good-card` reduzido de 6.75rem para 6rem, coluna de jogadores (`game-columns` em `GameBoardPage.tsx`) reduzida de 260px para 220px, e o contêiner principal (`App.tsx`, tela de partida) com margens/padding reduzidos e largura máxima maior, para comportar até 7 cartas por linha sem quebra (FR-051); painel de Declaração (`MerchantPhasePage.tsx`) reestruturado em duas seções visualmente separadas — declaração (com novo seletor de tipo por ícones clicáveis, `.good-icon-picker`) e suborno, este último recolhido por padrão atrás do controle "Antecipar suborno" (FR-050); `PhaseNavigator.tsx` reescrito como um indicador com as cinco fases da rodada em sequência, destacando a atual, que é a única a exibir o ícone de ajuda (FR-032 revisado). Ver User Story 9 (cenários 10-12), FR-047 a FR-051, NFR-011 em `spec.md` e Phase 13 em `tasks.md`.

**Input**: Feature specification from `specs/sheriff-of-nottingham-online/spec.md`

## Summary

Construir um jogo multiplayer online de browser inspirado em Sheriff of Nottingham — 2ª Edição, com suporte a salas públicas e privadas (3 a 6 jogadores), entrada de amigos, e partidas que seguem as cinco fases oficiais do manual: Transação, Carregamento, Declaração, Fiscalização e Fim da Rodada. A solução deve honrar o número mínimo e máximo de jogadores, os valores e penalidades reais de cada mercadoria, a rotação de Xerife, o cálculo de pontuação com Bônus de Rei e Rainha, e reproduzir a identidade visual do jogo físico (cores, molduras de carta e tipografia do manual).

## Technical Context

**Language/Version**: TypeScript (Node.js 20+ backend, React + Vite frontend)

**Primary Dependencies**: WebSocket (`ws`) para comunicação em tempo real, React/Vite para o cliente de browser, persistência de estado de sala em memória para partidas ativas.

**Storage**: partidas em memória para sessões ativas; persistência opcional de resultados de partidas ou histórico em banco de dados leve (SQLite/PostgreSQL) se necessário.

**Testing**: testes automatizados de unidade e integração com Jest/Vitest para lógica de jogo (incluindo o cenário de pontuação de 125 pontos do manual, página 12); testes de contrato de API e simulação de fluxo de partida.

**Target Platform**: navegadores modernos de desktop e tablet, com compatibilidade progressiva para telas maiores e conexão em tempo real.

**Project Type**: web-service + browser client

**Performance Goals**: suportar partidas simultâneas de pequeno grupo (3–6 jogadores, conforme o manual) com latência de atualização de estado em tempo real razoável (<200 ms para eventos de sala e partida).

**Constraints**: manter a sequência das cinco fases do jogo (Transação, Carregamento, Declaração, Fiscalização, Fim da Rodada); garantir que salas privadas só sejam acessíveis com o código correto; respeitar o limite de 3 a 6 jogadores por partida; evitar perda de estado ao trocar de etapa dentro da sala; cada Mercadoria deve carregar dois valores distintos (Valor e Penalidade), nunca um único campo genérico; a mão, a bolsa fechada e o suborno de um jogador MUST ser ocultados a nível de servidor (não só de interface) de quem não tem permissão de vê-los; timers de fase (Transação fixo, Carregamento/Declaração/Fiscalização opcionais) MUST resolver automaticamente jogadores inativos sem travar a partida, mesmo sem nenhuma requisição humana.

**Scale/Scope**: jogo multiplayer de sala pequena, de 3 a 6 jogadores por partida (regra oficial do manual); Mercadorias Reais, mão de 7 cartas e limites de tempo por fase são regras opcionais configuráveis pelo anfitrião (desabilitadas por padrão); a variante de 6 jogadores com 2 Fiscais simultâneos ativa automaticamente ao atingir 6 jogadores; Mercado Clandestino permanece fora do escopo.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- O plano deve iniciar de uma especificação clara para evitar ambiguidade nas regras do Sheriff of Nottingham — validada linha a linha contra o manual oficial (2ª Edição, Galápagos Jogos/CMON).
- Deve haver evidência de entrega incremental: salas, partidas, fases do jogo e inspeção devem ser construídas em etapas.
- Deve priorizar o design de interface e comportamento de jogo antes de dependências secundárias, incluindo a identidade visual (paleta, molduras de carta, tipografia) como parte do design, não como polimento posterior.
- A interação ao vivo e o estado compartilhado devem respeitar a regra de segurança de dados e evitar exposição indevida de informações de sala (ex.: o Xerife nunca deve receber o conteúdo real da bolsa antes de decidir inspecionar; a redação de mão/bolsa/suborno é aplicada no servidor, não confiada apenas à interface).
- A implementação deve permanecer simples e testável, com regras de jogo codificadas como lógica determinística.

## Project Structure

```text
# Option 2: Web application
backend/
├── src/
│   ├── controllers/
│   ├── models/
│   ├── services/
│   │   ├── gameService.ts       # regras de partida, chat, votação, timers de fase
│   │   ├── roomService.ts       # ciclo de vida da sala, configurações opcionais
│   │   ├── roomSerializer.ts    # redação de mão/bolsa/suborno por jogador solicitante
│   │   └── timerRegistry.ts     # agendamento/cancelamento de timers de fase e votação
│   └── websockets/
└── tests/

frontend/
├── src/
│   ├── components/       # inclui ChatPanel, StallBoard, DeclarationBoard,
│   │                     # InspectionResultsPanel, RoomSettingsPanel, goodIcons.tsx
│   │                     # (ilustração SVG por tipo de mercadoria)
│   ├── pages/
│   ├── hooks/            # useCountdown.ts (timer de fase e de votação)
│   ├── services/
│   └── styles/          # tokens de identidade visual (cores, tipografia, molduras de carta)
└── tests/

shared/
├── game/
│   ├── rules.ts          # tabela oficial de mercadorias (Valor + Penalidade) + Mercadorias Reais
│   │                     # + buildFiscalPairings (sorteio de pares para a variante de 6 jogadores)
│   ├── engine.ts          # fases, rotação de Xerife (advanceSheriff) ou de Fiscais (advanceFiscals),
│   │                     # distribuição de mão (tamanho configurável)
│   └── types.ts           # Good, Player, Room{settings}, Match{chat, phaseDeadline, sheriffIds,
│                          # isSixPlayerVariant, fiscalPairings, spoils, pendingFiscalDecisions},
│                          # Bribe{bagPromiseGoodIds}, VoteKick{deadline}
```

**Structure Decision**: Um aplicativo web com backend para gerenciar salas e estado de partidas, e um cliente de browser para exibir as fases do jogo, as interações de mercadores e Xerife, o estado da sala e a identidade visual do manual. `shared/game` é a fonte única de verdade para os dados de mercadoria e regras, consumida por backend e frontend para evitar divergência de valores.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Real-time multiplayer | A partida depende de sincronização de estado entre vários jogadores | Polling não fornece experiência de jogo fluida para inspeção e interações em tempo real |
| Regras oficiais completas | O produto deve ser fiel ao manual do jogo de tabuleiro | Uma versão simplificada quebraria a expectativa central do projeto |
| Identidade visual dedicada | Jogadores familiarizados com o jogo físico esperam reconhecer cores, molduras e tipografia do manual | Uma UI genérica reduziria a fidelidade e a experiência esperada pelos jogadores |

## Implementation Strategy

### Phase 1: Setup
- Definir repositório com `backend/`, `frontend/` e `shared/`.
- Configurar TypeScript, linting, formatação e ambiente de desenvolvimento.
- Configurar servidor WebSocket básico e fluxo de sala.

### Phase 2: Foundational
- Implementar o modelo de sala (3 a 6 jogadores) e o fluxo de criação/entrada (pública/privada, com validação de código).
- Implementar a lógica de partida básica e o ciclo de vida das cinco fases oficiais (Transação, Carregamento, Declaração, Fiscalização, Fim da Rodada).
- Implementar estruturas de dados para jogador, mercadoria (com Valor e Penalidade distintos, incluindo Maçã, Queijo, Pão, Galinha, Pimenta, Hidromel, Seda e Besta) e bolsa.
- Definir os tokens de identidade visual (paleta pergaminho/vermelho-vinho/dourado, estilos de moldura de carta por tipo de mercadoria, tipografia decorativa) reutilizáveis por toda a UI.

### Phase 3: User Story 1 - Salas
- Criar criação de sala pública/privada com código.
- Implementar a lista pública de salas, o fluxo de entrada com código e o início de partida com validação de mínimo (3) e máximo (6) de jogadores.
- Aplicar a identidade visual (painéis com borda ornamentada, paleta do manual) nas telas de sala e lobby.

### Phase 4: User Story 2 - Mercador
- Implementar a fase de Transação (descarte e compra até 6 cartas) e a fase de Carregamento (bolsa de 1 a 5 mercadorias).
- Implementar a fase de Declaração: quantidade exata + no máximo 1 tipo de mercadoria legal, nunca contrabando.
- Implementar a oferta de suborno (ouro, mercadorias, promessa de favor futuro).
- Exibir as cartas de mercadoria com o layout do manual: moldura por tipo (legal = azul/cromado, contrabando = vermelho/bronze com ícone de contrabando), Valor e Penalidade como números distintos.

### Phase 5: User Story 3 - Xerife
- Implementar a fase de Fiscalização: decisão bolsa por bolsa (inspecionar, aceitar suborno, deixar passar).
- Implementar o resultado de declaração verdadeira (Xerife paga Penalidade, mercadoria vai à barraca) e mentirosa (confisco + multa ao Xerife).
- Implementar a regra de "ficar sem ouro" (entregar mercadorias legais e, se necessário, contrabando da barraca).
- Exibir o marcador/distintivo do Xerife e o ícone de bolsa de contrabando conforme a identidade visual definida na Fase 2.

### Phase 6: Fases, rotação de Xerife e pontuação final
- Garantir a sequência oficial das cinco fases em cada rodada e a rotação do Xerife em sentido horário.
- Implementar a condição de fim de jogo (3× Xerife com 3 jogadores; 2× com 4-5 jogadores) e o reembaralhamento da pilha de descarte quando o baralho de compra esgotar.
- Implementar o cálculo de pontuação final: Valor da barraca + ouro + Bônus de Rei e Rainha por mercadoria legal, com os critérios de desempate do manual.
- Adicionar feedback visual de estado de rodada e resultados finais.

### Phase 7: Polish e QA
- Adicionar testes automatizados de fluxo completo, incluindo o cenário de pontuação de 125 pontos do manual (página 12) como caso de regressão.
- Garantir interface responsiva, validações de tela e revisão fina da identidade visual (contraste, legibilidade das molduras de carta, tipografia decorativa).
- Testar partidas de 3 a 6 jogadores para cobertura das regras.
- Documentar regras e instruções do jogo no cliente.

### Phase 8: Gerenciamento de sala e continuidade da partida
- Sair/remover jogadores do lobby com transferência de posse; link de convite; persistência de sessão e reconexão.
- Votação de expulsão durante a partida com bot substituto.

### Phase 9: Comunicação, transparência e regras avançadas configuráveis
- Chat de partida com papel do jogador capturado no momento do envio.
- Redação de mão/bolsa/suborno no servidor (`roomSerializer.ts`), com transparência total de barraca e declaração.
- Painel de resultados de Fiscalização com três níveis de destaque (próprio, Xerife, demais) e detalhamento individual sob demanda.
- Suborno com mercadorias da barraca, além de ouro.
- Configurações opcionais da sala pelo anfitrião (todas desabilitadas por padrão): Mercadorias Reais (4+ jogadores), mão de 7 cartas, limite de tempo na Fiscalização, limites independentes de Carregamento e Declaração.
- Implementação completa de Mercadorias Reais: cartas oficiais, tratamento como Contrabando, e conversão em unidades fantasma de mercadoria legal para o Bônus de Rei e Rainha.
- Timer fixo de 2 minutos na Transação e timers opcionais nas demais fases, com resolução automática de jogadores inativos (`timerRegistry.ts`) reaproveitando a lógica de bot já existente.
- Tooltip de ajuda por fase, acessível por clique/toque.

### Phase 10: Identidade visual das cartas, suborno com promessa da Bolsa e Regra para 6 Participantes
- Redesenhar `GoodCard.tsx` com Valor/Penalidade nos cantos superiores e ilustração SVG centralizada por tipo de mercadoria (`goodIcons.tsx`), incluindo variantes de Mercadoria Real por reaproveitamento de cor.
- Adicionar `Bribe.bagPromiseGoodIds` (promessa de item da Bolsa, possivelmente blefe, escolhido livremente entre os tipos disponíveis na partida) e liquidá-lo separadamente dos itens certos da barraca (`goodIds`), transferindo apenas o que realmente existir na Bolsa no momento da resolução.
- Exibir ao Xerife/Fiscal os itens de suborno em dois grupos visualmente distintos: confirmados (barraca) e promessa (Bolsa).
- Generalizar `Match.sheriffId` para `Match.sheriffIds: string[]` (1 elemento no modo padrão, 2 na variante de 6 jogadores) e ativar automaticamente a variante ao iniciar partida com exatamente 6 jogadores: sorteio de 3 pares de Fiscais (`buildFiscalPairings`), Ficha de Espólios (`Match.spoils`) e resolução por decisão conjunta ou individual (`fiscalDecision`/`advanceFiscals`), incluindo o fim de jogo fixo em 3 rodadas.

### Phase 11: Reformulação da UX do tabuleiro (tema escuro, trilho de jogadores, barraca sob demanda)
- Migrar a paleta global (`global.css`, `theme.ts`) de pergaminho claro para um tema escuro de taverna, mantendo as cartas de mercadoria claras/pergaminho por cima do fundo escuro.
- Criar `GameHeader.tsx` (sala, contagem de rodada, atalhos de Regras/Configurações somente-leitura/mostrar-ocultar chat) e `PlayerRail.tsx` (lista de jogadores com saldo e papel, expandindo sob clique o total de mercadorias da barraca agregado por tipo — substitui `StallBoard.tsx`).
- Reestilizar `InspectionResultsPanel.tsx` como um histórico compacto (mesma lógica de destaque em 3 níveis, apresentação em linhas de log expansíveis) e mover `VoteKickPanel.tsx`/`ChatPanel.tsx` para a coluna lateral.
- Adicionar `SheriffActionsReminder.tsx`: resumo fiel (sem custos fictícios) das 3 decisões reais do Xerife/Fiscal, exibido ao comerciante durante Declaração/Fiscalização.
- Nenhuma mudança de regra, endpoint ou dado — só reorganização visual dos componentes e páginas já existentes.

### Phase 12: Arrastar-e-soltar, cor por jogador, votação pelo card, sorteio de Xerife, Ilícitos ocultos, Fim de Rodada automático e histórico contínuo
- Substituir a seleção simples de cartas em Carregamento/Transação por `CardPlacementBoard.tsx` (arrastar-e-soltar nativo + clique-clique, remoção por clique/arrastar de volta) e `CardBack.tsx` (carta virada para baixo, sem vazar a mercadoria real via DOM) para a bolsa; lixeira usa as mesmas mecânicas mas sempre virada para cima.
- Sortear e persistir `Player.color` no início da partida (`assignPlayerColors`), propagando a cor a todo componente que exiba nome, avatar ou card de jogador.
- Sortear o primeiro Xerife/par de Fiscais em vez de fixá-lo no primeiro jogador da sala.
- Mover o gatilho de votação de expulsão para um botão no card do jogador-alvo, com `ConfirmModal.tsx` antes de efetivamente iniciar; o painel de votação ativa permanece na lateral.
- Ocultar o tipo exato de mercadorias ilícitas de terceiros (agregadas como "Ilícitos ×N") tanto na barraca quanto no histórico, mantendo o nome real visível para o próprio dono.
- Fim de Rodada com botão de avanço em destaque e cronômetro automático de 1:30 (`RoundEndPanel.tsx` + `ROUND_END_TIME_LIMIT_MS`); toda fase com prazo passa a exibir uma barra de tempo decrescente (`PhaseTimerBar.tsx`) em vez de só texto.
- Histórico (`HistoryPanel.tsx`, renomeado de `InspectionResultsPanel.tsx`) sempre visível, cobrindo a partida inteira e incluindo declarações e eventos de votação, respeitando as mesmas regras de privacidade de suborno/bolsa já estabelecidas — incluindo a correção do vazamento de `bribe` dentro de `match.actions` no `roomSerializer.ts`.

### Phase 13: Correção de stacking-context, revelações públicas pós-Fiscalização e refinamentos de Declaração/layout
- Migrar `IconPopover.tsx` para portal (`createPortal` em `document.body`) com posicionamento `fixed` calculado a partir do elemento âncora, e remover o `transform` de centralização de `.declaration-circle__seat`, eliminando o contexto de empilhamento que prendia o popover atrás de outros ícones e do chat (NFR-011).
- Adicionar a `DeclarationBoard.tsx` a revelação por hover do conteúdo real de bolsas já inspecionadas na rodada atual (nunca para quem só foi deixado passar) e do suborno efetivamente recebido pelo Xerife/Fiscal na rodada, reaproveitando a agregação "Ilícitos ×N" (FR-047, FR-048).
- Exibir a própria bolsa do jogador (colorida, com hover-reveal) centralizada sob o aviso de espera da fase de Carregamento em `MerchantPhasePage.tsx` (FR-049).
- Corrigir o seletor CSS de campos de formulário para cobrir `<input>` sem atributo `type` explícito.
- Corrigir o botão "Enviar" do chat vazando do container via reset universal de `box-sizing: border-box` e uma classe dedicada de linha flex com `min-width: 0` no input.
- Reduzir levemente o tamanho padrão de `GoodCard`, a largura da coluna de jogadores e as margens do contêiner principal da tela de partida, para comportar até 7 cartas por linha sem quebra (FR-051).
- Reestruturar o painel de Declaração em duas seções visualmente separadas — declaração (com seletor de tipo por ícones clicáveis) e suborno recolhido por padrão atrás de "Antecipar suborno" (FR-050).
- Reescrever `PhaseNavigator.tsx` como indicador das cinco fases da rodada em sequência, destacando a atual como a única interativa com ícone de ajuda (FR-032 revisado).

### Fora do MVP (regras opcionais do manual ainda não implementadas)
- Mercado Clandestino.
- Remoção aleatória de cartas antes da partida.

## Notes

- Este plano assume que o manual oficial de Sheriff of Nottingham — 2ª Edição (Galápagos Jogos/CMON) é a fonte de verdade para regras e identidade visual.
- A identidade visual é recriada com paleta, tipografia e iconografia equivalentes às do manual, sem reproduzir ilustrações originais protegidas por direitos autorais.
- Caso seja necessário, o backend pode usar persistência leve para resultados de partida e recuperação de sessão.
- A implementação inicial pode priorizar desktop/tablet e evoluir para suporte mobile.
