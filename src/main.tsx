import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/dm-sans';
import '@fontsource-variable/fraunces';
import './styles.scss';
import { ProviderDirectory } from './pages/ProviderDirectory';
import { sampleProviders } from './sampleProviders';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ProviderDirectory samples={sampleProviders} />
  </StrictMode>,
);
