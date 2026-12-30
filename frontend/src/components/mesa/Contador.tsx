interface Props {
  rotulo: string;
  valor: number;
  minimo?: number;
  maximo: number;
  onMudar: (valor: number) => void;
}

// Moedas de papelão: dá para acertar o valor com o polegar, sem teclado.
function Contador({ rotulo, valor, minimo = 0, maximo, onMudar }: Props) {
  const ajustar = (passo: number) => onMudar(Math.max(minimo, Math.min(maximo, valor + passo)));
  return (
    <div className="contador" role="group" aria-label={rotulo}>
      <button type="button" className="ficha ficha--5" disabled={valor <= minimo} onClick={() => ajustar(-5)} aria-label="Tirar 5 moedas">−5</button>
      <button type="button" className="ficha ficha--1" disabled={valor <= minimo} onClick={() => ajustar(-1)} aria-label="Tirar 1 moeda">−1</button>
      <output className="contador__valor" aria-live="polite">{valor}</output>
      <button type="button" className="ficha ficha--1" disabled={valor >= maximo} onClick={() => ajustar(1)} aria-label="Pôr 1 moeda">+1</button>
      <button type="button" className="ficha ficha--5" disabled={valor >= maximo} onClick={() => ajustar(5)} aria-label="Pôr 5 moedas">+5</button>
    </div>
  );
}

export default Contador;
