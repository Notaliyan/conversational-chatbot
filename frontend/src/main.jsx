// Frontend entry point: imports Bootstrap, then renders the React app.
import React from 'react';
import ReactDOM from 'react-dom/client';

// Bootstrap 5 gives us the responsive grid and modern styling out of the box.
import 'bootstrap/dist/css/bootstrap.min.css';

import App from './App.jsx';
import './styles.css';

// Mount <App /> into the #root div from index.html.
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
