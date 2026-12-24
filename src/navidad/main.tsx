import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './navidad.css';
import { App } from './App';
import { Red } from './Red';

const aviso = (
  <main className="se-enredo">
    <h1>Se enredó un cable del barrio</h1>
    <button type="button" className="boton" onClick={() => window.location.reload()}>Volver a entrar</button>
  </main>
);

createRoot(document.getElementById('raiz')!).render(
  <StrictMode>
    <Red aviso={aviso}>
      <App />
    </Red>
  </StrictMode>,
);
