// Cada teste é uma tentativa de trapaça feita por fora da tela, falando direto com o servidor.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, type ChildProcess } from 'node:child_process';
import { createServer } from 'node:net';
import type { AddressInfo } from 'node:net';
import { fileURLToPath } from 'node:url';
import { drawUpToHandSize } from '../../shared/game/engine.ts';

interface Pessoa { id: string; chave?: string }

let servidor: ChildProcess;
let porta = 0;

before(async () => {
  porta = await new Promise<number>((ok) => {
    const s = createServer().listen(0, () => {
      const livre = (s.address() as AddressInfo).port;
      s.close(() => ok(livre));
    });
  });
  servidor = spawn(process.execPath, ['--experimental-strip-types', fileURLToPath(new URL('../src/index.ts', import.meta.url))], {
    env: { ...process.env, PORT: String(porta) },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  await new Promise((ok) => servidor.stdout!.once('data', ok));
});
after(() => servidor.kill());

async function pedir(caminho: string, quem?: Pessoa, corpo?: unknown) {
  const resposta = await fetch(`http://127.0.0.1:${porta}/api/rooms${caminho}`, {
    method: corpo ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(quem?.chave ? { 'x-chave': quem.chave } : {}) },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  return { ok: resposta.ok, dados: await resposta.json() };
}

// Os identificadores vão também no corpo e no endereço, como a versão antiga esperava.
const ver = async (sala: string, quem: Pessoa) => (await pedir(`/${sala}?playerId=${quem.id}`, quem)).dados;
const agir = (sala: string, acao: string, quem: Pessoa, corpo = {}) =>
  pedir(`/${sala}/${acao}`, quem, { playerId: quem.id, sheriffId: quem.id, hostId: quem.id, initiatorId: quem.id, fiscalId: quem.id, ...corpo });

let mesas = 0;
async function abrirMesa(code?: string) {
  mesas += 1;
  const pessoas: Pessoa[] = ['ana', 'bia', 'caio'].map((nome) => ({ id: `${nome}-${mesas}` }));
  const criada = await pedir('', undefined, { hostId: pessoas[0].id, hostName: 'Ana', visibility: code ? 'private' : 'public', code });
  const sala: string = criada.dados.id;
  pessoas[0].chave = criada.dados.chave;
  for (const pessoa of pessoas.slice(1)) {
    pessoa.chave = (await pedir('/join', undefined, { roomId: sala, player: { id: pessoa.id, name: pessoa.id }, code })).dados.chave;
  }
  return { sala, pessoas };
}

async function comecar(code?: string) {
  const mesa = await abrirMesa(code);
  assert.ok((await agir(mesa.sala, 'start', mesa.pessoas[0])).ok);
  const { sheriffIds } = (await ver(mesa.sala, mesa.pessoas[0])).currentMatch;
  const xerife = mesa.pessoas.find((p) => sheriffIds.includes(p.id))!;
  return { ...mesa, xerife, mercadores: mesa.pessoas.filter((p) => p !== xerife) };
}

const maoDe = async (sala: string, quem: Pessoa) => (await ver(sala, quem)).players.find((p: Pessoa) => p.id === quem.id).hand;

async function descartarTodos(sala: string, mercadores: Pessoa[]) {
  for (const m of mercadores) assert.ok((await agir(sala, 'transaction', m, { discardGoodIds: [] })).ok);
}

// Falha se a resposta trouxer cartas que essa pessoa não pode conhecer.
function semSegredos(dados: any, quem?: Pessoa) {
  const salas = [dados, dados?.room].filter((sala) => sala?.players);
  for (const sala of salas) {
    for (const lista of [sala.players, sala.currentMatch?.players ?? []]) {
      for (const p of lista) {
        if (p.id === quem?.id) continue;
        assert.ok(!Array.isArray(p.hand) || p.hand.length === 0, `veio a mão de ${p.id}`);
        assert.ok(!Array.isArray(p.bag) || p.bag.length === 0, `veio a bolsa de ${p.id}`);
      }
    }
    assert.ok(!Array.isArray(sala.currentMatch?.deck), 'veio o baralho');
    assert.ok(!Array.isArray(sala.currentMatch?.discard), 'veio o descarte');
  }
}

test('Q1: quem não se identifica não vê a mão de ninguém', async () => {
  const { sala } = await comecar();
  semSegredos((await pedir(`/${sala}`)).dados);
});

test('Q1 e Q2: quem joga não recebe as cartas dos outros nem o baralho ao consultar a sala', async () => {
  const { sala, pessoas } = await comecar();
  for (const pessoa of pessoas) semSegredos(await ver(sala, pessoa), pessoa);
  assert.equal((await maoDe(sala, pessoas[0])).length, 6, 'a própria mão continua visível');
});

test('Q1 e Q2: a resposta de cada jogada também não entrega segredos', async () => {
  const { sala, pessoas } = await abrirMesa();
  semSegredos((await agir(sala, 'start', pessoas[0])).dados, pessoas[0]);
  const { sheriffIds } = (await ver(sala, pessoas[0])).currentMatch;
  const xerife = pessoas.find((p) => sheriffIds.includes(p.id))!;
  const mercadores = pessoas.filter((p) => p !== xerife);
  const jogar = async (acao: string, quem: Pessoa, corpo = {}) => {
    const r = await agir(sala, acao, quem, corpo);
    assert.ok(r.ok, `${acao}: ${r.dados.error}`);
    semSegredos(r.dados, quem);
  };
  await jogar('chat', mercadores[0], { text: 'oi' });
  for (const m of mercadores) await jogar('transaction', m, { discardGoodIds: [] });
  for (const m of mercadores) await jogar('bag', m, { goodIds: [(await maoDe(sala, m))[0].id] });
  for (const m of mercadores) await jogar('declaration', m, { declaration: { quantity: 1, declaredGoodId: 'apple' } });
  await jogar('bribe', mercadores[0], { bribe: { gold: 1 } });
  for (const m of mercadores) await jogar('inspection', xerife, { targetPlayerId: m.id, decision: 'letPass' });
  await jogar('end-round', mercadores[0]);
  await jogar('vote-kick/start', mercadores[0], { targetPlayerId: xerife.id });
  await jogar('vote-kick/cast', mercadores[1], { vote: 'no' });
});

test('Q3: o código da mesa privada só aparece para quem está sentado', async () => {
  const { sala, pessoas } = await abrirMesa('segredo');
  assert.doesNotMatch(JSON.stringify((await pedir(`/${sala}`)).dados), /segredo/);
  assert.equal((await ver(sala, pessoas[1])).code, 'segredo');
  assert.ok((await agir(sala, 'start', pessoas[0])).ok);
  assert.doesNotMatch(JSON.stringify((await pedir(`/${sala}`)).dados), /segredo/);
});

test('identidade: saber o identificador de alguém não basta para ver nem jogar no lugar dele', async () => {
  const { sala, pessoas, mercadores } = await comecar();
  const [alvo, outro] = mercadores;
  const semChave = { id: alvo.id };
  const chaveDeOutro = { id: alvo.id, chave: outro.chave };
  const chaveInventada = { id: alvo.id, chave: 'inventada' };
  for (const impostor of [semChave, chaveInventada]) {
    semSegredos(await ver(sala, impostor));
    assert.equal((await agir(sala, 'transaction', impostor, { discardGoodIds: [] })).ok, false);
    assert.equal((await agir(sala, 'chat', impostor, { text: 'fui eu' })).ok, false);
    assert.equal((await agir(sala, 'vote-kick/start', impostor, { targetPlayerId: outro.id })).ok, false);
  }
  await agir(sala, 'transaction', chaveDeOutro, { discardGoodIds: [] });
  const estado = (await ver(sala, pessoas[0])).players;
  assert.equal(estado.find((p: Pessoa) => p.id === alvo.id).isReady, false, 'a chave de um jogou pelo outro');
  assert.equal(estado.find((p: Pessoa) => p.id === outro.id).isReady, true);
});

test('identidade: ninguém senta com o identificador de quem já está na mesa', async () => {
  const { sala, pessoas } = await abrirMesa();
  assert.equal((await pedir('/join', undefined, { roomId: sala, player: { id: pessoas[1].id, name: 'Clone' } })).ok, false);
});

test('identidade: as chaves nunca são enviadas a outra pessoa', async () => {
  const { sala, pessoas } = await comecar();
  for (const quem of pessoas) {
    assert.ok(quem.chave, 'cada um recebe a sua chave ao sentar');
    const texto = JSON.stringify([await ver(sala, quem), (await pedir(`/${sala}`)).dados, (await pedir('')).dados]);
    for (const outra of pessoas) assert.ok(!texto.includes(outra.chave!));
  }
});

test('identidade: na sala, estranho não tira, não configura e não começa pelo dono', async () => {
  const { sala, pessoas } = await abrirMesa();
  const falsoDono = { id: pessoas[0].id };
  assert.equal((await agir(sala, 'kick', falsoDono, { targetPlayerId: pessoas[1].id })).ok, false);
  assert.equal((await agir(sala, 'settings', falsoDono, { settings: { handSize7: true } })).ok, false);
  assert.equal((await agir(sala, 'leave', { id: pessoas[1].id })).ok, false);
  assert.equal((await agir(sala, 'start', falsoDono)).ok, false);
  assert.equal((await agir(sala, 'start', pessoas[1])).ok, false, 'convidado não começa a partida');
  assert.ok((await agir(sala, 'kick', pessoas[0], { targetPlayerId: pessoas[1].id })).ok);
  assert.equal((await agir(sala, 'leave', pessoas[1])).ok, false, 'quem saiu perde a chave');
});

test('identidade: quem foi expulso não joga mais no lugar do bot', async () => {
  const { sala, pessoas } = await comecar();
  const [ana, bia, caio] = pessoas;
  assert.ok((await agir(sala, 'vote-kick/start', ana, { targetPlayerId: caio.id })).ok);
  assert.ok((await agir(sala, 'vote-kick/cast', bia, { vote: 'yes' })).ok);
  assert.equal((await ver(sala, ana)).players.find((p: Pessoa) => p.id === caio.id).isBot, true);
  assert.equal((await agir(sala, 'chat', caio, { text: 'ainda estou aqui' })).ok, false);
  assert.ok((await agir(sala, 'chat', ana, { text: 'oi' })).ok);
});

// Pede cinco cartas iguais de um tipo que o jogador tem menos de cinco vezes.
async function pedirRepetidas(sala: string, m: Pessoa, acao: string, campo: string) {
  const mao: { id: string }[] = await maoDe(sala, m);
  const { id } = mao.find((carta) => mao.filter((c) => c.id === carta.id).length < 5)!;
  assert.equal((await agir(sala, acao, m, { [campo]: Array(5).fill(id) })).ok, false, acao);
  assert.deepEqual(await maoDe(sala, m), mao, 'a mão não muda quando o pedido é recusado');
}

test('Q5: descartar mais cartas iguais do que se tem é recusado', async () => {
  const { sala, mercadores } = await comecar();
  await pedirRepetidas(sala, mercadores[0], 'transaction', 'discardGoodIds');
});

test('Q5: ensacar mais cartas iguais do que se tem é recusado, e as repetidas de verdade valem', async () => {
  const { sala, mercadores } = await comecar();
  const [m] = mercadores;
  await descartarTodos(sala, mercadores);
  await pedirRepetidas(sala, m, 'bag', 'goodIds');
  const pedido = (await maoDe(sala, m)).slice(0, 5).map((c: Pessoa) => c.id);
  assert.ok((await agir(sala, 'bag', m, { goodIds: pedido })).ok);
  const bolsa = (await ver(sala, m)).players.find((p: Pessoa) => p.id === m.id).bag;
  assert.deepEqual(bolsa.map((c: Pessoa) => c.id), pedido);
});

test('Q6: só quem está na partida encerra a rodada', async () => {
  const { sala, xerife, mercadores } = await comecar();
  await descartarTodos(sala, mercadores);
  for (const m of mercadores) await agir(sala, 'bag', m, { goodIds: [(await maoDe(sala, m))[0].id] });
  for (const m of mercadores) await agir(sala, 'declaration', m, { declaration: { quantity: 1, declaredGoodId: 'apple' } });
  for (const m of mercadores) await agir(sala, 'inspection', xerife, { targetPlayerId: m.id, decision: 'letPass' });
  assert.equal((await ver(sala, xerife)).currentMatch.phase, 'roundEnd');
  assert.equal((await pedir(`/${sala}/end-round`, undefined, {})).ok, false);
  assert.equal((await ver(sala, xerife)).currentMatch.round, 1);
  assert.ok((await agir(sala, 'end-round', mercadores[0])).ok);
  assert.equal((await ver(sala, xerife)).currentMatch.round, 2);
});

test('Q7: quando o monte acaba, o descarte volta embaralhado e sem perder carta', () => {
  const carta = (n: number) => ({ id: String(n), name: '', type: 'legal' as const, value: 1, penalty: 1, description: '' });
  const descarte = Array.from({ length: 60 }, (_, n) => carta(n));
  const ordem = descarte.map((c) => c.id);
  const quem = { id: 'a', name: 'a', coins: 0, role: 'merchant' as const, hand: [], bag: [], stall: [], sheriffCount: 0, isReady: false, isBot: false };
  drawUpToHandSize(quem, [], descarte, 60);
  const compradas = quem.hand.map((c: { id: string }) => c.id);
  assert.notDeepEqual(compradas, ordem);
  assert.deepEqual([...compradas].sort(), [...ordem].sort());
});

test('ao vivo: sem a chave não se senta na mesa de outro nem se fala por ele', async () => {
  const { sala, pessoas } = await comecar();
  const sentar = async (dados: object) => {
    const socket = new WebSocket(`ws://127.0.0.1:${porta}/ws`);
    const recebidos: { type: string }[] = [];
    socket.onmessage = (m) => recebidos.push(JSON.parse(String(m.data)));
    await new Promise((ok) => { socket.onopen = ok; });
    socket.send(JSON.stringify({ type: 'sit', roomId: sala, ...dados }));
    return { socket, recebidos };
  };
  const impostor = await sentar({ playerId: pessoas[1].id });
  const dona = await sentar({ playerId: pessoas[0].id, chave: pessoas[0].chave });
  await new Promise((ok) => setTimeout(ok, 100));
  impostor.socket.close();
  dona.socket.close();
  assert.deepEqual(impostor.recebidos, []);
  assert.ok(dona.recebidos.some((e) => e.type === 'presence'));
});

const declararMaca = (sala: string, quem: Pessoa, quantity: number, extra = {}) =>
  agir(sala, 'declaration', quem, { declaration: { quantity, declaredGoodId: 'apple' }, ...extra });

// Começa partidas até algum mercador ter dois contrabandos na mão, e leva os dois na bolsa dele.
async function comContrabando() {
  for (let tentativa = 0; tentativa < 60; tentativa += 1) {
    const mesa = await comecar();
    await descartarTodos(mesa.sala, mesa.mercadores);
    for (const m of mesa.mercadores) {
      const ilicitos = (await maoDe(mesa.sala, m)).filter((carta: { type: string }) => carta.type === 'illegal').slice(0, 2);
      if (ilicitos.length < 2) continue;
      const outro = mesa.mercadores.find((p) => p !== m)!;
      // O outro precisa ser o próximo Xerife, para conferir o que ele recebe ao assumir.
      const ordem = (await ver(mesa.sala, m)).players.map((p: Pessoa) => p.id);
      if (ordem[(ordem.indexOf(mesa.xerife.id) + 1) % ordem.length] !== outro.id) continue;
      assert.ok((await agir(mesa.sala, 'bag', m, { goodIds: ilicitos.map((c: Pessoa) => c.id) })).ok);
      assert.ok((await agir(mesa.sala, 'bag', outro, { goodIds: [(await maoDe(mesa.sala, outro))[0].id] })).ok);
      return { ...mesa, m, outro, ilicitos: ilicitos.map((c: Pessoa) => c.id) as string[] };
    }
  }
  throw new Error('nenhuma mão com dois contrabandos');
}

test('N1: suborno malformado é recusado e o servidor continua de pé', async () => {
  const { sala, xerife, mercadores } = await comecar();
  const [m, outro] = mercadores;
  await descartarTodos(sala, mercadores);
  for (const p of mercadores) await agir(sala, 'bag', p, { goodIds: [(await maoDe(sala, p))[0].id] });
  const estragados = [
    'x', 7, { goodIds: 'x' }, { goodIds: { length: 1 } }, { goodIds: [null] }, { goodIds: null }, { goodIds: ['apple'] },
    { bagPromiseGoodIds: 'x' }, { bagPromiseGoodIds: [{}] }, { bagPromiseGoodIds: ['nao-existe'] }, { gold: '5' }, { gold: null }, { promise: {} },
  ];
  for (const bribe of estragados) assert.equal((await declararMaca(sala, m, 1, { bribe })).ok, false, JSON.stringify(bribe));
  for (const p of mercadores) assert.ok((await declararMaca(sala, p, 1)).ok);
  for (const bribe of estragados) assert.equal((await agir(sala, 'bribe', m, { bribe })).ok, false, JSON.stringify(bribe));
  assert.ok((await agir(sala, 'bribe', m, { bribe: { gold: 3, bagPromiseGoodIds: ['silk'] } })).ok, 'blefar continua valendo');
  for (const p of [m, outro]) {
    assert.ok((await agir(sala, 'inspection', xerife, { targetPlayerId: p.id, decision: 'letPass', acceptBribe: true })).ok);
  }
  assert.equal((await ver(sala, m)).currentMatch.phase, 'roundEnd');
});

test('N1: pedidos estragados em todas as rotas não derrubam o servidor', async () => {
  const { sala, pessoas } = await comecar();
  const lixo = [[], { playerId: {} }, { bribe: [] }, { settings: [] }, { player: 5 }, { targetPlayerId: { a: 1 }, decision: 'inspect', gold: {}, openStuds: [] },
    { discardGoodIds: [[]], goodIds: [{}], declaration: { quantity: 1, declaredGoodId: {} }, vote: 'yes', text: '   ' }];
  const acoes = ['transaction', 'bag', 'declaration', 'bribe', 'bag-in-hand', 'demand', 'inspection', 'fiscal-decision', 'end-round',
    'vote-kick/start', 'vote-kick/cast', 'chat', 'settings', 'kick', 'leave', 'start'];
  for (const corpo of lixo) {
    for (const acao of acoes) assert.equal((await pedir(`/${sala}/${acao}`, pessoas[0], corpo)).ok, false, `${acao} ${JSON.stringify(corpo)}`);
    assert.equal((await pedir('/join', undefined, corpo)).ok, false);
  }
  for (const estranha of ['__proto__', 'constructor', 'toString']) assert.equal((await pedir(`/${estranha}`)).ok, false);
  assert.ok((await ver(sala, pessoas[0])).currentMatch);
});

test('N2: só se descarta uma vez por rodada', async () => {
  const { sala, mercadores } = await comecar();
  const [m] = mercadores;
  const trocar = async () => agir(sala, 'transaction', m, { discardGoodIds: (await maoDe(sala, m)).slice(0, 5).map((c: Pessoa) => c.id) });
  assert.ok((await trocar()).ok);
  const mao = await maoDe(sala, m);
  assert.equal((await trocar()).ok, false);
  assert.deepEqual(await maoDe(sala, m), mao);
});

test('N3: bolsa fechada não se refaz', async () => {
  const { sala, mercadores } = await comecar();
  const [m, outro] = mercadores;
  await descartarTodos(sala, mercadores);
  const mao = await maoDe(sala, m);
  assert.ok((await agir(sala, 'bag', m, { goodIds: [mao[0].id] })).ok);
  assert.equal((await agir(sala, 'bag', m, { goodIds: [mao[1].id] })).ok, false);
  const eu = (await ver(sala, m)).players.find((p: Pessoa) => p.id === m.id);
  assert.deepEqual(eu.bag.map((c: Pessoa) => c.id), [mao[0].id]);
  assert.equal(eu.hand.length, 5, 'nenhuma carta some');
  assert.ok((await agir(sala, 'bag', outro, { goodIds: [(await maoDe(sala, outro))[0].id] })).ok);
});

test('N3: declaração feita não se troca', async () => {
  const { sala, mercadores } = await comecar();
  const [m, outro] = mercadores;
  await descartarTodos(sala, mercadores);
  for (const p of mercadores) await agir(sala, 'bag', p, { goodIds: [(await maoDe(sala, p))[0].id] });
  assert.ok((await declararMaca(sala, m, 1)).ok);
  assert.equal((await agir(sala, 'declaration', m, { declaration: { quantity: 1, declaredGoodId: 'bread' } })).ok, false);
  assert.equal((await ver(sala, outro)).players.find((p: Pessoa) => p.id === m.id).declaration.declaredGoodId, 'apple');
  assert.ok((await declararMaca(sala, outro, 1)).ok);
});

test('N4: o nome do contrabando só chega a quem pode saber', async () => {
  const { sala, xerife, m, outro, ilicitos } = await comContrabando();
  const [prometido, escondido] = ilicitos;
  assert.ok((await declararMaca(sala, m, 2, { bribe: { bagPromiseGoodIds: [prometido] } })).ok);
  assert.ok((await declararMaca(sala, outro, 1)).ok);
  assert.ok((await agir(sala, 'inspection', xerife, { targetPlayerId: m.id, decision: 'letPass', acceptBribe: true })).ok);

  const visto = async (quem: Pessoa) => {
    const { players, currentMatch } = await ver(sala, quem);
    const barraca = (dono: Pessoa) => players.find((p: Pessoa) => p.id === dono.id).stall;
    const { payload } = currentMatch.actions.findLast((a: { type: string }) => a.type === 'pass');
    return { doMercador: barraca(m), doXerife: barraca(xerife), passou: payload.toStall, entregue: payload.bribeSettlement.deliveredBagGoodIds };
  };
  const ids = (cartas: Pessoa[]) => cartas.map((c) => c.id);

  const terceiro = await visto(outro);
  for (const id of ilicitos) assert.ok(!JSON.stringify(terceiro).includes(`"${id}"`), `veio ${id}`);
  for (const lista of [terceiro.doMercador, terceiro.doXerife, terceiro.passou]) {
    assert.deepEqual(lista.map((c: { type: string }) => c.type), ['illegal'], 'a quantidade continua visível');
  }
  assert.equal(terceiro.entregue.length, 1);

  const dono = await visto(m);
  assert.deepEqual([ids(dono.doMercador), ids(dono.passou)], [[escondido], [escondido]]);
  const quemRecebeu = await visto(xerife);
  assert.deepEqual([ids(quemRecebeu.doXerife), quemRecebeu.entregue], [[prometido], [prometido]]);
  assert.notDeepEqual(ids(quemRecebeu.passou), [escondido], 'nem o Xerife sabe o que passou fechado');

  assert.equal((await pedir(`/${sala}/results`, outro)).ok, false, 'o placar final não sai antes do fim');
  assert.ok((await agir(sala, 'inspection', xerife, { targetPlayerId: outro.id, decision: 'letPass' })).ok);
  assert.ok((await agir(sala, 'end-round', xerife, {})).ok);
  const { currentMatch } = await ver(sala, outro);
  assert.deepEqual(currentMatch.sheriffIds, [outro.id]);
  const doMercador = JSON.stringify(currentMatch.actions.filter((a: { playerId: string }) => a.playerId === m.id));
  for (const id of ilicitos) assert.ok(!doMercador.includes(`"${id}"`), `o novo Xerife recebeu ${id}`);
});

test('N5: nome ou identificador estragado não entra na mesa', async () => {
  const { sala, pessoas } = await abrirMesa();
  const nomes = [{ a: 1 }, ['Zé'], 7, true, '   ', 'x'.repeat(17)];
  const ids = [{ a: 1 }, ['z'], 7, 'z'.repeat(65), 'com espaço', '__proto__', 'constructor'];
  for (const name of nomes) {
    assert.equal((await pedir('/join', undefined, { roomId: sala, player: { id: 'z', name } })).ok, false, JSON.stringify(name));
    assert.equal((await pedir('', undefined, { hostId: 'z', hostName: name, visibility: 'public' })).ok, false, JSON.stringify(name));
  }
  for (const id of ids) {
    assert.equal((await pedir('/join', undefined, { roomId: sala, player: { id, name: 'Zé' } })).ok, false, JSON.stringify(id));
    assert.equal((await pedir('', undefined, { hostId: id, hostName: 'Zé', visibility: 'public' })).ok, false, JSON.stringify(id));
  }
  assert.equal((await ver(sala, pessoas[0])).players.length, 3);
  assert.ok((await pedir('/join', undefined, { roomId: sala, player: { id: 'z', name: ' João D’Ávila 🎲 ' } })).ok, 'acento e figurinha valem');
  assert.equal((await ver(sala, pessoas[0])).players[3].name, 'João D’Ávila 🎲');
});

test('N5: combinados estragados também são recusados', async () => {
  const { sala, pessoas } = await abrirMesa();
  const antes = (await ver(sala, pessoas[0])).settings;
  const estragados = [{ loadingTimeLimitMinutes: {} }, { declarationTimeLimitMinutes: '5' }, { loadingTimeLimitMinutes: null }, { handSize7: { a: 1 } }, { inspectionTimeLimitEnabled: 'sim' }, { inventado: 1 }];
  for (const settings of estragados) assert.equal((await agir(sala, 'settings', pessoas[0], { settings })).ok, false, JSON.stringify(settings));
  assert.deepEqual((await ver(sala, pessoas[0])).settings, antes);
  assert.ok((await agir(sala, 'settings', pessoas[0], { settings: { handSize7: true, loadingTimeLimitMinutes: 1.5 } })).ok);
});

test('N6: a escolha do primeiro Fiscal só chega ao outro Fiscal', async () => {
  const { sala, pessoas } = await abrirMesa();
  for (const nome of ['davi', 'eva', 'fabi']) {
    const id = `${nome}-${mesas}`;
    pessoas.push({ id, chave: (await pedir('/join', undefined, { roomId: sala, player: { id, name: nome } })).dados.chave });
  }
  assert.ok((await agir(sala, 'start', pessoas[0])).ok);
  const { sheriffIds } = (await ver(sala, pessoas[0])).currentMatch;
  const fiscais = pessoas.filter((p) => sheriffIds.includes(p.id));
  const mercadores = pessoas.filter((p) => !sheriffIds.includes(p.id));
  await descartarTodos(sala, mercadores);
  for (const m of mercadores) assert.ok((await agir(sala, 'bag', m, { goodIds: [(await maoDe(sala, m))[0].id] })).ok);
  for (const m of mercadores) assert.ok((await declararMaca(sala, m, 1)).ok);
  const alvo = mercadores[0].id;
  assert.ok((await agir(sala, 'fiscal-decision', fiscais[0], { targetPlayerId: alvo, decision: 'inspect' })).ok);

  for (const m of mercadores) assert.equal((await ver(sala, m)).currentMatch.pendingFiscalDecisions, undefined);
  for (const f of fiscais) {
    assert.equal((await ver(sala, f)).currentMatch.pendingFiscalDecisions[alvo][fiscais[0].id].decision, 'inspect', 'os Fiscais continuam combinando');
  }
});
