import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import '@fontsource-variable/fraunces/opsz.css'
import '@fontsource-variable/hanken-grotesk/index.css'
import '@fontsource/ibm-plex-mono/latin-400.css'

import './styles/global.css'
import './styles/animations.css'
import './styles/ledger.css'

import App from './App.jsx'
import Ledger from './components/Ledger.jsx'

// The Ledger shares progress with the Tower: both read the same localStorage key.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App Layout={Ledger} backLabel="Back to the calendar" />
  </StrictMode>,
)
