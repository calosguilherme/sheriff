# Sheriff of Nottingham Online

Implementação digital multiplayer do jogo de tabuleiro **Sheriff of Nottingham — 2ª Edição** (Galápagos Jogos / CMON), jogável direto no navegador, com salas públicas e privadas, todas as fases oficiais da rodada e as regras completas do manual (incluindo a variante para 6 jogadores e as regras opcionais).

## Do que se trata

Cada partida reúne de 3 a 6 jogadores. A cada rodada, um jogador assume o papel de **Xerife** (ou, com 6 jogadores, dois jogadores assumem o papel de **Fiscais** simultaneamente) enquanto os demais são **mercadores**, disputando as cinco fases oficiais:

1. **Transação** — descartar cartas da mão e comprar novas.
2. **Carregamento** — montar a bolsa fechada com 1 a 5 mercadorias (legais ou contrabando).
3. **Declaração** — anunciar ao Xerife a quantidade exata e até 1 tipo de mercadoria legal (podendo mentir sobre o tipo), com a opção de oferecer suborno em ouro, itens da barraca ou uma promessa (possivelmente um blefe) sobre o conteúdo da bolsa.
4. **Fiscalização** — o Xerife decide, bolsa por bolsa, se aceita suborno, deixa passar ou inspeciona, aplicando Penalidades e multas conforme o manual.
5. **Fim da Rodada** — mercadorias liberadas vão para a barraca de cada jogador; o papel de Xerife passa para o próximo jogador.

Ao final da partida, a pontuação soma o valor das mercadorias na barraca, o ouro em posse e os Bônus de Rei e Rainha, com os critérios de desempate oficiais.

**Recursos incluídos:**
- Salas públicas e privadas, com link de convite e reconexão de sessão.
- Chat de partida, histórico de eventos sempre visível e votação de expulsão com bot substituto.
- Regras opcionais configuráveis pelo anfitrião: Mercadorias Reais, mão de 7 cartas e limites de tempo por fase.
- Variante oficial para 6 jogadores com 2 Fiscais simultâneos e Ficha de Espólios compartilhada.
- Interface com identidade visual do jogo físico (cartas ilustradas, tema de taverna, cores por jogador).

A especificação completa das regras e funcionalidades está em [`specs/sheriff-of-nottingham-online/`](specs/sheriff-of-nottingham-online/) (`spec.md`, `plan.md`, `tasks.md`).

## Tecnologias

- **Backend**: Node.js + TypeScript, [Express](https://expressjs.com/) para a API REST e [`ws`](https://github.com/websockets/ws) para WebSocket.
- **Frontend**: React 18 + [Vite](https://vitejs.dev/), TypeScript.
- **Lógica de jogo compartilhada**: `shared/game/` (regras, tipos e motor de fases), consumida por backend e frontend para nunca haver divergência entre o que o servidor valida e o que a interface mostra.

## Estrutura do projeto

```
backend/    # servidor Express + WebSocket (API, regras de partida, timers, chat)
frontend/   # cliente React + Vite (telas de sala, lobby e tabuleiro)
shared/     # regras de jogo, tipos e motor de fases usados por backend e frontend
specs/      # especificação, plano de implementação e lista de tarefas do projeto
```

## Pré-requisitos

- [Node.js](https://nodejs.org/) 20 ou superior (e `npm`).
- Dois terminais abertos (um para o backend, outro para o frontend) — não há orquestração única entre eles.

## Como rodar

### 1. Backend (API + WebSocket)

```bash
cd backend
npm install
npm run dev
```

O servidor sobe em `http://localhost:4000`.

### 2. Frontend (interface do jogo)

Em outro terminal:

```bash
cd frontend
npm install
npm run dev
```

O Vite sobe em `http://localhost:5173` e já está configurado para redirecionar as chamadas `/api` e `/ws` para o backend em `localhost:4000` (veja `frontend/vite.config.ts`).

### 3. Jogar

Abra `http://localhost:5173` no navegador. Para testar uma partida completa, abra a mesma URL em várias abas/janelas (ou compartilhe o link de convite gerado na sala) para simular múltiplos jogadores — o mínimo é 3.

## Scripts disponíveis

| Local | Comando | O que faz |
|---|---|---|
| `backend/` | `npm run dev` | Sobe o servidor com `ts-node-esm` (recarrega o TypeScript diretamente, sem etapa de build) |
| `backend/` | `npm run build` | Compila o backend para `backend/dist` via `tsc` |
| `frontend/` | `npm run dev` | Sobe o servidor de desenvolvimento do Vite com hot reload |
| `frontend/` | `npx vite build` | Gera o build de produção do frontend em `frontend/dist` |

## Verificação/testes

Não há uma suíte de testes automatizados única com um comando dedicado; a validação usada durante o desenvolvimento é:

```bash
cd frontend
npx tsc -p tsconfig.json --noEmit --allowImportingTsExtensions   # checagem de tipos
npx vite build                                                    # build de produção
```
