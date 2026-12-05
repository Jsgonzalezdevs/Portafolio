import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// Fuentes autoalojadas, solo el subconjunto latin (incluye tildes y ñ) y con
// font-display: swap (lo trae @fontsource).
import '@fontsource/big-shoulders-display/latin-800';
import '@fontsource/big-shoulders-display/latin-900';
import '@fontsource/archivo/latin-400';
import '@fontsource/archivo/latin-600';
import '@fontsource/jetbrains-mono/latin-400';
import '@fontsource/jetbrains-mono/latin-500';

import './styles/tokens.css';
import './styles/wilcar.css';
import { App } from './App';

createRoot(document.getElementById('raiz')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
