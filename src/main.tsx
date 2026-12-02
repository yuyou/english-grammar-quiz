import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ProfileProvider } from './app/state';
import { App } from './app/App';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ProfileProvider>
      <App />
    </ProfileProvider>
  </StrictMode>
);
