# Tasks: Sheriff of Nottingham Online

**Input**: Design documents from `/specs/sheriff-of-nottingham-online/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: The examples below include test tasks. Tests are OPTIONAL - only include them if explicitly requested in the feature specification.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

**Constitution Alignment**: Tasks MUST prioritize test-first work, incremental delivery, and explicit documentation for user-visible changes.

**Revisão 2026-07-01 (regras)**: Tasks re-avaliadas contra o manual oficial *Sheriff of Nottingham — 2ª Edição*. Tarefas cuja lógica não correspondia ao manual foram reabertas e, em seguida, implementadas e validadas (simulação completa de partida de 3 jogadores até o fim de jogo + verificação do exemplo de 125 pontos da página 12).

**Revisão 2026-07-01 (gerenciamento de sala)**: Adicionada a User Story 5 (Phase 8) com sair/remover do lobby, transferência de posse, link de convite, reconexão de sessão e votação de expulsão com bot substituto — todas implementadas e testadas via simulação de partida completa.

**Revisão 2026-07-01 (comunicação, transparência e regras opcionais)**: Adicionada a User Story 6 (Phase 9) com chat de partida, redação de informação a nível de servidor, transparência de barraca/declaração, painel de resultados de Fiscalização em camadas, suborno com itens da barraca, configurações opcionais da sala (Mercadorias Reais, mão de 7, timers de fase) e tooltip de ajuda por fase — todas implementadas e validadas (configurações, Mercadorias Reais, mão de 7, redação de mão/bolsa/suborno, chat, payload unificado, deadline de votação, e uma partida completa de 9 rodadas sem regressões). Restam pendentes apenas as tarefas de Polish (T039-T043: testes automatizados formais, GameHelpPage e revisão de sincronização em tempo real) e o teste manual do timeout real de fase/votação com o relógio correndo por completo (validado por revisão de código e reaproveitamento de lógica já testada, não por execução ao vivo do tempo total).

**Revisão 2026-07-01 (User Stories 7-8: ilustração das cartas, suborno com promessa da Bolsa, Regra para 6 Participantes)**: Adicionada a Phase 10 com o redesenho ilustrado de `GoodCard.tsx`, o suborno com promessa de itens da Bolsa (`Bribe.bagPromiseGoodIds`) e a variante oficial de 6 participantes com 2 Fiscais simultâneos e Ficha de Espólios — todas implementadas e validadas via chamadas reais à API (não apenas checagem de tipos): partida padrão de 4 jogadores inalterada, suborno com promessa cumprida/não cumprida, decisão conjunta de Fiscais creditando a Ficha de Espólios, divergência de Fiscais com liquidação pessoal correta (incluindo multa por mentira detectada), e encerramento automático exatamente na 3ª rodada com pontuação final calculada para os 6 jogadores.

**Revisão 2026-07-02 (Phase 11: reformulação da UX do tabuleiro)**: `GameBoardPage.tsx` reorganizado em cabeçalho + 3 colunas com tema escuro; `StallBoard.tsx` removido em favor de `PlayerRail.tsx` (barraca agregada por tipo, exibida sob demanda ao clicar no jogador); `InspectionResultsPanel.tsx` virou um histórico compacto; `SheriffActionsReminder.tsx` substitui, com dados reais, o painel de ações do Xerife/Fiscal. Mudança 100% de apresentação (React/CSS) — nenhum endpoint, regra ou campo de dados novo.

**Revisão 2026-07-02 (Phase 12, User Story 9: arrastar-e-soltar, cor por jogador, votação pelo card, sorteio de Xerife, Ilícitos ocultos, Fim de Rodada automático, histórico contínuo)**: Todas as tarefas T094-T105 implementadas e validadas via testes funcionais reais contra a API (cores únicas por partida, variação do sorteio de Xerife em 8 partidas, `phaseDeadline` de ~90s no Fim de Rodada, e redação correta de `bribe` em `match.actions` para autor/Xerife/terceiros) e checagem estática (`tsc --noEmit` e `vite build` sem erros novos). Restam pendentes apenas a validação visual ao vivo no navegador (drag-and-drop, revelação de 3s, cores na interface) e a espera real de 1:30 para o avanço automático do Fim de Rodada, que dependem de observação manual e não foram executadas nesta sessão.

**Revisão 2026-07-02 (ajustes finos pós-Phase 12, T106-T110)**: revelação da bolsa reduzida para 1s, cartas de promessa da Bolsa 20% menores, `DeclarationBoard.tsx` redesenhado como mesa circular com ícone de Xerife/Fiscal por assento, e `SheriffActionsReminder` convertido em popover sob demanda acionado por múltiplos pontos da interface — todas implementadas e validadas por `tsc --noEmit`/`vite build` limpos.

**Revisão 2026-07-02 (Phase 13: stacking-context, revelações públicas pós-Fiscalização, layout e Declaração)**: Todas as tarefas T111-T118 implementadas: correção do popover do Xerife via portal (`IconPopover.tsx`) e remoção do `transform` de centralização dos assentos da mesa circular; revelação por hover do conteúdo real de bolsas já inspecionadas na rodada e do suborno efetivamente recebido pelo Xerife/Fiscal em `DeclarationBoard.tsx`; bolsa própria exibida durante a espera do Carregamento; correção do seletor CSS de `<input>` sem `type` explícito; correção do botão "Enviar" do chat vazando do container (`box-sizing: border-box` universal + `.chat-panel__input-row`); redução de `.good-card`/coluna de jogadores/margens do contêiner principal para caber até 7 cartas por linha; painel de Declaração reestruturado com seletor de tipo por ícones e suborno recolhido por padrão atrás de "Antecipar suborno"; `PhaseNavigator.tsx` reescrito como lista das cinco fases com destaque só na atual. Validado por `tsc --noEmit --allowImportingTsExtensions` e `vite build` limpos (64 módulos). Resta pendente apenas a validação visual ao vivo no navegador (não executada nesta sessão).

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Create base directories `backend/src`, `frontend/src`, `shared/game`, and `backend/tests`
- [x] T002 Initialize backend package manifest and TypeScript config in `backend/package.json` and `backend/tsconfig.json`
- [x] T003 Initialize frontend package manifest and TypeScript config in `frontend/package.json` and `frontend/tsconfig.json`
- [x] T004 [P] Configure shared linting and formatting in `.eslintrc.json` and `.prettierrc`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

- [x] T005 Corrigir `shared/game/types.ts`: `Good` expõe `value` (Valor) e `penalty` (Penalidade) como campos distintos; `Player` ganhou `stall`, `declaration`, `bribe` e `sheriffCount`
- [x] T006 [P] Corrigir `shared/game/rules.ts` com a tabela oficial de mercadorias (Maçã, Queijo, Pão, Galinha; Pimenta, Hidromel, Seda, Besta) e o baralho oficial por número de jogadores (`buildOfficialDeck`, página 16)
- [x] T007 Create backend models and services for room management in `backend/src/models/gameModels.ts` and `backend/src/services/roomService.ts`
- [x] T008 [P] Implement backend WebSocket and HTTP routing for room state in `backend/src/websockets/gameSocket.ts` and `backend/src/controllers/roomController.ts`
- [x] T009 [P] Implement backend startup, configuration, and environment handling in `backend/src/index.ts`
- [x] T010 [P] Corrigir `shared/game/engine.ts`: distribuir 6 cartas por jogador (`HAND_SIZE`), reembaralhar descarte (`drawUpToHandSize`) e rotação de Xerife com contagem (`advanceSheriff`)
- [x] T011 [P] Definir tokens de identidade visual em `frontend/src/styles/theme.ts` e `frontend/src/styles/global.css`: paleta pergaminho/vermelho-vinho/dourado, fonte MedievalSharp, molduras de carta por tipo
- [x] T012 Corrigir limite mínimo/máximo de jogadores por sala para 3-6 (`MIN_PLAYERS`/`MAX_PLAYERS`) em `backend/src/models/gameModels.ts` e `backend/src/services/roomService.ts`

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Criar ou entrar em salas (Priority: P1) 🎯 MVP

**Goal**: Enable players to create public/private rooms, join friends, and start a match only when the minimum players are met.

**Independent Test**: Verify that a room can be created as public or private, joined correctly, and started only after minimum players are present (3 a 6, conforme o manual).

### Implementation for User Story 1

- [x] T013 [US1] Create frontend room creation page in `frontend/src/pages/RoomCreatePage.tsx`
- [x] T014 [US1] Create frontend room lobby page in `frontend/src/pages/RoomLobbyPage.tsx`
- [x] T015 [US1] Implement backend room creation endpoint in `backend/src/controllers/roomController.ts`
- [x] T016 [US1] Implement frontend room listing and join flow in `frontend/src/components/RoomList.tsx` and `frontend/src/pages/JoinRoomPage.tsx`
- [x] T017 [US1] Implement backend private room access and join code validation in `backend/src/services/roomService.ts` and `backend/src/models/gameModels.ts`
- [x] T018 [US1] Implement backend minimum (3) and maximum (6, ver T012) player guard before match start in `backend/src/services/roomService.ts`
- [x] T019 [US1] Add frontend room status, player display and private room code in `frontend/src/components/RoomStatus.tsx`
- [x] T020 [US1] Aplicar identidade visual (classe `panel-ornate`, tokens de T011) em `RoomCreatePage.tsx`, `JoinRoomPage.tsx`, `RoomLobbyPage.tsx`, `RoomList.tsx` e `RoomStatus.tsx`

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - Jogar como mercador e declarar mercadorias (Priority: P1)

**Goal**: Implementar as três fases do mercador exatamente como no manual — Transação (troca de cartas), Carregamento (montagem da bolsa) e Declaração (quantidade exata + 1 tipo de mercadoria legal) — incluindo negociação de suborno.

**Independent Test**: Verificar que um mercador troca cartas na Transação, monta uma bolsa de 1 a 5 mercadorias na Carregamento, declara a quantidade exata e no máximo 1 tipo de mercadoria legal (nunca contrabando) na Declaração, e que pode oferecer suborno estruturado ao Xerife.

### Implementation for User Story 2

- [x] T021 [US2] Implementar a fase de Transação (`submitTransaction` em `gameService.ts`: descarta até 5, compra até 6; Xerife bloqueado) e UI correspondente em `MerchantPhasePage.tsx`
- [x] T022 [US2] Implementar a fase de Carregamento (`submitBag` em `gameService.ts`: bolsa de 1 a 5, fechada) e UI em `MerchantPhasePage.tsx` — substitui o antigo passo único de seleção+declaração
- [x] T023 [US2] Corrigir a fase de Declaração: `validateDeclaration` (rules.ts) exige 1 tipo legal e quantidade 1-5; `submitMerchantDeclaration` (gameService.ts) exige que a quantidade seja exatamente igual ao tamanho real da bolsa
- [x] T024 [US2] Implementar oferta de suborno estruturada (`Bribe { gold, goodIds, promise }`) via endpoint `/bribe` (`offerBribe` em gameService.ts) e formulário em `MerchantPhasePage.tsx`
- [x] T025 [US2] Criar `frontend/src/components/GoodCard.tsx` reutilizável para exibir mão/bolsa com moldura por tipo (legal/contrabando) e Valor/Penalidade distintos, usado em `MerchantPhasePage.tsx` (`DeclarationForm.tsx`/`DeclarationSummary.tsx` foram removidos por ficarem obsoletos)

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - Jogar como Xerife e inspecionar sacolas (Priority: P1)

**Goal**: Implement the official Fiscalização flow — bribe negotiation, per-bag decisions, and exact penalty/reward math from the manual (pay Penalty on truth, confiscate + fine on lies, handle running out of gold).

**Independent Test**: Validar que o Xerife pode negociar suborno, decidir bolsa por bolsa (inspecionar, aceitar suborno, deixar passar), e que ouro/mercadorias trocam de mãos exatamente conforme a Penalidade de cada carta envolvida.

### Implementation for User Story 3

- [x] T026 [US3] Create frontend Sheriff inspection page in `frontend/src/pages/SheriffPhasePage.tsx`
- [x] T027 [US3] Implement backend bribe negotiation and per-bag decision (inspect / accept bribe / let pass) in `backend/src/services/gameService.ts` (`sheriffDecision`)
- [x] T028 [US3] Implement backend inspection outcome in `resolveInspection`/`resolveLetPass` (rules.ts) e `settleDebt` (gameService.ts): paga Penalidade se verdade, confisca + multa se mentira, e cobre dívidas com mercadorias da barraca quando o ouro não é suficiente
- [x] T029 [US3] Implement frontend Sheriff decision controls (inspecionar/aceitar suborno/deixar passar) in `frontend/src/components/InspectionControls.tsx`

**Checkpoint**: All user stories should now be independently functional

---

## Phase 6: User Story 4 - Correspondência do manual: fases, rotação de Xerife e pontuação (Priority: P2)

**Goal**: Ensure the game follows the five official phases, the exact Sheriff rotation, and calculates final scoring (Valor + ouro + Bônus de Rei e Rainha + desempates) exactly as in the manual.

**Independent Test**: Verificar a sequência Transação → Carregamento → Declaração → Fiscalização → Fim da Rodada, a rotação e contagem de Xerife (3× com 3 jogadores, 2× com 4-5), e validar o cálculo de pontuação com pelo menos 5 cenários, incluindo o exemplo de 125 pontos do manual (página 12).

### Implementation for User Story 4

- [x] T030 [US4] Renomear e corrigir as fases em `shared/game/engine.ts` para corresponder exatamente ao manual: `transaction`, `loading`, `declaration`, `inspection`, `roundEnd`
- [x] T031 [US4] Implementar a rotação de Xerife com contagem de rodadas e condição de fim de jogo imediato (`advanceSheriff` em engine.ts + `requiredSheriffRotations` em rules.ts: 3× com 3 jogadores, 2× com 4-5)
- [x] T032 [US4] Implementar o reembaralhamento da pilha de descarte (`drawUpToHandSize` em engine.ts) quando o baralho de compra se esgotar
- [x] T033 [US4] Implementar o cálculo de pontuação final (`calculateFinalScores`/`calculateKingQueenBonuses`/`determineWinner` em rules.ts) — validado contra o exemplo de 125 pontos do manual (página 12), incluindo o empate arredondado da Rainha
- [x] T034 [US4] Create frontend phase and score summary page in `frontend/src/pages/GameSummaryPage.tsx`
- [x] T035 [US4] Implement frontend round transition controls and validation in `frontend/src/components/PhaseNavigator.tsx`

---

## Phase 7: Identidade Visual (Cross-Cutting)

**Purpose**: Aplicar de forma consistente a paleta, molduras de carta, tipografia e iconografia do manual em toda a interface, usando os tokens definidos em T011.

- [x] T036 [P] Redesenhar o componente de carta de mercadoria (`GoodCard.tsx` + classes `.good-card--legal`/`.good-card--illegal` em `global.css`) com moldura por tipo e Valor/Penalidade separados
- [x] T037 Adicionar iconografia de saldo de ouro (`.gold-badge`), status de contrabandista (`.contraband-badge`) e marcador de Xerife (`.sheriff-badge`) em `GameBoardPage.tsx`, `PhaseNavigator.tsx` e `InspectionControls.tsx`
- [x] T038 Aplicar tipografia decorativa medieval (fonte MedievalSharp via `global.css`, aplicada a todos os `h1`/`h2`/`h3`) nos títulos principais da aplicação

---

## Phase 8: User Story 5 - Gerenciamento de sala e continuidade da partida (Priority: P2)

**Goal**: Permitir sair/remover jogadores do lobby com transferência de posse, convite por link, retomada de sessão após atualização de página/queda breve, e votação de expulsão durante a partida com um bot assumindo o jogador removido.

**Independent Test**: Validar transferência de posse ao sair, remoção pelo anfitrião, entrada via link de convite, prompt de retomada de sessão ao recarregar a página, e que uma votação por maioria (excluindo o alvo) converte o jogador em bot que continua jogando corretamente (inclusive mentindo/sendo multado como qualquer mercador).

### Implementation for User Story 5

- [x] T044 [US5] Implementar saída do lobby com transferência automática de posse ao jogador mais antigo restante (`leaveRoom` em `backend/src/services/roomService.ts`, endpoint `POST /api/rooms/:roomId/leave`); sala é excluída se ficar vazia
- [x] T045 [US5] Implementar remoção de jogador do lobby pelo anfitrião (`kickFromLobby` em `backend/src/services/roomService.ts`, endpoint `POST /api/rooms/:roomId/kick`); ambas as operações bloqueadas após o início da partida
- [x] T046 [US5] Adicionar UI de "Sair da sala" e botão "Remover" por jogador (somente anfitrião) em `frontend/src/pages/RoomLobbyPage.tsx` e `frontend/src/components/RoomStatus.tsx`, com detecção do próprio jogador removido
- [x] T047 [US5] Implementar link de convite: consumo do parâmetro `?room=` na URL em `frontend/src/App.tsx` e botão "Copiar link de convite" em `RoomLobbyPage.tsx`
- [x] T048 [US5] Implementar persistência de sessão (`frontend/src/session.ts`, localStorage) e fluxo de reconexão ("Retomar sessão?") em `App.tsx` ao carregar a aplicação
- [x] T049 [US5] Adicionar `isBot` a `Player` e a entidade `VoteKick` a `Match` em `shared/game/types.ts`
- [x] T050 [US5] Implementar votação de expulsão (`startVoteKick`/`castVoteKick`/`resolveVoteKickIfNeeded` em `backend/src/services/gameService.ts`) com maioria calculada sobre os jogadores ativos elegíveis, excluindo o alvo; endpoints `POST /api/rooms/:roomId/vote-kick/start` e `/vote-kick/cast`
- [x] T051 [US5] Implementar bot autônomo (`autoResolveBots` em `gameService.ts`) que assume Transação, Carregamento, Declaração e, se Xerife, as decisões de Fiscalização do jogador expulso até o fim da partida
- [x] T052 [US5] Criar UI de votação (`frontend/src/components/VoteKickPanel.tsx`) e indicador "(Bot)" em `InspectionControls.tsx`, `SheriffPhasePage.tsx`, `PhaseNavigator.tsx` e `GameSummaryPage.tsx`
- [x] T053 [US5] Permitir que qualquer jogador ativo (não somente o anfitrião) avance a rodada em `PhaseNavigator.tsx`/`GameBoardPage.tsx`, cobrindo o caso do anfitrião ter sido expulso e virado bot

**Checkpoint**: Lobby e partida resilientes a saída/remoção/expulsão de jogadores e a atualizações de página

---

## Phase 9: User Story 6 - Comunicação, transparência de informação e regras avançadas configuráveis (Priority: P2)

**Goal**: Chat de partida com papel capturado no envio, transparência de barraca/declaração, resultados de Fiscalização em três níveis de destaque, suborno com itens da barraca, configurações opcionais da sala (Mercadorias Reais, mão de 7, timers de fase) e tooltip de ajuda por fase — com redação de mão/bolsa/suborno aplicada no servidor.

**Independent Test**: Validar que o papel exibido no chat corresponde ao papel no momento do envio mesmo após rotação de Xerife; que a barraca de qualquer jogador é visível em toda fase via API; que uma consulta por outro jogador nunca retorna a mão/bolsa/suborno de quem não deveria vê-los; que uma votação de expulsão sem atividade expira em 3 minutos; que Mercadorias Reais só habilitam com 4+ jogadores e somam corretamente ao Bônus de Rei e Rainha; e que os timers de fase resolvem automaticamente jogadores inativos sem travar a partida.

### Implementation for User Story 6

- [x] T054 [US6] Adicionar `ChatMessage`, `RoomSettings`, `VoteKick.deadline`, `Match.chat`/`handSize`/`phaseDeadline`, `MatchAction.round`/`timestamp` (obrigatórios) e `Good.royalConvertsToGoodId`/`royalConvertsToCount` em `shared/game/types.ts`
- [x] T055 [US6] Implementar Mercadorias Reais em `shared/game/rules.ts`: array `royalGoods` (6 cartas oficiais), `allGoodsIncludingRoyal`, tabelas de contagem por número de jogadores, `buildOfficialDeck(playerCount, royalGoodsEnabled)`, e unidades fantasma em `calculateKingQueenBonuses` (sem alterar `calculateStallValue`)
- [x] T056 [US6] Parametrizar tamanho de mão em `shared/game/engine.ts` (`dealInitialHands`/`drawUpToHandSize` aceitam `handSize` customizado, default 6)
- [x] T057 [US6] Criar `backend/src/services/roomSerializer.ts` (`serializeRoomForPlayer`): mão sempre redigida para terceiros, bolsa redigida enquanto não vazia, suborno redigido exceto para o próprio autor e o Xerife da rodada; barraca e declaração nunca redigidas
- [x] T058 [US6] Criar `backend/src/services/timerRegistry.ts` (`scheduleTimer`/`clearTimer`/`clearAllTimersForMatch`) para agendamento de timers de fase e de votação
- [x] T059 [US6] Implementar chat (`submitChatMessage` em `gameService.ts`, papel capturado no momento do envio) e endpoint `POST /api/rooms/:roomId/chat`
- [x] T060 [US6] Implementar timeout de 3 minutos na votação de expulsão (`VoteKick.deadline`, checagem lazy em `resolveVoteKickIfNeeded` + timer agendado via `timerRegistry`)
- [x] T061 [US6] Unificar o payload das ações `inspect`/`pass` (declaração, decisão, honestidade, mercadorias para a barraca/confiscadas, valores pagos, suborno aceito e liquidado) com `round`/`timestamp` em todo `match.actions.push`
- [x] T062 [US6] Implementar configurações opcionais da sala (`updateRoomSettings` em `roomService.ts`, endpoint `POST /api/rooms/:roomId/settings`, guarda host-only/pré-partida, defaults desabilitados em `createRoomModel`)
- [x] T063 [US6] Implementar timers de fase (`scheduleDeadlineForPhase`/`handlePhaseTimeout`/`autoResolveExpiredPhase` em `gameService.ts`): Transação fixo em 2 minutos, Fiscalização em 1 minuto por comerciante quando habilitada, Carregamento/Declaração configuráveis pelo anfitrião; reaproveita `pickBotBag`/`pickBotDeclaration`/`sheriffDecision` para resolver jogadores inativos exatamente como faria com um bot
- [x] T064 [US6] Adicionar `?playerId=` em `GET /api/rooms/:roomId` (`roomController.getRoomDetails`) chamando `serializeRoomForPlayer`
- [x] T065 [US6] Criar `frontend/src/hooks/useCountdown.ts` (contagem regressiva local a partir de um deadline em epoch ms)
- [x] T066 [US6] Criar `frontend/src/components/ChatPanel.tsx`
- [x] T067 [US6] Criar `frontend/src/components/StallBoard.tsx` e `frontend/src/components/DeclarationBoard.tsx`
- [x] T068 [US6] Criar `frontend/src/components/InspectionResultsPanel.tsx` com três níveis de destaque (próprio resultado, resumo do Xerife, demais jogadores expansíveis)
- [x] T069 [US6] Criar `frontend/src/components/RoomSettingsPanel.tsx` e integrar em `frontend/src/pages/RoomLobbyPage.tsx`
- [x] T070 [US6] Adicionar seletor de mercadorias da barraca ao formulário de suborno em `frontend/src/pages/MerchantPhasePage.tsx`
- [x] T071 [US6] Adicionar contagem regressiva e tooltip de ajuda por fase (clique/toque) em `frontend/src/components/PhaseNavigator.tsx`; contagem regressiva de votação em `frontend/src/components/VoteKickPanel.tsx`
- [x] T072 [US6] Adicionar moldura visual de Mercadoria Real em `frontend/src/components/GoodCard.tsx` e exibição de suborno com itens em `frontend/src/components/InspectionControls.tsx`
- [x] T073 [US6] Reestruturar `frontend/src/pages/GameBoardPage.tsx` em layout de duas colunas (chat lateral, responsivo) e montar todos os novos painéis

**Checkpoint**: Partida com comunicação, transparência de informação controlada, feedback de resultados e regras opcionais configuráveis pelo anfitrião

---

## Phase 10: User Stories 7-8 - Ilustração das cartas, suborno com promessa da Bolsa e Regra para 6 Participantes (Priority: P2/P3)

**Goal**: Redesenhar a carta de mercadoria com ilustração centralizada fiel ao layout do manual; permitir suborno com promessa (possivelmente blefe) de itens da Bolsa fechada, liquidada apenas se realmente existente; e implementar a variante oficial de 6 participantes com 2 Fiscais simultâneos, Ficha de Espólios e fim de jogo fixo em 3 rodadas, ativada automaticamente ao iniciar com 6 jogadores.

**Independent Test**: Validar visualmente o novo layout de carta em mão/bolsa/barraca/suborno/resultados; validar via API que uma promessa de item da Bolsa só transfere quando o item realmente existe, com o Xerife vendo essa promessa separada dos itens certos da barraca; e validar via API os 3 cenários de Fiscalização da variante de 6 jogadores (acordo em deixar passar, acordo em inspecionar, divergência) e o encerramento automático após a 3ª rodada.

### Implementation for User Stories 7-8

- [x] T074 [P] Criar `frontend/src/components/goodIcons.tsx` com ilustração SVG inline para as 8 mercadorias base (Maçã, Queijo, Pão, Galinha, Pimenta, Hidromel, Seda, Besta) e as 6 variantes de Mercadoria Real (reaproveitando o ícone base com variação de cor)
- [x] T075 [P] Redesenhar `frontend/src/components/GoodCard.tsx` e as classes `.good-card*` em `frontend/src/styles/global.css`: Valor e Penalidade agrupados no canto superior esquerdo, badge de contrabando/realeza no canto superior direito, ilustração de `goodIcons.tsx` centralizada
- [x] T076 [US7] Adicionar `Bribe.bagPromiseGoodIds` e `InspectionActionPayload.bribeSettlement.{deliveredStallGoodIds,deliveredBagGoodIds,unfulfilledBagPromiseGoodIds}` em `shared/game/types.ts`
- [x] T077 [US7] Implementar `settleBribeToPlayer`/`settleBribeToSpoils` em `backend/src/services/gameService.ts`: `goodIds` liquidado apenas contra a barraca (certo), `bagPromiseGoodIds` liquidado apenas contra a bolsa real no momento da resolução (promessa, sem penalidade se ausente); guarda contra aceitar suborno e inspecionar na mesma decisão
- [x] T078 [US7] Adicionar seletor de promessa de itens da Bolsa (`BribeBagPromisePicker`, catálogo completo via `allGoods`/`allGoodsIncludingRoyal`) em `frontend/src/pages/MerchantPhasePage.tsx`, com prop `settings` propagada de `GameBoardPage.tsx`
- [x] T079 [US7] Exibir os itens de suborno em dois grupos distintos ("Itens da Barraca (confirmados)" vs. "Itens da Bolsa — promessa") em `frontend/src/components/InspectionControls.tsx`, e o resultado da promessa (cumprida/blefe revelado) em `frontend/src/components/InspectionResultsPanel.tsx`
- [x] T080 [US8] Generalizar `Match.sheriffId` para `Match.sheriffIds: string[]` em `shared/game/types.ts` e em todos os pontos de uso (`shared/game/engine.ts`, `backend/src/services/gameService.ts`, `backend/src/services/roomSerializer.ts`, `frontend/src/pages/GameBoardPage.tsx`, `frontend/src/components/InspectionResultsPanel.tsx`); adicionar `Match.isSixPlayerVariant`, `fiscalPairings`, `fiscalRoundIndex`, `spoils`, `pendingFiscalDecisions`
- [x] T081 [US8] Implementar `buildFiscalPairings` em `shared/game/rules.ts` (sorteio de 3 pares únicos entre os 6 jogadores) e ativar a variante automaticamente em `startMatch` (`backend/src/services/gameService.ts`) quando `room.players.length === 6`
- [x] T082 [US8] Implementar `fiscalDecision` em `backend/src/services/gameService.ts`: registra a posição de cada Fiscal por comerciante (`pendingFiscalDecisions`) e resolve com `resolveJointLetPass`/`resolveJointInspect` (acordo) ou `resolveSoloDecision` (divergência, reaproveitado também por `sheriffDecision` no modo padrão)
- [x] T083 [US8] Implementar `splitSpoils` em `backend/src/services/gameService.ts` (divisão igualitária de ouro e mercadorias por tipo entre os 2 Fiscais, resto descartado) ao final da fase de Fiscalização na variante de 6 jogadores
- [x] T084 [US8] Implementar `advanceFiscals` em `shared/game/engine.ts` (avança para o próximo par de `fiscalPairings` e encerra o jogo ao esgotar os 3 pares) e usá-lo em `endRound` (`gameService.ts`) quando `match.isSixPlayerVariant`
- [x] T085 [US8] Adaptar `autoResolveExpiredPhase`/`autoResolveBots` (`gameService.ts`) para chamar `fiscalDecision` por Fiscal pendente (em vez de `sheriffDecision`) quando `match.isSixPlayerVariant`
- [x] T086 [US8] Criar rota `POST /api/rooms/:roomId/fiscal-decision` (`submitFiscalDecision` em `backend/src/controllers/gameController.ts`, registrada em `backend/src/index.ts`)
- [x] T087 [US8] Adaptar `frontend/src/pages/SheriffPhasePage.tsx` para o fluxo de 2 Fiscais (rota `/fiscal-decision`, indicação de parceiro e de decisão pendente/divergente) e `frontend/src/components/PhaseNavigator.tsx` para exibir "Fiscais" com os 2 nomes quando `isSixPlayerVariant`

**Checkpoint**: Cartas ilustradas em toda a interface; suborno com promessa da Bolsa liquidado com justiça; partidas de 6 jogadores usando automaticamente a variante de 2 Fiscais até o fim de jogo em 3 rodadas — validado por testes funcionais via API cobrindo os 3 cenários de Fiscalização e o fluxo padrão de 3-5 jogadores sem regressão

---

## Phase 11: Reformulação da UX do tabuleiro (tema escuro, trilho de jogadores, barraca sob demanda)

**Goal**: Reorganizar `GameBoardPage.tsx` em cabeçalho + 3 colunas (trilho de jogadores, palco central, chat/votação) com um tema visual escuro de taverna, sem alterar nenhuma regra, endpoint ou dado — puramente apresentação.

**Independent Test**: Abrir uma partida de 3-5 e de 6 jogadores e conferir visualmente o novo layout; confirmar que clicar em um jogador no trilho revela o total de mercadorias da barraca agregado por tipo (não card a card) e que essa informação fica recolhida até o clique; confirmar que nenhuma chamada de rede mudou.

### Implementation for Phase 11

- [x] T088 [P] Migrar a paleta de `frontend/src/styles/global.css` e `frontend/src/styles/theme.ts` para tema escuro de taverna (fundo, `.panel-ornate`, botões, títulos), mantendo `.good-card*` claro/pergaminho
- [x] T089 Criar `frontend/src/components/PlayerRail.tsx` (substitui `StallBoard.tsx`, removido): lista de jogadores com saldo, papel de Xerife/Fiscal e total de itens na barraca sempre visível; expande sob clique o detalhamento agregado por tipo (`aggregateStallByGood`)
- [x] T090 Criar `frontend/src/components/GameHeader.tsx`: sala, `Rodada {round} de {totalRounds}` (cálculo de exibição a partir de `sheriffRotationsRequired`/`fiscalPairings`), e atalhos de Regras (reaproveitando `PHASE_HELP`/`PHASE_LABELS` exportados de `PhaseNavigator.tsx`), Configurações (somente leitura de `room.settings`) e mostrar/ocultar chat
- [x] T091 Criar `frontend/src/components/SheriffActionsReminder.tsx` e integrá-lo em `frontend/src/pages/MerchantPhasePage.tsx` (Declaração e Fiscalização): resumo fiel das 3 decisões reais do Xerife/Fiscal, sem custos fictícios
- [x] T092 Restilizar `frontend/src/components/InspectionResultsPanel.tsx` como histórico compacto (`.history-log`), preservando a mesma lógica de destaque em 3 níveis (próprio resultado, saldo do Xerife/Fiscal, demais expansíveis)
- [x] T093 Reestruturar `frontend/src/pages/GameBoardPage.tsx` em `.game-columns` (trilho/palco/lateral), mover `VoteKickPanel.tsx` e `ChatPanel.tsx` para a coluna lateral, controlada por `chatVisible`

**Checkpoint**: Tabuleiro com novo layout de 3 colunas e tema escuro, barraca exibida sob demanda e agregada por tipo — sem nenhuma regressão de regra, endpoint ou fluxo de fases

---

## Phase 12: User Story 9 - Arrastar-e-soltar, cor por jogador, votação pelo card, sorteio de Xerife, Ilícitos ocultos, Fim de Rodada automático e histórico contínuo

**Goal**: Refinar a interação de Carregamento/Transação com arrastar-e-soltar, identificar cada jogador por uma cor fixa sorteada, mover o início da votação de expulsão para o card do jogador, sortear o primeiro Xerife, ocultar o tipo exato de contrabando de terceiros, automatizar o avanço do Fim de Rodada, padronizar a exibição de cronômetros como barra decrescente, e tornar o histórico visível durante toda a partida — sem alterar nenhuma regra de pontuação, fase ou resolução de suborno/fiscalização.

**Independent Test**: Mover cartas entre mão e bolsa/lixeira por clique e por arrastar-e-soltar; confirmar a revelação de 3s na bolsa; confirmar cor consistente por jogador em toda a interface; confirmar que iniciar uma votação pelo card exige confirmação; rodar várias partidas e confirmar variação do primeiro Xerife; confirmar que a barraca/histórico de terceiros mostra "Ilícitos ×N" enquanto o próprio dono vê o nome real; chegar ao Fim de Rodada e confirmar o avanço automático em 1:30; confirmar que o histórico aparece desde o início da partida.

### Implementation for User Story 9

- [x] T094 [US9] Adicionar `Player.color?: string` em `shared/game/types.ts`; criar `PLAYER_COLOR_PALETTE`/`assignPlayerColors` em `shared/game/rules.ts` e chamá-la em `startMatch` (`backend/src/services/gameService.ts`)
- [x] T095 [US9] Sortear o primeiro Xerife em `startMatch` (`backend/src/services/gameService.ts`): `sheriffIds = [room.players[Math.floor(Math.random() * room.players.length)].id]` no modo padrão (a variante de 6 jogadores já sorteia via `buildFiscalPairings`)
- [x] T096 [US9] Adicionar `case 'roundEnd'` (90s) em `scheduleDeadlineForPhase` e um `else if (match.phase === 'roundEnd') { endRound(room.id); }` em `autoResolveExpiredPhase` (`backend/src/services/gameService.ts`)
- [x] T097 [US9] Corrigir vazamento de suborno em `backend/src/services/roomSerializer.ts`: redigir `payload.bribe` das ações `declare`/`bribe` em `match.actions` para quem não é o autor nem o Xerife/Fiscal da rodada (mesma regra já aplicada a `Player.bribe`)
- [x] T098 [P] [US9] Criar `frontend/src/utils/aggregateGoods.ts` (`aggregateGoodsForDisplay`, agrega mercadorias por tipo e colapsa ilícitos em "Ilícitos ×N" quando `revealIllicitNames` é falso) e `frontend/src/utils/playerDisplay.ts` (`nameOf`/`colorOf` compartilhados)
- [x] T099 [P] [US9] Estender `frontend/src/hooks/useCountdown.ts` com `progress` (fração decrescente do tempo restante) e criar `frontend/src/components/PhaseTimerBar.tsx` (barra decrescente reutilizável)
- [x] T100 [US9] Criar `frontend/src/components/CardBack.tsx` (carta virada para baixo, sem receber a mercadoria real) e `frontend/src/components/CardPlacementBoard.tsx` (arrastar-e-soltar nativo + clique-clique, remoção por clique/arrastar de volta, revelação por hover de 3s quando `revealOnHover`); adicionar prop `small` em `frontend/src/components/GoodCard.tsx`
- [x] T101 [US9] Integrar `CardPlacementBoard` em `frontend/src/pages/MerchantPhasePage.tsx` nas fases de Carregamento (destino bolsa, revelação por hover, borda na cor do jogador) e Transação (destino lixeira, sempre virada para cima), substituindo a seleção simples por clique de cartas; remover a branch de Fim de Rodada (agora tratada por `RoundEndPanel`)
- [x] T102 [US9] Criar `frontend/src/components/ConfirmModal.tsx` (genérico) e mover o gatilho de votação de expulsão para um botão por jogador em `frontend/src/components/PlayerRail.tsx` (com o modal de confirmação antes de chamar `onStartVote`); `frontend/src/components/VoteKickPanel.tsx` passa a exibir só a votação já em andamento (sem a lista de "escolher quem expulsar"), usando `PhaseTimerBar`
- [x] T103 [US9] Aplicar `Player.color` (borda de card/avatar, cor do nome) em `PlayerRail.tsx`, `DeclarationBoard.tsx`, `ChatPanel.tsx` (nova prop `players`), `InspectionControls.tsx`, `SheriffPhasePage.tsx` e `GameSummaryPage.tsx`; aplicar `aggregateGoodsForDisplay` (dono vê nomes reais, terceiros veem "Ilícitos ×N") na expansão de barraca de `PlayerRail.tsx`
- [x] T104 [US9] Criar `frontend/src/components/RoundEndPanel.tsx` (botão de avançar rodada em destaque + `PhaseTimerBar` de 1:30) e rotear `frontend/src/pages/GameBoardPage.tsx` para exibi-lo no palco quando `match.phase === 'roundEnd'`, no lugar de `MerchantPhasePage`/`SheriffPhasePage`; remover o botão de avançar de `PhaseNavigator.tsx` (fica só no `RoundEndPanel`)
- [x] T105 [US9] Renomear `InspectionResultsPanel.tsx` para `frontend/src/components/HistoryPanel.tsx`: passa a receber todas as `match.actions` (não só a rodada atual) e exibi-las sempre (sem gate por `hasCurrentRoundActions`), incluindo `declare`/`voteKickStart`/`voteKickResolved`, agrupadas por rodada, com resumo agregado (`aggregateGoodsForDisplay`) no lugar de grades de `GoodCard`

**Checkpoint**: Carregamento/Transação com arrastar-e-soltar funcional; cada jogador com cor própria e consistente; votação de expulsão iniciada pelo card do jogador com confirmação; primeiro Xerife sorteado; contrabando de terceiros oculto por tipo; Fim de Rodada com avanço automático em 1:30; histórico visível a partida inteira — validado por testes funcionais via API (cores únicas, variação do sorteio de Xerife, deadline de ~90s no Fim de Rodada, e redação de suborno em `match.actions`)

### Ajustes finos pós-Phase 12 (2026-07-02)

- [x] T106 [US9] Reduzir `HOVER_REVEAL_MS` de 3000 para 1000 em `frontend/src/components/CardPlacementBoard.tsx`
- [x] T107 [US9] Reduzir em 20% as cartas do `BribeBagPromisePicker` em `frontend/src/pages/MerchantPhasePage.tsx` (`.good-card-scale-80` em `global.css`)
- [x] T108 [US9] Criar `frontend/src/components/BagIcon.tsx` e redesenhar `frontend/src/components/DeclarationBoard.tsx` como mesa circular: ordem fixa desde o início da partida (rotação de Xerife) reordenada a partir do Xerife/Fiscal(is) atual(is), bolsa colorida por jogador com declaração abaixo, ícone de Xerife no lugar da bolsa para quem exerce o papel, e revelação da bolsa real só para o próprio dono via hover
- [x] T109 [US9] Transformar `SheriffActionsReminder` em conteúdo de popover sob demanda, removendo sua exibição embutida de `MerchantPhasePage.tsx` e acionando-o a partir de `PhaseNavigator.tsx` (nome do Xerife), `DeclarationBoard.tsx` (ícone na mesa circular) e `PlayerRail.tsx` (ícone na lista de jogadores)
- [x] T110 [US9] Propagar `viewerPlayerId`/`sheriffIds`/`isSixPlayerVariant` para `DeclarationBoard` e `isSixPlayerVariant` para `PlayerRail` em `frontend/src/pages/GameBoardPage.tsx`

---

## Phase 13: Correção de stacking-context, revelações públicas pós-Fiscalização e refinamentos de Declaração/layout (2026-07-02)

**Goal**: Corrigir o popover do Xerife ficando preso atrás de outros elementos, permitir a revelação pública sob demanda de bolsas já fiscalizadas e do suborno recebido pelo Xerife/Fiscal, exibir a bolsa do próprio jogador durante a espera do Carregamento, corrigir o botão de chat vazando do container, ganhar espaço horizontal para caber até 7 cartas por linha, e reorganizar o painel de Declaração e o indicador de fases.

**Independent Test**: Abrir o painel "O que o Xerife pode fazer" a partir de qualquer ícone/local e confirmar que ele nunca fica coberto por outro elemento; inspecionar a bolsa de um comerciante e confirmar que qualquer jogador passa a poder revelar seu conteúdo real via hover (e que um comerciante só deixado passar nunca revela nada); confirmar que passar o mouse no ícone do Xerife revela o suborno recebido na rodada; confirmar que a própria bolsa aparece centralizada durante a espera do Carregamento; enviar uma mensagem de chat em janelas estreitas e confirmar que o botão não vaza do container; redimensionar a janela e confirmar que até 7 cartas cabem por linha em resoluções comuns de desktop; na Declaração, confirmar que a seção de suborno só aparece ao clicar em "Antecipar suborno" e que o tipo declarado é escolhido por ícones; confirmar que o indicador de fases lista as cinco fases e só a atual tem o símbolo de ajuda.

### Implementation for Phase 13

- [x] T111 [US9] Migrar `frontend/src/components/IconPopover.tsx` para `createPortal(..., document.body)` com posicionamento `fixed` calculado via `getBoundingClientRect()` do elemento âncora, e remover o `transform` de centralização de `.declaration-circle__seat` em `global.css` (`left`/`top` via `calc(50% + Npx)`), eliminando o contexto de empilhamento que prendia o popover atrás de outros ícones de bolsa e do painel de chat (NFR-011)
- [x] T112 [US9] Adicionar a `frontend/src/components/DeclarationBoard.tsx` a revelação por hover do conteúdo real de bolsas já inspecionadas na rodada atual (`getRevealedInspectionGoods`, lendo `match.actions` do tipo `inspect`; nunca para quem só foi deixado passar) e do suborno efetivamente recebido pelo Xerife/Fiscal na rodada ao passar o mouse no ícone dele (`getBribeReceivedThisRound`, somando `bribeSettlement` de ações `inspect`/`pass` com `bribeAccepted`), reaproveitando `aggregateGoodsForDisplay` para a ocultação "Ilícitos ×N" (FR-047, FR-048)
- [x] T113 [US9] Exibir em `frontend/src/pages/MerchantPhasePage.tsx` (fase de Carregamento, jogador já pronto) a própria bolsa centralizada sob o aviso de espera, na cor do jogador, com revelação real via hover (`.merchant-own-bag`) (FR-049)
- [x] T114 [US9] Corrigir o seletor CSS de campos de formulário em `global.css` para `input:not([type='checkbox']):not([type='radio'])` (antes não cobria `<input>` sem `type` explícito) e adicionar estilo de `accent-color` para `input[type='checkbox']`
- [x] T115 [US9] Corrigir o botão "Enviar" do chat vazando do container: adicionar reset universal `*, *::before, *::after { box-sizing: border-box; }` em `global.css` e envolver input+botão de `frontend/src/components/ChatPanel.tsx` em `.chat-panel__input-row` (`min-width: 0` no input, `flex-shrink: 0` no botão)
- [x] T116 [US9] Reduzir `.good-card` de 6.75rem para 6rem, a coluna de jogadores (`gridTemplateColumns` em `frontend/src/pages/GameBoardPage.tsx`) de 260px para 220px e o `gap` de `.game-columns` de 1rem para 0.75rem; aumentar a largura máxima e reduzir o padding do contêiner principal da tela de partida em `frontend/src/App.tsx`, para comportar até 7 cartas por linha sem quebra (FR-051)
- [x] T117 [US9] Reestruturar o painel de Declaração em `frontend/src/pages/MerchantPhasePage.tsx`: seção de declaração com `DeclaredGoodPicker` (botões quadrados com `GoodIcon` por mercadoria legal, `.good-icon-picker`, borda de seleção equivalente à do `GoodCard`) separada por `<hr className="declaration-panel__divider" />` de uma seção de suborno recolhida por padrão, expandida só ao clicar em "Antecipar suborno" (`bribeExpanded`) (FR-050)
- [x] T118 [US9] Reescrever `frontend/src/components/PhaseNavigator.tsx` como uma lista das cinco fases da rodada (`PHASE_ORDER`) com a fase atual destacada (`.phase-navigator__step--current`) e sendo a única a exibir `PhaseTimerBar` e o botão de ajuda (FR-032 revisado)

**Checkpoint**: Popover do Xerife sempre visível independentemente de posição/coluna; revelação de bolsas fiscalizadas e de suborno recebido funcionando via hover com a mesma ocultação de contrabando de terceiros; bolsa própria visível durante espera; chat sem overflow; layout comportando 7 cartas por linha em resoluções comuns; Declaração com suborno oculto por padrão e seleção por ícones; indicador de fases mostrando a rodada completa — verificado com `tsc --noEmit` e `vite build` limpos

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T039 [P] Add automated unit tests for shared game rules in `backend/tests/unit/gameRules.test.ts`, incluindo o cenário de pontuação de 125 pontos do manual (página 12) como caso de regressão
- [ ] T040 [P] Add integration tests for room creation, join, and match start flow in `frontend/tests/integration/roomFlow.test.ts`
- [ ] T041 [P] Add UI validation and error handling across `frontend/src/components/*.tsx`
- [ ] T042 [P] Document game rules, room usage, and player roles in `frontend/src/pages/GameHelpPage.tsx`
- [ ] T043 [P] Review and refine real-time synchronization in `backend/src/websockets/gameSocket.ts`

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories. Inclui a correção do modelo de dados de mercadoria (T005-T006) e os tokens de identidade visual (T011), dos quais todas as fases seguintes dependem
- **User Stories (Phase 3-6, 8-9)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel if staffed
  - Or sequentially in priority order (P1 → P1 → P1 → P2 → P2 → P2)
- **Identidade Visual (Phase 7)**: Depende dos tokens de T011 e pode ser aplicada incrementalmente conforme cada tela é construída/revisada
- **Gerenciamento de Sala (Phase 8)**: Depende de US1 (salas/lobby) para sair/remover/convite, e de US2-US4 (partida em andamento) para votação de expulsão e bot substituto
- **Comunicação e Regras Avançadas (Phase 9)**: Depende de US2-US4 (fases/Xerife/pontuação já funcionando, para timers e Mercadorias Reais) e reaproveita a infraestrutura de bot da Phase 8 (T051) para resolver timeouts de fase
- **Ilustração, Suborno com Promessa e Regra para 6 Participantes (Phase 10)**: T074-T075 (ilustração) são independentes e podem começar a qualquer momento após T036 (GoodCard base); T076-T079 (US7) dependem do fluxo de suborno já existente (T024, T070); T080-T087 (US8) dependem do fluxo de Fiscalização de US3 (T026-T029) e reaproveitam `resolveSoloDecision`/`settleDebt` para o caso de Fiscal solo
- **Polish (Final Phase)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P1)**: Can start after Foundational (Phase 2) - Uses room and game state from US1
- **User Story 3 (P1)**: Can start after Foundational (Phase 2) - Uses declaration state from US2
- **User Story 4 (P2)**: Can start after Foundational and the core story flows are in place
- **User Story 5 (P2)**: Sair/remover/convite dependem de US1 (salas); votação de expulsão e bot substituto dependem de US2-US4 (partida com fases e Xerife já funcionando)
- **User Story 6 (P2)**: Depende de US2-US4 (fases, Xerife, pontuação) para timers e Mercadorias Reais, e de US5 (T051, `autoResolveBots`) para a resolução automática de timeouts de fase
- **User Story 7 (P2)**: Depende de US2 (T024, oferta de suborno) e US6 (T070, seletor de itens da barraca) — estende o mesmo mecanismo com a promessa da Bolsa
- **User Story 8 (P3)**: Depende de US3 (T026-T029, fluxo de Fiscalização com um único Xerife) — generaliza `sheriffId` para `sheriffIds` e reaproveita a liquidação de suborno/Penalidade já validada

### Within Each User Story

- Models before services
- Services before UI pages
- Core implementation before integration
- Story complete before moving to the next priority

### Parallel Opportunities

- Setup tasks T003 and T004 can run in parallel
- Foundational tasks T006, T008, T009, T010 and T011 can run in parallel
- User story implementation tasks with [P] can be split across team members
- Identidade Visual (T036) pode ser trabalhada em paralelo com a lógica de regras, desde que T011 já esteja definido
- Gerenciamento de sala (T044-T047, sair/remover/convite) pode ser trabalhado em paralelo com US2-US4; votação de expulsão e bot (T049-T053) dependem do fluxo de partida já existir
- Chat, StallBoard e DeclarationBoard (T059, T066, T067) são independentes entre si e podem ser feitos em paralelo; timers de fase (T063) e Mercadorias Reais (T055) dependem do modelo de dados (T054) e da infraestrutura de bot (T051)
- Polish tasks T039-T043 can run in parallel once story implementations are stable

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. Validate room creation, join, and minimum/maximum-player start independently
5. Ship the first playable lobby flow

### Incremental Delivery

1. Complete Setup + Foundational (incl. correção de mercadorias e tokens visuais) → Foundation ready
2. Add User Story 1 → Validate independently → Deploy/Demo (MVP!)
3. Add User Story 2 → Validate independently → Deploy/Demo
4. Add User Story 3 → Validate independently → Deploy/Demo
5. Add User Story 4 → Validate full game flow and scoring
6. Aplicar Identidade Visual (Phase 7) incrementalmente sobre cada tela já entregue
7. Add User Story 5 → Validate lobby management, invite link, session reconnect, and kick-vote/bot takeover
8. Add User Story 6 → Validate chat role fidelity, server-side redaction, tiered inspection results, optional rules (incl. Royal Goods), and phase timeouts
9. Add User Stories 7-8 (Phase 10) → Validate illustrated card layout, bag-promise bribe settlement fidelity, and the 6-player dual-Fiscal variant (joint/solo decisions, Espólios split, 3-round game end) without regressing the 3-5 player flow
