import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
// Import CSS modules
import './styles/themes.css'
import './styles/common.css'
import './styles/auth.css'
import './styles/navbar.css'
import './styles/dashboard.css'
import './styles/campaigns.css'
import './styles/modal.css'
import './styles/tracking.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

