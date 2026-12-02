/**
 * React entry point – mounts <App /> into the #root div in index.html.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
      {/* Small pop-up notifications ("Application saved", errors, ...) */}
      <Toaster position="top-right" toastOptions={{ duration: 3500, className: 'text-sm' }} />
    </BrowserRouter>
  </StrictMode>
);
