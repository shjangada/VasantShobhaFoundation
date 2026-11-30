import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/base.css';
import App from './App';
import { LanguageProvider } from './i18n';
import { loadEvents } from './data/events';
import { loadClasses } from './data/classes';
import { loadTeam } from './data/team';

document.documentElement.classList.add('js');

// Start the data requests for the landing route immediately, in parallel with the page code (avoids a request waterfall).
const path = window.location.pathname;
const warm = (fn) => fn().catch(() => {});
if (path === '/' || path.startsWith('/events')) warm(loadEvents);
if (path === '/' || path.startsWith('/classes') || path.startsWith('/involved')) warm(loadClasses);
if (path.startsWith('/team')) warm(loadTeam);
createRoot(document.getElementById('root')).render(<React.StrictMode><LanguageProvider><App /></LanguageProvider></React.StrictMode>);
