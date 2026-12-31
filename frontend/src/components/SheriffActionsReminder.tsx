import Icone from './Icone';

interface Props {
  isSixPlayerVariant?: boolean;
}

function SheriffActionsReminder({ isSixPlayerVariant }: Props) {
  const roleLabel = isSixPlayerVariant ? 'Cada Fiscal' : 'O Xerife';

  return (
    <div className="panel-ornate sheriff-actions-reminder">
      <h4 style={{ marginTop: 0 }}>O que {isSixPlayerVariant ? 'os Fiscais' : 'o Xerife'} pode fazer</h4>
      <ul>
        <li><Icone nome="bolsa" /> Ameaçar — desabotoa sua bolsa aos poucos e pode largá-la assim para pegar outra. Só o terceiro botão abre.</li>
        <li><Icone nome="lupa" /> Inspecionar sua bolsa — revela o conteúdo real e aplica Penalidade ou multa conforme sua declaração.</li>
        <li><Icone nome="passar" /> Deixar passar sem inspecionar — sua bolsa fechada vai direto para a barraca.</li>
        <li><Icone nome="moeda" /> Aceitar seu suborno e deixar passar — sem revelar o conteúdo da bolsa.</li>
      </ul>
      <p style={{ marginBottom: 0, fontSize: '0.8rem' }}>{roleLabel} decide sem ver o que está realmente na sua bolsa.</p>
    </div>
  );
}

export default SheriffActionsReminder;
