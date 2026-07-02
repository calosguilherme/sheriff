# Feature Specification: Sheriff of Nottingham Online

**Feature Branch**: `sheriff-of-nottingham-online` | **Date**: 2026-06-30 | **Revisado**: 2026-07-02 (regras e identidade visual; comunicação, transparência e regras opcionais; ilustração das cartas; suborno com promessa da Bolsa; Regra para 6 Participantes; reformulação da UX do tabuleiro com tema escuro e barraca sob demanda)

**Input**: User request for a browser-based multiplayer game inspired by Sheriff of Nottingham 2, with public and private rooms, honoring minimum and maximum player counts and all official game phases, items and rules.

**Fonte de verdade das regras**: Manual oficial *Sheriff of Nottingham — 2ª Edição* (Galápagos Jogos / CMON). Esta revisão corrige divergências identificadas entre a especificação anterior e o manual, e formaliza o requisito de identidade visual do produto físico.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Criar ou entrar em salas (Priority: P1)

Um jogador deve poder criar uma sala pública ou privada, convidar amigos e iniciar uma partida quando o número mínimo de jogadores for atingido.

**Why this priority**: A sala de jogo é a porta de entrada para a experiência multiplayer e define a socialização e a disponibilidade da partida.

**Independent Test**: Validar que um jogador pode criar uma sala pública, convidar outro jogador, e iniciar a partida só quando o mínimo de jogadores for atingido.

**Acceptance Scenarios**:
1. **Given** o jogador está na tela de criação de sala, **When** escolhe `pública`, **Then** a sala é criada e visível para outras pessoas na lista pública.
2. **Given** o jogador cria uma sala `privada`, **When** compartilha o código com amigos, **Then** apenas jogadores com o código podem entrar.
3. **Given** a sala tem menos que o número mínimo de jogadores, **When** o anfitrião tenta iniciar, **Then** o sistema bloqueia o início e exibe a contagem necessária.
4. **Given** a sala alcança o número mínimo de jogadores (3), **When** o anfitrião inicia a partida, **Then** a partida começa com todos os jogadores presentes.
5. **Given** a sala já tem o número máximo de jogadores (6), **When** um novo jogador tenta entrar, **Then** o sistema bloqueia a entrada e informa que a sala está cheia.

---

### User Story 2 - Jogar como mercador e declarar mercadorias (Priority: P1)

Os jogadores devem poder trocar cartas de mercadoria na fase de Transação, montar sua bolsa na fase de Carregamento, declarar o conteúdo ao Xerife na fase de Declaração e negociar suborno quando aplicável.

**Why this priority**: A dinâmica mercador-xerife é a essência do jogo e define as decisões estratégicas centrais.

**Independent Test**: Verificar que um jogador pode trocar cartas da mão, preparar uma bolsa com 1 a 5 mercadorias, declarar exatamente 1 tipo de mercadoria legal com a quantidade correta, e que o mecanismo de suborno é oferecido antes da fiscalização.

**Acceptance Scenarios**:
1. **Given** um jogador é mercador na fase de Transação, **When** descarta até 5 cartas da mão, **Then** ele compra do baralho até voltar a ter 6 cartas na mão.
2. **Given** um jogador está na fase de Carregamento, **When** seleciona de 1 a 5 mercadorias da mão para a bolsa, **Then** a bolsa é fechada e seu conteúdo não pode mais ser alterado.
3. **Given** a bolsa está fechada, **When** o jogador declara ao Xerife, **Then** ele informa a quantidade exata de itens na bolsa e no máximo 1 tipo de Mercadoria Legal — nunca um tipo de Contrabando —, podendo mentir sobre esse tipo ou quantidade real.
4. **Given** o jogador decide oferecer suborno, **When** envia ouro, mercadorias da bolsa/barraca ou uma promessa de favor futuro ao Xerife, **Then** a oferta é registrada e visível ao Xerife antes da decisão de inspecionar.
5. **Given** o Xerife decide não inspecionar (com ou sem suborno aceito), **When** a fiscalização termina, **Then** a bolsa é devolvida fechada e todas as mercadorias declaradas como legais vão para a barraca do mercador sem verificação.

---

### User Story 3 - Jogar como Xerife e inspecionar sacolas (Priority: P1)

O Xerife deve gerenciar a fase de Fiscalização: negociar subornos, decidir bolsa por bolsa se inspeciona ou deixa passar, e aplicar penalidades e recompensas exatamente como no manual.

**Why this priority**: A função do Xerife é o contraponto crítico da partida e precisa ser fiel ao jogo de tabuleiro.

**Independent Test**: Validar que o Xerife pode inspecionar uma bolsa e que ouro/mercadorias trocam de mãos conforme o resultado (verdade ou mentira) e a Penalidade de cada carta envolvida.

**Acceptance Scenarios**:
1. **Given** o jogador é Xerife, **When** recebe uma declaração, **Then** ele vê a quantidade e o tipo de mercadoria legal declarados e qualquer suborno oferecido, mas nunca o conteúdo real da bolsa.
2. **Given** o Xerife escolhe inspecionar uma bolsa que continha exatamente o que foi declarado, **When** a inspeção termina, **Then** o Xerife paga ao mercador a Penalidade de cada mercadoria legal encontrada e essas mercadorias vão para a barraca do mercador.
3. **Given** o Xerife escolhe inspecionar uma bolsa cujo conteúdo não corresponde à declaração, **When** a inspeção termina, **Then** as mercadorias declaradas corretamente vão para a barraca normalmente, as demais (legais ou contrabando) são confiscadas para a pilha de descarte, e o mercador paga ao Xerife uma multa igual à Penalidade de cada mercadoria confiscada.
4. **Given** o Xerife opta por não inspecionar (aceitando ou não suborno), **When** a rodada termina, **Then** o mercador recebe a bolsa fechada de volta e todas as mercadorias declaradas como legais são adicionadas à sua barraca sem pagamento de Penalidade por parte do Xerife.
5. **Given** um mercador não tem ouro suficiente para pagar uma multa, **When** a dívida é cobrada, **Then** o sistema exige mercadorias legais da barraca de valor equivalente e, se ainda insuficiente, contrabando da barraca; se os bens do mercador se esgotarem, a dívida restante é perdoada.

---

### User Story 4 - Correspondência do manual e fases do jogo (Priority: P2)

O jogo deve seguir as cinco fases oficiais de cada rodada — Transação, Carregamento, Declaração, Fiscalização e Fim da Rodada —, alternar o papel de Xerife na ordem correta e calcular a pontuação final segundo as regras do manual.

**Why this priority**: Manter as fases oficiais garante que a experiência seja reconhecível e fiel ao jogo de tabuleiro.

**Independent Test**: Verificar a existência e sequência das cinco fases em uma partida completa, a rotação correta do Xerife, e a exatidão do cálculo de pontuação final (incluindo Bônus de Rei e Rainha) em pelo menos 5 cenários de jogo.

**Acceptance Scenarios**:
1. **Given** a partida começou, **When** uma rodada se inicia, **Then** todos os mercadores (exceto o Xerife da rodada) entram na fase de Transação para trocar cartas.
2. **Given** as bolsas estão carregadas e declaradas, **When** o Xerife começa a Fiscalização, **Then** a rodada segue a ordem Transação → Carregamento → Declaração → Fiscalização → Fim da Rodada sem permitir pular ou repetir fases fora de ordem.
3. **Given** uma rodada termina, **When** o marcador de Xerife passa ao jogador à esquerda, **Then** a partida verifica se todos os jogadores já foram Xerife o número de vezes exigido (3× em partidas de 3 jogadores, 2× em partidas de 4-5 jogadores) e, se sim, encerra o jogo imediatamente.
4. **Given** o jogo terminou, **When** os pontos são contados, **Then** o sistema soma o Valor das mercadorias na barraca de cada jogador, o ouro em posse e os Bônus de Rei e Rainha por tipo de mercadoria legal, aplicando os critérios de desempate do manual, e declara um vencedor.

---

### User Story 5 - Gerenciamento de sala e continuidade da partida (Priority: P2)

Antes da partida começar, jogadores podem sair do lobby ou ser removidos pelo anfitrião, e a posse do lobby é transferida automaticamente se o anfitrião saír. Um jogador pode convidar outros diretamente por link. Durante a partida, a sessão do jogador resiste a atualizações de página ou quedas breves de conexão, e o grupo pode votar para expulsar um jogador problemático, cujo lugar passa a ser jogado por um bot até o fim da partida.

**Why this priority**: Sem essas salvaguardas sociais e de continuidade, uma partida real (não um teste automatizado) é facilmente interrompida por um jogador que trava, atualiza a página ou se comporta mal — o que torna o produto impraticável para uso real, mesmo já tendo as regras corretas.

**Independent Test**: Validar que sair/remover do lobby transfere a posse corretamente; que um link de convite leva direto à tela de entrada da sala; que atualizar a página oferece retomar a sessão; e que uma votação de expulsão por maioria (excluindo o alvo) converte o jogador expulso em bot que continua jogando.

**Acceptance Scenarios**:
1. **Given** o anfitrião está no lobby antes da partida iniciar, **When** ele sai da sala, **Then** a posse do lobby passa para o jogador mais antigo entre os que permanecem.
2. **Given** o anfitrião está no lobby, **When** ele remove outro jogador antes da partida iniciar, **Then** esse jogador é removido da lista e notificado ao tentar continuar na sala.
3. **Given** um jogador atualiza a página ou perde a conexão brevemente, **When** ele reabre o aplicativo, **Then** o sistema detecta que ele está em uma sala ou partida ativa e oferece retornar a ela.
4. **Given** um jogador está no lobby, **When** ele gera um link de convite, **Then** qualquer pessoa que abrir esse link é direcionada para entrar diretamente naquela sala.
5. **Given** a partida está em andamento, **When** a maioria dos outros jogadores ativos (excluindo o alvo) vota para expulsar um jogador, **Then** esse jogador é removido do controle da partida e um bot assume sua posição até o final.

---

### User Story 6 - Comunicação, transparência de informação e regras avançadas configuráveis (Priority: P2)

Durante a partida, os jogadores podem conversar por chat (com nome e papel exibidos no momento do envio), acompanhar a barraca de todos os jogadores e as declarações já feitas na rodada, e ver um resumo visual do resultado de cada fiscalização com destaque para o próprio resultado. A votação de expulsão tem um limite de 3 minutos. O suborno pode incluir mercadorias da barraca, além de ouro. Antes da partida, o anfitrião pode habilitar regras opcionais do manual — Mercadorias Reais, mão de 7 cartas, e limites de tempo por fase — todas desabilitadas por padrão. Um ícone de ajuda ao lado do nome da fase explica o que deve ser feito nela.

**Why this priority**: Essas funcionalidades aproximam a experiência online da mesa física — comunicação social, visibilidade de progresso e limites de tempo que mantêm o ritmo da partida — sem alterar o núcleo das regras já validado nas User Stories 1-4.

**Independent Test**: Validar que mensagens de chat preservam o papel de quem enviou mesmo após uma troca de Xerife; que a barraca de qualquer jogador é visível em qualquer fase; que uma votação de expulsão sem atividade encerra automaticamente após 3 minutos; que a Fase de Transação sempre tem um limite de 2 minutos e que Carregamento/Declaração/Fiscalização respeitam os limites configurados pelo anfitrião; e que Mercadorias Reais só podem ser habilitadas com 4 ou mais jogadores e contam corretamente para o Bônus de Rei e Rainha no fim da partida.

**Acceptance Scenarios**:
1. **Given** a partida está em andamento, **When** um jogador envia uma mensagem no chat, **Then** ela é exibida para todos com o nome do jogador e o papel (Xerife ou Comerciante) que ele tinha no momento do envio, mesmo que o papel mude em rodadas futuras.
2. **Given** qualquer fase da partida, **When** um jogador consulta a barraca de outro participante, **Then** ele vê todas as mercadorias já entregues por aquele participante, independentemente da fase atual.
3. **Given** a fase de Declaração está em andamento, **When** um comerciante fecha sua declaração, **Then** todos os demais jogadores passam a ver o que ele declarou (quantidade e tipo) imediatamente.
4. **Given** a fase de Fiscalização é concluída para um jogador, **When** os resultados da rodada são exibidos, **Then** o próprio resultado do jogador aparece em destaque, o resumo do Xerife aparece com destaque intermediário, e os demais jogadores aparecem de forma discreta e expansível individualmente.
5. **Given** um mercador quer subornar o Xerife, **When** ele monta a oferta, **Then** pode incluir ouro e/ou mercadorias específicas da sua barraca.
6. **Given** uma votação de expulsão foi iniciada, **When** 3 minutos se passam sem atingir maioria, **Then** a votação é encerrada automaticamente sem expulsar o jogador, e uma nova votação pode ser iniciada normalmente.
7. **Given** o anfitrião está no lobby antes da partida iniciar, **When** ele habilita Mercadorias Reais (com 4+ jogadores), mão de 7 cartas, ou limites de tempo por fase, **Then** essas regras passam a valer na partida iniciada; se desabilitadas, o comportamento padrão do manual básico se mantém.
8. **Given** a fase de Transação está em andamento, **When** 2 minutos se passam sem que todos os comerciantes ajam, **Then** os que não agiram são resolvidos automaticamente (sem descarte) e a fase avança; o mesmo vale para Carregamento, Declaração e Fiscalização quando o anfitrião configurar limites de tempo para elas.
9. **Given** um jogador olha para o nome da fase atual, **When** ele clica ou toca no ícone de ajuda ao lado, **Then** um texto explica o que precisa ser feito naquela fase.

---

### User Story 7 - Suborno com promessa da Bolsa (Priority: P2)

Além de ouro e mercadorias específicas da barraca (já certas e visíveis), o comerciante pode oferecer ao Xerife uma promessa de mercadoria vinda da sua Bolsa fechada, cujo conteúdo real ninguém além dele conhece. Como a Bolsa permanece fechada se o suborno for aceito, essa promessa pode ser um blefe: o comerciante pode prometer qualquer tipo de mercadoria disponível na partida, exista ou não de fato na Bolsa. O Xerife enxerga claramente quais itens do suborno são certos (vêm da barraca) e quais são apenas uma promessa sobre a Bolsa.

**Why this priority**: Esta é uma nuance central da "Honra Entre Ladrões" (manual, página 11): o suborno pode legitimamente incluir uma mentira sobre o conteúdo da Bolsa, e o sistema precisa liquidar essa promessa com justiça (só entregando o que realmente existe) sem entregar informação indevida ao Xerife.

**Independent Test**: Validar que um comerciante pode incluir tipos de mercadoria "prometidos da Bolsa" no suborno, que o Xerife os vê separados dos itens certos da barraca, e que — ao aceitar o suborno — o sistema transfere de fato apenas os tipos prometidos que realmente estavam na Bolsa naquele momento, sem penalidade adicional pelos que não existiam.

**Acceptance Scenarios**:
1. **Given** um comerciante está montando um suborno, **When** ele escolhe prometer um tipo de mercadoria como vindo da sua Bolsa, **Then** ele pode escolher entre qualquer tipo de mercadoria disponível na partida, independentemente do que de fato colocou na Bolsa.
2. **Given** o Xerife está avaliando um suborno recebido, **When** ele visualiza a oferta, **Then** os itens vindos da barraca aparecem identificados como confirmados e os itens prometidos da Bolsa aparecem identificados separadamente como uma promessa que pode ser um blefe.
3. **Given** o Xerife aceita o suborno sem inspecionar a Bolsa, **When** a rodada é resolvida, **Then** cada tipo prometido da Bolsa que realmente estava presente é transferido ao Xerife (saindo da Bolsa, indo para a barraca do Xerife), e os demais não geram nenhuma transferência nem penalidade extra ao comerciante.
4. **Given** um comerciante prometeu um tipo de mercadoria da Bolsa que não existia de fato, **When** o suborno é liquidado, **Then** o sistema não entrega nada por aquele item e o restante do suborno (ouro e itens certos da barraca) é liquidado normalmente.

---

### User Story 8 - Regra para 6 Participantes com Fiscais duplos (Priority: P3)

Quando uma partida inicia com exatamente 6 jogadores, o sistema ativa automaticamente a variante oficial do manual (página 13-14) em que 2 jogadores são Fiscais simultaneamente a cada rodada (em vez de um único Xerife), com uma Ficha de Espólios compartilhada entre eles, e a partida dura exatamente 3 rodadas.

**Why this priority**: É uma regra oficial adicional do manual, relevante apenas para o número máximo de jogadores; sua ausência não compromete a jogabilidade central já validada para 3 a 5 jogadores.

**Independent Test**: Validar que uma partida iniciada com 6 jogadores ativa automaticamente 2 Fiscais por rodada escolhidos a partir de um sorteio único de pares que garante que cada jogador seja Fiscal exatamente uma vez em 3 rodadas; que os 3 cenários de decisão de Fiscalização (ambos deixam passar, ambos inspecionam, ou divergem) resolvem exatamente como no manual; e que a partida encerra automaticamente após a 3ª rodada.

**Acceptance Scenarios**:
1. **Given** uma partida é iniciada com exatamente 6 jogadores, **When** a primeira rodada começa, **Then** o sistema sorteia uma sequência única de 3 pares de jogadores (a partir dos 6 participantes) e atribui o papel de Fiscal aos 2 jogadores do primeiro par; os demais 4 são comerciantes.
2. **Given** os 2 Fiscais da rodada concordam em deixar um comerciante passar, **When** havia um suborno aceito por ambos, **Then** o ouro e as mercadorias do suborno vão para a Ficha de Espólios compartilhada, não para a conta pessoal de nenhum dos 2 Fiscais.
3. **Given** os 2 Fiscais da rodada concordam em inspecionar a bolsa de um comerciante, **When** a declaração era verdadeira, **Then** cada Fiscal paga do próprio bolso metade da Penalidade de cada mercadoria encontrada; **When** a declaração era mentirosa, **Then** a multa paga pelo comerciante vai inteira para a Ficha de Espólios.
4. **Given** apenas 1 dos 2 Fiscais quer inspecionar a bolsa de um comerciante enquanto o outro quer deixar passar, **When** a decisão diverge, **Then** o Fiscal que quis inspecionar age sozinho sobre aquele comerciante, recebendo ou pagando qualquer suborno/Penalidade inteiramente para si, sem passar pela Ficha de Espólios.
5. **Given** a fase de Fiscalização termina (todos os comerciantes resolvidos), **When** há ouro e/ou mercadorias na Ficha de Espólios, **Then** o sistema divide o conteúdo igualmente entre os 2 Fiscais (por tipo de mercadoria e por ouro), descartando qualquer resto que não possa ser dividido de forma exata.
6. **Given** uma partida de 6 jogadores está em andamento, **When** a 3ª rodada de Fiscalização termina (cada um dos 6 jogadores já tendo sido Fiscal exatamente uma vez), **Then** a partida encerra imediatamente e a pontuação final é calculada normalmente.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema MUST permitir criar salas públicas e privadas.
- **FR-002**: O sistema MUST permitir entrar em salas públicas sem código e em salas privadas apenas com o código correto da sala.
- **FR-003**: O sistema MUST suportar partidas de 3 a 6 jogadores, conforme o manual oficial; ao atingir exatamente 6 jogadores, a variante oficial de 2 Fiscais simultâneos (ver FR-033 a FR-035) MUST ativar automaticamente, sem exigir configuração adicional do anfitrião.
- **FR-004**: O sistema MUST permitir que um host inicie a partida apenas após o número mínimo de jogadores (3) ter sido alcançado, e MUST impedir a entrada de novos jogadores além do máximo (6).
- **FR-005**: O sistema MUST distribuir 6 cartas de mercadoria a cada jogador no início da partida e MUST oferecer a fase de Transação (descartar até 5 cartas e comprar até voltar a 6), a fase de Carregamento (montar a bolsa com 1 a 5 mercadorias) e a fase de Declaração ao Xerife.
- **FR-006**: O sistema MUST suportar todas as mercadorias legais e de contrabando do manual (Maçã, Queijo, Pão, Galinha; Pimenta, Hidromel, Seda, Besta), cada uma com Valor e Penalidade distintos, e MUST oferecer negociação de suborno (ouro, mercadorias da bolsa/barraca, promessa de favor futuro) durante a Fiscalização.
- **FR-007**: O sistema MUST exigir que a declaração informe a quantidade exata de itens na bolsa e no máximo 1 tipo de Mercadoria Legal, nunca um tipo de Contrabando.
- **FR-008**: O sistema MUST permitir que o Xerife aceite suborno, deixe passar sem suborno, ou inspecione cada bolsa individualmente, e MUST aplicar corretamente o resultado: pagamento da Penalidade ao mercador se a declaração for verdadeira, ou confisco de mercadorias e multa ao Xerife se for mentirosa.
- **FR-009**: O sistema MUST seguir as cinco fases oficiais do jogo em ordem, por rodada: Transação, Carregamento, Declaração, Fiscalização e Fim da Rodada.
- **FR-010**: O sistema MUST alternar o papel de Xerife em sentido horário a cada rodada e MUST encerrar a partida imediatamente quando cada jogador tiver sido Xerife o número de vezes exigido pelo manual (3× para 3 jogadores; 2× para 4-5 jogadores).
- **FR-011**: O sistema MUST calcular a pontuação final somando o Valor de todas as mercadorias (legais e contrabando) na barraca de cada jogador, o ouro em posse, e os Bônus de Rei e Rainha por tipo de mercadoria legal, aplicando os critérios de desempate do manual (mais pontos > mais mercadorias legais > mais contrabando > vitória compartilhada).
- **FR-012**: O sistema MUST oferecer feedback claro sobre ações dos jogadores, incluindo sucesso de contrabando, resultado da inspeção e multas aplicadas.
- **FR-013**: O sistema MUST permitir múltiplas rodadas dentro da mesma partida até a condição de fim de jogo ser atingida, reembaralhando a pilha de descarte como novo baralho sempre que o baralho de compra se esgotar.
- **FR-014**: O sistema MUST ser jogável em browser moderno, com interface responsiva para pelo menos desktop e tablet.
- **FR-015**: O sistema MUST incluir uma forma básica de comunicação de sala e status de jogadores para suporte social.
- **FR-016**: O sistema MUST preservar o estado da partida enquanto os jogadores aguardam a criação da sala e a entrada de convidados.
- **FR-017**: O sistema MUST permitir que um jogador saia de um lobby antes da partida iniciar; se o jogador que sai for o anfitrião, a posse do lobby MUST ser transferida automaticamente para o jogador mais antigo entre os que permanecem, e a sala MUST ser encerrada se ficar vazia.
- **FR-018**: O sistema MUST permitir que o anfitrião remova qualquer outro jogador do lobby antes da partida iniciar; ambas as operações de saída/remoção MUST ser bloqueadas após o início da partida.
- **FR-019**: O sistema MUST gerar um link de convite para cada sala que, ao ser aberto, direcione o participante diretamente para a entrada naquela sala (respeitando a exigência de código para salas privadas).
- **FR-020**: O sistema MUST detectar, ao carregar a aplicação, se o jogador possui uma sessão de sala/partida ativa (após atualização de página ou interrupção breve de conexão) e MUST oferecer a opção de retomá-la.
- **FR-021**: O sistema MUST permitir que jogadores ativos abram uma votação para expulsar outro jogador durante a partida; ao atingir maioria dos outros jogadores ativos elegíveis (excluindo o alvo), o jogador expulso MUST ter sua posição assumida por um bot que continua a partida em seu lugar até o fim.
- **FR-022**: O sistema MUST oferecer um chat durante a partida em que cada mensagem exibe o nome do jogador e o papel (Xerife ou Comerciante) que ele tinha no momento exato do envio, mesmo que o papel mude em rodadas posteriores.
- **FR-023**: O sistema MUST encerrar automaticamente uma votação de expulsão sem maioria após 3 minutos, permitindo que uma nova votação seja iniciada em seguida; esta é a única restrição de frequência (o sistema já impede duas votações simultâneas).
- **FR-024**: O sistema MUST permitir a qualquer participante consultar, em qualquer fase da partida, o total de mercadorias (legais e contrabando) já entregues na barraca de qualquer jogador, agregado por tipo (ex. "Maçã ×3"); essa informação nunca é ocultada por regra de permissão, mas MUST ficar recolhida por padrão, exibida sob demanda ao clicar no jogador correspondente.
- **FR-025**: O sistema MUST exibir a declaração (quantidade e tipo declarado) de cada comerciante a todos os demais participantes imediatamente após ser submetida, e não apenas ao Xerife.
- **FR-026**: O sistema MUST exibir, após cada decisão de Fiscalização, um resumo visual com três níveis de destaque: o resultado do próprio jogador (mais enfático), o resumo do Xerife (destaque intermediário), e os demais jogadores (discreto, com detalhamento individual disponível sob demanda).
- **FR-027**: O sistema MUST permitir que o suborno oferecido ao Xerife inclua mercadorias específicas da barraca do comerciante, além de ouro, e MUST permitir também a promessa de itens da Bolsa fechada conforme FR-036 e FR-037.
- **FR-028**: O sistema MUST permitir que o anfitrião configure, antes do início da partida, regras opcionais do manual — todas desabilitadas por padrão: Mercadorias Reais (somente com 4 ou mais jogadores), mão de 7 cartas, limite de tempo na Fiscalização, e limites de tempo configuráveis independentemente para Carregamento e Declaração.
- **FR-029**: Quando habilitada, a regra de Mercadorias Reais MUST incluir as cartas oficiais correspondentes no baralho (tratadas como Contrabando para declaração e fiscalização) e MUST somar as unidades adicionais de mercadoria legal correspondente ao calcular os Bônus de Rei e Rainha no fim da partida, sem alterar o Valor somado na pontuação da barraca.
- **FR-030**: O sistema MUST impor um limite de tempo fixo de 2 minutos na fase de Transação (não configurável); ao esgotar, comerciantes que não agiram MUST ser resolvidos automaticamente sem descarte, e a fase MUST avançar.
- **FR-031**: Quando habilitado, o limite de tempo na Fiscalização MUST ser de 1 minuto por comerciante ativo na partida; ao esgotar, comerciantes ainda não avaliados pelo Xerife MUST passar sem suborno, conforme o manual.
- **FR-032**: O sistema MUST exibir um ícone de ajuda ao lado do nome da fase atual, acessível por clique ou toque, com uma explicação textual do que deve ser feito naquela fase.
- **FR-033**: Quando uma partida iniciar com exatamente 6 jogadores, o sistema MUST atribuir automaticamente o papel de Fiscal a 2 jogadores por rodada (em vez de um único Xerife), sorteando uma sequência única de 3 pares entre os 6 jogadores de modo que cada um seja Fiscal exatamente 1 vez ao longo da partida.
- **FR-034**: Na variante de 6 jogadores, o sistema MUST resolver a Fiscalização de cada comerciante conforme a posição dos 2 Fiscais: se concordarem em deixar passar com suborno aceito, o suborno MUST ir para uma Ficha de Espólios compartilhada; se concordarem em inspecionar, cada Fiscal MUST pagar metade da Penalidade do próprio bolso quando a declaração for verdadeira, e a multa MUST ir inteira para a Ficha de Espólios quando for mentirosa; se divergirem, o Fiscal que optar por inspecionar MUST agir sozinho, recebendo/pagando qualquer suborno ou Penalidade inteiramente para si.
- **FR-035**: Na variante de 6 jogadores, o sistema MUST dividir a Ficha de Espólios igualmente entre os 2 Fiscais ao final de cada fase de Fiscalização (ouro e mercadorias por tipo, descartando o resto não divisível igualmente), e MUST encerrar a partida automaticamente após a 3ª rodada (cada jogador tendo sido Fiscal exatamente uma vez).
- **FR-036**: O sistema MUST permitir que, além de ouro e mercadorias específicas da barraca, um suborno inclua a promessa de um ou mais tipos de mercadoria vindos da Bolsa fechada do comerciante, podendo o comerciante escolher qualquer tipo disponível na partida independentemente do conteúdo real da Bolsa; ao aceitar o suborno, o sistema MUST verificar no servidor se cada tipo prometido realmente existe na Bolsa naquele momento e MUST transferi-lo ao Xerife/Fiscal somente nesse caso, sem gerar penalidade adicional ao comerciante quando o tipo prometido não existir.
- **FR-037**: O sistema MUST exibir ao Xerife/Fiscal, de forma visualmente distinta, quais itens de um suborno vêm da barraca (confirmados) e quais são promessas sobre o conteúdo da Bolsa (podem ser um blefe).

### Non-Functional Requirements — Identidade Visual

- **NFR-001**: A interface MUST adotar uma paleta escura de taverna (fundo em tons de madeira/couro escuro, painéis semitransparentes) com títulos e detalhes de destaque em dourado, incluindo bordas ornamentadas com florões nos cantos dos painéis principais (salas, lobby, fases do jogo). As cartas de mercadoria (NFR-002/003) permanecem claras/pergaminho, como objetos físicos sobre a mesa escura.
- **NFR-002**: As cartas de mercadoria exibidas na interface MUST seguir o código de cores e elementos gráficos do manual: mercadorias legais com moldura azul e acabamento cromado/prateado; contrabando com moldura vermelha, acabamento bronze e ícone de saco de contrabando no canto superior direito; e, quando a regra opcional de Mercadorias Reais estiver ativa, moldura roxa com acabamento dourado e ícone de coroa.
- **NFR-003**: Cada carta de mercadoria exibida MUST mostrar dois números visualmente distintos: o Valor (canto superior esquerdo, com ícone de moedas douradas) e a Penalidade (abaixo do Valor, com ícone referente ao Xerife), nunca um único número combinado.
- **NFR-004**: Os títulos principais da aplicação (tela inicial, nome da partida) MUST usar tipografia decorativa de inspiração medieval, remetendo à placa de madeira com reforços metálicos dourados do logotipo oficial "Sheriff of Nottingham".
- **NFR-005**: A interface MUST usar iconografia consistente com o manual para: saldo de ouro do jogador (ícone de moeda), status de contrabandista (ícone de bolsa), e identificação do Xerife/Fiscal da rodada atual (ícone de distintivo/marcador do Xerife).
- **NFR-006**: Cada carta de mercadoria exibida MUST incluir uma ilustração gráfica do item (maçã, queijo, pão, galinha, pimenta, hidromel, seda, besta, e variantes de Mercadoria Real) centralizada no corpo da carta, com o Valor e a Penalidade permanecendo nos cantos superiores conforme NFR-003, reproduzindo o layout do cartão físico do manual sem usar arte original protegida por direitos autorais.

### Non-Functional Requirements — Privacidade de Informação

- **NFR-007**: O sistema MUST ocultar, a nível de servidor (não apenas na interface), a mão de qualquer jogador de todos os outros participantes, em qualquer fase da partida.
- **NFR-008**: O sistema MUST ocultar, a nível de servidor, o conteúdo da bolsa de um comerciante de todos os outros participantes enquanto ela estiver fechada (entre o Carregamento e a decisão do Xerife na Fiscalização); mercadorias que já passaram pela Fiscalização (barraca) ficam sempre visíveis, conforme NFR/FR de transparência de barraca.
- **NFR-009**: O sistema MUST ocultar, a nível de servidor, o suborno oferecido por um comerciante de todos os participantes exceto o próprio ofertante e o Xerife/Fiscal(is) da rodada atual, até a fiscalização ser resolvida.

### Key Entities

- **Sala**: representa a sessão de multiplayer, pode ser pública ou privada (com código de acesso) e mantém o estado da partida; suporta de 3 a 6 jogadores.
- **Partida**: contém a lista de jogadores, a rodada e fase atual (Transação, Carregamento, Declaração, Fiscalização, Fim da Rodada), o baralho de compra, a pilha de descarte, o marcador de Xerife e as condições de vitória.
- **Jogador**: representa o mercador ou o Xerife temporário, com mão de mercadorias (6 cartas), bolsa fechada, barraca de mercadorias entregues, ouro em posse e contagem de rodadas como Xerife.
- **Mercadoria**: item legal ou de contrabando com dois atributos distintos — Valor (pontos ao final da partida) e Penalidade (ouro pago/recebido na Fiscalização) —, conforme a tabela oficial do manual (Maçã, Queijo, Pão, Galinha; Pimenta, Hidromel, Seda, Besta; e, quando a regra opcional estiver habilitada, Mercadorias Reais — que contam como Contrabando e adicionam unidades fantasma da mercadoria legal correspondente ao Bônus de Rei e Rainha).
- **Xerife**: papel temporário atribuído por rodada (partidas de 3 a 5 jogadores); decide, bolsa por bolsa, se inspeciona, aceita suborno ou deixa passar.
- **Fiscal**: papel equivalente ao Xerife na variante de 6 jogadores, assumido simultaneamente por 2 jogadores por rodada; decide individualmente ou em conjunto com o parceiro se inspeciona ou deixa passar cada comerciante, conforme os 3 cenários da regra de 6 participantes.
- **Ficha de Espólios**: bolsa compartilhada de ouro e mercadorias, exclusiva da variante de 6 jogadores, que acumula o resultado das decisões tomadas em conjunto pelos 2 Fiscais (suborno aceito ao deixar passar, ou multa recebida ao inspecionar uma mentira); dividida igualmente entre os 2 Fiscais ao final de cada fase de Fiscalização.
- **Bolsa**: conjunto fechado de 1 a 5 mercadorias que o mercador leva à Feira, com a declaração associada (quantidade exata + até 1 tipo de mercadoria legal); pode ser referenciada em uma promessa de suborno (possivelmente um blefe) sem revelar seu conteúdo real.
- **Barraca**: coleção de mercadorias que já passaram pela Fiscalização (com sucesso ou após confisco parcial) e que contam para a pontuação final e os Bônus de Rei e Rainha; exibida a qualquer participante de forma agregada por tipo, sob demanda (ao clicar no jogador correspondente), nunca card a card.
- **Votação de Expulsão**: processo iniciado por um jogador ativo contra outro durante a partida, com votos "sim"/"não" dos demais jogadores ativos elegíveis (exclui o alvo e bots); resolve-se imediatamente ao atingir maioria, ou falha se todos os elegíveis votarem sem atingir maioria.
- **Bot**: substituto automático que assume a posição de um jogador expulso por votação, agindo de forma determinística em cada fase (Transação, Carregamento, Declaração, Fiscalização quando Xerife) até o fim da partida.
- **Mensagem de Chat**: texto enviado por um jogador durante a partida, associado permanentemente ao nome e ao papel (Xerife ou Comerciante) que ele tinha no momento do envio.
- **Configurações da Sala**: conjunto de regras opcionais do manual que o anfitrião pode habilitar antes do início da partida (Mercadorias Reais, mão de 7 cartas, limite de tempo na Fiscalização, limites de tempo de Carregamento e Declaração), todas desabilitadas por padrão.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Jogadores conseguem criar uma sala pública ou privada e iniciar uma partida em menos de 2 minutos.
- **SC-002**: O fluxo de inspeção do Xerife (verdade e mentira) funciona corretamente em 100% das partidas de teste automatizado, incluindo o cálculo correto de Penalidade e multa por mercadoria.
- **SC-003**: O cálculo de pontuação final (Valor de barraca + ouro + Bônus de Rei e Rainha, com critérios de desempate) segue as regras oficiais do manual e é validado por pelo menos 5 cenários de jogo, incluindo o exemplo de 125 pontos do manual.
- **SC-004**: A interface de sala exibe claramente o estado dos jogadores, o tipo de sala e o código de entrada para partidas privadas.
- **SC-005**: O jogo mantém a sequência das cinco fases oficiais (Transação, Carregamento, Declaração, Fiscalização, Fim da Rodada) sem permitir avanço indevido de estado.
- **SC-006**: A identidade visual (cores, molduras de carta, tipografia e iconografia) é reconhecível como a do jogo físico por um jogador familiarizado com o manual, sem necessidade de explicação adicional.
- **SC-007**: Em 100% das mensagens de chat testadas, o papel exibido corresponde exatamente ao papel do jogador no momento do envio, mesmo após rotações de Xerife subsequentes.
- **SC-008**: Em 100% dos testes automatizados de expiração de fase (Transação, Carregamento, Declaração, Fiscalização), os jogadores que não agiram a tempo são resolvidos automaticamente e a partida avança sem travar.
- **SC-009**: Uma consulta à API por qualquer jogador nunca retorna a mão ou a bolsa fechada de outro jogador, nem o suborno de um comerciante a quem não seja o próprio ofertante ou o Xerife/Fiscal da rodada.
- **SC-010**: Em 100% das partidas de teste iniciadas com exatamente 6 jogadores, a variante de 2 Fiscais simultâneos ativa automaticamente, cada jogador é Fiscal exatamente uma vez ao longo de 3 rodadas, e a partida encerra imediatamente após a 3ª rodada.
- **SC-011**: Em testes automatizados cobrindo os 3 cenários de Fiscalização da variante de 6 jogadores (ambos deixam passar com suborno, ambos inspecionam com declaração verdadeira/mentirosa, e divergência), o destino do ouro e das mercadorias (Ficha de Espólios dividida ao final vs. liquidação pessoal do Fiscal solo) corresponde exatamente ao manual.
- **SC-012**: Em testes automatizados de suborno com promessa de item da Bolsa, o sistema só transfere o item prometido quando ele realmente está na Bolsa no momento da resolução; quando não está, nenhuma transferência nem penalidade adicional ocorre, e o Xerife/Fiscal visualiza esse item como uma promessa distinta dos itens certos da barraca antes de decidir.

## Assumptions

- Os jogadores usarão navegadores modernos com suporte a WebSocket ou tecnologias equivalentes para multiplayer em tempo real.
- O backend estará disponível para gerenciar salas, partidas e estado de jogo compartilhado.
- O manual de Sheriff of Nottingham 2ª Edição (Galápagos Jogos/CMON) é a fonte de verdade para regras de mercadorias, fases, penalidades e pontuação.
- As regras básicas de 3 a 6 jogadores, Mercadorias Reais, mão de 7 cartas e limites de tempo por fase já estão implementados e configuráveis pelo anfitrião. A regra para 6 participantes com 2 Fiscais simultâneos e Ficha de Espólios (FR-033 a FR-035) e o suborno com promessa da Bolsa (FR-036, FR-037) também já estão implementados. Mercado Clandestino permanece fora do escopo e pode ser adicionado como melhoria futura.
- A versão inicial pode focar em desktop e tablet antes de suportar mobile totalmente.
- A interação social básica pode ser implementada como chat de sala ou status de presença, sem exigir voz.
- Assets gráficos originais do manual (ilustrações licenciadas) não serão reproduzidos; a identidade visual é recriada com paleta de cores, tipografia e iconografia equivalentes, sem usar arte protegida por direitos autorais da CMON/Galápagos Jogos.
