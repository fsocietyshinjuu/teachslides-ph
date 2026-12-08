import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles/app.css';
import './styles/slides.css';

window.addEventListener('error', (event) => {
  window.__teachSlidesErrors = window.__teachSlidesErrors || [];
  window.__teachSlidesErrors.push(String(event.message || event.error || 'Unknown error'));
});

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
