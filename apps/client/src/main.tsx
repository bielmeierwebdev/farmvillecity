import '@fontsource/jersey-15';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import './game.css';
import { App } from './ui/App';

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
