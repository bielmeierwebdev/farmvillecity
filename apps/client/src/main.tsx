import '@fontsource/jersey-10/400.css';
import './styles/ui.css';
import { createRoot } from 'react-dom/client';
import { connect } from './net/session';
import { App } from './ui/App';

connect();
createRoot(document.getElementById('root')!).render(<App />);
