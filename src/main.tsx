import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

const root = createRoot(document.getElementById('root')!)

if (!__BACKEND_URL__ || !__BACKEND_KEY__) {
  root.render(
    <p className="center">
      Backend settings are missing. Start the app with <code>aws amplifygen3 local run</code>.
    </p>,
  )
} else {
  // Loaded only now, because creating the client fails without the settings
  import('./App.tsx').then(({ default: App }) =>
    root.render(
      <StrictMode>
        <App />
      </StrictMode>,
    ),
  )
}
