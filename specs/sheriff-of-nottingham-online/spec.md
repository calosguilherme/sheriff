# Feature Specification: Sheriff of Nottingham Online

**Feature Branch**: `sheriff-of-nottingham-online` | **Date**: 2026-06-30 | **Revisado**: 2026-07-02 (regras e identidade visual; comunicação, transparência e regras opcionais; ilustração das cartas; suborno com promessa da Bolsa; Regra para 6 Participantes; reformulação da UX do tabuleiro com tema escuro e barraca sob demanda; Carregamento/Transação com arrastar-e-soltar, cor por jogador, votação de expulsão pelo card do jogador, sorteio do primeiro Xerife, ocultação de tipo de contrabando de terceiros, Fim de Rodada com cronômetro automático, e histórico sempre visível; ajustes finos: revelação da bolsa em 1s, cartas de promessa 20% menores, mesa circular de Declarações e painel do Xerife sob demanda) | **Revisado novamente**: 2026-07-02 (revelação pública sob demanda do conteúdo de bolsas já fiscalizadas na rodada e do suborno efetivamente recebido pelo Xerife/Fiscal; bolsa do próprio jogador visível durante a espera do Carregamento; overlays ancorados a ícone robustos a contextos de empilhamento e colunas irmãs; indicador de fases listando todas as fases da rodada com destaque só na atual; painel de Declaração separando visualmente a declaração do suborno, oculto por padrão atrás de "Antecipar suborno"; seleção do tipo declarado por ícones clicáveis em vez de lista suspensa; layout do tabuleiro com coluna lateral mais estreita e mais espaço horizontal para as cartas)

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

---

### User Story 9 - Interação refinada do tabuleiro: arrastar cartas, identidade por cor, votação pelo card e histórico contínuo (Priority: P2)

Na Transação e no Carregamento, o comerciante arrasta (ou clica em) cartas da mão para movê-las para a lixeira/bolsa, que exibe as cartas já colocadas em miniatura — viradas para baixo no caso da bolsa, reveladas temporariamente ao segurar o mouse sobre elas por 3 segundos. Cada jogador recebe uma cor sorteada no início da partida, usada para identificá-lo consistentemente (card do jogador, avatar, bolsa, nome em qualquer lugar que apareça). A votação de expulsão é iniciada por um botão no card do próprio jogador-alvo, com confirmação por modal antes de valer. O primeiro Xerife de cada partida é sorteado, não fixo. A Fase de Fim de Rodada exibe um botão de avançar bem visível e avança sozinha após 1:30 minuto sem confirmação. Toda fase com cronômetro mostra o tempo restante de forma decrescente e discreta. Um histórico contínuo, visível a partida inteira, registra o que já seria de conhecimento público numa mesa física (declarações, resultados de fiscalização, votações), sempre de forma agregada por tipo — nunca cartas individuais — e ocultando o tipo exato de mercadorias ilícitas de terceiros (mostradas como "Ilícitos ×N"; o próprio dono sempre vê o nome real dos seus itens).

**Why this priority**: Refinamentos de usabilidade e imersão sobre o núcleo de regras já validado (User Stories 1-8); nenhuma regra de pontuação, fase ou resolução de suborno/fiscalização é alterada.

**Independent Test**: Validar que uma carta pode ser movida da mão para a bolsa/lixeira por clique ou por arrastar-e-soltar, e de volta; que uma carta na bolsa só revela seu conteúdo real depois de 3 segundos de hover contínuo; que cada jogador mantém a mesma cor a partida inteira em todos os locais onde aparece; que iniciar uma votação de expulsão pelo card de um jogador exige confirmação antes de valer; que o primeiro Xerife varia entre partidas; que o Fim de Rodada avança automaticamente após 1:30 minuto sem interação; e que o histórico mostra eventos desde o início da partida com itens ilícitos de terceiros ocultos por trás de "Ilícitos ×N".

**Acceptance Scenarios**:
1. **Given** um comerciante está na fase de Carregamento, **When** ele arrasta uma carta da mão até a área da bolsa (ou clica na carta e depois na bolsa, ou vice-versa), **Then** a carta é movida para a bolsa e passa a ser exibida em miniatura, virada para baixo.
2. **Given** uma carta está na bolsa, **When** o comerciante mantém o mouse sobre ela por 3 segundos contínuos, **Then** ela aumenta de tamanho e revela seu conteúdo real; ao afastar o mouse, ela volta a ficar pequena e virada para baixo.
3. **Given** uma carta está na bolsa ou na lixeira, **When** o comerciante clica nela ou a arrasta de volta para a área de cartas não selecionadas, **Then** ela retorna à mão.
4. **Given** uma partida é iniciada, **When** os jogadores são exibidos pela primeira vez, **Then** cada um já recebeu uma cor sorteada e distinta dos demais, usada de forma consistente em seu card, avatar, bolsa e nome em qualquer parte da interface até o fim da partida.
5. **Given** um jogador clica no botão de expulsar no card de outro jogador, **When** um modal de confirmação aparece, **Then** a votação só é de fato iniciada se ele confirmar; cancelar não inicia nada.
6. **Given** uma partida é iniciada, **When** o primeiro Xerife (ou, na variante de 6 jogadores, o primeiro par de Fiscais) é definido, **Then** a escolha é aleatória entre partidas, não sempre a mesma pessoa.
7. **Given** a fase de Fim de Rodada começa, **When** 1 minuto e 30 segundos se passam sem que nenhum jogador confirme o avanço, **Then** o sistema avança para a próxima rodada automaticamente, como se o botão tivesse sido clicado.
8. **Given** um jogador tem um item ilícito na barraca, **When** outro jogador consulta essa barraca (ou o histórico), **Then** o tipo exato não é revelado — aparece agregado como "Ilícitos ×N"; o próprio dono, ao consultar a mesma informação, vê o nome real do item.
9. **Given** uma partida está em qualquer fase, **When** um jogador consulta o histórico, **Then** ele vê eventos desde o início da partida (não só a rodada atual), incluindo declarações e resultados de fiscalização de forma agregada por tipo, mas nunca o conteúdo real de uma bolsa ainda não fiscalizada nem um suborno ainda não resolvido de outro jogador.
10. **Given** um comerciante já teve sua bolsa inspecionada nesta rodada, **When** qualquer outro jogador passa o mouse sobre o ícone da bolsa desse comerciante na mesa circular de Declarações, **Then** o conteúdo real revelado pela inspeção é exibido de forma agregada por tipo (mesma ocultação "Ilícitos ×N" de terceiros); se o comerciante apenas foi deixado passar sem inspeção, nenhum conteúdo é revelado a ninguém além dele mesmo.
11. **Given** a Fiscalização da rodada já resolveu ao menos um suborno aceito, **When** qualquer jogador passa o mouse sobre o ícone do Xerife/Fiscal atual, **Then** o ouro e as mercadorias efetivamente recebidos de subornos aceitos e liquidados nesta rodada são exibidos de forma agregada, com a mesma ocultação "Ilícitos ×N" para quem não é Xerife/Fiscal.
12. **Given** um comerciante já fechou sua bolsa na fase de Carregamento e aguarda os demais, **When** a tela de espera é exibida, **Then** a própria bolsa (na cor do jogador) aparece centralizada abaixo do aviso de espera, revelando seu conteúdo real ao passar o mouse sobre ela.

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
- **FR-010**: O sistema MUST sortear aleatoriamente qual jogador é o primeiro Xerife (ou, na variante de 6 jogadores, o primeiro par de Fiscais) no início de cada partida, MUST alternar o papel de Xerife em sentido horário a cada rodada a partir daí, e MUST encerrar a partida imediatamente quando cada jogador tiver sido Xerife o número de vezes exigido pelo manual (3× para 3 jogadores; 2× para 4-5 jogadores).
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
- **FR-024**: O sistema MUST permitir a qualquer participante consultar, em qualquer fase da partida, o total de mercadorias já entregues na barraca de qualquer jogador, agregado por tipo (ex. "Maçã ×3"), exibido sob demanda ao clicar no jogador correspondente (recolhido por padrão). Mercadorias legais MUST ser mostradas com o nome real do tipo para qualquer consulente; mercadorias ilícitas MUST ter o tipo exato ocultado quando consultadas por qualquer jogador que não seja o dono, aparecendo agregadas como uma única entrada "Ilícitos ×N" (soma de todos os tipos de contrabando); o próprio dono MUST sempre ver o nome real de cada tipo de mercadoria (legal ou ilícita) na sua própria barraca.
- **FR-025**: O sistema MUST exibir a declaração (quantidade e tipo declarado) de cada comerciante a todos os demais participantes imediatamente após ser submetida, e não apenas ao Xerife.
- **FR-026**: O sistema MUST exibir, após cada decisão de Fiscalização, um resumo visual com três níveis de destaque: o resultado do próprio jogador (mais enfático), o resumo do Xerife (destaque intermediário), e os demais jogadores (discreto, com detalhamento individual disponível sob demanda).
- **FR-027**: O sistema MUST permitir que o suborno oferecido ao Xerife inclua mercadorias específicas da barraca do comerciante, além de ouro, e MUST permitir também a promessa de itens da Bolsa fechada conforme FR-036 e FR-037.
- **FR-028**: O sistema MUST permitir que o anfitrião configure, antes do início da partida, regras opcionais do manual — todas desabilitadas por padrão: Mercadorias Reais (somente com 4 ou mais jogadores), mão de 7 cartas, limite de tempo na Fiscalização, e limites de tempo configuráveis independentemente para Carregamento e Declaração.
- **FR-029**: Quando habilitada, a regra de Mercadorias Reais MUST incluir as cartas oficiais correspondentes no baralho (tratadas como Contrabando para declaração e fiscalização) e MUST somar as unidades adicionais de mercadoria legal correspondente ao calcular os Bônus de Rei e Rainha no fim da partida, sem alterar o Valor somado na pontuação da barraca.
- **FR-030**: O sistema MUST impor um limite de tempo fixo de 2 minutos na fase de Transação (não configurável); ao esgotar, comerciantes que não agiram MUST ser resolvidos automaticamente sem descarte, e a fase MUST avançar.
- **FR-031**: Quando habilitado, o limite de tempo na Fiscalização MUST ser de 1 minuto por comerciante ativo na partida; ao esgotar, comerciantes ainda não avaliados pelo Xerife MUST passar sem suborno, conforme o manual.
- **FR-032**: O sistema MUST exibir a sequência completa das cinco fases da rodada (Transação, Carregamento, Declaração, Fiscalização, Fim da Rodada) em um indicador único, destacando visualmente qual delas é a fase atual; somente a fase atual MUST exibir o ícone de ajuda, acessível por clique ou toque, com uma explicação textual do que deve ser feito nela — as demais fases aparecem como itens simples, não interativos.
- **FR-033**: Quando uma partida iniciar com exatamente 6 jogadores, o sistema MUST atribuir automaticamente o papel de Fiscal a 2 jogadores por rodada (em vez de um único Xerife), sorteando uma sequência única de 3 pares entre os 6 jogadores de modo que cada um seja Fiscal exatamente 1 vez ao longo da partida.
- **FR-034**: Na variante de 6 jogadores, o sistema MUST resolver a Fiscalização de cada comerciante conforme a posição dos 2 Fiscais: se concordarem em deixar passar com suborno aceito, o suborno MUST ir para uma Ficha de Espólios compartilhada; se concordarem em inspecionar, cada Fiscal MUST pagar metade da Penalidade do próprio bolso quando a declaração for verdadeira, e a multa MUST ir inteira para a Ficha de Espólios quando for mentirosa; se divergirem, o Fiscal que optar por inspecionar MUST agir sozinho, recebendo/pagando qualquer suborno ou Penalidade inteiramente para si.
- **FR-035**: Na variante de 6 jogadores, o sistema MUST dividir a Ficha de Espólios igualmente entre os 2 Fiscais ao final de cada fase de Fiscalização (ouro e mercadorias por tipo, descartando o resto não divisível igualmente), e MUST encerrar a partida automaticamente após a 3ª rodada (cada jogador tendo sido Fiscal exatamente uma vez).
- **FR-036**: O sistema MUST permitir que, além de ouro e mercadorias específicas da barraca, um suborno inclua a promessa de um ou mais tipos de mercadoria vindos da Bolsa fechada do comerciante, podendo o comerciante escolher qualquer tipo disponível na partida independentemente do conteúdo real da Bolsa; ao aceitar o suborno, o sistema MUST verificar no servidor se cada tipo prometido realmente existe na Bolsa naquele momento e MUST transferi-lo ao Xerife/Fiscal somente nesse caso, sem gerar penalidade adicional ao comerciante quando o tipo prometido não existir.
- **FR-037**: O sistema MUST exibir ao Xerife/Fiscal, de forma visualmente distinta, quais itens de um suborno vêm da barraca (confirmados) e quais são promessas sobre o conteúdo da Bolsa (podem ser um blefe).
- **FR-038**: Nas fases de Transação e Carregamento, o sistema MUST permitir mover uma carta da mão para a área de descarte/bolsa (e de volta) tanto por arrastar-e-soltar quanto por clicar na carta e depois no destino (ou vice-versa), com um botão de confirmação sempre visível e centralizado para finalizar a ação.
- **FR-039**: Na fase de Carregamento, cartas já movidas para a bolsa MUST ser exibidas em miniatura e viradas para baixo (sem revelar tipo, valor ou penalidade); ao manter o ponteiro sobre uma delas por 1 segundo contínuo, o sistema MUST revelá-la temporariamente em tamanho maior, retornando ao estado virado para baixo assim que o ponteiro se afastar. Na fase de Transação, cartas movidas para a lixeira MUST ser exibidas em miniatura viradas para cima, sem a mecânica de revelação.
- **FR-040**: O sistema MUST sortear uma cor distinta para cada jogador no início da partida, mantida fixa até o fim, e MUST exibi-la de forma consistente no card do jogador, no avatar, na área da bolsa (Carregamento) e em qualquer lugar da interface onde o nome desse jogador apareça.
- **FR-041**: O sistema MUST permitir iniciar uma votação de expulsão a partir de um controle no card do jogador-alvo, exigindo confirmação explícita do jogador iniciador em um diálogo antes de a votação ser efetivamente aberta.
- **FR-042**: Ao entrar na fase de Fim de Rodada, o sistema MUST exibir um controle de avanço de rodada em destaque (grande e centralizado) e MUST avançar a rodada automaticamente após 1 minuto e 30 segundos caso nenhum jogador confirme antes.
- **FR-043**: Toda fase ou processo com prazo (Transação, Carregamento/Declaração/Fiscalização quando configurados, votação de expulsão, Fim de Rodada) MUST exibir o tempo restante de forma decrescente e visualmente discreta (ex. uma barra de progresso), além do valor numérico.
- **FR-044**: O sistema MUST exibir um histórico de eventos da partida, visível durante toda a partida (não apenas após a Fiscalização da rodada atual), incluindo ao menos declarações, resultados de fiscalização e eventos de votação de expulsão, sempre de forma agregada por tipo de mercadoria (nunca cartas individuais) e sujeito às mesmas regras de privacidade de NFR-007 a NFR-009 (nunca revelando o conteúdo real de uma bolsa não fiscalizada nem um suborno de outro jogador ainda não resolvido).
- **FR-045**: O painel de Declarações MUST dispor todos os jogadores em um layout circular de mesa, em sentido horário a partir do Xerife/Fiscal(is) atual(is), usando sempre a mesma ordem relativa entre os jogadores estabelecida no início da partida (a ordem de rotação de Xerife). Cada comerciante MUST ser representado por um ícone de bolsa na cor do próprio jogador, com a quantidade e o tipo declarado (quando disponível) exibidos abaixo, junto do nome do proprietário; o(s) jogador(es) que seja(m) Xerife/Fiscal MUST ser representado(s), no lugar de uma bolsa, por um ícone distinto indicando esse papel, mantendo sua posição na ordem circular. Manter o ponteiro sobre a própria bolsa MUST revelar temporariamente, só para o próprio dono, as mercadorias reais que ele colocou nela.
- **FR-046**: O painel "O que o Xerife pode fazer" MUST ficar oculto por padrão, sendo exibido somente quando o jogador clicar no nome do Xerife/Fiscal ou em um ícone que o represente (no cabeçalho da fase, na mesa circular de Declarações ou na lista de jogadores).
- **FR-047**: Se um comerciante já teve sua bolsa efetivamente inspecionada na rodada atual, o sistema MUST permitir que qualquer jogador revele, ao passar o mouse sobre o ícone da bolsa desse comerciante, o conteúdo real que foi revelado pela inspeção (agregado por tipo, com a mesma ocultação "Ilícitos ×N" de FR-024 para quem não é o dono); um comerciante que apenas foi deixado passar sem inspeção nunca tem seu conteúdo revelado a ninguém além de si mesmo, mesmo depois da rodada.
- **FR-048**: O sistema MUST permitir que qualquer jogador revele, ao passar o mouse sobre o ícone do Xerife/Fiscal da rodada atual, o ouro e as mercadorias que ele(s) efetivamente receberam de subornos aceitos e já liquidados nesta rodada (agregado por tipo, com a mesma ocultação "Ilícitos ×N" para quem não é Xerife/Fiscal).
- **FR-049**: Enquanto um comerciante aguarda os demais após fechar a bolsa na fase de Carregamento, o sistema MUST exibir a própria bolsa (na cor do jogador) centralizada na tela de espera, revelando seu conteúdo real ao passar o mouse sobre ela, com a mesma mecânica de revelação por hover usada na mesa circular de Declarações.
- **FR-050**: Na fase de Declaração, o sistema MUST separar visualmente, dentro do mesmo painel, o conteúdo referente ao que está sendo declarado (tipo e quantidade) do conteúdo referente ao suborno; a seção de suborno MUST ficar recolhida por padrão, sendo expandida somente ao clicar em um controle "Antecipar suborno". A seleção do tipo de mercadoria declarado MUST ser feita por botões quadrados com o ícone de cada mercadoria legal (não por uma lista suspensa), indicando a seleção atual com uma borda de destaque equivalente à usada para seleção de cartas.
- **FR-051**: O layout principal do tabuleiro MUST maximizar o espaço horizontal disponível para a área central de cartas (reduzindo margens do contêiner principal e a largura da coluna de jogadores), de modo que as cartas da mão/bolsa/lixeira comportem até 7 cartas por linha sem quebra em resoluções de desktop comuns.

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
- **NFR-010**: Ao renderizar uma carta virada para baixo na bolsa (fase de Carregamento), o componente que a exibe MUST ser estruturalmente incapaz de vazar a identidade da mercadoria real (não deve receber os dados da mercadoria enquanto estiver de costas), em vez de apenas escondê-la visualmente por CSS — mais robusto e consistente com a ocultação de servidor de NFR-008.
- **NFR-011**: Um overlay ou popover ancorado a um ícone/botão (ex. "O que o Xerife pode fazer") MUST permanecer totalmente visível e clicável independentemente de contextos de empilhamento CSS criados por ancestrais (ex. elementos com `transform`) ou da posição relativa de colunas irmãs do layout (ex. o painel de chat), renderizando fora da hierarquia de DOM local quando necessário para garantir isso.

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
- **Cor do Jogador**: cor sorteada e fixa atribuída a cada jogador no início da partida, usada para identificá-lo consistentemente (card, avatar, bolsa, e nome em qualquer lugar da interface) até o fim da partida.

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
- **SC-013**: Em 100% das partidas de teste automatizado, cada jogador recebe uma cor distinta dos demais no início da partida, e o primeiro Xerife (ou primeiro par de Fiscais) varia entre partidas em vez de ser sempre o mesmo jogador.
- **SC-014**: Em testes automatizados que levam uma rodada até o Fim de Rodada, o `phaseDeadline` da fase é definido para aproximadamente 1 minuto e 30 segundos à frente, e a rodada avança automaticamente ao expirar sem exigir nenhuma requisição humana.
- **SC-015**: Uma consulta à API por qualquer jogador que não seja o autor de uma declaração nem o Xerife/Fiscal da rodada nunca retorna o campo de suborno dentro do histórico de ações da partida (`match.actions`), mesmo que o suborno esteja associado a uma declaração já pública.
- **SC-016**: Em testes automatizados, a revelação por hover do conteúdo de uma bolsa só ocorre para comerciantes efetivamente inspecionados na rodada atual (nunca para os que foram deixados passar), e a revelação por hover do suborno recebido pelo Xerife/Fiscal reflete exatamente a soma de ouro e mercadorias de subornos aceitos e liquidados na rodada; ambas aplicam a ocultação "Ilícitos ×N" a quem não é o dono/Xerife.

## Assumptions

- Os jogadores usarão navegadores modernos com suporte a WebSocket ou tecnologias equivalentes para multiplayer em tempo real.
- O backend estará disponível para gerenciar salas, partidas e estado de jogo compartilhado.
- O manual de Sheriff of Nottingham 2ª Edição (Galápagos Jogos/CMON) é a fonte de verdade para regras de mercadorias, fases, penalidades e pontuação.
- As regras básicas de 3 a 6 jogadores, Mercadorias Reais, mão de 7 cartas e limites de tempo por fase já estão implementados e configuráveis pelo anfitrião. A regra para 6 participantes com 2 Fiscais simultâneos e Ficha de Espólios (FR-033 a FR-035) e o suborno com promessa da Bolsa (FR-036, FR-037) também já estão implementados. Mercado Clandestino permanece fora do escopo e pode ser adicionado como melhoria futura.
- A versão inicial pode focar em desktop e tablet antes de suportar mobile totalmente.
- A interação social básica pode ser implementada como chat de sala ou status de presença, sem exigir voz.
- Assets gráficos originais do manual (ilustrações licenciadas) não serão reproduzidos; a identidade visual é recriada com paleta de cores, tipografia e iconografia equivalentes, sem usar arte protegida por direitos autorais da CMON/Galápagos Jogos.
