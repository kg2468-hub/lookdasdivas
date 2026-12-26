import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { IconContext } from '@phosphor-icons/react';
import { ModuleBoundary } from './core/quarantine/ModuleBoundary';
import './index.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <IconContext.Provider value={{ weight: 'light', color: 'currentColor' }}>
      <ModuleBoundary moduleName="Aplicação Principal">
        <App />
      </ModuleBoundary>
    </IconContext.Provider>
  </StrictMode>
);
