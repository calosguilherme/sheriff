import { useEffect, type ReactNode } from 'react';
import Icone from '../Icone';
import { ABAS, type Aba } from '../GameHeader';

interface Props {
  aba: Aba;
  onFechar: () => void;
  children: ReactNode;
}

// O que se consulta de vez em quando. No computador fica ao lado da mesa; no celular, sobe por cima dela.
function Caderno({ aba, onFechar, children }: Props) {
  useEffect(() => {
    const aoTeclar = (evento: KeyboardEvent) => evento.key === 'Escape' && onFechar();
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, [onFechar]);

  return (
    <>
      <div className="caderno__fundo" onClick={onFechar} />
      <aside className="caderno" aria-label={ABAS[aba].rotulo}>
        <header className="caderno__topo">
          <h2><Icone nome={ABAS[aba].icone} /> {ABAS[aba].rotulo}</h2>
          <button type="button" className="caderno__fechar" onClick={onFechar} aria-label="Fechar">
            <Icone nome="fechar" />
          </button>
        </header>
        <div className="caderno__folha">{children}</div>
      </aside>
    </>
  );
}

export default Caderno;
