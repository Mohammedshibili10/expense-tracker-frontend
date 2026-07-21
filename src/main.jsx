import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { Provider } from 'react-redux'
import store from './store/store.js'
import ThemeEffect from './components/ThemeEffect.jsx'
import SessionGate from './components/SessionGate.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Provider store={store}>
        <ThemeEffect>
          <SessionGate>
            <App />
          </SessionGate>
        </ThemeEffect>
      </Provider>
    </BrowserRouter>
  </React.StrictMode>,
)
