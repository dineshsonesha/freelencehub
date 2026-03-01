import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { LayoutProvider } from './context/LayoutContext';
import AppRoutes from './routes/AppRoutes';

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <LayoutProvider>
          <AppRoutes />
        </LayoutProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
