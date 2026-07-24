import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { Provider } from 'react-redux'
import store from './store/store.js'
import ThemeEffect from './components/ThemeEffect.jsx'
import SessionGate from './components/SessionGate.jsx'
import { ConfirmProvider } from './components/ui/confirm.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Provider store={store}>
        <ThemeEffect>
          <ConfirmProvider>
            <SessionGate>
              <App />
            </SessionGate>
          </ConfirmProvider>
        </ThemeEffect>
      </Provider>
    </BrowserRouter>
  </React.StrictMode>,
)
