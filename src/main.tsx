import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import App from './App';
import { revealPageFromPixels } from './components/themeGrainTransition';
import './styles.css';

flushSync(() => createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
));
revealPageFromPixels();
