import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App.jsx';
import { AuthProvider } from './auth/AuthContext.jsx';
import './index.css';

// HashRouter keeps the page name after a "#" in the URL (e.g. /#/jobs),
// which works on GitHub Pages without any extra setup.
// AuthProvider sits inside the router so pages can use useNavigate.
ReactDOM.createRoot(document.getElementById('root')).render(
  <HashRouter>
    <AuthProvider>
      <App />
    </AuthProvider>
  </HashRouter>
);
