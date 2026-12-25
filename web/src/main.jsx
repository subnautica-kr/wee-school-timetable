import React from 'react';
import { createRoot } from 'react-dom/client';
import { MantineProvider } from '@mantine/core';
import '@mantine/core/styles.css';
import App from './App.jsx';
import ErrorGate from './ErrorBoundary.jsx';
import './grid/print.css';
import { appTheme, cssVariablesResolver } from './theme.js';

createRoot(document.getElementById('root')).render(
  <MantineProvider theme={appTheme} defaultColorScheme="light" cssVariablesResolver={cssVariablesResolver}>
    <ErrorGate>
      <App />
    </ErrorGate>
  </MantineProvider>,
);
