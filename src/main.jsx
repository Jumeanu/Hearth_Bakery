import React from 'react'
import ReactDOM from 'react-dom/client'
import { DesignProvider } from './design'
import App from './App'
import { StoreProvider } from './store/store'
import { LangProvider } from './i18n'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <DesignProvider>
      <LangProvider>
        <StoreProvider>
          <App />
        </StoreProvider>
      </LangProvider>
    </DesignProvider>
  </React.StrictMode>,
)
