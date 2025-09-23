import React from 'react';
import ReactDOM from 'react-dom/client';
import { AlchemyAccountProvider } from '@account-kit/react';
import { config, queryClient } from './config';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AlchemyAccountProvider
      config={config}
      queryClient={queryClient}
    >
      <App />
    </AlchemyAccountProvider>
  </React.StrictMode>
);