import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { applyPrefs, loadPrefs } from './store.js';
import './styles.css';
applyPrefs(loadPrefs());
createRoot(document.getElementById('root')).render(<App />);
