import EsperaNaMesa from '../components/mesa/EsperaNaMesa';
import type { ContextoDaMesa } from '../components/mesa/MesaDaFase';

interface Props {
  mesa: ContextoDaMesa;
}

function SheriffPhasePage({ mesa }: Props) {
  const match = mesa.room.currentMatch!;
  const papel = match.isSixPlayerVariant ? 'um dos Fiscais' : 'o Xerife';
  return <EsperaNaMesa mesa={mesa} aviso={`Você é ${papel} nesta rodada. Os mercadores estão se preparando.`} />;
}

export default SheriffPhasePage;
