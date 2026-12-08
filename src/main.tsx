import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { TurfigoProvider } from './app/context/TurfigoStore'
import { ErrorBoundary } from './app/components/common/ErrorBoundary'
import App from "./app/App"
import './styles/index.css'
import { registerServiceWorker } from './app/lib/native'
import { toast } from 'sonner'

registerServiceWorker((applyUpdate) => {
  toast('A new version of Turfigo is ready', {
    duration: Infinity,
    action: { label: 'Update', onClick: applyUpdate },
  })
})

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <TurfigoProvider>
          <App />
        </TurfigoProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>,
)
