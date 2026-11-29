import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import { AuthProvider } from './context/AuthContext'
import { CatalogProvider } from './context/CatalogContext'
import { NotificationsProvider } from './context/NotificationsContext'
import { ThemeProvider } from './context/ThemeContext'
import './index.css'

// En la web publicada, registra la app instalable. En desarrollo se omite para
// que el navegador no guarde versiones antiguas de los archivos.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {
      // Si el navegador no permite service workers, la web sigue funcionando.
    })
  })
}

const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error('No se encontró el elemento #root en index.html')
}

createRoot(rootElement).render(
  <StrictMode>
    <ThemeProvider>
      <HashRouter>
        <AuthProvider>
          <NotificationsProvider>
            <CatalogProvider>
              <App />
            </CatalogProvider>
          </NotificationsProvider>
        </AuthProvider>
      </HashRouter>
    </ThemeProvider>
  </StrictMode>,
)
