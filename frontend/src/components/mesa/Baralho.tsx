import CardBack from '../CardBack';

interface Props {
  baralho: number;
  descarte: number;
  // Sai do meio para dar lugar à bolsa que está em jogo.
  aoLado?: boolean;
}

// As duas pilhas do meio da mesa. A altura acompanha quantas cartas restam.
function Baralho({ baralho, descarte, aoLado }: Props) {
  const altura = (cartas: number) => ({ '--altura': Math.min(12, Math.ceil(cartas / 9)) } as React.CSSProperties);
  return (
    <div className={`pilhas${aoLado ? ' pilhas--ao-lado' : ''}`}>
      <span className="pilha" title={`${baralho} cartas no baralho`}>
        <span className="pilha__cartas" style={altura(baralho)}>{baralho > 0 && <CardBack />}</span>
        <small>baralho</small>
      </span>
      <span className="pilha pilha--descarte" title={`${descarte} cartas no descarte`}>
        <span className="pilha__cartas" style={altura(descarte)}>{descarte > 0 && <CardBack />}</span>
        <small>descarte</small>
      </span>
    </div>
  );
}

export default Baralho;
