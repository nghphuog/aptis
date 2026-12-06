import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import '@fontsource-variable/bricolage-grotesque'
import './index.css'
import './dashboard.css'
import './feedback.css'
import './game.css'
import './quest.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
