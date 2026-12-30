// As moedas da caixa: 1 de prata, 5 de cobre, 20 de bronze e 50 de dois metais.
const METAIS = {
  1: { borda: '#b9bcc0', miolo: '#7e8287', letra: '#eceef0' },
  5: { borda: '#c97b4e', miolo: '#8c4a2b', letra: '#f0bd94' },
  20: { borda: '#a88d5f', miolo: '#6f5535', letra: '#e6cd96' },
  50: { borda: '#c5aa74', miolo: '#8f8d88', letra: '#f0d9a4' },
} as const;

export type ValorDaMoeda = keyof typeof METAIS;

export function Moeda({ valor }: { valor: ValorDaMoeda }) {
  const { borda, miolo, letra } = METAIS[valor];
  return (
    <svg className={`moeda moeda--${valor}`} viewBox="0 0 40 42" aria-hidden="true">
      <circle cx="20" cy="22" r="19.5" fill="#241a14" />
      <circle cx="20" cy="20" r="19.5" fill={borda} />
      <circle cx="20" cy="20" r="14.5" fill={miolo} stroke="#241a14" strokeOpacity="0.6" />
      <text x="20" y="27.5" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize={valor < 10 ? 21 : 17} fill={letra} stroke="#241a14" strokeWidth="1.4" paintOrder="stroke">{valor}</text>
      <circle cx="20" cy="20" r="19.5" fill="url(#luz-bola)" opacity="0.7" />
    </svg>
  );
}

export function trocado(total: number): ValorDaMoeda[] {
  const moedas: ValorDaMoeda[] = [];
  let resto = Math.max(0, total);
  // A de 50 só aparece com 100 ou mais: quem tem 50 na mão costuma ter o dinheiro trocado.
  for (const valor of (total >= 100 ? [50, 20, 5, 1] : [20, 5, 1]) as ValorDaMoeda[]) {
    while (resto >= valor) {
      moedas.push(valor);
      resto -= valor;
    }
  }
  return moedas;
}

export function Moedas({ total }: { total: number }) {
  return (
    <span className="moedas-na-mesa" aria-hidden="true">
      {trocado(total).map((valor, indice) => <Moeda key={indice} valor={valor} />)}
    </span>
  );
}
