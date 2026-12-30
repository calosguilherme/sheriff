import { useEffect, useState } from 'react';
import MesaDeEntrada from '../components/mesa/MesaDeEntrada';
import type { RoomSummary } from '../../../shared/game/types.js';
import { chamar, novoId, sentar } from '../utils/api';
import { lembrarNome, nomeLembrado, type Session } from '../session';

interface Props {
  onEntrar: (lugar: Session) => void;
  onTenhoCodigo: () => void;
}

const LUGARES = 6;

function InicioPage({ onEntrar, onTenhoCodigo }: Props) {
  const [nome, setNome] = useState(nomeLembrado);
  const [comCodigo, setComCodigo] = useState(false);
  const [codigo, setCodigo] = useState('');
  const [mesas, setMesas] = useState<RoomSummary[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const nomeLimpo = nome.trim();

  useEffect(() => {
    let ativo = true;
    const buscar = async () => {
      try {
        const resposta = await chamar('');
        if (resposta.ok && ativo) setMesas(await resposta.json());
      } catch {
        // Sem servidor agora; a próxima busca tenta de novo.
      }
    };
    buscar();
    const intervalo = setInterval(buscar, 3000);
    return () => {
      ativo = false;
      clearInterval(intervalo);
    };
  }, []);

  const conferirNome = () => {
    if (nomeLimpo) {
      lembrarNome(nomeLimpo);
      return true;
    }
    setErro('Escreva seu nome para a mesa saber quem é você.');
    return false;
  };

  const abrirMesa = async () => {
    if (!conferirNome()) return;
    if (comCodigo && !codigo.trim()) {
      setErro('Escolha um código para passar aos amigos.');
      return;
    }
    try {
      const resposta = await chamar('', {
        hostId: novoId(),
        hostName: nomeLimpo,
        visibility: comCodigo ? 'private' : 'public',
        code: comCodigo ? codigo.trim() : undefined,
      });
      if (!resposta.ok) throw new Error();
      const sala: RoomSummary & { chave: string } = await resposta.json();
      onEntrar({ roomId: sala.id, playerId: sala.hostId, chave: sala.chave });
    } catch {
      setErro('Não consegui abrir a mesa. Confira a conexão e tente de novo.');
    }
  };

  const sentarNaMesa = async (sala: RoomSummary) => {
    if (!conferirNome()) return;
    const lugar = await sentar(sala.id, nomeLimpo);
    if (typeof lugar === 'string') setErro(lugar);
    else onEntrar(lugar);
  };

  return (
    <MesaDeEntrada>
      <h1 className="inicio__titulo">
        Sheriff of Nottingham <small>Online</small>
      </h1>
      <p className="inicio__frase">A mesa é a de sempre. Só as cadeiras é que estão longe.</p>

      <label className="campo">
        <span>Seu nome</span>
        <input value={nome} maxLength={16} autoComplete="nickname" onChange={(e) => { setNome(e.target.value); setErro(null); }} />
      </label>

      <button type="button" className="botao-mesa botao-mesa--abrir inicio__abrir" onClick={abrirMesa}>
        Abrir uma mesa
      </button>
      <label className="inicio__codigo">
        <input type="checkbox" checked={comCodigo} onChange={(e) => setComCodigo(e.target.checked)} />
        Só entra quem tiver o código
      </label>
      {comCodigo && (
        <label className="campo">
          <span>Código da mesa</span>
          <input value={codigo} maxLength={20} onChange={(e) => { setCodigo(e.target.value); setErro(null); }} />
        </label>
      )}
      {erro && <p className="erro-mesa" role="alert">{erro}</p>}

      <div className="inicio__abertas">
        <h2>Mesas esperando gente</h2>
        {mesas.length === 0 && <p>Nenhuma agora. Abra a sua e mande o convite.</p>}
        <ul>
          {mesas.map((mesa) => (
            <li key={mesa.id}>
              <span>
                <strong>Mesa de {mesa.players.find((p) => p.id === mesa.hostId)?.name}</strong> · {mesa.players.length} de {LUGARES}
              </span>
              <button type="button" className="botao-mesa" disabled={mesa.players.length >= LUGARES} onClick={() => sentarNaMesa(mesa)}>
                {mesa.players.length >= LUGARES ? 'Cheia' : 'Sentar'}
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="botao-mesa botao-mesa--texto" onClick={onTenhoCodigo}>
          Tenho um código
        </button>
      </div>
    </MesaDeEntrada>
  );
}

export default InicioPage;
