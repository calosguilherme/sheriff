import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { Luzes } from './components/pintura';
import './styles/global.css';
import './styles/mesa.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Luzes />
    <App />
  </React.StrictMode>,
);
